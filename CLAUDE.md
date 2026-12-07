# CLAUDE.md

Personal portfolio site for Alex Holm. A single-page Nuxt 2 app styled to look like Windows 7 (via `7.css`) over a "matrix rain" canvas, plus two small AWS Lambda functions.

## Layout

- `frontend/` — Nuxt 2 SPA (`ssr: false`), Vue 2 + TypeScript. **All npm commands run from here.**
  - `pages/index.vue` — the only page. Draws the canvas and toggles which section window is shown via `onInterestEvent(selected)`.
  - `components/*.vue` — one "window" per section (home, education, experience, extracurricular, technology). Each emits `selectedradio` with a section key to switch, or `false` to close.
  - `components/santa/` — Secret Santa form; calls the public `secretSanta` API Gateway route; the Lambda validates input and verifies the Stripe payment server-side.
  - `components/stripe/` — Stripe payment UI; calls the `createPaymentIntent` Lambda.
  - `contants/copy.ts` — **all user-facing text lives here** (note the folder is spelled `contants`; don't "fix" it without updating every import). `contants/types.ts` has shared interfaces.
  - `assets/global.css` — global styles.
- `projects/` — Lambda handlers (`index.mjs`, ESM, `export const handler`). `createPaymentIntent` uses Stripe (`STRIPE_SKEY`); `secretSanta` sends SMS via AWS SDK.
- `.github/workflows/main.yml` — on push to `master`: install → lint → build → sync `frontend/dist` to S3 + CloudFront invalidation, and zip/upload both Lambdas. **Pushing to master deploys to production.**

## Commands (from `frontend/`)

```bash
npm install        # first time; node_modules is not committed
npm run dev        # local dev server (http://localhost:3000)
npm run lint       # eslint .ts/.js/.vue — CI fails on lint errors
npm run lintFix    # eslint --fix
npm run build      # production build, what CI runs
```

There is no test suite. "Done" means `npm run lint` and `npm run build` both pass.

## Conventions

- Style: 2-space indent, no semicolons, single quotes, no trailing commas (`.prettierrc`), and **no space before function parens** (`function foo()`, `data()`). Self-close all tags, including normal HTML (`<div />`, `<br />`).
- New section = new component in `components/` that reads its text from an export in `copy.ts`, uses the `window glass` / `title-bar` / `window-body` markup from 7.css, plus a flag and `case` in `pages/index.vue` and a link in `home.vue`. Copy `technology.vue` as the template.
- Components use the options API (`Vue.extend({...})` or plain object export). Don't introduce the composition API, Vuex, or Nuxt 3 idioms — this is Nuxt 2.
- Keep content changes in `copy.ts`, not hardcoded in templates.

## Gotchas

- CI uses Node 16; local may be newer. Avoid syntax/deps that need Node > 16 in the build.
- Anything in `nuxt.config.js` `env` ends up in the **client bundle**. Only public values (like `STRIPE_PKEY`) belong there; AWS keys leaked this way before. CI fails the build if `frontend/dist` contains secret-looking strings (`.github/scripts/check-bundle-secrets.sh`).
- Never run `npm run deploy`, `aws ...`, or push to `master` without explicit instruction — all of them hit production.
- `.env` files hold real secrets; don't read or print them.

## Security and dependency automation

- `.github/dependabot.yml`: weekly grouped minor/patch PRs for `frontend/`, `projects/createPaymentIntent` and GitHub Actions. Nuxt/Vue/ESLint/TypeScript/Stripe majors are ignored (they need hand migration).
- `.github/workflows/security.yml`: dependency-review (blocks high/critical on PRs), CodeQL, gitleaks.
- `.github/workflows/deps-audit.yml`: monthly Claude Code run of the `deps-audit` skill; opens a **draft** PR. Run the same audit locally with `/deps-audit`.
- Bot PRs never deploy (deploy jobs are push-only) and nothing auto-merges. Review them like any change: merging deploys to production.
