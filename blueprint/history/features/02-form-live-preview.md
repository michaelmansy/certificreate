# Feature: Form + live preview

**From build-plan:** feature 2
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/form-live-preview`

## Goal

Add the input form for a certificate's recipient name, course, date, and
instructor, bound live to the `Certificate` component from feature 1 so the
preview updates as the user types - the first interactive piece of the app,
with no submit step.

## In scope

- A client component with four controlled text inputs: recipient name,
  course, date, instructor name - each with an associated `<label>`
- Live binding: every keystroke updates the rendered `Certificate` preview
  immediately, no submit button or debounce
- Page layout on `/`: the form alongside the live preview, form above preview
  on narrow viewports, using the dark app-chrome tokens from `app/globals.css`
  (`background`, `surface`, `border`, `muted`, `accent`) for the form's own
  styling - the certificate itself stays on its fixed light palette, unchanged
- All four fields start empty

## Out of scope

- The template/style system and a template picker (feature 5) - still only the
  one Black Border template from feature 1
- Brand settings and defaulting the instructor field from saved brand settings
  (feature 6) - instructor starts blank and is typed manually for now
- PNG/PDF export and the download buttons (features 3-4)
- Certificate history and remembering the last form values across reloads
  (feature 7)
- A real date picker, date/text formatting, Zod validation, long-name
  auto-fit, and crafted empty-state treatment (feature 8) - blank fields
  simply render blank certificate text, which is acceptable for now
- Any change to `components/certificate/Certificate.tsx` itself

## Build loop

Build one small step at a time. Per `blueprint/config.json`,
`workflow.stepReview` is `feature`, so this produces one review packet after
all steps instead of pausing after each one. `workflow.checkpointCommits` is
`disabled`, so no checkpoint commits during the build; `/complete` makes the
final feature commit. Never accept a review packet that has not been read;
split any diff too large to review.

## Build steps

- [x] **Step 1 - Build the `CertificateForm` client component** - Create
  `components/certificate-form/CertificateForm.tsx` with `"use client"`. Hold
  `recipientName`, `course`, `date`, `instructorName` in `useState`, each
  initialized to `""`. Render four labeled text inputs (`<label htmlFor>` /
  `id` pairs - `date` is a plain text input in this feature, not a date
  picker) styled with the `surface`/`border`/`muted`/`accent` Tailwind tokens,
  and the `Certificate` component from feature 1 fed directly from that state,
  laid out side by side (form stacking above the preview below a sensible
  breakpoint, per `project-overview.md`'s UI/UX section). *Done when:*
  `npm run lint` and `npm run build` both pass with no errors or warnings in
  the new file.

- [x] **Step 2 - Wire it into `/`** - Replace the hard-coded placeholder
  `Certificate` render in `app/page.tsx` with `<CertificateForm />`, removing
  the now-unused literal props. *Done when:* `npm run build` passes, and
  `npm run dev` then visiting `/` shows the empty form next to the certificate
  preview, and typing into any field updates the certificate text immediately
  with no page reload.

## Files / areas

- `components/certificate-form/CertificateForm.tsx` - new
- `app/page.tsx` - renders `CertificateForm` instead of a hard-coded
  `Certificate`

## Data / contracts

- Form state: `{ recipientName: string; course: string; date: string;
  instructorName: string }` - identical shape to feature 1's
  `CertificateProps`, held in local component state only. Nothing is
  persisted or sent anywhere in this feature.

## Testing

- No test command is configured yet (per `AGENTS.md`), and this feature has no
  parsers, formatters, or validators to unit-test - it's controlled-input
  state feeding a presentational component.
- Verify with `npm run lint` and `npm run build` after each step, and a manual
  check in the dev server for Step 2: type into each field and confirm the
  certificate preview updates live (no `Browser tests` command exists yet, so
  this is the available evidence).

## Notes for the AI

- Keep every field a plain controlled text input. Don't add a date picker,
  a template picker, validation, or brand-settings wiring - those are
  features 5, 6, and 8.
- Pass field values to `Certificate` as plain text props exactly as today;
  React already escapes them, so no raw-HTML rendering path should be
  introduced here.
- Don't add `localStorage` reads/writes or remember values across reloads -
  that's feature 7.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":4692,"specSha256":"917ac96cfbe7440901b1ac63163c01d8236a5ae8def379440d322f8c33110372","branch":"refs/heads/feature/form-live-preview","head":"f6466467a9b6eeb7c24d1a5552b3a8c8b6151bc4","baseRef":"refs/heads/master","baseCommit":"f6466467a9b6eeb7c24d1a5552b3a8c8b6151bc4","sourceTree":"3d67ddae11949a8f608ab4e86061558b33258410","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

```
npm run dev
```
then open `/` and type into the "Recipient name" field

Expected:

the certificate preview's italic recipient-name line updates character-by-character as you type, with no page reload or submit step

This proves:

the form's state is bound live to the `Certificate` preview, with no server round-trip.
