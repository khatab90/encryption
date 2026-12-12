import { open, seal } from "./aead";
import { CryptoError } from "./errors";
import { bytesToHex, utf8ToBytes } from "./encoding";
import { parseParam } from "./params";

/** Hex-encoded parameters exactly as the user typed them. */
export interface CipherParams {
  key: string;
  nonce: string;
  associatedData: string;
  /** Authentication tag, required for decryption only. */
  tag?: string;
}

/** Largest payload processed in memory (ChaCha20-Poly1305 here is single-shot, not streamed). */
export const MAX_PAYLOAD_BYTES = 512 * 1024 * 1024;

const encodeAd = (ad: string): Uint8Array | undefined => (ad ? utf8ToBytes(ad) : undefined);

function assertSize(data: Uint8Array): void {
  if (data.length > MAX_PAYLOAD_BYTES) {
    throw new CryptoError("FILE_TOO_LARGE", "حجم البيانات أكبر من الحد المسموح (512 ميغابايت).");
  }
}

/** Validates every parameter needed for an operation without touching the payload. */
export function validateParams(params: CipherParams, mode: "encrypt" | "decrypt"): void {
  parseParam("key", params.key);
  parseParam("nonce", params.nonce);
  if (mode === "decrypt") parseParam("tag", params.tag ?? "");
}

export function encryptBytes(data: Uint8Array, params: CipherParams): { data: Uint8Array; tag: string } {
  assertSize(data);
  const { ciphertext, tag } = seal(
    parseParam("key", params.key),
    parseParam("nonce", params.nonce),
    data,
    encodeAd(params.associatedData),
  );
  return { data: ciphertext, tag: bytesToHex(tag) };
}

export function decryptBytes(data: Uint8Array, params: CipherParams): Uint8Array {
  assertSize(data);
  return open(
    parseParam("key", params.key),
    parseParam("nonce", params.nonce),
    data,
    parseParam("tag", params.tag ?? ""),
    encodeAd(params.associatedData),
  );
}
