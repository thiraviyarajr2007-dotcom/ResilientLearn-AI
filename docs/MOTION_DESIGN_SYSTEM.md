# ResilientLearn AI — Motion Design System

- **Principles:** Motion is used only to clarify state, continuity, and immediate tactile response (pointer-down feedback on buttons and cards, interruptible flashcard reveal, and native dialog entrance). Decorative loops, parallax tilt, and cursor-pulling effects are excluded.
- **Tokens (`src/styles/motion.ts`):**
  - `MOTION_DURATIONS`: `instant: 0.08s`, `fast: 0.16s`, `normal: 0.24s`, `slow: 0.36s`.
  - `MOTION_EASINGS`: `standard` (`[0.22, 1, 0.36, 1]`), `exit` (`[0.4, 0, 1, 1]`), `springGentle` (`type: 'spring', bounce: 0, duration: 0.35`), `springSnappy` (`type: 'spring', bounce: 0, duration: 0.24`), and `springMomentum` (`type: 'spring', bounce: 0.2, duration: 0.35`).
- **Reduced Motion (`prefers-reduced-motion: reduce` & `[data-reduced-motion='true']`):**
  - Eliminates transform/vestibular motion and keyframe loops while preserving brief `140ms` opacity/color state feedback (`getMotionDuration` collapses JS motion durations to `0.01s`).
  - `S14FlashcardWorkspacePage` switches from spring `rotateX`/`scale` reveal to an opacity-only cross-fade.
- **Reduced Transparency & High Contrast:**
  - `prefers-reduced-transparency: reduce` raises `--rl-overlay-surface` to solid `var(--rl-surface)` and disables `backdrop-filter` blur on sticky headers and dialog backdrops.
  - `prefers-contrast: more` and `[data-high-contrast='true']` strengthen structural borders (`--rl-border-default` → `var(--rl-border-strong)`).
- **Adaptive Quality (`src/hooks/useAdaptiveQuality.ts`):** Tracks reduced-motion preference, page visibility, WebGL capability, and hardware concurrency tier.
