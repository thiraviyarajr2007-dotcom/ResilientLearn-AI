/**
 * Shared Motion Tokens & Adaptive Easing Curves
 * Aligned with ResilientLearn AI ROUND_EIGHT + Reduced Motion accessibility.
 */

export const MOTION_DURATIONS = {
  instant: 0.08,
  fast: 0.16,
  normal: 0.24,
  slow: 0.38,
} as const;

export const MOTION_EASINGS = {
  standard: [0.22, 1, 0.36, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  springGentle: { type: 'spring' as const, stiffness: 280, damping: 26 },
  springSnappy: { type: 'spring' as const, stiffness: 420, damping: 32 },
};

export function getMotionDuration(base: number, reducedMotion: boolean): number {
  return reducedMotion ? 0.01 : base;
}
