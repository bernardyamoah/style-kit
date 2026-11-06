import { WebHaptics } from 'web-haptics'

// Small taps on phones (web-haptics: the Vibration API on Android, the
// switch-control haptic on iOS 18+). Touch screens only, and only after the
// first tap, so a mouse never sets anything up.

type Kind = 'tap' | 'flip' | 'drop' | 'step' | 'done'

const PATTERNS: Record<Kind, Parameters<WebHaptics['trigger']>[0]> = {
  tap: [{ duration: 12, intensity: 0.4 }],
  flip: [{ duration: 18, intensity: 0.5 }, { delay: 60, duration: 12, intensity: 0.3 }],
  drop: 'nudge',
  step: [{ duration: 10, intensity: 0.35 }],
  done: 'success',
}

let haptics: WebHaptics | null = null

export function haptic(kind: Kind) {
  if (typeof window === 'undefined' || !window.matchMedia('(pointer: coarse)').matches) return
  try {
    haptics ??= new WebHaptics()
    void haptics.trigger(PATTERNS[kind])
  } catch {
    // no haptics here; the page works the same without them
  }
}
