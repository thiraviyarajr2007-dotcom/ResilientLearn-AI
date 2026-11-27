# ResilientLearn AI — Final Dual-Theme Audit & Google Antigravity Engineering Handoff
**Version:** 3.0-Production-Handoff  
**Product:** ResilientLearn AI (*Intelligence without interruption*)  
**Architecture:** Shared Single-Codebase React / Tailwind Component Architecture (Dual-Theme: `Dark Slate` & `Clean Alabaster`)  
**Target Specification:** Google Antigravity & Production Frontend Handoff  
**Auditor / Architect:** Senior Enterprise Design Architect & Accessibility Lead  

---

## 1. Executive Summary & Verification Notice

This specification document serves as the binding developer contract, architecture reference, and design audit for **ResilientLearn AI**.

### 1.1 Strict Fidelity & Engineering Accuracy Declarations
1. **Visual Prototype vs. Implemented Functionality Boundary:**  
   - All student profiles (e.g., *Alex Rivera*), academic institutions (*MIT, Stanford*), course identifiers (*CS-408, CS-452, CS-301*), retention statistics (*94.2%*), token processing rates (*14.2 ms/tok*), and commercial tier prices (*$14/mo*) are **illustrative prototype mockups and visual representations**.
   - Client-side WebGPU acceleration, Origin Private File System (OPFS) storage buckets, FSRS-4.5 spaced-repetition algorithms, and local network socket blocking define **target functional requirements** that require browser capability probing and verification.
2. **On-Device AI Naming:**  
   - Replaced all speculative "Local NPU" marketing nomenclature with **"On-device AI"** across all documentation and production UI labels, reserving hardware-specific terms only for verified system adapter probes (e.g., `navigator.gpu`).
3. **WebGPU vs. Model Inference Separation:**  
   - WebGPU adapter availability does **not** imply local SLM (e.g., Phi-3-Mini, Gemma/Llama-3.2) availability. Independent 3-tier capability probing is enforced: (1) Core Browser Engine, (2) WebGPU / Canvas Substrate, and (3) Local Model Weights / Wasm Runtime.
4. **Local-Only Privacy vs. Device Air-Gap:**  
   - A web browser sandbox cannot enforce a physical or OS-level device air-gap. The system enforces **Application-Level Zero-Egress Network Isolation** via `fetch`/`WebSocket` request intercaption, Content Security Policy (CSP), and browser sandbox origin fences.
5. **Epistemic Retrieval Reality:**  
   - Vector cosine similarity ($$\ge 0.78$$) and chunk grounding provide **contextual provenance**, not mathematical guarantees against semantic hallucination. Grounding is labeled as *Verified Reference Context*.

---

## 2. Complete 60-Variant Screen Inventory & Route Matrix

The application consists of **30 Unique Application Routes**, each possessing identical information architecture, components, and layout geometry across two synchronized visual themes: **Dark Slate (Primary)** and **Clean Alabaster (Light)**.

