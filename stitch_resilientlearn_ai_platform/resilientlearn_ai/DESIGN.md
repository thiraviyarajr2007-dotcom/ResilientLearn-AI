---
name: ResilientLearn AI
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#c7c4d8'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#918fa1'
  outline-variant: '#464555'
  surface-tint: '#c3c0ff'
  primary: '#c3c0ff'
  on-primary: '#1d00a5'
  primary-container: '#635bff'
  on-primary-container: '#fefaff'
  inverse-primary: '#4c42e9'
  secondary: '#4edea3'
  on-secondary: '#003824'
  secondary-container: '#00a572'
  on-secondary-container: '#00311f'
  tertiary: '#adc6ff'
  on-tertiary: '#002e6a'
  tertiary-container: '#1f70e3'
  on-tertiary-container: '#fdfbff'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#321ed2'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#d8e2ff'
  tertiary-fixed-dim: '#adc6ff'
  on-tertiary-fixed: '#001a42'
  on-tertiary-fixed-variant: '#004395'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
  code-inline:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-tablet: 1.5rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

## Brand & Style

This design system drives an offline-first adaptive learning operating system that balances local neural execution with cloud-scale intelligence. It targets engineers, researchers, continuous learners, and institutional operators who require uninterrupted cognitive workspaces regardless of connectivity.

The aesthetic fuses the crisp precision of Linear, the exploratory canvas focus of NotebookLM, and the structured composability of Notion. Visual elements express stability, high-performance computing, and intentional clarity:
- **Resilient Reliability:** The interface communicates immediate state awareness (offline vs. cloud-synced, on-device vs. remote inference) without alarming or distracting the user.
- **Cognitive Ergonomics:** High data density is balanced with generous text breathability and micro-elevation cues, reducing cognitive fatigue during extended study sessions.
- **Engineered Modernity:** Crisp 1px geometric borders, refined neutral tones, purposeful neon status micro-accents, and structural typography establish an authoritative technical posture.

## Colors

The color palette centers on high-contrast operational states and compute origins:
- **Primary Accent (`#635BFF`):** Drives focus actions, active workspace tabs, interactive prompts, and high-value system operations.
- **Local On-Device AI (`#10B981`):** Applied exclusively to zero-latency, local-inference state tags, edge-computed summaries, and verified offline data persistence indicators.
- **Cloud AI Engine (`#3B82F6`):** Dedicated to high-parameter server-side pipelines, remote synthesis, deep retrieval jobs, and synchronization streams.
- **System States:** Degraded connection states leverage Warm Amber (`#F59E0B`), while offline sync failures and model stalls route through Crisp Crimson (`#EF4444`).
- **Dark Mode Architecture:** The default canvas rests on Deep Slate (`#0F172A`), elevating through tiered surface layers (`#1E293B`, `#334155`) with hairline structural borders (`#1E293B` to `#334155`). In light mode, the base transitions to Slate 50 (`#F8FAFC`) with structural bounds drawn from `#E2E8F0`.

## Typography

Typography establishes an analytical, high-precision environment:
- **Headlines & Canvas Titles:** Built with Plus Jakarta Sans to deliver geometric character, tight counterspaces, and modern authority without sacrificing vertical compacting.
- **Reading & Knowledge Work:** Set in Inter with relaxed line spacing (`1.57x`–`1.62x`) to maintain optimal optical tracking across lengthy technical materials, notes, and AI-synthesized responses.
- **Labels, Telemetry, and Metadata:** Styled in Inter Medium and SemiBold. Compute indicators, token usage metrics, latency times, and hardware state tags use tracking values between `+0.01em` and `+0.03em` for instantaneous legibility at small sizes.

## Layout & Spacing

