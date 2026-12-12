import { CryptoError } from "./errors";
import { bytesToHex, randomBytes } from "./encoding";
import { KEY_HEX_LENGTH } from "./params";

/**
 * Finite-field Diffie-Hellman over 256-bit numbers.
 *   Y = a^X mod p   (public value sent to the other side)
 *   K = Y'^X mod p  (shared secret, identical on both sides)
 *
 * Generated parameters use a *safe prime* p = 2q + 1 (q prime), so a generator
 * can be verified cheaply: a is a generator iff a^2 != 1 and a^q != 1 (mod p).
 */

/** 256-bit safe primes, generated with `openssl prime -generate -safe -bits 256`. */
const SAFE_PRIMES_256 = [
  "ee11aa6371adb3adec66e71fae51fa677501207cb35d1dc30492be22d92cf5a7",
  "d47a4cf9c06fc2c780ec8961431a8a2b2e36ccda0e1890d7e1393940797fd06b",
  "ef90e1add3ec16d341190521d3da416cc3f14ff42aaff595e95029f5e594daa7",
  "c5b2ec7b852f8e3e8bc6bc003c1e28eb0b25cad8c36e95445732d7614e5d0f97",
  "c2cbd0fb28fc34090a781118ab7cf374ec994b09a20f325d1c829994b7bf63d7",
  "f93c0890f1dae0a6f571e3e427799fcdfe5d28650f2dec0f356e7f6be6e5324b",
  "deef4f1e4f7a6463dbb26e00f4efbcd765cacaf18e2143a9c32362d54331173b",
  "e98f62c607fe5b388c6d2e792abd3a71bc23cc26f1032be2957fe7415dd337fb",
] as const;

export function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;
  let result = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

export const hexToBigInt = (hex: string): bigint => BigInt("0x" + (hex || "0"));
export const bigIntToHex = (n: bigint, length = KEY_HEX_LENGTH): string => n.toString(16).padStart(length, "0");

function randomBigIntBelow(limit: bigint): bigint {
  const byteLength = Math.ceil(limit.toString(16).length / 2);
  for (;;) {
    const candidate = hexToBigInt(bytesToHex(randomBytes(byteLength)));
    if (candidate < limit) return candidate;
  }
}

/** Miller-Rabin probabilistic primality test (error probability < 4^-rounds). */
export function isProbablePrime(n: bigint, rounds = 24): boolean {
  if (n < 2n) return false;
  for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let r = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    r++;
  }
  witness: for (let i = 0; i < rounds; i++) {
    const a = 2n + randomBigIntBelow(n - 3n);
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let j = 1; j < r; j++) {
      x = (x * x) % n;
      if (x === n - 1n) continue witness;
    }
    return false;
  }
  return true;
}

/** Picks one of the bundled 256-bit safe primes. */
export function generatePrime(): string {
  return SAFE_PRIMES_256[randomBytes(1)[0] % SAFE_PRIMES_256.length];
}

/** Returns a generator of Z*_p when p is a safe prime, otherwise a random base in [2, p-2]. */
export function generateBase(pHex: string): string {
  const p = hexToBigInt(pHex);
  if (p < 5n) throw new CryptoError("DH_INVALID", "أدخل قيمة p صالحة أولاً.");
  const q = (p - 1n) / 2n;
  const safe = isProbablePrime(p) && isProbablePrime(q);
  for (;;) {
    const a = 2n + randomBigIntBelow(p - 3n);
    if (!safe || (modPow(a, 2n, p) !== 1n && modPow(a, q, p) !== 1n)) return bigIntToHex(a);
  }
}

/** Private exponent X in [2, p-2]. */
export function generatePrivateKey(pHex?: string): string {
  const p = pHex ? hexToBigInt(pHex) : 0n;
  if (p > 4n) return bigIntToHex(2n + randomBigIntBelow(p - 3n));
  return bytesToHex(randomBytes(32));
}

export interface DhParams {
  p: string;
  a: string;
  x: string;
}

/** Validates the domain parameters and the private key; returns their BigInt forms. */
export function validateParams({ p, a, x }: DhParams): { p: bigint; a: bigint; x: bigint } {
  const P = hexToBigInt(p);
  const A = hexToBigInt(a);
  const X = hexToBigInt(x);
  if (P < 5n || !isProbablePrime(P)) {
    throw new CryptoError("DH_INVALID", "قيمة p يجب أن تكون عدداً أولياً (استخدم زر التوليد).");
  }
  if (A < 2n || A > P - 2n) throw new CryptoError("DH_INVALID", "قيمة a يجب أن تكون بين 2 و p−2.");
  if (X < 2n || X > P - 2n) throw new CryptoError("DH_INVALID", "المفتاح السري X يجب أن يكون بين 2 و p−2.");
  return { p: P, a: A, x: X };
}

/** Y = a^X mod p */
export function computePublicKey(params: DhParams): string {
  const { p, a, x } = validateParams(params);
  return bigIntToHex(modPow(a, x, p));
}

/** K = Y'^X mod p, returned as a 64-hex-char (32-byte) ChaCha20 key. */
export function computeSharedKey(params: DhParams, receivedPublicHex: string): string {
  const { p, x } = validateParams(params);
  const yr = hexToBigInt(receivedPublicHex);
  if (yr < 2n || yr > p - 2n) {
    throw new CryptoError("DH_INVALID", "المفتاح العام المستلَم Y′ غير صالح (يجب أن يكون بين 2 و p−2).");
  }
  return bigIntToHex(modPow(yr, x, p));
}
