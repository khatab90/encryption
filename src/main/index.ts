import { app, BrowserWindow, Menu } from "electron";
import { createMainWindow } from "./window";
import { registerIpcHandlers } from "./ipc";

// Windows taskbar grouping and notifications use this id.
app.setAppUserModelId("iq.edu.uomustansiriyah.chacha20");

// Only one running instance: a second launch focuses the existing window.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let mainWindow: BrowserWindow | null = null;

  app.on("second-instance", () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    registerIpcHandlers();
    mainWindow = createMainWindow();
    mainWindow.on("closed", () => {
      mainWindow = null;
    });
  });

  app.on("window-all-closed", () => app.quit());
}
