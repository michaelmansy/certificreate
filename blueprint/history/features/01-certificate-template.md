# Feature: Certificate template

**From build-plan:** feature 1
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/certificate-template`

## Goal

Recreate the "Black Border" certificate design as a self-contained,
themeable component rendered with placeholder data, so the exact visual
target locked in `/prototype` exists as real app code before the form (feature
2) and export pipeline (features 3-4) bind real data and render it
server-side.

## Design reference

- [prototypes/main.html](../../prototypes/main.html) - the locked certificate
  markup, layout, corner flourishes, and footer (instructor / seal / date)
- [prototypes/theme.css](../../prototypes/theme.css) - the locked tokens: dark
  app-chrome palette (`--bg`, `--surface`, `--accent`, ...) and the
  always-light certificate palette (`--cert-bg`, `--cert-border-outer`,
  `--cert-flourish`, ...) plus the font directions (Inter sans for chrome and
  certificate labels, Playfair Display serif for the certificate headline)

## In scope

- Porting the locked theme tokens from `prototypes/theme.css` into
  `app/globals.css`'s `@theme` so Tailwind utilities can reference them
- Switching the app's fonts from the default Geist Sans to Inter, and adding
  Playfair Display, both self-hosted via `next/font/google` (satisfies the
  project-plan's "self-hosted web fonts" requirement)
- A single `Certificate` component recreating the "Black Border" design:
  double border frame, four corner flourishes, eyebrow label, serif title,
  recipient name, course line, and an instructor / seal / date footer
- Rendering that component on `/` with placeholder data so the result is
  visible end to end

## Out of scope

- The input form and live-preview binding (feature 2)
- PNG/PDF export and the Puppeteer render route (features 3-4)
- Additional templates, the theme/style system, and the template picker
  (feature 5) - this feature hard-codes the Black Border look only
- Brand settings, logo upload, and certificate history (features 6-7) - the
  seal stays the static placeholder mark from the design reference
- Date formatting, input validation, and long-name auto-fit (feature 8)

## Build loop

Build one small step at a time. Per `blueprint/config.json`,
`workflow.stepReview` is `feature`, so this produces one review packet after
all steps instead of pausing after each one. `workflow.checkpointCommits` is
`disabled`, so no checkpoint commits during the build; `/complete` makes the
final feature commit. Never accept a review packet that has not been read;
split any diff too large to review.

## Build steps

- [x] **Step 1 - Port the locked theme into `globals.css` and fonts** - Replace
  `app/globals.css`'s `:root` and `@theme inline` blocks with the tokens from
  `prototypes/theme.css`: the fixed dark app-chrome palette (no
  `prefers-color-scheme` toggle - the locked design has one dark chrome, not a
  light/dark switch) and the always-light certificate palette, mapped into
  Tailwind `@theme inline` color/radius tokens (`--color-background`,
  `--color-surface`, `--color-accent`, `--color-cert-bg`,
  `--color-cert-border-outer`, etc.) so components can use plain Tailwind
  utilities instead of raw `var()` calls. In `app/layout.tsx`, replace the
  `Geist` sans import with `Inter` and add `Playfair_Display` (both via
  `next/font/google`, both exposed as CSS variables consumed by
  `--font-sans`/`--font-serif` in `@theme inline`); drop the now-unused
  `Geist_Mono` import since the locked theme defines no mono typeface.
  *Done when:* `npm run build` succeeds; `app/globals.css` contains one `:root`
  block (no `prefers-color-scheme` override) with the ported `--bg`/`--accent`/
  `--cert-*` tokens; `app/layout.tsx` loads Inter and Playfair Display.

- [x] **Step 2 - Build the `Certificate` component** - Create
  `components/certificate/Certificate.tsx`, a server component that recreates
  `prototypes/main.html`'s `.certificate` markup with Tailwind utilities bound
  to the tokens from Step 1: the double border frame, the four corner-flourish
  SVGs (as a small local `CornerFlourish` helper to avoid repeating the inline
  SVG four times), the "Certificate of Completion" eyebrow, serif title,
  recipient name, course line, and the instructor / circular seal / date
  footer row. Props: `recipientName`, `course`, `date`, `instructorName`
  (all `string`); the seal stays the static "C" placeholder mark from the
  reference - no logo prop yet. *Done when:* `npm run lint` and
  `npm run build` both pass with no errors or warnings in the new file.

- [x] **Step 3 - Render it with placeholder data on `/`** - Replace the
  default create-next-app boilerplate in `app/page.tsx` with a dark page
  background (using the new `background`/`foreground` Tailwind tokens) that
  centers the `Certificate` component, passed representative placeholder
  values (e.g. `recipientName="Jordan Ellis"`, `course="Advanced React
  Patterns"`, `date="November 24, 2026"`, `instructorName="Brad Traversy"`).
  *Done when:* `npm run build` passes, and `npm run dev` then visiting
  `http://localhost:3000` shows the Black Border certificate on the dark
  background, matching `prototypes/main.html`'s certificate card.

## Files / areas

- `app/globals.css` - theme tokens
- `app/layout.tsx` - font setup
- `components/certificate/Certificate.tsx` - new
- `app/page.tsx` - renders the component with placeholder data

## Data / contracts

- `CertificateProps`: `{ recipientName: string; course: string; date: string;
  instructorName: string }`. `date` is a pre-formatted display string in this
  feature - date-picking and formatting are feature 8's job.
- No persisted data yet; values are placeholder literals passed directly from
  `app/page.tsx`. This is not the final `Template`/`CertificateHistoryEntry`
  shape from `project-overview.md` - those apply once the form (feature 2)
  and history (feature 7) exist.

## Testing

- No test command is configured yet (per `AGENTS.md`), so there is no required
  test gate, and this feature has no parsers, formatters, or validators to
  unit-test regardless - it is a presentational component with static
  placeholder props.
- Verify with `npm run lint` and `npm run build` after each step, and a manual
  check against `prototypes/main.html` in the dev server for Step 3 (no
  `Browser tests` command exists yet, so this is the available evidence).

## Notes for the AI

- Keep the component hard-coded to the one "Black Border" look. Do not add a
  template id, a theme-variant prop, or a picker - that abstraction belongs to
  feature 5 and isn't needed yet.
- Do not add a logo-upload prop or any local-storage read/write here - brand
  settings and history are features 6-7.
- Reuse the Tailwind tokens from Step 1 everywhere instead of hard-coded hex
  values or raw `var(--cert-...)` calls, so the look stays driven from one
  place.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":6899,"specSha256":"406f2f7ea7297b62596c593ee512d4064677182f60041d79dc544eb39e28854d","branch":"refs/heads/feature/certificate-template","head":"f7545aa3fdc5cf4796762cba744a9ac886ba607e","baseRef":"refs/heads/master","baseCommit":"f7545aa3fdc5cf4796762cba744a9ac886ba607e","sourceTree":"5f907199f5cd2e62046d29ff9a31e0a533d36f09","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

```
npm run dev
```
then open `http://localhost:3001` (or whichever port the dev server reports if 3000/3001 are busy)

Expected:

A dark page with the "Black Border" certificate centered: blue double border with corner flourishes, "Certificate of Completion" eyebrow, "Advanced React Patterns" as the large serif headline, italic "Jordan Ellis" below it, the fixed completion line, and a footer reading "Brad Traversy / Instructor" - a circular "C" seal - "November 24, 2026 / Date".

This proves:

the Black Border certificate component renders end-to-end with real data on the new locked theme, matching `prototypes/main.html`.
