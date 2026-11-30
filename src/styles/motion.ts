/**
 * Shared Motion Tokens & Adaptive Easing Curves
 * Aligned with Apple Design principles (critically damped springs, restrained feedback)
 * and Reduced Motion accessibility.
 */

export const MOTION_DURATIONS = {
  instant: 0.08,
  fast: 0.16,
  normal: 0.24,
  slow: 0.36,
} as const;

export const MOTION_EASINGS = {
  standard: [0.22, 1, 0.36, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  /** Critically damped default UI spring (no overshoot) */
  springGentle: { type: 'spring' as const, bounce: 0, duration: 0.35 },
  /** Snappy interactive spring for direct controls */
  springSnappy: { type: 'spring' as const, bounce: 0, duration: 0.24 },
  /** Momentum spring (reserved for flick/release interactions) */
  springMomentum: { type: 'spring' as const, bounce: 0.2, duration: 0.35 },
};

export function getMotionDuration(base: number, reducedMotion: boolean): number {
  return reducedMotion ? 0.01 : base;
}
