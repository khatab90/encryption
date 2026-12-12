export type OperationMode = "encrypt" | "decrypt";
export type DataKind = "text" | "image" | "file";

/** A file picked by the user (image tab or file tab). */
export interface SelectedInput {
  file: File;
  /** Object URL for previewing real images; null for encrypted data or other files. */
  previewUrl: string | null;
}

/** Immutable snapshot of a finished operation, shown in the result dialog. */
export interface CipherResult {
  mode: OperationMode;
  kind: DataKind;
  /** Hex ciphertext (text encryption) or decrypted plain text. */
  text?: string;
  /** Output bytes for image / file operations. */
  bytes?: Uint8Array;
  fileName?: string;
  /** Object URL of a decrypted image for preview. */
  imageUrl?: string;
  /** Tag produced by encryption. */
  tag?: string;
  key: string;
  nonce: string;
  associatedData: string;
}
