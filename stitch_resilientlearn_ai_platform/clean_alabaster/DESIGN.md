---
name: Clean Alabaster
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#464555'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4c42e9'
  primary: '#493ee5'
  on-primary: '#ffffff'
  primary-container: '#635bff'
  on-primary-container: '#fefaff'
  inverse-primary: '#c3c0ff'
  secondary: '#0058be'
  on-secondary: '#ffffff'
  secondary-container: '#2170e4'
  on-secondary-container: '#fefcff'
  tertiary: '#006847'
  on-tertiary: '#ffffff'
  tertiary-container: '#00845a'
  on-tertiary-container: '#eefff3'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#321ed2'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.005em
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  code-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

## Brand & Style

This design system expresses calm authority, precision, and cognitive clarity for enterprise and technical education platforms powered by dual-engine AI. The visual language merges modern enterprise SaaS precision with an approachable, focused academic atmosphere. 

Interfaces prioritize low cognitive friction, legibility across complex telemetry and lesson architectures, and absolute trust. Visual hierarchy relies on tonal differentiation across cool alabaster planes rather than heavy line work or overwhelming saturation. High color contrast ensures continuous compliance with WCAG 2.2 AA standards, presenting an environment built for prolonged focus, deep technical learning, and mission-critical reliability.

## Colors

The palette establishes hierarchy through calibrated contrast against a cool alabaster canvas (`#F6F8FC`). Pure white surfaces (`#FFFFFF`) rise above the canvas to isolate workspace contexts, cards, and input fields, while subtle cool greys (`#F1F5F9`, `#E8EDF5`) demarcate nested utility regions.

### Primary Interactive States
- **Primary:** `#635BFF` — Key navigation triggers, primary execution buttons, and dominant active states.
- **Primary Hover:** `#5148DB`
- **Primary Pressed:** `#4338CA`
- **Primary Subtle:** `#EEECFF`
- **Primary Subtle Foreground:** `#4338CA`

### Semantic & Engine Identification
- **On-device AI (Verified Local):** Brand `#10B981`, Background `#E7F8F0`, Foreground `#047857`. Communicates zero-latency, private, offline-capable model execution.
- **Cloud AI (Distributed):** Brand `#3B82F6`, Background `#EAF2FF`, Foreground `#1D4ED8`. Signals heavy parameter models, remote reasoning, and synchronizations.
- **Warning:** Brand `#F59E0B`, Background `#FFF4DB`, Foreground `#92400E`.
- **Error / Disruption:** Brand `#EF4444`, Background `#FEECEC`, Foreground `#B91C1C`.

### Text & Line Hierarchy
- **Text Primary:** `#0F172A` (Headings, primary data, active values)
- **Text Secondary:** `#475569` (Body, metadata, instructions)
- **Text Muted:** `#64748B` (Captions, timestamps, secondary labels)
- **Text Disabled:** `#94A3B8`
- **Text Inverse:** `#FFFFFF`
- **Border Default:** `#E2E8F0`
- **Border Strong:** `#CBD5E1`
- **Focus Ring:** `#635BFF` with 2px offset

## Typography

The typography structure divides responsibilities precisely:
1. **Plus Jakarta Sans:** Drives brand character, editorial authority, and immediate clarity across page titles, course headings, modal banners, and metric cards. Tight tracking (`-0.01em` to `-0.02em`) maintains structural compactness.
2. **Inter:** Handles sustained reading, contextual guidance, tabular layouts, labels, and forms. Neutral geometry prevents reading fatigue across long curriculum and dashboard modules.
3. **JetBrains Mono:** Dedicated exclusively to code execution blocks, raw model telemetry (tokens/sec, context window sizes), keyboard shortcuts, and inline mathematical syntax.

All typography renders using subpixel anti-aliasing. Never apply weights below 400.

## Layout & Spacing

The layout is built upon an 8pt grid with responsive adaptations across three core form-factor thresholds:
- **Mobile (< 768px):** 4 columns, fluid, 1rem (`16px`) page margins, 1rem gutter. Lateral drawers replace static sidebars.
- **Tablet (768px – 1199px):** 8 columns, fluid, 1.5rem (`24px`) page margins, 1.5rem gutter. Collapsible navigation rail (64px collapsed).
- **Desktop (≥ 1200px):** 12 columns, max content constraint of 1440px centered, 2rem (`32px`) margins, 1.5rem gutter. Persistent sidebar navigation (260px fixed width).

