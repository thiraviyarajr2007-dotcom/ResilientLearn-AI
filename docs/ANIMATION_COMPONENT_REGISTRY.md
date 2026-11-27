# ResilientLearn AI — Animation Component Registry (25 Evaluated)

| # | React Bits Component | Decision | Target Route / Reason |
|---|---|---|---|
| 1 | **Rotating Text** | **Integrated** | `S01` `/` — Hero supporting phrases with `reducedMotion` static fallback |
| 2 | **Count Up** | **Integrated** | `S05` `/dashboard`, `S13` `/quiz/:id/results` — Real derived counters |
| 3 | **Glare Hover** | **Integrated** | `S05` `/dashboard` — Active Study Module card (`glareOpacity={0}` on `reducedMotion`) |
| 4 | **Magnet** | **Integrated** | `S01` `/` — Primary CTA (`disabled={reducedMotion}`) |
| 5 | **Star Border** | **Integrated** | `S01` `/` — Primary CTA accent border |
| 6 | **Folder** | **Integrated** | `S07` `/library` — Subject folders linked to `/summarize/:id` |
| 7 | **True Focus** | **Integrated** | `S15` `/knowledge-dna` — Selected concept focus indicator |
| 8 | **Electric Border** | **Integrated** | `S15` `/knowledge-dna` — Inspected concept inspector border |
| 9 | **Decrypted Text** | **Integrated** | `S17` `/observability` — Verified model ID label |
| 10 | **Click Spark** | **Integrated** | `S13` `/quiz/:id/results` — Score card feedback (`disabled={reducedMotion}`) |
| 11–13 | **Split Text**, **Fade Content**, **Animated Content** | **Deferred** | Official registry variants require `gsap@^3.13.0`; `motion` already covers entrance transitions without adding a second animation runtime |
| 14–16 | **Strands**, **Laser Flow**, **Cubes** | **Deferred** | Replaced on `S01` by lightweight pointer-responsive SVG/CSS-3D `HybridCoreInteractive` to avoid WebGL GPU contention with local AI inference |
| 17–25 | **Magic Bento**, **Scroll Stack**, **Tilted Card**, **Animated List**, **Stack**, **Holo Card**, **Pill Nav**, **Gradual Blur**, **Pixel Transition** | **Deferred** | Existing Stitch `Card`, `AppShell`, `Sidebar`, and `S14` 3D flip card already satisfy layout & accessibility requirements |
