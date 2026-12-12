/// <reference lib="webworker" />
/**
 * Runs ChaCha20-Poly1305 off the UI thread so large files never freeze the window.
 */
import { decryptBytes, encryptBytes, type CipherParams } from "../core/cipher";
import { CryptoError } from "../core/errors";
import type { WorkerRequest, WorkerResponse } from "../services/crypto-protocol";

declare const self: DedicatedWorkerGlobalScope;

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, op, data, params } = event.data;
  try {
    const p: CipherParams = params;
    if (op === "encrypt") {
      const result = encryptBytes(data, p);
      post({ id, ok: true, data: result.data, tag: result.tag }, [result.data.buffer as ArrayBuffer]);
    } else {
      const plain = decryptBytes(data, p);
      post({ id, ok: true, data: plain }, [plain.buffer as ArrayBuffer]);
    }
  } catch (error) {
    post({
      id,
      ok: false,
      code: error instanceof CryptoError ? error.code : "UNKNOWN",
      message: error instanceof Error ? error.message : String(error),
    });
  }
};

function post(message: WorkerResponse, transfer: Transferable[] = []): void {
  self.postMessage(message, transfer);
}
