import type { Transition } from "motion/react";

/**
 * Motion presets shared across the app.
 *
 * Guidelines that keep the UI smooth and easy on the eyes:
 *  • only `transform` and `opacity` are animated (GPU-composited, no repaint);
 *  • springs are critically-damped-ish — they settle without wobbling;
 *  • looping effects live in CSS (see styles/index.css) so they cost no JS per frame;
 *  • buttons never move: hover/press feedback is colour only (see styles/index.css).
 */
export const spring = (stiffness = 260, damping = 26, delay = 0): Transition => ({ type: "spring", stiffness, damping, delay });

/** Soft ease-out curve for fades and slides. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Nothing animates while the window opens. This flag flips once the first frames
 * are on screen; components pass `afterLaunch(...)` as their `initial` so they
 * animate when they appear later (a file is cleared, a mode is switched, …) but
 * are simply present at launch.
 */
let launched = false;
export function markLaunched(): void {
  requestAnimationFrame(() => requestAnimationFrame(() => (launched = true)));
}
export const afterLaunch = <T>(initial: T): T | false => (launched ? initial : false);

/** Switching between encryption and decryption ─────────────────────── */

/** Coloured panel headers drop in from above. */
export const modeHeader = {
  initial: { opacity: 0, y: -18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 12, transition: { duration: 0.15 } },
  transition: spring(300, 24),
} as const;

/** The text area slides in from the side of the newly chosen mode. */
export const modeSlide = (isEncrypt: boolean) =>
  ({
    initial: { opacity: 0, x: isEncrypt ? -30 : 30 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: isEncrypt ? 30 : -30, transition: { duration: 0.15 } },
    transition: spring(280, 26),
  }) as const;

/** The settings card crossfades with a slight zoom. */
export const modeContent = {
  initial: { opacity: 0, scale: 0.97 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.15 } },
  transition: { duration: 0.25, ease: "easeOut" },
} as const;

/** Settings fields enter one after another (only after a mode switch, never at launch). */
export const fieldEnter = (delay: number) => ({
  initial: { x: 50, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  transition: spring(260, 28, delay),
});

/** Gentle fade for elements that appear (selected file, result rows, …). */
export const APPEAR: Transition = { duration: 0.25, ease: EASE_OUT };

/** APPEAR with an optional delay, for short staggers inside dialogs. */
export const appear = (delay = 0): Transition => ({ ...APPEAR, delay });

/** A lively but non-bouncy spring for small elements that pop in. */
export const POP = spring(340, 26);

/** Icon swapping inside a button: a quick, calm crossfade with a slight turn. */
export const iconSpin = {
  initial: { opacity: 0, rotate: -45, scale: 0.85 },
  animate: { opacity: 1, rotate: 0, scale: 1 },
  exit: { opacity: 0, rotate: 45, scale: 0.85 },
  transition: { duration: 0.18, ease: EASE_OUT },
} as const;
