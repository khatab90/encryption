import { bytesToHex, utf8ToBytes } from "./encoding";
import { KEY_BYTES } from "./params";

export const PBKDF2_ITERATIONS = 100_000;

/** Derives a 256-bit key from a password with PBKDF2-HMAC-SHA256 (Web Crypto). */
export async function deriveKeyFromPassword(password: string, salt: string, iterations = PBKDF2_ITERATIONS): Promise<string> {
  const material = await crypto.subtle.importKey("raw", utf8ToBytes(password), { name: "PBKDF2" }, false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: utf8ToBytes(salt), iterations, hash: "SHA-256" },
    material,
    KEY_BYTES * 8,
  );
  return bytesToHex(new Uint8Array(bits));
}
