# GramAI Design System

Centralized design tokens and reusable UI primitives for the frontend.

## Design tokens

All tokens live in `:root` in `frontend/src/index.css`.

### Color

- **Primary** (green ramp) — brand, actions, active states. `--color-primary-50` … `900`.
- **Accent** (amber) — highlights, uploads, CTAs. `--color-accent-50` … `800`.
- **Secondary** (teal) — alternate charts, farmer badges. `--color-secondary-50/100/300/500/600/700/800`.
- **Neutrals** — surfaces, borders, text. `--color-neutral-0` … `950`.
- **Semantic** — `success`, `warning`, `danger`/`error`, `info` with `-100` backgrounds.
- **Aliases** — `--color-primary`, `--color-bg`, `--color-surface`, `--color-surface-muted`, `--color-border`, `--color-border-strong`, `--color-text`, `--color-text-muted`.

Legacy aliases (`--leaf`, `--sun`, `--cream`, `--sand`, `--text`, `--text-dim`, `--danger`, …) map to the new tokens so old component classes keep working.

### Typography, spacing, radius, elevation, motion, z-index

- `--font-sans` stack; size `xs`–`5xl`; weights `regular`–`extrabold`.
- 8-pt spacing grid: `--space-1` = 4px … `--space-10` = 96px.
- Radius: `--radius-sm` 6px … `--radius-2xl` 20px, `--radius-full`.
- Shadows: `--shadow-sm` … `--shadow-2xl`.
- Motion: `--duration-fast` 150ms, `--duration-normal` 250ms, `--ease`.
- Breakpoints: `--bp-md` 768px, `--bp-lg` 1024px, `--bp-xl` 1440px.
- Z-index: `--z-dropdown` 100, `--z-modal` 1000, `--z-toast` 2000.

## UI primitives

Located in `frontend/src/components/ui/`.

| Component | Purpose |
|---|---|
| `Button` | Variants `primary`/`secondary`/`ghost`/`danger`/`success`; sizes `sm`/`md`/`lg`; `loading` spinner. |
| `Field` | Label + hint + error wrapper for inputs/selects. |
| `Card` | Surface container, optional `interactive`. |
| `Badge` | Tones `neutral`/`success`/`warning`/`danger`/`info`/`primary`. |
| `Modal` | Accessible dialog — focus trap, Esc to close, overlay click, `role="dialog"`. |
| `ConfirmDialog` | Confirmation wrapper around `Modal` (replaces `window.confirm`). |
| `Skeleton` | Loading placeholder. |
| `EmptyState` | Empty/loading illustration + text. |
| `Alert` | Tones `error`/`success`/`warning`/`info`, `role="alert"`/`"status"`. |
| `Toast` | `ToastProvider` + `useToast()` for transient feedback. |
| `ErrorBoundary` | Catches render errors (wrapped in `main.jsx`). |

## Conventions

- Use token variables, never hardcoded hex.
- 8-pt spacing; radius from the scale.
- Complete button states: `:hover`, `:active`, `:disabled`, `:focus-visible`.
- Prefer `Badge` over ad-hoc colored spans; `Alert` over raw `.error` divs.
- Interactive elements need visible `:focus-visible` outlines.
- Respect `prefers-reduced-motion`.
- Mobile: sidebars collapse to drawer + backdrop; tables scroll in `.table-wrap`.