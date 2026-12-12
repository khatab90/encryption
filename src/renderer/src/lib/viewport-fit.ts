/**
 * Scales the whole interface to the window so it always fits without scrolling.
 *
 * Every size in the UI is expressed in rem, so changing the root font-size
 * scales layout, text and spacing proportionally. The design is laid out for
 * DESIGN_HEIGHT × DESIGN_WIDTH CSS pixels (the tallest screen: decryption mode);
 * smaller windows (for example a 1080p laptop at 150% scaling ≈ 1280×650 usable)
 * shrink smoothly down to MIN_FONT_PX, larger ones stay at the native 16px.
 */
const BASE_FONT_PX = 16;
const MIN_FONT_PX = 11;
const DESIGN_HEIGHT = 840;
const DESIGN_WIDTH = 1180;

function apply(): void {
  const scale = Math.min(1, window.innerHeight / DESIGN_HEIGHT, window.innerWidth / DESIGN_WIDTH);
  const px = Math.max(MIN_FONT_PX, Math.round(BASE_FONT_PX * scale * 4) / 4);
  document.documentElement.style.fontSize = `${px}px`;
}

export function installViewportFit(): void {
  apply();
  let frame = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(apply);
  });
}
