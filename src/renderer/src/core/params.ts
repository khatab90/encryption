import { CryptoError } from "./errors";
import { hexToBytes, isHex, normalizeHex, randomHex } from "./encoding";

/** ChaCha20-Poly1305 parameter sizes as defined by RFC 8439. */
export const KEY_BYTES = 32;
export const NONCE_BYTES = 12;
export const TAG_BYTES = 16;

export const KEY_HEX_LENGTH = KEY_BYTES * 2;
export const NONCE_HEX_LENGTH = NONCE_BYTES * 2;
export const TAG_HEX_LENGTH = TAG_BYTES * 2;

interface ParamSpec {
  hexLength: number;
  bytes: number;
  required: [CryptoError["code"], string];
  format: [CryptoError["code"], string];
  length: [CryptoError["code"], (len: number) => string];
}

const SPECS = {
  key: {
    hexLength: KEY_HEX_LENGTH,
    bytes: KEY_BYTES,
    required: ["KEY_REQUIRED", "مفتاح التشفير مطلوب."],
    format: ["KEY_FORMAT", "صيغة المفتاح غير صحيحة (يجب أن يكون Hex)."],
    length: ["KEY_LENGTH", (len) => `طول المفتاح غير صحيح. يجب أن يكون 32 بايت (64 حرفاً). الطول الحالي: ${len}`],
  },
  nonce: {
    hexLength: NONCE_HEX_LENGTH,
    bytes: NONCE_BYTES,
    required: ["NONCE_REQUIRED", "الـ Nonce مطلوب."],
    format: ["NONCE_FORMAT", "صيغة الـ Nonce غير صحيحة (يجب أن يكون Hex)."],
    length: ["NONCE_LENGTH", (len) => `طول الـ Nonce غير صحيح. يجب أن يكون 12 بايت (24 حرفاً). الطول الحالي: ${len}`],
  },
  tag: {
    hexLength: TAG_HEX_LENGTH,
    bytes: TAG_BYTES,
    required: ["TAG_REQUIRED", "رمز التحقق (Auth Tag) مطلوب لفك التشفير."],
    format: ["TAG_FORMAT", "صيغة رمز التحقق غير صحيحة (يجب أن يكون Hex)."],
    length: ["TAG_LENGTH", (len) => `طول رمز التحقق غير صحيح. يجب أن يكون 16 بايت (32 حرفاً). الطول الحالي: ${len}`],
  },
} satisfies Record<string, ParamSpec>;

export type ParamKind = keyof typeof SPECS;

/** Validates a hex parameter and returns its bytes, or throws a descriptive CryptoError. */
export function parseParam(kind: ParamKind, value: string): Uint8Array {
  const spec: ParamSpec = SPECS[kind];
  const hex = normalizeHex(value);
  if (!hex) throw new CryptoError(spec.required[0], spec.required[1]);
  if (!/^[0-9a-f]+$/.test(hex)) throw new CryptoError(spec.format[0], spec.format[1]);
  if (hex.length !== spec.hexLength) throw new CryptoError(spec.length[0], spec.length[1](hex.length));
  if (!isHex(hex)) throw new CryptoError(spec.format[0], spec.format[1]);
  return hexToBytes(hex);
}

export const generateKey = (): string => randomHex(KEY_BYTES);
export const generateNonce = (): string => randomHex(NONCE_BYTES);
