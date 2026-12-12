import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { MAX_PAYLOAD_BYTES, validateParams, type CipherParams } from "@/core/cipher";
import { bytesToHex, bytesToUtf8, hexToBytes, isHex, normalizeHex, utf8ToBytes } from "@/core/encoding";
import { CryptoError, toErrorMessage } from "@/core/errors";
import { detectImageType } from "@/core/file-type";
import { cryptoClient } from "@/services/crypto-client";
import { readFileBytes, saveBytes } from "@/services/platform";
import type { ImportedSession } from "@/features/session/session-file";
import { decryptedFileName, decryptedImageName, encryptedFileName, ENCRYPTED_EXTENSION } from "./file-naming";
import type { CipherResult, DataKind, OperationMode, SelectedInput } from "./types";

async function readHead(file: File, length = 32): Promise<Uint8Array> {
  return new Uint8Array(await file.slice(0, length).arrayBuffer());
}

const revoke = (url: string | null | undefined): void => {
  if (url) URL.revokeObjectURL(url);
};

/**
 * Application controller: owns every piece of state of the encryption screen and
 * exposes intention-revealing actions. UI components stay purely presentational.
 */
export function useCipherSession() {
  const [mode, setModeState] = useState<OperationMode>("encrypt");
  const [kind, setKind] = useState<DataKind>("text");

  const [key, setKey] = useState("");
  const [nonce, setNonce] = useState("");
  const [associatedData, setAssociatedData] = useState("");
  const [tag, setTag] = useState("");
  const [isKeyLocked, setIsKeyLocked] = useState(false);

  const [inputText, setInputText] = useState("");
  const [image, setImage] = useState<SelectedInput | null>(null);
  const [file, setFile] = useState<SelectedInput | null>(null);

  const [result, setResult] = useState<CipherResult | null>(null);
  const [isResultOpen, setIsResultOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const processingRef = useRef(false);
  const savingRef = useRef(false);
  /** Increments on every image pick so a slow, older pick can never win over a newer one. */
  const imagePickRef = useRef(0);

  // ── Object URL lifecycle ───────────────────────────────────────────
  const replaceImage = useCallback((next: SelectedInput | null) => {
    setImage((prev) => {
      revoke(prev?.previewUrl);
      return next;
    });
  }, []);

  const replaceResult = useCallback((next: CipherResult | null) => {
    setResult((prev) => {
      revoke(prev?.imageUrl);
      return next;
    });
  }, []);

  const latest = useRef({ image, result });
  latest.current = { image, result };
  useEffect(
    () => () => {
      revoke(latest.current.image?.previewUrl);
      revoke(latest.current.result?.imageUrl);
    },
    [],
  );

  // ── Mode ───────────────────────────────────────────────────────────
  const setMode = useCallback(
    (next: OperationMode) => {
      if (next === mode) return;
      if (processingRef.current) {
        toast.info("انتظر حتى تنتهي العملية الحالية");
        return;
      }
      setModeState(next);
      setIsResultOpen(false);
      replaceResult(null);
    },
    [mode, replaceResult],
  );

  // ── Inputs ─────────────────────────────────────────────────────────
  const selectImage = useCallback(
    async (picked: File) => {
      const pick = ++imagePickRef.current;
      let head: Uint8Array;
      try {
        head = await readHead(picked);
      } catch {
        toast.error("تعذرت قراءة الملف. تأكد من صلاحيات الملف.");
        return;
      }
      if (pick !== imagePickRef.current) return;
      const type = detectImageType(head);
      if (mode === "encrypt" && !type) {
        toast.error("الملف المختار ليس صورة مدعومة (PNG, JPG, GIF, WEBP, BMP).");
        return;
      }
      replaceImage({ file: picked, previewUrl: type ? URL.createObjectURL(picked) : null });
      replaceResult(null);
    },
    [mode, replaceImage, replaceResult],
  );

  const selectFile = useCallback(
    (picked: File) => {
      setFile({ file: picked, previewUrl: null });
      replaceResult(null);
    },
    [replaceResult],
  );

  const clearImage = useCallback(() => {
    replaceImage(null);
    replaceResult(null);
  }, [replaceImage, replaceResult]);

  const clearFile = useCallback(() => {
    setFile(null);
    replaceResult(null);
  }, [replaceResult]);

  // ── Key management ─────────────────────────────────────────────────
  const updateKey = useCallback(
    (value: string) => {
      if (!isKeyLocked) setKey(value);
    },
    [isKeyLocked],
  );

  const lockKeyFromExchange = useCallback((sharedKey: string) => {
    setKey(sharedKey);
    setIsKeyLocked(true);
  }, []);

  const unlockKey = useCallback(() => {
    setIsKeyLocked(false);
    setKey("");
  }, []);

  const applySession = useCallback(
    (session: ImportedSession) => {
      if (session.key && !isKeyLocked) setKey(session.key);
      if (session.nonce) setNonce(session.nonce);
      if (session.tag) setTag(session.tag);
      setAssociatedData(session.associatedData);
      if (session.key && isKeyLocked) toast.info("تم استيراد الجلسة — المفتاح الحالي محمي بواسطة Diffie-Hellman ولم يُستبدل");
      else toast.success("تم استيراد بيانات الجلسة");
    },
    [isKeyLocked],
  );

  // ── Processing ─────────────────────────────────────────────────────
  const process = useCallback(async () => {
    if (processingRef.current) return;

    if (kind === "text" && !inputText.trim()) return void toast.error("الرجاء إدخال النص");
    if (kind === "image" && !image) return void toast.error("الرجاء رفع صورة");
    if (kind === "file" && !file) return void toast.error("الرجاء اختيار ملف");

    const params: CipherParams = {
      key: normalizeHex(key),
      nonce: normalizeHex(nonce),
      associatedData,
      tag: mode === "decrypt" ? normalizeHex(tag) : undefined,
    };
    try {
      validateParams(params, mode);
    } catch (error) {
      return void toast.error(toErrorMessage(error));
    }

    processingRef.current = true;
    setIsProcessing(true);
    try {
      const snapshot = { mode, kind, key: params.key, nonce: params.nonce, associatedData };
      let next: CipherResult;

      if (kind === "text") {
        if (mode === "encrypt") {
          const out = await cryptoClient.run("encrypt", utf8ToBytes(inputText), params);
          next = { ...snapshot, text: bytesToHex(out.data), tag: out.tag };
        } else {
          const hex = normalizeHex(inputText);
          if (!isHex(hex)) throw new CryptoError("CIPHERTEXT_FORMAT", "النص المشفر يجب أن يكون بصيغة Hex صحيحة.");
          const out = await cryptoClient.run("decrypt", hexToBytes(hex), params);
          next = { ...snapshot, text: bytesToUtf8(out.data) };
        }
      } else {
        const source = (kind === "image" ? image : file)!.file;
        if (source.size > MAX_PAYLOAD_BYTES) {
          throw new CryptoError("FILE_TOO_LARGE", "حجم الملف أكبر من الحد المسموح (512 ميغابايت).");
        }
        const bytes = await readFileBytes(source).catch(() => {
          throw new CryptoError("FILE_READ", "تعذرت قراءة الملف. تأكد من صلاحيات الملف.");
        });
        const out = await cryptoClient.run(mode, bytes, params);

        if (mode === "encrypt") {
          next = { ...snapshot, bytes: out.data, fileName: encryptedFileName(source.name), tag: out.tag };
        } else if (kind === "image") {
          const type = detectImageType(out.data);
          if (!type) throw new CryptoError("NOT_AN_IMAGE", 'تم فك التشفير بنجاح لكن الناتج ليس صورة — استخدم تبويب "ملف".');
          next = {
            ...snapshot,
            bytes: out.data,
            fileName: decryptedImageName(source.name, type),
            imageUrl: URL.createObjectURL(new Blob([out.data as BlobPart], { type: type.mime })),
          };
        } else {
          next = { ...snapshot, bytes: out.data, fileName: decryptedFileName(source.name) };
        }
      }

      replaceResult(next);
      setIsResultOpen(true);
    } catch (error) {
      toast.error(toErrorMessage(error));
    } finally {
      processingRef.current = false;
      setIsProcessing(false);
    }
  }, [kind, inputText, image, file, key, nonce, associatedData, tag, mode, replaceResult]);

  // ── Output ─────────────────────────────────────────────────────────
  const saveResult = useCallback(async () => {
    if (!result?.bytes || !result.fileName || savingRef.current) return;
    savingRef.current = true;
    const filters =
      result.mode === "encrypt" ? [{ name: "Encrypted data (*.enc)", extensions: [ENCRYPTED_EXTENSION] }] : undefined;
    try {
      const outcome = await saveBytes(result.fileName, result.bytes, filters);
      if (outcome.status === "saved") toast.success("تم حفظ الملف بنجاح");
      else if (outcome.status === "error") toast.error(`فشل حفظ الملف: ${outcome.message}`);
    } catch (error) {
      toast.error(`فشل حفظ الملف: ${toErrorMessage(error)}`);
    } finally {
      savingRef.current = false;
    }
  }, [result]);

  const clearAll = useCallback(() => {
    setInputText("");
    replaceImage(null);
    setFile(null);
    replaceResult(null);
    if (!isKeyLocked) setKey("");
    setNonce("");
    setAssociatedData("");
    setTag("");
    if (isKeyLocked) toast.info("تم مسح الحقول — المفتاح محمي بواسطة Diffie-Hellman ولم يُمس");
  }, [isKeyLocked, replaceImage, replaceResult]);

  return {
    mode,
    setMode,
    kind,
    setKind,
    key,
    setKey: updateKey,
    nonce,
    setNonce,
    associatedData,
    setAssociatedData,
    tag,
    setTag,
    isKeyLocked,
    lockKeyFromExchange,
    unlockKey,
    applySession,
    inputText,
    setInputText,
    image,
    selectImage,
    clearImage,
    file,
    selectFile,
    clearFile,
    result,
    isResultOpen,
    setIsResultOpen,
    isProcessing,
    process,
    saveResult,
    clearAll,
  };
}

export type CipherSession = ReturnType<typeof useCipherSession>;