| Screen ID | Title | Route Path | Scope Tier | Dark Variant (`Dark Slate`) | Light Variant (`Clean Alabaster`) | Layout Archetype |
|---|---|---|---|---|---|---|
| **S01** | Landing Page | `/` | Hackathon MVP | `S01 — Landing Page` | `S01-L — Landing Page` | `web_standard` (TopNav + Footer) |
| **S02** | Login & Signup | `/auth` | Hackathon MVP | `S02 — Login and Signup` | `S02-L — Login and Signup` | `web_blank` (Centered Auth Card) |
| **S03** | Personalized Onboarding | `/onboarding` | Hackathon MVP | `S03 — Personalized Onboarding` | `S03-L — Personalized Onboarding` | `web_blank` (Multi-Step Stepper) |
| **S04** | Device Compatibility Setup | `/setup` | Hackathon MVP | `S04 — Device Compatibility Setup` | `S04-L — Device Compatibility Setup` | `web_dashboard` (Diagnostic Frame) |
| **S05** | Student Dashboard | `/dashboard` | Hackathon MVP | `S05 — Student Dashboard` | `S05-L — Student Dashboard` | `web_dashboard` (Sidebar + TopNav) |
| **S06** | Subject Workspace | `/subjects/:id` | Hackathon MVP | `S06 — Subject Workspace` | `S06-L — Subject Workspace` | `web_dashboard` (2-Pane Workspace) |
| **S07** | Document & Notes Library | `/library` | Hackathon MVP | `S07 — Document and Notes Library` | `S07-L — Document & Notes Library` | `web_dashboard` (Data Table & Grid) |
| **S08** | Smart Source Import | `/import` | Hackathon MVP | `S08 — Smart Source Import` | `S08-L — Smart Source Import` | `web_dashboard` (Ingestion Stepper) |
| **S09** | AI Notes Summarizer | `/summarize/:id` | Hackathon MVP | `S09 — AI Notes Summarizer` | `S09-L — AI Notes Summarizer` | `web_dashboard` (Split Document Reader) |
| **S10** | Source-Grounded AI Tutor | `/tutor` | Hackathon MVP | `S10 — Source-Grounded AI Tutor` | `S10-L — Source-Grounded AI Tutor` | `web_dashboard` (3-Pane Socratic Studio) |
| **S11** | Quiz Configuration | `/quiz/new` | Hackathon MVP | `S11 — Quiz Configuration` | `S11-L — Quiz Configuration` | `web_dashboard` (Form Configurator) |
| **S12** | Interactive Quiz Player | `/quiz/:id` | Hackathon MVP | `S12 — Interactive Quiz Player` | `S12-L — Interactive Quiz Player` | `web_dashboard` (Distraction-Free Stage) |
| **S13** | Assessment Results | `/quiz/:id/results`| Hackathon MVP | `S13 — Assessment Results` | `S13-L — Assessment Results` | `web_dashboard` (Analytics & Remediation)|
| **S14** | Flashcard Workspace | `/flashcards` | Hackathon MVP | `S14 — Flashcard Workspace` | `S14-L — Flashcard Workspace` | `web_dashboard` (3D Flip Flashcard Deck)|
| **S15** | Knowledge DNA | `/knowledge-dna` | Hackathon MVP | `S15 — Knowledge DNA` | `S15-L — Knowledge DNA` | `web_dashboard` (Interactive Graph + List) |
| **S16** | Offline Learning Center | `/offline` | Hackathon MVP | `S16 — Offline Learning Center` | `S16-L — Offline Learning Center` | `web_dashboard` (Resource Matrix & Sync) |
| **S17** | Hybrid AI Transparency Center | `/observability` | Hackathon MVP | `S17 — Hybrid AI Transparency Center`| `S17-L — Hybrid AI Observability` | `web_dashboard` (Ledger & Architecture) |
| **S18** | Settings & Privacy Center | `/settings` | Hackathon MVP | `S18 — Settings and Privacy Center`| `S18-L — Settings and Privacy` | `web_dashboard` (Governance Tabs) |
| **S19** | Visual Mind Map | `/roadmap/v2.5/mindmap` | Future v2.5 Concept | `S19 — Visual Mind Map` | `S19-L — Visual Mind Map` | `web_dashboard` (Graph Topology) |
| **S20** | Adaptive Study Planner | `/roadmap/v2.5/planner` | Future v2.5 Concept | `S20 — Adaptive Study Planner` | `S20-L — Adaptive Study Planner` | `web_dashboard` (Calendar & Gantt) |
| **S21** | Mock Examination | `/roadmap/v2.5/exam` | Future v2.5 Concept | `S21 — Mock Examination` | `S21-L — Mock Examination` | `web_dashboard` (Proctored Matrix Stage) |
| **S22** | Smart Revision Queue | `/roadmap/v2.5/revision`| Future v2.5 Concept | `S22 — Smart Revision Queue` | `S22-L — Smart Revision Queue` | `web_dashboard` (FSRS Cadence Dashboard)|
| **S23** | Learning Analytics | `/roadmap/v2.5/analytics`| Future v2.5 Concept | `S23 — Learning Analytics` | `S23-L — Learning Analytics` | `web_dashboard` (Mastery & Time Charts) |
| **S24** | Focus Study Mode | `/roadmap/v2.5/focus` | Future v2.5 Concept | `S24 — Focus Study Mode` | `S24-L — Focus Study Mode` | `web_dashboard` (Minimal Velocity Ring) |
| **S25** | Collaborative Study Rooms | `/roadmap/v3.0/rooms` | Future v3.0 Concept | `S25 — Collaborative Study Rooms` | `S25-L — Collaborative Study Rooms` | `web_dashboard` (Peer Pod Canvas & Chat)|
| **S26** | Shared Learning Marketplace | `/roadmap/v3.0/market`| Future v3.0 Concept | `S26 — Shared Learning Marketplace`| `S26-L — Shared Learning Market` | `web_dashboard` (Card Grid & Inspector) |
| **S27** | Teacher Dashboard | `/roadmap/v3.0/teacher`| Future v3.0 Concept | `S27 — Teacher Dashboard` | `S27-L — Teacher Dashboard` | `web_dashboard` (Cohort Diagnostics) |
| **S28** | Institution Administration | `/roadmap/v3.0/admin` | Future v3.0 Concept | `S28 — Institution Administration` | `S28-L — Institution Admin` | `web_dashboard` (Org Hierarchy & RBAC) |
| **S29** | Subscription & Billing | `/roadmap/v3.0/billing`| Future v3.0 Concept | `S29 — Subscription & Billing` | `S29-L — Subscription & Billing` | `web_dashboard` (Pricing Tiers & Ledger)|
| **S30** | Help & Support Center | `/roadmap/v3.0/support`| Future v3.0 Concept | `S30 — Help and Support Center` | `S30-L — Help & Support Center` | `web_dashboard` (FAQ & GPU Terminal) |

