import { writeFile } from "node:fs/promises";
import { BrowserWindow, clipboard, dialog, ipcMain } from "electron";
import { IpcChannel, type SaveFileRequest, type SaveFileResult } from "@shared/ipc";

/** Strips characters that Windows does not allow in file names. */
function sanitizeFileName(name: string): string {
  const cleaned = name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_").trim();
  return cleaned.length > 0 ? cleaned : "output";
}

function isSaveRequest(value: unknown): value is SaveFileRequest {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<SaveFileRequest>;
  return typeof v.defaultName === "string" && v.data instanceof Uint8Array;
}

export function registerIpcHandlers(): void {
  const windowOf = (event: Electron.IpcMainInvokeEvent) => BrowserWindow.fromWebContents(event.sender);

  ipcMain.handle(IpcChannel.ToggleFullScreen, (event) => {
    const win = windowOf(event);
    if (!win) return false;
    const next = !win.isFullScreen();
    win.setFullScreen(next);
    return next;
  });
  ipcMain.handle(IpcChannel.GetFullScreen, (event) => windowOf(event)?.isFullScreen() ?? false);
  ipcMain.handle(IpcChannel.CopyText, (_event, text: unknown) => {
    if (typeof text === "string") clipboard.writeText(text);
  });

  ipcMain.handle(IpcChannel.SaveFile, async (event, request: unknown): Promise<SaveFileResult> => {
    if (!isSaveRequest(request)) {
      return { status: "error", message: "Invalid save request" };
    }

    const owner = BrowserWindow.fromWebContents(event.sender) ?? undefined;
    const options: Electron.SaveDialogOptions = {
      defaultPath: sanitizeFileName(request.defaultName),
      filters: [...(request.filters ?? []), { name: "All Files", extensions: ["*"] }],
    };
    const { canceled, filePath } = owner ? await dialog.showSaveDialog(owner, options) : await dialog.showSaveDialog(options);

    if (canceled || !filePath) return { status: "cancelled" };

    try {
      await writeFile(filePath, request.data);
      return { status: "saved", path: filePath };
    } catch (error) {
      return { status: "error", message: error instanceof Error ? error.message : String(error) };
    }
  });
}
