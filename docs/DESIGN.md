# CampusLingo OS — Design System & Visual QA

## Visual Direction

Clean, high-focus academic studio aesthetic (not a noisy gaming dashboard). Clear typographic hierarchy, high contrast, zero clutter.

## Design Tokens

- **Canvas Background:** `#F8FAFC` (light) / `#0F172A` (dark mode optional)
- **Surface Card:** `#FFFFFF` with `1px solid #E2E8F0`, radius `12px`
- **Primary Brand (Action / Focus):** Indigo `#4F46E5` (hover `#4338CA`)
- **Semantic Status:**
  - Danger / High Marks at Risk: `#DC2626` (soft bg `#FEF2F2`)
  - Warning / Due Soon: `#D97706` (soft bg `#FFFBEB`)
  - Safe / Mastered / Co-op Shield: `#059669` (soft bg `#ECFDF5`)
  - Versus / Competitive Accent: `#7C3AED` (soft bg `#F5F3FF`)
- **Typography:** `Inter` / system sans for UI; `JetBrains Mono` for timers, `Marks at Risk %`, and room codes. Minimum body text `14px`.

## Layout Rules

- **App Shell:** Fixed left sidebar (`240px` desktop, collapsible drawer mobile) with exactly 4 tabs: `Dashboard`, `Slide Studio`, `CampusLingo`, `Assignment Coach`, plus top bar showing active course, `Marks at Risk` pill, language toggle (`EN` / `BM`), and `Demo Mode` indicator.
- **Slide Studio:** 65% PDF canvas + 4-tool floating toolbar (`Highlight`, `Pen`, `Sticky Note`, `Add Blank Page`), 35% right drawer for `Explain This` (audio player + sandboxed SVG visual + `+ Add to FSRS`).
- **Raid Arena:** Centered focus card (`max-w-2xl`), visible Boss HP bar (Co-op) or live 2-column scoreboard (Versus), prominent `Hold/Tap to Speak` mic button paired with a text input fallback.

## Visual QA Checklist (Before Shipping)

- Landing view loads directly into usable workspace with 1-click `Try Live UTM Demo` (no login wall).
- Zero horizontal overflow at `390px` (mobile) and `1440px` (desktop).
- Sandboxed SVG visuals fit container bounds without clipping or broken scripts.
- All interactive controls have visible focus rings and clear loading/error states.
