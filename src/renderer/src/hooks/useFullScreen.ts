import { useCallback, useEffect, useState } from "react";

/** Full-screen state of the window, kept in sync with F11 and the toolbar button. */
export function useFullScreen() {
  const [isFullScreen, setIsFullScreen] = useState(false);

  useEffect(() => {
    let active = true;
    void window.desktop.isFullScreen().then((value) => active && setIsFullScreen(value));
    const unsubscribe = window.desktop.onFullScreenChange(setIsFullScreen);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const toggle = useCallback(() => {
    void window.desktop.toggleFullScreen().then(setIsFullScreen);
  }, []);

  return { isFullScreen, toggle };
}