Element spacing enforces consistent relationships:
- Spacing within atomic components (button labels to icons, input content to borders) uses `space-xs` (4px) and `space-sm` (8px).
- Internal card padding defaults to `space-lg` (24px) for desktop and `space-md` (16px) for compact viewports.
- Stacked module separation on standard dashboards standardizes to `space-xl` (32px).

## Elevation & Depth

Visual depth follows a tactile, architectural structure where layers step forward from the alabaster floor:

- **Level 0 (Canvas):** `#F6F8FC` — Base background canvas. Completely flat.
- **Level 1 (Surface Cards & Panels):** `#FFFFFF` paired with an ultra-fine border `1px solid #E2E8F0`. Shadow: `0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.02)`.
- **Level 2 (Hovered Cards & Dropdown Menus):** `#FFFFFF` with `1px solid #CBD5E1`. Shadow: `0 4px 6px -1px rgba(15, 23, 42, 0.06), 0 2px 4px -2px rgba(15, 23, 42, 0.04)`.
- **Level 3 (Modals, Command Palettes, Popovers):** `#FFFFFF` with `1px solid #CBD5E1`. Shadow: `0 20px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)`.
- **Level 4 (Focus & Active States):** Accent focus ring with a 2px offset (`box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 4px #635BFF`).

No heavy black drop shadows or uncalibrated blurs are permitted. Surfaces never rely on borders alone or shadows alone; they pair an anchor hairline border with a soft slate-tinted ambient shadow.

## Shapes

The design system standardizes on an 8px (`0.5rem`) corner radius for primary interaction targets and standard surfaces.

- **Inputs, Buttons, Segment Controls, Chips, and Badges:** `rounded` (8px / `0.5rem`).
- **Cards, Panels, Code Blocks, and Modals:** `rounded-lg` (16px / `1rem`).
- **Pills / Status Dots / Engine Badges:** Full circular radiuses (`9999px`) are reserved solely for live telemetry status chips and avatar containers.
- **Inner Nested Elements:** When an element sits within an outer card (such as a code snippet container inside a module card), its border radius must decrease to 6px or 8px to maintain concentric geometric balance with the parent 16px radius.

## Components

### Buttons
- **Primary:** Solid `#635BFF` background, `#FFFFFF` text. Height: 40px (default), 32px (small). Padding: 0 16px. Border radius: 8px. Hover: `#5148DB`. Active: `#4338CA`. Focus ring: 2px `#635BFF` with 2px white offset.
- **Secondary / Outline:** `#FFFFFF` background, `#0F172A` text, `1px solid #CBD5E1` border. Hover: `#F1F5F9` background, `#CBD5E1` border.
- **Subtle / Ghost:** Transparent background, `#475569` text. Hover: `#EEECFF` background, `#4338CA` text.

### Chips & Badges
- **Local AI Engine Badge:** Solid pill or 8px rounded container. `#E7F8F0` background, `#047857` foreground, 1px border `#A7F3D0`. Includes a 6px status indicator circle in `#10B981`.
- **Cloud AI Engine Badge:** `#EAF2FF` background, `#1D4ED8` foreground, 1px border `#BAE6FD`.
- **Interactive Filter Chips:** 32px height, 8px radius. Inactive: `#FFFFFF` with `1px solid #E2E8F0`, `#475569` text. Active: `#EEECFF` background, `1px solid #635BFF`, `#4338CA` text.

### Form Inputs
- **Base Input:** Height 40px, `#FFFFFF` surface, `1px solid #E2E8F0` border, 8px radius. Text: `#0F172A` (14px). Placeholder: `#94A3B8`.
- **Focus State:** Border shifts to `#635BFF`, with a double ring (`box-shadow: 0 0 0 1px #635BFF, 0 0 0 3px #EEECFF`).
- **Error State:** Border shifts to `#EF4444`, ring `#FEECEC`.

### Checkboxes & Radios
- Size: 18px × 18px. Border: 1.5px solid `#CBD5E1`. Radius: 4px (checkbox), 50% (radio).
- Checked: `#635BFF` background and border, with crisp white iconography inside.

### Cards & Module Surfaces
- Base background: `#FFFFFF`, border: `1px solid #E2E8F0`, corner radius: 16px (`rounded-lg`). Padding: 24px (`space-lg`).
- Interactive card variants must show a hover transition to border `#CBD5E1` and elevation shadow Level 2 within 150ms ease-out.

### Code & Telemetry Blocks
- Enclosed containers within learning modules use `#F1F5F9` surface, `1px solid #E2E8F0`, 8px radius, and `JetBrains Mono` typography.
- Status bars within telemetry blocks feature real-time latency meters (green `#10B981` for local inference under 20ms, blue `#3B82F6` for cloud inference with streaming responses).