The layout adopts a multi-panel workspace model based on a strict 8px incremental baseline grid.
- **Grid Structure:** A 12-column dynamic fluid grid governs core document and knowledge surfaces, collapsing to 8 columns on tablet devices and a unified 4-column flow on mobile viewport sizes.
- **Workspaces & Panes:** Desktop views employ a tri-pane modular shell: Collapsible Sidebar Navigation (240px fixed), Core Learning/Document Canvas (fluid, max-w-4xl for reading ergonomics), and Contextual AI Assistant/Knowledge Graph Panel (360px–420px responsive).
- **Responsive Adaptations:** On viewports under 1024px, the AI panel converts into a bottom drawer or toggleable overlay. Panes snap cleanly with 0px inner gaps and 1px hairline dividers, preserving maximum screen real estate for dense learning modules.

## Elevation & Depth

Visual hierarchy is maintained via tonal layering reinforced by structural 1px borders and targeted micro-elevation shadows:
- **Surface Elevation Hierarchy:** 
  - *Base Canvas:* `#0F172A` (Dark) / `#F8FAFC` (Light) — background substrate.
  - *Level 1 (Cards, Workspace Panes):* `#1E293B` (Dark) with a 1px border of `#334155` / `#FFFFFF` with `#E2E8F0` border.
  - *Level 2 (Popovers, Menus, Active AI Drawers):* `#1E293B` backed by micro-diffused ambient shadow `0 4px 20px -2px rgba(0, 0, 0, 0.45)`.
  - *Floating Controls:* Soft blur backdrop (`backdrop-blur-md` at 85% opacity) over underlying content streams.
- **Micro-Shadows:** Traditional drop shadows are suppressed in favor of crisp 1px borders. When modal focus or elevated floating status chips require separation, use an ambient directional shadow: `0 2px 8px -1px rgba(0, 0, 0, 0.3)`.

## Shapes

The interface balances sharp operational tool geometry with ergonomic readability:
- **Standard UI (0.5rem / 8px):** Form fields, action buttons, tooltips, and compute runtime badges.
- **Containers & Modules (1rem / 16px):** Adaptive learning cards, flashcard views, knowledge chunk containers, and diagnostic modals.
- **Pill Attributes (9999px):** Connectivity status badges, AI execution source tags (Local vs Cloud), and dynamic query chips.

## Components

### Buttons & Interactive Controls
- **Primary Actions:** Solid `#635BFF` fill with crisp white text, 8px radius, and subtle hover transition (`filter: brightness(1.08)`).
- **Secondary / Ghost Actions:** Transparent base, 1px border `#334155` (dark) or `#E2E8F0` (light), transitioning to surface fill `#1E293B` on hover.
- **Compute Execution Toggles:** Dual-segment pills switching between "Auto", "Local Only (Edge)", and "Deep Cloud (Pro)".

### Inference & Engine Status Chips
- **Local AI Inference Chip:** Background `rgba(16, 185, 129, 0.12)`, text `#10B981`, 1px border `rgba(16, 185, 129, 0.25)`, leading 6px emerald status dot.
- **Cloud AI Engine Chip:** Background `rgba(59, 130, 246, 0.12)`, text `#3B82F6`, 1px border `rgba(59, 130, 246, 0.25)`, leading 6px blue pulse dot.
- **Sync & Offline Indicators:** Persistent header micro-indicator confirming local vector store sync status and queue depth (e.g., "Offline • 14 updates queued").

### Adaptive Learning Cards
- Encased in 16px radius cards with a 1px structural stroke. Active study items receive a left-edge 3px vertical accent corresponding to domain state or AI generation source.
- Inner card padding utilizes `space-lg` (1.5rem) on desktop, tapering to `space-md` (1rem) on mobile.

### Input Fields & Context Prompt Inputs
- Auto-expanding text areas built with Inter `body-md`. Outlines feature 1px border `#334155`, shifting to `#635BFF` with an inner ring shadow `0 0 0 1px #635BFF` on focus.
- Integrated trailing accessory items for dynamic token counts, attachment previews, and instant local-model toggle switches.

### Checkboxes, Radios & Task Matrices
- Sized at 16x16px with 4px border radius for checkboxes and full circles for radio inputs. Checked state fills with `#635BFF` displaying an optical-weight checkmark icon in pure white.