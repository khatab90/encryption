import { CryptoError } from "./errors";

const HEX_RE = /^[0-9a-f]*$/;

/** Removes whitespace and separators people paste with hex strings and lower-cases it. */
export function normalizeHex(value: string): string {
  return value
    .replace(/[\s:-]/g, "")
    .replace(/^0x/i, "")
    .toLowerCase();
}

/** Keeps only hexadecimal digits (used while typing in hex-only fields). */
export function sanitizeHexInput(value: string, maxLength?: number): string {
  const clean = value.replace(/[^0-9a-fA-F]/g, "").toLowerCase();
  return maxLength ? clean.slice(0, maxLength) : clean;
}

export function isHex(value: string): boolean {
  return HEX_RE.test(value) && value.length % 2 === 0;
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = normalizeHex(hex);
  if (!isHex(clean)) throw new CryptoError("CIPHERTEXT_FORMAT", "تنسيق Hex غير صحيح.");
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

const HEX_TABLE = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));

export function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += HEX_TABLE[bytes[i]];
  return out;
}

export function utf8ToBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/** Strict UTF-8 decoding: invalid sequences raise instead of silently producing "�". */
export function bytesToUtf8(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new CryptoError("UTF8_INVALID", "البيانات المفكوكة ليست نصاً صالحاً (UTF-8).");
  }
}

export function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

export function randomHex(byteLength: number): string {
  return bytesToHex(randomBytes(byteLength));
}
