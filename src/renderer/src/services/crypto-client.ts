import { CryptoError } from "../core/errors";
import type { CipherParams } from "../core/cipher";
import type { CipherOp, WorkerRequest, WorkerResponse } from "./crypto-protocol";

/**
 * Promise-based facade over the crypto Web Worker.
 * The worker is created lazily and reused for the lifetime of the window.
 */
class CryptoClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, { resolve: (r: CipherOutput) => void; reject: (e: Error) => void }>();

  private getWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL("../workers/crypto.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data;
      const entry = this.pending.get(msg.id);
      if (!entry) return;
      this.pending.delete(msg.id);
      if (msg.ok) entry.resolve({ data: msg.data, tag: msg.tag });
      else entry.reject(new CryptoError(msg.code, msg.message));
    };
    worker.onerror = (event) => {
      const error = new CryptoError("UNKNOWN", event.message || "خطأ داخلي في محرك التشفير.");
      this.pending.forEach((p) => p.reject(error));
      this.pending.clear();
      worker.terminate();
      this.worker = null;
    };
    this.worker = worker;
    return worker;
  }

  /** The input buffer is transferred to the worker and must not be reused by the caller. */
  run(op: CipherOp, data: Uint8Array, params: CipherParams): Promise<CipherOutput> {
    const id = this.nextId++;
    const request: WorkerRequest = { id, op, data, params };
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.getWorker().postMessage(request, [data.buffer as ArrayBuffer]);
    });
  }
}

export interface CipherOutput {
  data: Uint8Array;
  tag?: string;
}

export const cryptoClient = new CryptoClient();
