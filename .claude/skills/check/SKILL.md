---
name: check
description: Run the same lint and build steps CI runs for the portfolio frontend, and fix any failures. Use before committing or when asked to verify changes.
---

Run what `.github/workflows/main.yml` runs, from `frontend/`:

1. If `frontend/node_modules` is missing, run `npm install`.
2. `npm run lint`. If it fails, try `npm run lintFix`, then fix the rest by hand and re-run until clean.
3. `npm run build`. If it fails, read the error, fix the cause, and re-run.
4. If anything under `projects/` changed, run `node --check` on each changed `index.mjs`.

Report pass/fail for each step. Don't commit or push.
