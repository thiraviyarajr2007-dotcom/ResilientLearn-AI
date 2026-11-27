# ResilientLearn AI — Architecture Refactoring Summary

- **Presentation vs. Domain Separation:** Kept UI components in `src/components/` and `src/pages/`, domain engines in `src/services/`, state & event orchestration in `src/context/AppStateContext.tsx`, and persistence in `src/storage/persistence.ts` & `src/services/offlineStorage.ts`.
- **Bundle Architecture (`vite.config.ts`):** Split vendor chunks into `react-vendor`, `firebase-vendor`, `motion-vendor`, and `katex-vendor` alongside route-level `React.lazy` code splitting in `src/App.tsx`.
