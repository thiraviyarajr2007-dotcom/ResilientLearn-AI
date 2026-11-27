# ResilientLearn AI — Motion Design System

- **Tokens (`src/styles/motion.ts`):** `MOTION_DURATIONS` (`instant: 0.08s`, `fast: 0.16s`, `normal: 0.24s`, `slow: 0.38s`) and `MOTION_EASINGS` (`standard`, `exit`, `springGentle`, `springSnappy`).
- **Reduced Motion:** `getMotionDuration` collapses transitions to `0.01s`; `S01`, `S05`, `S13`, and `S15` explicitly disable `Magnet`, `ClickSpark`, `RotatingText`, `TrueFocus`, and `ElectricBorder` when `reducedMotion` is enabled.
- **Adaptive Quality (`src/hooks/useAdaptiveQuality.ts`):** Suspends pointer-tilt animations in background tabs and scales down on low-core devices.
