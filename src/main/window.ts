import { join } from "node:path";
import { BrowserWindow, screen, shell } from "electron";
import { IpcChannel } from "@shared/ipc";
import { loadWindowState, trackWindowState } from "./window-state";

const isDev = !!process.env["ELECTRON_RENDERER_URL"];

/**
 * Creates the single application window with a hardened security profile:
 * context isolation, sandboxed renderer, no Node integration, no navigation
 * away from the bundled UI and no extra windows.
 */
export function createMainWindow(): BrowserWindow {
  const state = loadWindowState();

  // A window that will be maximised is created at the work-area size straight away,
  // so maximize() does not trigger a second layout pass while the UI is fading in.
  const display = state.bounds ? screen.getDisplayMatching(state.bounds) : screen.getPrimaryDisplay();
  const initial = state.maximized ? display.workArea : state.bounds;

  const win = new BrowserWindow({
    width: initial?.width ?? 1360,
    height: initial?.height ?? 860,
    x: initial?.x,
    y: initial?.y,
    minWidth: 960,
    minHeight: 560,
    show: false,
    center: !initial,
    autoHideMenuBar: true,
    backgroundColor: "#eef2ff",
    title: "ChaCha20-Poly1305 Encryption System",
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      spellcheck: false,
      devTools: isDev,
    },
  });

  trackWindowState(win);

  win.once("ready-to-show", () => {
    if (state.maximized) win.maximize();
    win.show();
  });

  // F11 toggles full screen (there is no menu bar to provide the accelerator).
  win.webContents.on("before-input-event", (event, input) => {
    if (input.type === "keyDown" && input.key === "F11" && !input.alt && !input.control && !input.meta) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });
  const notifyFullScreen = () => win.webContents.send(IpcChannel.FullScreenChanged, win.isFullScreen());
  win.on("enter-full-screen", notifyFullScreen);
  win.on("leave-full-screen", notifyFullScreen);

  // Block any attempt to open new windows; external http(s) links go to the default browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
    return { action: "deny" };
  });

  // The UI is a single page: never allow it to navigate somewhere else.
  win.webContents.on("will-navigate", (event, url) => {
    if (isDev && url.startsWith(process.env["ELECTRON_RENDERER_URL"]!)) return;
    event.preventDefault();
  });

  if (isDev) {
    void win.loadURL(process.env["ELECTRON_RENDERER_URL"]!);
  } else {
    void win.loadFile(join(__dirname, "../renderer/index.html"));
  }

  return win;
}
