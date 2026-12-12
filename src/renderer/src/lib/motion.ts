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

/** Crossfade used when switching between encryption and decryption. */
export const MODE_FADE: Transition = { duration: 0.18, ease: EASE_OUT };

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
