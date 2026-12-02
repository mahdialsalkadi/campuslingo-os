# CampusLingo OS — Agent Map

Unified Student Study OS for ILMUcode: Jom Bina Hackathon (3–7 Dec 2026).

## Commands

- Bootstrap & verify: `bash init.sh`
- Dev server: `pnpm dev`
- Typecheck: `pnpm typecheck` (`tsc --noEmit`)
- Lint (includes boundary checks): `pnpm lint`
- Format check / write: `pnpm format:check` / `pnpm format`
- Unit tests: `pnpm test` (`vitest run`)
- Production build: `pnpm build`

## Tooling & Runtime Gotchas

- Package manager is `pnpm` only; do not introduce `npm` or `yarn` lockfiles.
- Core packages: Next.js App Router, Tailwind CSS, `ts-fsrs`, `pdfjs-dist`, `vitest`.
- `pdfjs-dist` must load its worker from `public/` or a bundled worker in client components only (`"use client"`).
- Voice STT/TTS uses browser Web Speech API (`en-MY`, `ms-MY`) and must always keep a text input fallback when no microphone is available.
- Generated `Explain This` visuals (`HTML + Inline SVG + GSAP/CSS`) must render exclusively inside `<iframe sandbox="allow-scripts">` with an error fallback, never via `dangerouslySetInnerHTML`.
- Realtime room sync defaults to browser `BroadcastChannel` when `NEXT_PUBLIC_SUPABASE_URL` is unset, and switches to Supabase Realtime when configured.

## Security & Product Invariants

- Never store UTM credentials or passwords server-side; use Moodle iCal URL, client-side token/import, or manual PDF upload.
- Never expose `ILMU_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in client code or `NEXT_PUBLIC_*` variables.
- Never generate or export finished student assignment answers; Assignment Coach only provides step breakdowns, slide-page pins, and non-writing Rubric-Gap checks.
- Keep a zero-login 1-click Live Demo Mode on the landing page so judges can test all 4 views and Co-op/Versus raids immediately.
- Never flip `"passes": true` in `feature_list.json` until automated tests and a live smoke check confirm the acceptance criteria.

## Reference Docs (Read On Demand)

- `docs/ARCHITECTURE.md` — Read before adding new modules, API routes, or state boundaries (enforces domain/server/UI separation).
- `docs/DESIGN.md` — Read before building or modifying UI components (tokens, layout hierarchy, and visual QA rules).
- `feature_list.json` — Read at the start of every session to pick the next failing milestone (`"passes": false`) and verify its exact acceptance criteria.
- `.agents/rules/server-api.md` — Read when editing `src/app/api/**` or `src/server/**`.
- `.agents/rules/ui-client.md` — Read when editing `src/components/**` or `src/app/**`.
- `.agents/skills/verify-milestone/SKILL.md` — Read before marking any feature complete or opening a handoff.
