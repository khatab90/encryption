/**
 * IPC contract shared by the main process, the preload bridge and the renderer.
 * Every channel name and payload type lives here so the three layers can never drift apart.
 */

export const IpcChannel = {
  SaveFile: "file:save",
  ToggleFullScreen: "window:toggle-fullscreen",
  GetFullScreen: "window:get-fullscreen",
  FullScreenChanged: "window:fullscreen-changed",
  CopyText: "clipboard:write-text",
} as const;

export interface FileFilter {
  name: string;
  extensions: string[];
}

export interface SaveFileRequest {
  /** Suggested file name shown in the Windows "Save As" dialog. */
  defaultName: string;
  /** Raw bytes to write. */
  data: Uint8Array;
  filters?: FileFilter[];
}

export type SaveFileResult = { status: "saved"; path: string } | { status: "cancelled" } | { status: "error"; message: string };

/** API exposed to the renderer as `window.desktop`. */
export interface DesktopApi {
  saveFile(request: SaveFileRequest): Promise<SaveFileResult>;
  toggleFullScreen(): Promise<boolean>;
  isFullScreen(): Promise<boolean>;
  /** Subscribes to full-screen changes; returns an unsubscribe function. */
  onFullScreenChange(listener: (isFullScreen: boolean) => void): () => void;
  copyText(text: string): Promise<void>;
}
