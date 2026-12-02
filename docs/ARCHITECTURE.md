# CampusLingo OS — Architecture (1-Page Map)

## System Goal

One distraction-free web workspace unifying four student study loops: LMS deadline/slide intake, interactive PDF comprehension, gamified FSRS voice practice (Solo, Co-op Boss, and Versus Arena), and non-cheating assignment coaching.

## Module Boundaries

1. **Domain Layer (`domain`)**
   - Pure, deterministic TypeScript: data contracts, FSRS scheduling math, `Marks at Risk` risk scoring (`weight * (1 - retrievability) * urgency`), and Co-op/Versus score/HP reducers.
   - Zero framework, browser DOM, or network dependencies. Must be 100% unit-tested.
2. **Server Layer (`server` + API routes)**
   - Sole owner of `ILMU` API calls, Moodle iCal fetching/parsing, and optional Supabase service operations.
   - Enforces strict JSON schema validation on all LLM outputs before returning them to the client. Never receives or persists UTM passwords.
3. **Realtime Layer (`realtime`)**
   - Abstracts synchronized room state (active slide page, JSON canvas annotations, shared countdown timer, `I'm Lost` pings, post-timer `coop` Boss HP or `versus` leaderboard).
   - Uses Supabase Realtime when env keys are configured, automatically falling back to local `BroadcastChannel` for zero-config two-tab development and judging demos.
4. **UI Layer (`app` + `components`)**
   - Four sidebar workspaces sharing one client state store: Dashboard, Co-op Slide Studio, CampusLingo Raid, and Assignment Coach.
   - Never imports from `server` (enforced by ESLint). Renders AI-generated visual explanations strictly inside sandboxed iframes.

## Core Data Flow

1. **Intake:** Moodle iCal / Smart Paste / Slide PDF import (or 1-click Demo Course) populates courses, weighted deadlines, and slide text chunks.
2. **Risk Loop:** Domain engine combines deadline weight, days remaining, and FSRS retrievability into per-course `Marks at Risk`.
3. **Comprehension Loop:** Selecting a slide region triggers `/api/explain` (voice script EN/BM + sandboxed SVG/HTML visual) and optionally queues a high-priority FSRS card.
4. **Practice & Raid Loop:** Solo or post-timer Co-op/Versus sessions run MCQs and voice-graded open answers, updating FSRS stability, Boss HP or Versus scores, and immediately lowering `Marks at Risk`.
5. **Assignment Loop:** Assignment Coach maps rubric items to exact slide page numbers (deep-linking into Slide Studio) and audits student drafts for missing rubric coverage without generating essay prose.
