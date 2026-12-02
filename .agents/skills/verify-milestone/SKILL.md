---
name: verify-milestone
description: Run full verification checks and safely update feature_list.json after completing a milestone.
---

# Verify Milestone Workflow

1. Run `pnpm typecheck && pnpm lint && pnpm test && pnpm build`.
2. Start the app (`pnpm dev` or `pnpm start`) and verify the new feature end-to-end in a browser (checking console for zero runtime errors).
3. Confirm all acceptance criteria for the target feature ID in `feature_list.json` are met.
4. Only after steps 1–3 pass, flip `"passes": true` for that feature ID in `feature_list.json` and commit with a clear message referencing the feature ID (e.g., `feat(F03): implement deterministic marks-at-risk engine`).
