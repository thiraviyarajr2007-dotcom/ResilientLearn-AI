# ResilientLearn AI — Senior Product Design Audit & Developer Handoff
**Target Platform:** Web (Desktop-first Responsive, WebGPU + OPFS + Firebase AI Logic)
**Design System:** `ResilientLearn AI` (`#635BFF` Primary, `#0B1326` Surface, `Plus Jakarta Sans`, `ROUND_EIGHT`)
**Export Format:** Google Antigravity Compatible Specification

---

## 1. Executive Audit Summary (S01–S30)

### 1.1 Architecture & Tiering
- **Hackathon MVP Core (S01–S18):** Forms a complete, coherent, end-to-end local-first adaptive learning application.
- **Future-Release Concepts (S19–S24 — v2.5):** Clearly badged as `FUTURE-RELEASE CONCEPT (v2.5)` to prevent misleading users or judges.
- **Enterprise & Commercialization Roadmap (S25–S30 — v3.0):** Clearly badged as `FUTURE-RELEASE CONCEPT (v3.0)` with explicit proposed pricing and non-surveillance guardrails.

### 1.2 Audit Findings Across 14 Criteria
1. **Visual Consistency:** Strong adherence to `#0B1326` dark slate foundation, `#131B2E` elevated cards, `#635BFF` primary actions, and semantic status tokens (`#10B981` Local NPU, `#3B82F6` Cloud, `#F59E0B` Warning, `#EF4444` Error/Decay).
2. **Navigation Continuity:**
   - *S01 (Landing):* Top nav + footer, no sidebar.
   - *S02 (Auth) & S03 (Onboarding):* Clean centered/split layout, no sidebar.
   - *S04 (Device Setup):* Minimal setup rail.
   - *S05–S18 (MVP App):* Persistent left sidebar (`Learning Workspace`, `System & Infrastructure`) + top bar (Global Search `⌘K`, Hybrid Mode indicator, Device AI Lock, Profile).
   - *S19–S30 (Roadmap):* Extends sidebar with `Assessment & Evaluation`, `Analytics & Mastery`, and `Enterprise & Roadmap (v3.0)`.
   - *Action Item:* Ensure `S05–S18` sidebar links map 1:1 to routes `/dashboard`, `/subjects`, `/library`, `/import`, `/tutor`, `/flashcards`, `/knowledge-dna`, `/offline`, `/observability`, `/settings` without dead links.
3. **Typography Hierarchy:** `Plus Jakarta Sans` with clear display/title/body/caption scale and monospace for LaTeX/telemetry.
4. **Spacing & Alignment:** Consistent `8px` (`ROUND_EIGHT`) border-radius and 12-column / 2-3 pane workspace grids.
5. **Accessibility:** Keyboard shortcuts (`⌘K`, `1–4` quiz options, `Space` flashcard flip, `⌥F` flag), reduced-motion toggle in S14/S18, and list-view alternatives in S15/S19.
6. **Interaction Clarity:** Explicit distinction between Local NPU execution and Cloud Fallback, with 1-click consent gates.
7. **Component Reuse:** Shared `AppShell`, `TopBar`, `MetricCard`, `SourceCitationChip`, `ExecutionBadge`, and `LaTeXBlock`.
8. **Empty, Loading, Offline & Unsupported States:** Covered in S04 (7-state WebGPU lifecycle), S08 (4-card fault matrix), S13 (unattempted empty state), S16 (sync conflict & checksum error), and S17 (empty state before real measurements).
9. **Privacy & Consent:** Strict Zero-Egress Air-Gap mode in S18 explicitly blocks outbound sockets and disables automatic cloud fallback.
10. **Dark & Light Theme Consistency:** Dark mode is primary; S18 includes `Dark Slate (Default)`, `Clean Alabaster`, and `OS Synchronized` theme selectors.

---

## 2. Verified 18-Screen Hackathon MVP User Journey

```text
S01 Landing Page (/)
  └─► S02 Login / Signup / Guest (/auth)
        └─► S03 Personalized Onboarding (/onboarding)
              └─► S04 Device Compatibility Setup (/setup)
                    └─► S05 Student Dashboard (/dashboard)
                          ├─► S06 Subject Workspace (/subjects/:id)
                          ├─► S07 Document & Notes Library (/library)
                          ├─► S08 Smart Source Import (/import)
                          │     └─► S09 AI Notes Summarizer (/summarize/:docId)
                          │           └─► S10 Source-Grounded AI Tutor (/tutor)
                          ├─► S11 Quiz Configuration (/quiz/new)
                          │     └─► S12 Interactive Quiz Player (/quiz/:id)
                          │           └─► S13 Assessment Results (/quiz/:id/results)
                          ├─► S14 Flashcard Workspace (/flashcards)
                          ├─► S15 Knowledge DNA (/knowledge-dna)
                          ├─► S16 Offline Learning Center (/offline)
                          ├─► S17 Hybrid AI Transparency Center (/observability)
                          └─► S18 Settings & Privacy Center (/settings)
```

