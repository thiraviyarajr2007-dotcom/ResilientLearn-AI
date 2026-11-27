# ResilientLearn AI — Interaction Registry

This registry documents every screen (`S01`–`S30`), its primary interactive controls, target routes or state transitions, validation/loading/error handling, and implementation status.

| Screen | Component | Control / Trigger | Intended Action & Transition | Service / State | Status |
|---|---|---|---|---|---|
| **Global Shell** | `Sidebar`, `MobileNavigation`, `TopBar`, `CommandPalette` | Nav links, `⌘K`/`Ctrl+K` palette, ThemeSwitcher, Connectivity pill | Navigate routes via `BrowserRouter`; open/close palette (`Escape` dismisses); toggle Dark Slate / Clean Alabaster / System | `ThemeContext`, `AppStateContext` | Implemented |
| **S01** | `S01LandingPage` | Primary CTAs, Preview doc tabs, Privacy toggles | Navigate `/auth` or `/dashboard`; switch interactive doc preview; toggle local/cloud preview state | `react-router-dom` | Implemented |
| **S02** | `S02AuthPage` | Sign-in form, Guest Local-Only Vault CTA | Validate email/passphrase; navigate `/onboarding` | Form validation + `AppStateContext` | Implemented |
| **S03** | `S03OnboardingPage` | Discipline chips, Cadence, Quota, Egress policy, Continue | Configure preferences and navigate `/setup` | `AppStateContext` | Implemented |
| **S04** | `S04DeviceSetupPage` | Run Hardware Probe, Continue to Dashboard | Probe `navigator.gpu` / `navigator.storage` capabilities; navigate `/dashboard` | Browser capability probe | Implemented |
| **S05** | `S05DashboardPage` | Quick Launch cards, Subject cards, Resume/Drill CTAs | Navigate `/import`, `/tutor`, `/quiz/new`, `/flashcards`, `/subjects/:id` | `AppStateContext`, `ROUTES` | Implemented |
| **S06** | `S06SubjectWorkspacePage` | Subject selector, Tabs, Delete confirmation Dialog | Read `:id` from URL (`subjectsById`); `ErrorState` on invalid `:id`; persist `activeSubjectId` | `subjectsById` Map, `Dialog` | Implemented |
| **S07** | `S07LibraryPage` | Search input, Type/Status filters, Source cards, Summarize CTA | Ranked filtering; toggle selection (`Set`); navigate `/summarize/:id` | `sourcesById` Map | Implemented |
| **S08** | `S08SmartImportPage` | Mode tabs, File input, Save to Library & Summarize CTA | Import FSM (`idle -> validating -> preview -> saving -> completed`); appends to `sources` & opens `/summarize/:id` | `ImportWorkflowStatus` FSM | Implemented |
| **S09** | `S09SummarizerPage` | Page/Zoom controls, Synthesis tabs, Ask Tutor CTA | Read `:id` (`sourcesById`); `ErrorState` on invalid `:id`; navigate `/tutor` | `sourcesById` Map | Implemented |
| **S10** | `S10TutorPage` | Source scope checkboxes, Prompt composer, Mode switch | Append Socratic messages; show honest local-SLM / offline notice when backend unavailable | `AppStateContext` | Implemented |
| **S11** | `S11QuizConfigPage` | Topic/Difficulty/Count selectors, Start Quiz CTA | Configure quiz and navigate `/quiz/q-04` | `QuizWorkflowStatus` FSM | Implemented |
| **S12** | `S12QuizPlayerPage` | Options (`1`–`4`), Flag (`Alt+F`), Nav (`←`/`→`), Submit Dialog | Validate `:id` (`VALID_QUIZ_IDS`); skip shortcuts when typing; submit to `/quiz/:id/results` | `QuizWorkflowStatus` FSM, `isEditableTarget` | Implemented |
| **S13** | `S13AssessmentResultsPage` | Filter chips, Review Flashcards, Retake Quiz | Validate `:id`; grade answers; navigate `/flashcards` or `/quiz/new` | `AppStateContext` | Implemented |
| **S14** | `S14FlashcardWorkspacePage` | Flip (`Space`), Rating buttons (`1`–`4`), Shuffle | Flip 3D card; record FSRS rating; advance deck | `AppStateContext` | Implemented |
| **S15** | `S15KnowledgeDnaPage` | Graph/List toggle, Node inspector, Drill CTA | Inspect concept mastery & prerequisites; jump to `/flashcards` or `/tutor` | `AppStateContext` | Implemented |
| **S16** | `S16OfflineCenterPage` | Connectivity toggle, Pack download, WAL Sync modal | Toggle offline simulation; queue/preview pack actions | `AppStateContext` | Implemented |
| **S17** | `S17ObservabilityPage` | Execution mode filter, Ledger inspector | Inspect Arbiter routing & local/cloud telemetry | `AppStateContext` | Implemented |
| **S18** | `S18SettingsPage` | Theme selector, Zero-Egress toggle, Reduced Motion, High Contrast, Export | Persist settings to `localStorage` without resetting learning progress | `ThemeContext`, `persistence.ts` | Implemented |
| **S19–S24** | `S19`–`S24` Roadmap v2.5 | Tabs, Filters, Timers, Matrix controls | Interactive concept previews clearly labeled `v2.5` via `RoadmapBanner` | `AppShell` + local state | Implemented |
| **S25–S30** | `S25`–`S30` Enterprise v3.0 | Pod tabs/chat, Marketplace search/filter, Gap matrix, Dept filter, Pricing, Hardware diag | Interactive concept previews clearly labeled `v3.0`; real `navigator.gpu`/`OPFS` probe in `S30` | `AppShell` + `DiagnosticTerminal` | Implemented |
| **404** | `NotFoundPage` | Go Back, Open Dashboard, Landing Page | Branded recovery for any unregistered route | `BrowserRouter` `*` | Implemented |
