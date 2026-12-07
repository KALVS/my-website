---
name: deps-audit
description: Scan the portfolio for vulnerable or outdated dependencies (frontend and Lambdas), apply safe updates, verify lint and build, and prepare a PR. Use when asked for a security/dependency audit, to fix npm audit findings, or to update dependencies. Also run by the scheduled deps-audit GitHub workflow.
---

Scope: `frontend/` (Nuxt 2 SPA), `projects/createPaymentIntent` (Stripe Lambda, has a `package.json` whose `node_modules` is zipped and deployed), and `projects/secretSanta` (no `package.json`; uses the `@aws-sdk/client-sns` bundled with the Lambda runtime set by `LAMBDA_RUNTIME` in `.github/workflows/main.yml`).

Dependabot already opens weekly minor/patch PRs. This skill covers what it can't: transitive vulnerabilities that need `overrides`, removing unused dependencies, majors that need code changes, and the Lambda runtime. Check open Dependabot PRs first if you can, and don't duplicate one.

## Hard rules

- Never run `aws`, `npm run deploy`, or push to `master`. Never merge or enable auto-merge.
- Don't edit `.github/`, `.claude/`, or `CLAUDE.md`. The scheduled workflow rejects a patch that touches them. Put suggested changes there (for example a new `LAMBDA_RUNTIME`) in the PR body instead.
- Stay on Nuxt 2 / Vue 2 / ESLint 8. No Nuxt 3, Vue 3, or ESLint 9 migrations; list them as "needs a human" instead.
- The build must work on Node 16 (CI). Don't take a version whose `engines.node` excludes 16.
- Keep `frontend/package-lock.json` at lockfileVersion 3 (use npm 9 or later, never `npm i --lockfile-version` lower).
- Don't read or print `.env` files.

## Steps

1. **Scan.** In `frontend/` and `projects/createPaymentIntent`:
   - `npm audit --json` (all deps) and `npm audit --omit=dev` (what ships).
   - `npm outdated`.
   - For `frontend/`, check whether `express`, `cors`, `stripe`, `dotenv`, `@types/cors` and `dotenv-webpack` are imported anywhere outside `node_modules` (grep `frontend/` excluding `node_modules`, `.nuxt`, `dist`, and check `nuxt.config.js`). Unused ones are server-side leftovers: remove them.
   - For `projects/secretSanta`: note `LAMBDA_RUNTIME` and whether a newer supported Node.js Lambda runtime exists. Report only.
2. **Fix**, smallest change first:
   - `npm audit fix` (never `--force`).
   - Remove unused dependencies with `npm uninstall`.
   - Bump direct deps within the rules above. For a vulnerable transitive dep with no fixed parent, add an `overrides` entry pinned to the patched version, with the advisory ID in the PR body.
   - For `stripe` majors in the Lambda: only if `index.mjs` needs no API change, or the change is small and you make it. Both Lambdas call Stripe; say so in the PR body.
   - Fix any lint or type errors the bumps cause.
3. **Verify** from `frontend/`: `npm ci`, `npm run lint`, `npm run build`, then `../.github/scripts/check-bundle-secrets.sh dist`. For the Lambda: `npm install` in `projects/createPaymentIntent` (it has no committed lockfile; adding one is fine and makes the deploy zip reproducible) and `node --check index.mjs` for each changed handler. If something can't be fixed, revert that one bump and list it under "needs a human".
4. **Report.** Write the PR body as Markdown:
   - Summary line: counts of advisories before and after (`npm audit` totals by severity) for each package.
   - Table of changes: package, from → to, why (advisory ID / outdated / unused).
   - Removed packages.
   - Needs a human: majors skipped, unfixable advisories, Lambda runtime suggestion.
   - Verification: the commands run and their result.

## Where the output goes

- **Scheduled workflow (CI mode, the prompt says so):** don't commit, branch or push; write the PR body to `.deps-audit/PR_BODY.md` and leave changes in the working tree. If there is nothing worth changing, write no files and say so. The workflow re-verifies, commits and opens the PR.
- **Local, on demand:** create a branch `claude/deps-audit-YYYYMMDD` from up-to-date `master`, commit there, and show the PR body. Ask before pushing or opening the PR.
