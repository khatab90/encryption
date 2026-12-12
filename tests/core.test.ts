import { describe, expect, it } from "vitest";
import { decryptBytes, encryptBytes } from "@/core/cipher";
import { bytesToHex, bytesToUtf8, hexToBytes, utf8ToBytes } from "@/core/encoding";
import { CryptoError } from "@/core/errors";
import { detectImageType } from "@/core/file-type";
import { deriveKeyFromPassword } from "@/core/kdf";
import { generateKey, generateNonce, parseParam } from "@/core/params";
import {
  computePublicKey,
  computeSharedKey,
  generateBase,
  generatePrime,
  generatePrivateKey,
  hexToBigInt,
  isProbablePrime,
  modPow,
} from "@/core/diffie-hellman";
import { decryptedFileName, decryptedImageName, encryptedFileName } from "@/features/cipher/file-naming";
import { parseSession } from "@/features/session/session-file";

/** RFC 8439 §2.8.2 — AEAD_CHACHA20_POLY1305 test vector. */
const RFC = {
  key: "808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f",
  nonce: "070000004041424344454647",
  aadHex: "50515253c0c1c2c3c4c5c6c7",
  plaintext: "Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it.",
  ciphertext:
    "d31a8d34648e60db7b86afbc53ef7ec2a4aded51296e08fea9e2b5a736ee62d63dbea45e8ca9671282fafb69da92728b1a71de0a9e060b2905d6a5b67ecd3b3692ddbd7f2d778b8c9803aee328091b58fab324e4fad675945585808b4831d7bc3ff4def08e4b7a9de576d26586cec64b6116",
  tag: "1ae10b594f09e26a7e902ecbd0600691",
};

describe("ChaCha20-Poly1305 core", () => {
  it("produces the RFC ciphertext and tag via the AEAD primitive", async () => {
    const { seal } = await import("@/core/aead");
    const out = seal(hexToBytes(RFC.key), hexToBytes(RFC.nonce), utf8ToBytes(RFC.plaintext), hexToBytes(RFC.aadHex));
    expect(bytesToHex(out.ciphertext)).toBe(RFC.ciphertext);
    expect(bytesToHex(out.tag)).toBe(RFC.tag);
  });

  it("round-trips text with associated data", () => {
    const params = { key: generateKey(), nonce: generateNonce(), associatedData: "مختبر الشبكات" };
    const enc = encryptBytes(utf8ToBytes("مرحبا ChaCha20 🔐"), params);
    const dec = decryptBytes(enc.data.slice(), { ...params, tag: enc.tag });
    expect(bytesToUtf8(dec)).toBe("مرحبا ChaCha20 🔐");
  });

  it("rejects a tampered ciphertext, wrong tag, wrong AAD and wrong key", () => {
    const params = { key: generateKey(), nonce: generateNonce(), associatedData: "ad" };
    const enc = encryptBytes(utf8ToBytes("secret message"), params);
    const tampered = enc.data.slice();
    tampered[0] ^= 1;
    const cases = [
      () => decryptBytes(tampered, { ...params, tag: enc.tag }),
      () => decryptBytes(enc.data.slice(), { ...params, tag: "0".repeat(32) }),
      () => decryptBytes(enc.data.slice(), { ...params, associatedData: "AD", tag: enc.tag }),
      () => decryptBytes(enc.data.slice(), { ...params, key: generateKey(), tag: enc.tag }),
    ];
    for (const run of cases) {
      expect(run).toThrowError(CryptoError);
      try {
        run();
      } catch (e) {
        expect((e as CryptoError).code).toBe("AUTH_FAILED");
      }
    }
  });

  it("validates parameter lengths and formats", () => {
    expect(() => parseParam("key", "")).toThrow(/مطلوب/);
    expect(() => parseParam("key", "zz".repeat(32))).toThrow(/Hex/);
    expect(() => parseParam("key", "ab".repeat(31))).toThrow(/الطول الحالي: 62/);
    expect(() => parseParam("nonce", "ab".repeat(11))).toThrow(/12 بايت/);
    expect(() => parseParam("tag", "ab".repeat(15))).toThrow(/16 بايت/);
    expect(parseParam("key", " " + "AB".repeat(32) + " ")).toHaveLength(32);
  });

  it("rejects invalid UTF-8 on text decryption", () => {
    expect(() => bytesToUtf8(new Uint8Array([0xff, 0xfe]))).toThrow(/UTF-8/);
  });
});

describe("PBKDF2", () => {
  it("matches the RFC 7914 PBKDF2-HMAC-SHA256 vector (1 iteration)", async () => {
    const key = await deriveKeyFromPassword("passwd", "salt", 1);
    expect(key).toBe("55ac046e56e3089fec1691c22544b605f94185216dde0465e68b9d57c20dacbc");
  });
  it("is deterministic for the same password and salt", async () => {
    expect(await deriveKeyFromPassword("p@ss", "s", 1000)).toBe(await deriveKeyFromPassword("p@ss", "s", 1000));
  });
});

describe("Diffie-Hellman", () => {
  it("modPow and primality basics", () => {
    expect(modPow(4n, 13n, 497n)).toBe(445n);
    expect(isProbablePrime(2n ** 127n - 1n)).toBe(true);
    expect(isProbablePrime(2n ** 128n + 1n)).toBe(false);
  });

  it("bundled primes are safe primes", () => {
    const p = hexToBigInt(generatePrime());
    expect(isProbablePrime(p)).toBe(true);
    expect(isProbablePrime((p - 1n) / 2n)).toBe(true);
  });

  it("both parties derive the same shared key", () => {
    const p = generatePrime();
    const a = generateBase(p);
    const alice = { p, a, x: generatePrivateKey(p) };
    const bob = { p, a, x: generatePrivateKey(p) };
    const kAlice = computeSharedKey(alice, computePublicKey(bob));
    const kBob = computeSharedKey(bob, computePublicKey(alice));
    expect(kAlice).toBe(kBob);
    expect(kAlice).toHaveLength(64);
  });

  it("rejects a non-prime modulus and out-of-range public values", () => {
    expect(() => computePublicKey({ p: "f".repeat(64), a: "02", x: "05" })).toThrow(/أولياً/);
    const p = generatePrime();
    expect(() => computeSharedKey({ p, a: "02", x: "05" }, "01")).toThrow(/Y′/);
  });
});

describe("file handling", () => {
  it("detects image formats by signature", () => {
    expect(detectImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.extension).toBe("png");
    expect(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.extension).toBe("jpg");
    expect(detectImageType(new Uint8Array([1, 2, 3, 4]))).toBeNull();
  });

  it("names encrypted and decrypted files", () => {
    expect(encryptedFileName("report.pdf")).toBe("report.pdf.enc");
    expect(decryptedFileName("report.pdf.enc")).toBe("report.pdf");
    expect(decryptedFileName("encrypted_report.pdf")).toBe("report.pdf");
    expect(decryptedImageName("photo.png.enc", { mime: "image/jpeg", extension: "jpg" })).toBe("photo.jpg");
    expect(decryptedImageName("encrypted_image.png", { mime: "image/png", extension: "png" })).toBe("image.png");
  });

  it("parses session files from old and new versions", () => {
    const s = parseSession(JSON.stringify({ encryptionKey: "AA BB", nonce: "cc", authTag: "dd", associatedData: "x" }));
    expect(s).toEqual({ key: "aabb", nonce: "cc", tag: "dd", associatedData: "x" });
    expect(() => parseSession("not json")).toThrow(/JSON/);
    expect(() => parseSession("{}")).toThrow();
  });
});
