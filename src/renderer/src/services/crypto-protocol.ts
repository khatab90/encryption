import type { CipherParams } from "../core/cipher";
import type { CryptoErrorCode } from "../core/errors";

export type CipherOp = "encrypt" | "decrypt";

export interface WorkerRequest {
  id: number;
  op: CipherOp;
  data: Uint8Array;
  params: CipherParams;
}

export type WorkerResponse =
  { id: number; ok: true; data: Uint8Array; tag?: string } | { id: number; ok: false; code: CryptoErrorCode; message: string };
