# ResilientLearn AI — Interaction Architecture

## 1. Shared Motion & Adaptive Quality System
- **Motion Tokens (`src/styles/motion.ts`):** Standardized durations (`0.08s`, `0.16s`, `0.24s`, `0.38s`) and easing curves (`[0.22, 1, 0.36, 1]`), with `getMotionDuration` collapsing transitions to `0.01s` when `reducedMotion` is enabled.
- **Adaptive Quality (`src/hooks/useAdaptiveQuality.ts`):** Probes `reducedMotion`, `document.visibilityState` (suspends non-essential pointer/tilt motion in background tabs), `navigator.hardwareConcurrency`, and WebGL capability, classifying the runtime into `high | balanced | low | reduced`.

## 2. Interactive Surfaces
- **Flagship Hybrid Intelligence Core (`src/components/shared/HybridCoreInteractive.tsx` in `S01LandingPage`):** Pointer-responsive SVG/CSS-3D topology connecting On-Device AI, Cloud AI, Source Docs, Knowledge DNA, and Offline Storage, with keyboard-accessible node selection and Online/Offline + Local-Only policy simulation toggles. Clearly labeled **Architecture Simulation**.
- **Interactive DSA Learning Lab (`src/components/shared/AlgorithmLab.tsx` in `S06SubjectWorkspacePage`):** Embedded directly inside the Subject Workspace under the **Interactive DSA Lab** tab.
- **Code Splitting (`src/App.tsx`):** Route-level `React.lazy` + `Suspense` splits all 30 screens + `NotFoundPage` into on-demand chunks.