---

## 3. Shared Design Tokens & Semantic Variables

### 3.1 Strict Architecture Recommendation: Single Component Codebase
**CRITICAL DIRECTIVE:** Do **not** create separate applications, divergent HTML templates, or duplicate React component trees for light and dark modes.  
Build **one** component library where all UI elements bind strictly to CSS custom properties (`var(--token-name)`) controlled by a top-level root data attribute: `<html data-theme="dark">` or `<html data-theme="light">`.

### 3.2 Dual-Theme Token Reference

```css
/* ==========================================================================
   ResilientLearn AI — Semantic Design Token System (CSS Custom Properties)
   ========================================================================== */

:root, [data-theme="dark"] {
  /* Surface & Canvas Hierarchies */
  --rl-canvas: #0B1326;
  --rl-surface: #131B2E;
  --rl-surface-lowest: #060E20;
  --rl-surface-low: #0F172A;
  --rl-surface-elevated: #1E293B;
  --rl-surface-bright: #31394D;
  --rl-sidebar-surface: #0B1326;
  --rl-input-surface: #060E20;
  --rl-overlay-surface: rgba(11, 19, 38, 0.85);

  /* Typography Colors */
  --rl-text-primary: #F8FAFC;
  --rl-text-secondary: #94A3B8;
  --rl-text-muted: #64748B;
  --rl-text-disabled: #475569;
  --rl-text-inverse: #0F172A;

  /* Borders & Dividers */
  --rl-border-default: #1E293B;
  --rl-border-strong: #334155;
  --rl-divider: rgba(255, 255, 255, 0.08);

  /* Brand Primary (Indigo) */
  --rl-primary: #635BFF;
  --rl-primary-hover: #7A73FF;
  --rl-primary-pressed: #5148DB;
  --rl-primary-foreground: #FFFFFF;
  --rl-primary-subtle: rgba(99, 91, 255, 0.15);
  --rl-primary-subtle-foreground: #A594FD;

  /* On-Device AI Semantics (Emerald) */
  --rl-on-device-brand: #10B981;
  --rl-on-device-bg: #06281D;
  --rl-on-device-fg: #34D399;
  --rl-on-device-border: rgba(16, 185, 129, 0.35);

  /* Cloud AI Semantics (Blue) */
  --rl-cloud-brand: #3B82F6;
  --rl-cloud-bg: #0C2040;
  --rl-cloud-fg: #60A5FA;
  --rl-cloud-border: rgba(59, 130, 246, 0.35);

  /* Warning / Retention Decay (Amber) */
  --rl-warning-brand: #F59E0B;
  --rl-warning-bg: #341C04;
  --rl-warning-fg: #FBBF24;
  --rl-warning-border: rgba(245, 158, 11, 0.35);

  /* Error / Conflict / Danger (Crimson) */
  --rl-error-brand: #EF4444;
  --rl-error-bg: #350B0B;
  --rl-error-fg: #F87171;
  --rl-error-border: rgba(239, 68, 68, 0.35);

  /* Shadows & Rings */
  --rl-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35);
  --rl-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.45);
  --rl-shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.55);
  --rl-focus-ring: #635BFF;
}

[data-theme="light"], .clean-alabaster {
  /* Surface & Canvas Hierarchies */
  --rl-canvas: #F6F8FC;
  --rl-surface: #FFFFFF;
  --rl-surface-lowest: #FFFFFF;
  --rl-surface-low: #F1F5F9;
  --rl-surface-elevated: #FFFFFF;
  --rl-surface-bright: #E8EDF5;
  --rl-sidebar-surface: #FFFFFF;
  --rl-input-surface: #FFFFFF;
  --rl-overlay-surface: rgba(246, 248, 252, 0.85);

  /* Typography Colors (Passes WCAG AA against white & alabaster) */
  --rl-text-primary: #0F172A;
  --rl-text-secondary: #475569;
  --rl-text-muted: #64748B;
  --rl-text-disabled: #94A3B8;
  --rl-text-inverse: #FFFFFF;

  /* Borders & Dividers */
  --rl-border-default: #E2E8F0;
  --rl-border-strong: #CBD5E1;
  --rl-divider: #E2E8F0;

  /* Brand Primary (Indigo) */
  --rl-primary: #635BFF;
  --rl-primary-hover: #5148DB;
  --rl-primary-pressed: #4338CA;
  --rl-primary-foreground: #FFFFFF;
  --rl-primary-subtle: #EEECFF;
  --rl-primary-subtle-foreground: #4338CA;

  /* On-Device AI Semantics (Emerald) */
  --rl-on-device-brand: #10B981;
  --rl-on-device-bg: #E7F8F0;
  --rl-on-device-fg: #047857;
  --rl-on-device-border: #A7F3D0;

  /* Cloud AI Semantics (Blue) */
  --rl-cloud-brand: #3B82F6;
  --rl-cloud-bg: #EAF2FF;
  --rl-cloud-fg: #1D4ED8;
  --rl-cloud-border: #BFDBFE;

  /* Warning / Retention Decay (Amber) */
  --rl-warning-brand: #F59E0B;
  --rl-warning-bg: #FFF4DB;
  --rl-warning-fg: #92400E;
  --rl-warning-border: #FDE68A;

  /* Error / Conflict / Danger (Crimson) */
  --rl-error-brand: #EF4444;
  --rl-error-bg: #FEECEC;
  --rl-error-fg: #B91C1C;
  --rl-error-border: #FECACA;

  /* Shadows & Rings */
  --rl-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --rl-shadow-md: 0 4px 6px -1px rgba(15, 23, 42, 0.08);
  --rl-shadow-lg: 0 10px 15px -3px rgba(15, 23, 42, 0.12);
  --rl-focus-ring: #635BFF;
}
```

