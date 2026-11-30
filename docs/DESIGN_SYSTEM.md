# Design System — Clean Alabaster (Light-First) & Dark Slate (Opt-In)

## Light Theme Default (`:root`, `[data-theme='light']`, `.clean-alabaster` in `src/styles/tokens.css`)
Clean Alabaster is the first-visit default regardless of OS color scheme.
- **Canvas:** `#F6F8FC` (`--rl-canvas`)
- **Primary Surface (Cards):** `#FFFFFF` (`--rl-surface`)
- **Low / Container Surface:** `#F1F5F9` (`--rl-surface-low`), `#EEF2F9` (`--rl-surface-container`)
- **Border:** `#E2E8F0` (`--rl-border-default`), `#CBD5E1` (`--rl-border-strong`)
- **Text:** `#0F172A` (`--rl-text-primary`), `#475569` (`--rl-text-secondary`), `#526075` (`--rl-text-muted`)
- **Accents:** `#635BFF` (`--rl-primary`), `#4338CA` (`--rl-primary-subtle-fg`), `#046C4E` (`--rl-on-device-fg`), `#92400E` (`--rl-warning-fg`), `#B91C1C` (`--rl-error-fg`)

## Dark Theme (`[data-theme='dark']`, `.dark-slate` — Explicit User Opt-In Only)
Dark Slate activates only when the user explicitly selects dark mode in-app (`localStorage['rl_theme_preference'] = 'dark-slate'`).
- **Canvas:** `#191919` (`--rl-canvas`)
- **Sidebar / Low Surface:** `#202020` (`--rl-sidebar-surface`, `--rl-surface-low`)
- **Primary Surface (Cards):** `#252525` (`--rl-surface`)
- **Elevated / Container Surface:** `#2B2B2B` (`--rl-surface-elevated`, `--rl-surface-container`)
- **Hover / Bright Surface:** `#303030` (`--rl-surface-bright`)
- **Border:** `#363636` (`--rl-border-default`)
- **Text:** `#F5F5F5` (`--rl-text-primary`), `#B4B4B4` (`--rl-text-secondary`), `#929292` (`--rl-text-muted`)
- **Accents:** `#635BFF` (`--rl-primary`), `#A78BFA` (`--rl-primary-subtle-fg`), `#4ADE80` (`--rl-on-device-fg`), `#FBBF24` (`--rl-warning-fg`), `#F87171` (`--rl-error-fg`)
