# ResilientLearn AI — Source Reuse Manifest

**Archive / Source Root:** `stitch_resilientlearn_ai_platform/` (38 HTML screens, 38 PNG screenshots, 2 `DESIGN.md` token specs, 2 developer handoff docs)  
**Target Application:** Single-codebase React 19 + TypeScript (strict) + Vite 7 + Tailwind CSS v4 + React Router v7 application in `src/`

---

## 1. Design System & Shared Shell Provenance

| Source Artifact | Target File(s) | Reused Tokens / Structures | Refactoring & Enhancements |
|---|---|---|---|
| `resilientlearn_ai/DESIGN.md`, `clean_alabaster/DESIGN.md`, `resilientlearn_ai_final_dual_theme_audit_antigravity_handoff.md` | `src/styles/tokens.css`, `src/styles/index.css`, `src/context/ThemeContext.tsx`, `index.html` | Dual-theme Dark Slate (`#0B1326`) and Clean Alabaster (`#F6F8FC`), Indigo `#635BFF`, Emerald `#10B981`, Cloud Blue `#3B82F6`, `Plus Jakarta Sans` / `Inter` / `JetBrains Mono`, `ROUND_EIGHT` geometry | Replaced CDN Tailwind & Google Fonts with self-hosted `@fontsource/*`, Tailwind v4, semantic `--rl-*` CSS custom properties, and pre-paint theme script in `index.html` |
| `s05_student_dashboard/code.html` (aside/header), `s25`–`s30` `code.html` (enterprise sidebar groups) | `src/components/shell/AppShell.tsx`, `Sidebar.tsx`, `TopBar.tsx`, `MobileNavigation.tsx`, `Breadcrumbs.tsx`, `CommandPalette.tsx`, `GlobalSearch.tsx`, `NotificationCenter.tsx`, `ProfileMenu.tsx` | 260px collapsible sidebar, 5 nav groups (`Learning Workspace`, `Assessment & Mastery`, `System & Infrastructure`, `Roadmap v2.5 Concepts`, `Enterprise v3.0 Concepts`), sticky top bar, `⌘K` search, OPFS quota widget | Converted static HTML `<aside>`/`<header>` into responsive, keyboard-accessible React shell with mobile drawer, skip link, and `RoadmapBanner` for v2.5/v3.0 routes |
| Repeated cards, badges, chips, terminals, modals across `s01`–`s30` | `src/components/ui/Badge.tsx`, `BrandMark.tsx`, `Button.tsx`, `Card.tsx`, `ConnectivityIndicator.tsx`, `DiagnosticTerminal.tsx`, `Dialog.tsx`, `Drawer.tsx`, `EmptyState.tsx`, `ErrorState.tsx`, `ExecutionBadge.tsx`, `LaTeXBlock.tsx`, `MetricCard.tsx`, `RoadmapBanner.tsx`, `Skeleton.tsx`, `SourceCitationChip.tsx`, `ThemeSwitcher.tsx`, `Toast.tsx`, `Tooltip.tsx` | Surface elevation hierarchy, Local/Cloud status pills, citation chips, KaTeX math blocks, diagnostic terminals | Extracted into typed, theme-aware React primitives with WCAG 2.2 AA contrast and reduced-motion support |

---

## 2. Screen-by-Screen Traceability (S01–S30)

### Hackathon MVP (S01–S18)

