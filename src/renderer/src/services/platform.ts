import type { FileFilter, SaveFileResult } from "@shared/ipc";

/**
 * Thin adapter around the preload bridge (window.desktop) and browser APIs that
 * the rest of the UI uses. Keeping it in one place makes the UI independent of Electron.
 */
export async function saveBytes(defaultName: string, data: Uint8Array, filters?: FileFilter[]): Promise<SaveFileResult> {
  return window.desktop.saveFile({ defaultName, data, filters });
}

export async function saveText(defaultName: string, text: string, filters?: FileFilter[]): Promise<SaveFileResult> {
  return saveBytes(defaultName, new TextEncoder().encode(text), filters);
}

export async function copyText(text: string): Promise<void> {
  await window.desktop.copyText(text);
}

/** Reads a File chosen via <input type="file"> or drag-and-drop into memory. */
export async function readFileBytes(file: File): Promise<Uint8Array> {
  return new Uint8Array(await file.arrayBuffer());
}