---

## 4. Universal Component Specifications & Interaction States

All reusable components must implement the following 9 canonical interaction states:
`Default`, `Hover`, `Active/Pressed`, `Selected`, `Focus-Visible`, `Disabled`, `Loading`, `Success/Verified`, and `Error/Degraded`.

### 4.1 Reusable Component Registry
1. **`AppShell`**: Master layout container managing the persistent left rail (`260px` desktop, collapsible to `72px`), persistent header (`64px`), and dynamic content stage.
2. **`TopBar`**: Contains global search (`⌘K` modal trigger), dynamic execution mode badge (`Hybrid Mode: Online / 14ms`), zero-egress security fence icon, theme toggler button, and authenticated user avatar.
3. **`MetricCard`**: Standardized stats container featuring key metric value, trend percentage tag, descriptive footnote, and optional sparkline/radial progress meter.
4. **`SourceCitationChip`**: Interactive pill showing source author, section anchor, and cosine similarity metric (`0.942 Sim`). On click, opens side-drawer with exact text chunk.
5. **`ExecutionBadge`**: Bi-color status badge indicating runtime substrate. Must render both text and icon:
   - *On-Device AI*: Emerald shield with checkmark (`#10B981` / `--rl-on-device-bg`).
   - *Cloud AI*: Blue cloud with lightning bolt (`#3B82F6` / `--rl-cloud-bg`).
   - *Local-Only Air-Gap Active*: Closed padlock indicator with 0 Bytes egress telemetry.
6. **`LaTeXBlock`**: Mathematical container rendering KaTeX formulas. Implements fallback to monospaced LaTeX string if WebAssembly math engine throws an exception.
7. **`KnowledgeGraphNode`**: Scalable SVG/Canvas node with 5 verified visual states:
   - *Not Assessed*: Dotted grey border (`--rl-text-muted`).
   - *Learning*: Blue pulse badge (`--rl-cloud-brand`).
   - *Needs Practice*: High-contrast amber badge with warning glyph (`--rl-warning-brand`).
   - *Developing Mastery*: Indigo trending upward indicator (`--rl-primary`).
   - *Demonstrated*: Solid emerald with checkmark (`--rl-on-device-brand`).
