import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { app, screen, type BrowserWindow, type Rectangle } from "electron";

/** Window geometry remembered between launches (stored in the user's AppData folder). */
interface WindowState {
  bounds?: Rectangle;
  maximized: boolean;
}

const DEFAULT_STATE: WindowState = { maximized: true };
const stateFile = (): string => join(app.getPath("userData"), "window-state.json");

/** True when at least part of the rectangle is on a connected monitor. */
function isVisible(bounds: Rectangle): boolean {
  return screen
    .getAllDisplays()
    .some(
      ({ workArea: a }) =>
        bounds.x < a.x + a.width && bounds.x + bounds.width > a.x && bounds.y < a.y + a.height && bounds.y + bounds.height > a.y,
    );
}

export function loadWindowState(): WindowState {
  try {
    const raw = JSON.parse(readFileSync(stateFile(), "utf8")) as Partial<WindowState>;
    const bounds = raw.bounds && isVisible(raw.bounds) ? raw.bounds : undefined;
    return { bounds, maximized: raw.maximized ?? true };
  } catch {
    return DEFAULT_STATE;
  }
}

/** Saves size/position/maximised state when the window closes. */
export function trackWindowState(win: BrowserWindow): void {
  win.on("close", () => {
    const state: WindowState = {
      bounds: win.isMaximized() || win.isFullScreen() ? win.getNormalBounds() : win.getBounds(),
      maximized: win.isMaximized() || win.isFullScreen(),
    };
    try {
      writeFileSync(stateFile(), JSON.stringify(state));
    } catch {
      /* not critical */
    }
  });
}
