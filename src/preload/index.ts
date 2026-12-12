import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";
import { IpcChannel, type DesktopApi } from "@shared/ipc";

/**
 * The only surface the renderer can use to reach the operating system.
 * It is deliberately narrow: saving files, clipboard, and full-screen control.
 */
const api: DesktopApi = {
  saveFile: (request) => ipcRenderer.invoke(IpcChannel.SaveFile, request),
  toggleFullScreen: () => ipcRenderer.invoke(IpcChannel.ToggleFullScreen),
  isFullScreen: () => ipcRenderer.invoke(IpcChannel.GetFullScreen),
  onFullScreenChange: (listener) => {
    const handler = (_event: IpcRendererEvent, value: boolean) => listener(value);
    ipcRenderer.on(IpcChannel.FullScreenChanged, handler);
    return () => ipcRenderer.removeListener(IpcChannel.FullScreenChanged, handler);
  },
  copyText: (text) => ipcRenderer.invoke(IpcChannel.CopyText, text),
};

contextBridge.exposeInMainWorld("desktop", api);
