import { normalizeHex } from "@/core/encoding";

/**
 * Session file (.json) holding the parameters needed to decrypt later.
 * Field names match files exported by earlier versions of the app.
 */
export interface SessionData {
  algorithm: "ChaCha20-Poly1305";
  encryptionKey: string;
  nonce: string;
  authTag: string;
  associatedData: string;
  operationMode: string;
  activeTab: string;
  fileName?: string;
  timestamp: string;
}

export function buildSession(data: Omit<SessionData, "algorithm" | "timestamp">): SessionData {
  return { algorithm: "ChaCha20-Poly1305", ...data, timestamp: new Date().toISOString() };
}

export interface ImportedSession {
  key: string;
  nonce: string;
  tag: string;
  associatedData: string;
}

/** Parses a session file; tolerant of missing optional fields, strict about types. */
export function parseSession(json: string): ImportedSession {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new Error("ملف الجلسة ليس JSON صالحاً.");
  }
  if (!raw || typeof raw !== "object") throw new Error("ملف الجلسة غير صالح.");
  const r = raw as Record<string, unknown>;
  const str = (v: unknown): string => (typeof v === "string" ? v : "");
  const session: ImportedSession = {
    key: normalizeHex(str(r.encryptionKey ?? r.key)),
    nonce: normalizeHex(str(r.nonce)),
    tag: normalizeHex(str(r.authTag ?? r.tag)),
    associatedData: str(r.associatedData),
  };
  if (!session.key && !session.nonce && !session.tag) {
    throw new Error("ملف الجلسة لا يحتوي على مفتاح أو Nonce أو Tag.");
  }
  return session;
}
