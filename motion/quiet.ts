import { useReducedMotion } from 'motion/react'
import type { Transition, Variants } from 'motion/react'

// Generated from style-kit/styles/quiet.json. The desk's motion,           turned down: same blur-fade entrance,           softer blur,           springs that settle without bouncing.
/** things settling: almost no overshoot */
export const DROP: Transition = { type: 'spring', stiffness: 380, damping: 34, mass: 0.9 }
/** drag release */
export const RELEASE: Transition = { type: 'spring', stiffness: 600, damping: 40 }
/** the pencil sliding down the line */
export const PENCIL: Transition = { type: 'spring', stiffness: 220, damping: 30, mass: 1 }

// The default entrance: blur 6 → 0, opacity 0 → 1, y +6 → 0, ~500 ms
export const BLUR_FADE: Variants = {
  hidden: { opacity: 0, filter: 'blur(6px)', y: 6 },
  shown: (delay: number = 0) => ({
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number], delay },
  }),
}

export const STAGGER = 0.06

/** milliseconds */
export const DUR = { press: 120, release: 160, fast: 150, base: 200, move: 240, surface: 360 } as const

export const EASE = {
  out: [0.23, 1, 0.32, 1] as [number, number, number, number],
  inOut: [0.77, 0, 0.175, 1] as [number, number, number, number],
  drawer: [0.32, 0.72, 0, 1] as [number, number, number, number],
}

/** a hand speeding up: slow start, quick finish */
export const PEN_EASE = [0.55, 0, 0.85, 0.6] as const

export function useCalm() {
  return useReducedMotion() ?? false
}
