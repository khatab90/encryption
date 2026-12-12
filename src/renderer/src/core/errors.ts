/**
 * Domain errors for the cryptographic core. Each error carries a stable code
 * so the UI can decide how to present it, plus a ready-to-show Arabic message.
 */
export type CryptoErrorCode =
  | "KEY_REQUIRED"
  | "KEY_FORMAT"
  | "KEY_LENGTH"
  | "NONCE_REQUIRED"
  | "NONCE_FORMAT"
  | "NONCE_LENGTH"
  | "TAG_REQUIRED"
  | "TAG_FORMAT"
  | "TAG_LENGTH"
  | "INPUT_EMPTY"
  | "CIPHERTEXT_FORMAT"
  | "AUTH_FAILED"
  | "NOT_AN_IMAGE"
  | "FILE_TOO_LARGE"
  | "FILE_READ"
  | "UTF8_INVALID"
  | "DH_INVALID"
  | "UNKNOWN";

export class CryptoError extends Error {
  readonly code: CryptoErrorCode;

  constructor(code: CryptoErrorCode, message: string) {
    super(message);
    this.name = "CryptoError";
    this.code = code;
  }
}

export function toErrorMessage(error: unknown, fallback = "فشلت العملية"): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