---

## 3. Reusable Design Tokens (Google Antigravity Handoff)

```json
{
  "name": "ResilientLearn AI",
  "theme": {
    "colorMode": "DARK",
    "fontFamily": "Plus Jakarta Sans, Inter, sans-serif",
    "monoFamily": "JetBrains Mono, monospace",
    "borderRadius": "8px"
  },
  "colors": {
    "primary": "#635BFF",
    "primaryHover": "#7A73FF",
    "surface": "#0B1326",
    "surfaceLowest": "#060E20",
    "surfaceLow": "#131B2E",
    "surfaceBright": "#31394D",
    "textPrimary": "#F8FAFC",
    "textSecondary": "#94A3B8",
    "localNpuEmerald": "#10B981",
    "cloudBlue": "#3B82F6",
    "warningAmber": "#F59E0B",
    "errorCrimson": "#EF4444"
  }
}
```

---

## 4. Screen Inventory, Routes & Functional Requirements

| ID | Screen Name | Route | MVP vs Roadmap | Key Functional Requirements |
|---|---|---|---|---|
| **S01** | Landing Page | `/` | MVP | Hero CTA to `/auth`, Dual-Plane architecture overview, Privacy controls preview |
| **S02** | Login & Signup | `/auth` | MVP | Email/Google auth, Guest local-only mode, Offline device remember toggle |
| **S03** | Personalized Onboarding | `/onboarding` | MVP | Curriculum focus, daily cadence, OPFS cache quota slider, AI egress policy |
| **S04** | Device Compatibility Setup | `/setup` | MVP | WebGPU/OPFS probe, 7-state hardware lifecycle, micro-model download |
| **S05** | Student Dashboard | `/dashboard` | MVP | Quick actions, active session resume, daily objective, revision queue |
| **S06** | Subject Workspace | `/subjects/:id` | MVP | Chapter flow, grounded sources, generated notes, subject quizzes |
| **S07** | Document & Notes Library | `/library` | MVP | OPFS document table, vector status, chunk preview, bulk actions |
| **S08** | Smart Source Import | `/import` | MVP | Drag-drop PDF/MD/Audio, local OCR/Whisper, 4-stage ingestion, fault matrix |
| **S09** | AI Notes Summarizer | `/summarize/:id` | MVP | Split PDF/Markdown viewer, grounded citations, LaTeX synthesis |
| **S10** | Source-Grounded AI Tutor | `/tutor` | MVP | Scoped source checklist, Socratic chat, cosine similarity grounding |
| **S11** | Quiz Configuration | `/quiz/new` | MVP | Source/concept selection, format/difficulty/mode, inference selector |
| **S12** | Interactive Quiz Player | `/quiz/:id` | MVP | Distraction-free player, `1-4` shortcuts, `⌥F` flag, OPFS autosave |
| **S13** | Assessment Results | `/quiz/:id/results` | MVP | Score/accuracy, misconception diagnosis, remediation CTAs, empty state |
| **S14** | Flashcard Workspace | `/flashcards` | MVP | 3D flip card (`Space`), FSRS-4.5 (`1-4`), local NPU card synthesis |
| **S15** | Knowledge DNA | `/knowledge-dna` | MVP | 5-tier mastery graph, evidence drawer, accessible list view |
| **S16** | Offline Learning Center | `/offline` | MVP | Offline/Local-AI/Cloud matrix, pack downloads, WAL sync conflict resolver |
| **S17** | Hybrid AI Transparency Center | `/observability` | MVP | Arbiter pipeline diagram, execution ledger, live WebGPU diagnostic |
| **S18** | Settings & Privacy Center | `/settings` | MVP | Air-gap privacy fence, OPFS storage management, `.RL-DUMP` export/purge |
| **S19–S24** | Future-Release Concepts | `/roadmap/v2.5/*` | v2.5 Concept | Visual Mind Map, Adaptive Planner, Mock Exam, Revision Queue, Analytics, Focus |
| **S25–S30** | Enterprise & Commercial | `/roadmap/v3.0/*` | v3.0 Concept | Study Rooms, Marketplace, Teacher, Institution Admin, Billing, Support |

---

## 5. Prototype Data vs. Implemented Functionality Notice
- **Visual Prototype Data:** All sample course names (`CS-408`, `CS-452`), mastery percentages, token speeds (`14.2 ms/tok`), and billing/enterprise metrics are illustrative design representations.
- **Implemented / Target MVP Functionality:** Client-side OPFS storage, WebGPU shader probing, FSRS-4.5 scheduling math, and strict Zero-Egress socket blocking define the actual engineering contract for the hackathon build.