| ID | Stitch Source HTML | Target React Component | Route | Status |
|---|---|---|---|---|
| S01 | `s01_landing_page/code.html` | `src/pages/mvp/S01LandingPage.tsx` | `/` | Migrated & interactive doc preview |
| S02 | `s02_login_and_signup/code.html` | `src/pages/mvp/S02AuthPage.tsx` | `/auth` | Migrated |
| S03 | `s03_personalized_onboarding/code.html` | `src/pages/mvp/S03OnboardingPage.tsx` | `/onboarding` | Migrated |
| S04 | `s04_device_compatibility_setup/code.html` | `src/pages/mvp/S04DeviceSetupPage.tsx` | `/setup` | Migrated |
| S05 | `s05_student_dashboard/code.html`, `s05_l_student_dashboard_light/code.html` | `src/pages/mvp/S05DashboardPage.tsx` | `/dashboard` | Migrated (dual-theme) |
| S06 | `s06_subject_workspace/code.html` | `src/pages/mvp/S06SubjectWorkspacePage.tsx` | `/subjects/:id` | Migrated |
| S07 | `s07_document_and_notes_library/code.html`, `source_library_grounded_workspace/code.html` | `src/pages/mvp/S07LibraryPage.tsx` | `/library` | Migrated |
| S08 | `s08_smart_source_import/code.html` | `src/pages/mvp/S08SmartImportPage.tsx` | `/import` | Migrated |
| S09 | `s09_ai_notes_summarizer/code.html` | `src/pages/mvp/S09SummarizerPage.tsx` | `/summarize/:id` | Migrated |
| S10 | `s10_source_grounded_ai_tutor/code.html`, `s10_l_source_grounded_ai_tutor_light/code.html`, `interactive_ai_tutor_socratic_dialogue/code.html` | `src/pages/mvp/S10TutorPage.tsx` | `/tutor` | Migrated (dual-theme) |
| S11 | `s11_quiz_configuration/code.html` | `src/pages/mvp/S11QuizConfigPage.tsx` | `/quiz/new` | Migrated |
| S12 | `s12_interactive_quiz_player/code.html` | `src/pages/mvp/S12QuizPlayerPage.tsx` | `/quiz/:id` | Migrated |
| S13 | `s13_assessment_results/code.html` | `src/pages/mvp/S13AssessmentResultsPage.tsx` | `/quiz/:id/results` | Migrated |
| S14 | `s14_flashcard_workspace/code.html` | `src/pages/mvp/S14FlashcardWorkspacePage.tsx` | `/flashcards` | Migrated |
| S15 | `s15_knowledge_dna/code.html`, `s15_l_knowledge_dna_light/code.html` | `src/pages/mvp/S15KnowledgeDnaPage.tsx` | `/knowledge-dna` | Migrated (dual-theme) |
| S16 | `s16_offline_learning_center/code.html` | `src/pages/mvp/S16OfflineCenterPage.tsx` | `/offline` | Migrated |
| S17 | `s17_hybrid_ai_transparency_center/code.html`, `s17_l_hybrid_ai_transparency_center_light/code.html` | `src/pages/mvp/S17ObservabilityPage.tsx` | `/observability` | Migrated (dual-theme) |
| S18 | `s18_settings_and_privacy_center/code.html`, `s18_l_settings_and_privacy_center_light/code.html` | `src/pages/mvp/S18SettingsPage.tsx` | `/settings` | Migrated (dual-theme) |

### Future-Release v2.5 Concepts (S19–S24)

| ID | Stitch Source HTML | Target React Component | Route | Status |
|---|---|---|---|---|
| S19 | `s19_visual_mind_map/code.html` | `src/pages/roadmap/S19MindMapPage.tsx` | `/roadmap/v2.5/mindmap` | Migrated (concept banner) |
| S20 | `s20_adaptive_study_planner/code.html` | `src/pages/roadmap/S20StudyPlannerPage.tsx` | `/roadmap/v2.5/planner` | Migrated (concept banner) |
| S21 | `s21_mock_examination/code.html` | `src/pages/roadmap/S21MockExamPage.tsx` | `/roadmap/v2.5/exam` | Migrated (concept banner) |
| S22 | `s22_smart_revision_queue/code.html` | `src/pages/roadmap/S22RevisionQueuePage.tsx` | `/roadmap/v2.5/revision` | Migrated (concept banner) |
| S23 | `s23_learning_analytics/code.html` | `src/pages/roadmap/S23LearningAnalyticsPage.tsx` | `/roadmap/v2.5/analytics` | Migrated (concept banner) |
| S24 | `s24_focus_study_mode/code.html` | `src/pages/roadmap/S24FocusModePage.tsx` | `/roadmap/v2.5/focus` | Migrated (concept banner) |

### Future-Release v3.0 Enterprise & Commercial Concepts (S25–S30)

| ID | Stitch Source HTML | Target React Component | Route | Status |
|---|---|---|---|---|
| S25 | `s25_collaborative_study_rooms/code.html` | `src/pages/roadmap/S25StudyRoomsPage.tsx` | `/roadmap/v3.0/rooms` | Migrated from Stitch HTML |
| S26 | `s26_shared_learning_marketplace/code.html` | `src/pages/roadmap/S26MarketplacePage.tsx` | `/roadmap/v3.0/market` | Migrated from Stitch HTML |
| S27 | `s27_teacher_dashboard/code.html` | `src/pages/roadmap/S27TeacherDashboardPage.tsx` | `/roadmap/v3.0/teacher` | Migrated from Stitch HTML |
| S28 | `s28_institution_administration/code.html` | `src/pages/roadmap/S28InstitutionAdminPage.tsx` | `/roadmap/v3.0/admin` | Migrated from Stitch HTML |
| S29 | `s29_subscription_and_billing/code.html` | `src/pages/roadmap/S29BillingPage.tsx` | `/roadmap/v3.0/billing` | Migrated from Stitch HTML |
| S30 | `s30_help_and_support_center/code.html` | `src/pages/roadmap/S30SupportPage.tsx` | `/roadmap/v3.0/support` | Migrated from Stitch HTML |
