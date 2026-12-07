---
name: add-section
description: Add a new section window to the portfolio (e.g. Projects, Awards) wired into the home menu. Use when asked to add a new section, page area, or window to the site.
argument-hint: <section name>
---

Add a new portfolio section named "$ARGUMENTS". Follow the existing pattern exactly:

1. **Copy** — in `frontend/contants/copy.ts`, add `export const <key> = { title: '...', content: [{ heading, text }] }`. Ask for the real content if none was given; don't invent biography details.
2. **Link** — add the label to `home.links` in `copy.ts`, and add the matching radio/link in `frontend/components/home.vue` so it emits `selectedradio` with `<key>`.
3. **Component** — create `frontend/components/<key>.vue` by copying `technology.vue`: same `window glass transparent` markup, close button emitting `selectedradio` with `false`, a unique `name`, scoped styles.
4. **Page** — in `frontend/pages/index.vue`: import and register the component, add a `<key>Event: false` data flag, render it with `v-if`, reset the flag at the top of `onInterestEvent`, and add a `case '<key>'`.
5. Run `/check`.
