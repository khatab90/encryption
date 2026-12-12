import type { ImageType } from "@/core/file-type";

export const ENCRYPTED_EXTENSION = "enc";

/** photo.jpg -> photo.jpg.enc */
export function encryptedFileName(original: string): string {
  return `${original}.${ENCRYPTED_EXTENSION}`;
}

/**
 * Restores the original name of an encrypted file:
 *   report.pdf.enc -> report.pdf
 *   encrypted_report.pdf (older versions of the app) -> report.pdf
 */
export function decryptedFileName(encrypted: string): string {
  let name = encrypted;
  if (name.toLowerCase().endsWith(`.${ENCRYPTED_EXTENSION}`)) name = name.slice(0, -(ENCRYPTED_EXTENSION.length + 1));
  if (name.startsWith("encrypted_")) name = name.slice("encrypted_".length);
  return name || "decrypted_file";
}

/** Same as decryptedFileName but guarantees the extension matches the detected image format. */
export function decryptedImageName(encrypted: string, type: ImageType): string {
  const base = decryptedFileName(encrypted).replace(/\.[^.]+$/, "") || "decrypted_image";
  return `${base}.${type.extension}`;
}
