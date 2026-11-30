# ResilientLearn AI — Animation & Motion Component Registry

All decorative, looping, cursor-hijacking, and distracting React Bits animation components were audited against Apple Design principles and removed in favor of restrained, functional, compositor-friendly feedback.

| # | Component / Pattern | Decision | Location / Notes |
|---|---|---|---|
| 1 | **Rotating Text** | **Removed** | `S01` `/` — Replaced with a static, immediately readable supporting line |
| 2 | **Count Up** | **Removed** | `S05` `/dashboard` — Replaced with immediate numeric values in status badges |
| 3 | **Glare Hover** | **Removed** | `S05` `/dashboard` — Replaced with standard `Card` border/shadow states |
| 4 | **Magnet** | **Removed** | `S01` `/` — Removed cursor-pulling on primary CTA so button hitboxes remain predictable |
| 5 | **Star Border** | **Removed** | `S01` `/` — Removed continuous looping border beam around primary CTA |
| 6 | **Folder** | **Removed** | `S07` `/library` — Replaced with accessible, keyboard-operable subject filter cards |
| 7 | **True Focus** | **Removed** | `S15` `/knowledge-dna` — Removed looping word-blur cycle and duplicate title |
| 8 | **Electric Border** | **Removed** | `S15` `/knowledge-dna` — Removed continuous canvas jitter around Node Evidence Inspector |
| 9 | **Decrypted Text** | **Removed** | `S17` `/observability` — Replaced with plain, legible model ID badge text |
| 10 | **Click Spark** | **Removed** | `S13` `/quiz/:id/results` — Removed decorative spark particles on summary metric cards |
| 11 | **Flashcard Reveal Spring** | **Retained & Refined** | `S14` `/flashcards` — Interruptible critically damped spring (`MOTION_EASINGS.springSnappy`), collapsing to a `140ms` opacity cross-fade under `reducedMotion` |
| 12 | **Native `<dialog>` Material Entrance** | **Retained & Refined** | `Dialog` & `Drawer` via `src/styles/index.css` — `@starting-style` fade/scale with `prefers-reduced-motion` and `prefers-reduced-transparency` support |
| 13 | **Hybrid Core Topology** | **Refined** | `src/components/shared/HybridCoreInteractive.tsx` — Removed pointer-move 3D tilt parallax so SVG node clicks remain stable |