8. **`Flashcard`**: 3D transform container supporting Spacebar flip, touch swipe gestures, and FSRS-4.5 rating buttons (1: Again, 2: Hard, 3: Good, 4: Easy).
9. **`DiagnosticTerminal`**: High-density monospace telemetry log showing real-time client hardware flags, VRAM usage, OPFS quota utilization, and socket sniffer status.

---

## 5. Theme-Switching Architecture & Anti-FOIT Engine

To eliminate "Flash of Incorrect Theme" (FOIT), implement the following synchronous inline initialization snippet directly in `index.html` `<head>` prior to application bundle hydration:

```html
<script>
  (function() {
    try {
      const THEME_STORAGE_KEY = 'rl_theme_preference';
      const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      let resolvedTheme = 'dark';
      if (storedTheme === 'clean-alabaster' || storedTheme === 'light') {
        resolvedTheme = 'light';
      } else if (storedTheme === 'dark-slate' || storedTheme === 'dark') {
        resolvedTheme = 'dark';
      } else {
        // OS Synchronized Default
        resolvedTheme = systemPrefersDark ? 'dark' : 'light';
      }
      
      document.documentElement.setAttribute('data-theme', resolvedTheme);
      document.documentElement.className = resolvedTheme === 'dark' ? 'dark-slate' : 'clean-alabaster';
    } catch (e) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  })();
</script>
```

---

## 6. Engineering Requirements & Architectural Dependencies

```
┌────────────────────────────────────────────────────────────────────────┐
│                        ResilientLearn AI Client                        │
├────────────────────────────┬───────────────────────────────────────────┤
│ Tier 1: UI Shell & State   │ React 19 + Tailwind v4 + Lucide Icons     │
│                            │ Zero external CSS frameworks              │
├────────────────────────────┼───────────────────────────────────────────┤
│ Tier 2: Local Persistence  │ Origin Private File System (OPFS)         │
│                            │ SQLite-Wasm + VSS vector extension (HNSW) │
├────────────────────────────┼───────────────────────────────────────────┤
│ Tier 3: On-Device Compute  │ WebGPU Pipeline (FP16/INT4 Shader GEMM)   │
│                            │ WebAssembly ONNX Runtime / Phi-3-Mini     │
├────────────────────────────┼───────────────────────────────────────────┤
│ Tier 4: Zero-Egress Fence  │ ServiceWorker Network Interceptor         │
│                            │ Strict Content Security Policy (connect-src)│
└────────────────────────────┴───────────────────────────────────────────┘
```

### 6.1 Capability Verification Check Sequence (Pre-Flight)
Before mounting the local AI tutor or offline workspace, frontend code must execute this sequential handshake:
1. `StorageManager.getDirectory()`: Confirms OPFS accessibility and quota ($$\ge 8.0\text{ GB}$$ recommended).
2. `navigator.gpu.requestAdapter()`: Probes hardware device, limits (`maxBufferSize`), and WebGPU shader support.
3. `WebAssembly.validate()`: Confirms SIMD and multi-threading primitives for local tokenizers.
4. If any check fails, gracefully degrade to **"Cached Content Only Mode"** with explicit user alert banners (as modeled in screen `S04 / S04-L`).

---

## 7. Developer Acceptance Criteria (Antigravity Compatibility)

1. **Dual-Theme Completeness:** All 30 routes must toggle between `Dark Slate` and `Clean Alabaster` instantly without re-rendering form inputs, unmounting video/audio streams, or losing active quiz timer state.
2. **Contrast Conformance:** All text tokens in both modes must satisfy WCAG 2.2 AA ($$\ge 4.5:1$$ for normal body copy, $$\ge 3.0:1$$ for large text and interactive icons).
3. **No Hardcoded Hexes:** Zero inline `#hex` color styles allowed inside feature components; all colors must reference `--rl-*` design tokens.
4. **Keyboard Operability:**
   - Global: `⌘K` / `Ctrl+K` toggles Command Palette.
   - Quiz Player (`S12`): `1`, `2`, `3`, `4` selects multiple-choice option; `⌥F` / `Alt+F` flags question; `Enter` advances.
   - Flashcards (`S14`): `Space` flips card; `1-4` triggers spaced repetition interval.
5. **Clear Roadmap Marking:** Routes `S19` through `S24` must render the `FUTURE-RELEASE CONCEPT (v2.5)` banner. Routes `S25` through `S30` must render the `FUTURE-RELEASE CONCEPT (v3.0)` banner.

---
*ResilientLearn AI — Final Handoff Package verified and delivered to DataStore as Antigravity Production Document.*
