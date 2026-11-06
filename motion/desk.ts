import { useReducedMotion } from 'motion/react'
import type { Transition, Variants } from 'motion/react'

// Generated from style-kit/styles/desk.json. Objects with weight. Things press down onto their shadow,               land with a little bounce,               and get out of the way fast.
/** things landing: a light overshoot, no wobble after */
export const DROP: Transition = { type: 'spring', stiffness: 420, damping: 28, mass: 0.9 }
/** drag release */
export const RELEASE: Transition = { type: 'spring', stiffness: 600, damping: 32 }
/** the pencil sliding down the line */
export const PENCIL: Transition = { type: 'spring', stiffness: 220, damping: 30, mass: 1 }

// The default entrance: blur 10 → 0, opacity 0 → 1, y +8 → 0, ~600 ms
export const BLUR_FADE: Variants = {
  hidden: { opacity: 0, filter: 'blur(10px)', y: 8 },
  shown: (delay: number = 0) => ({
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number], delay },
  }),
}

export const STAGGER = 0.07

/** milliseconds */
export const DUR = { press: 120, release: 160, fast: 150, base: 200, move: 240, surface: 360 } as const

export const EASE = {
  out: [0.23, 1, 0.32, 1] as [number, number, number, number],
  inOut: [0.77, 0, 0.175, 1] as [number, number, number, number],
  drawer: [0.32, 0.72, 0, 1] as [number, number, number, number],
  pop: [0.34, 1.56, 0.64, 1] as [number, number, number, number],
}

/** a hand speeding up: slow start, quick finish */
export const PEN_EASE = [0.55, 0, 0.85, 0.6] as const

export function useCalm() {
  return useReducedMotion() ?? false
}
