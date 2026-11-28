# User Experience Audit (30 Screens)

## Terminology & UX Simplification
| Internal Concept | User-Facing Translation | Status |
| --- | --- | --- |
| Zero-Egress Lock | Private Mode | Applied in Sidebar, Tutor, Settings |
| OPFS Sandbox | Study Materials / Offline Storage | Applied in Sidebar, Setup |
| Arbiter Ledger | AI Activity | Applied in Tutor, Settings |
| Capability Probe | Device Compatibility | Applied in Setup (`/setup`) |
| Cloud / Local Inference | Online AI / Offline AI | Applied in Setup, Tutor |

## Navigation & Screen Readiness
- **Primary MVP Routes (`/dashboard`, `/subjects/:id`, `/library`, `/import`, `/summarize/:id`, `/tutor`, `/quiz/new`, `/flashcards`, `/dna`, `/offline`, `/settings`):** Active and styled with the charcoal/light dual theme.
- **Session-Scoped Routes (`/quiz/:id`, `/quiz/:id/results`):** Preserved for active quiz sessions; removed from permanent sidebar clutter.
- **Roadmap Routes (`/mindmap` .. `/support`):** Preserved at their routes without cluttering primary production navigation.
