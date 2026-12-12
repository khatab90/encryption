import { ChaCha20Poly1305 } from "@stablelib/chacha20poly1305";
import { CryptoError } from "./errors";
import { TAG_BYTES } from "./params";

export interface SealResult {
  ciphertext: Uint8Array;
  tag: Uint8Array;
}

/**
 * ChaCha20-Poly1305 encryption (RFC 8439). The library returns ciphertext||tag;
 * the application keeps the 16-byte tag separate so it can be shared on its own.
 */
export function seal(key: Uint8Array, nonce: Uint8Array, plaintext: Uint8Array, associatedData?: Uint8Array): SealResult {
  const aead = new ChaCha20Poly1305(key);
  try {
    const sealed = aead.seal(nonce, plaintext, associatedData);
    return {
      // A view (no copy) keeps memory usage low for large files.
      ciphertext: sealed.subarray(0, sealed.length - TAG_BYTES),
      tag: sealed.slice(sealed.length - TAG_BYTES),
    };
  } finally {
    aead.clean();
  }
}

/** Verifies the tag and decrypts. Throws AUTH_FAILED if anything was tampered with. */
export function open(
  key: Uint8Array,
  nonce: Uint8Array,
  ciphertext: Uint8Array,
  tag: Uint8Array,
  associatedData?: Uint8Array,
): Uint8Array {
  const combined = new Uint8Array(ciphertext.length + tag.length);
  combined.set(ciphertext);
  combined.set(tag, ciphertext.length);

  const aead = new ChaCha20Poly1305(key);
  try {
    const plaintext = aead.open(nonce, combined, associatedData);
    if (!plaintext) {
      throw new CryptoError(
        "AUTH_FAILED",
        "فشل التحقق من الأمان! إما أن المفتاح أو الـ Nonce أو البيانات المرتبطة خطأ، أو أن البيانات/التاج تم التلاعب بها.",
      );
    }
    return plaintext;
  } finally {
    aead.clean();
  }
}
