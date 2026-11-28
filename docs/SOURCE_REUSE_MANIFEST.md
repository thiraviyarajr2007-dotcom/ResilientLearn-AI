# Source Reuse Manifest

- **Stitch Design Foundation:** Preserved in `stitch_resilientlearn_ai_platform/`.
- **Layout & Shell:** Reused `src/components/shell/AppShell.tsx`, `TopBar.tsx`, `Sidebar.tsx`, `CommandPalette.tsx`, `NotificationCenter.tsx`.
- **UI Primitives & Animations:** Reused `Button`, `Card`, `Badge`, `Dialog`, `Drawer`, `Toast`, `ExecutionBadge`, `LaTeXBlock`, `CountUp`, `GlareHover`, `ClickSpark`, `Folder`.
- **Domain Services:** Extended `src/services/{aiService,hybridArbiter,resilience,retrievalEngine,ingestionEngine,quizEngine,fsrsEngine,knowledgeGraphEngine,offlineStorage,firebaseClient}.ts` without creating duplicate adapters.
