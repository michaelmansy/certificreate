# Feature: PNG export

**From build-plan:** feature 3
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/png-export`

## Goal

Add a server-rendered PNG export: a Puppeteer-backed route that renders the
same `Certificate` component the live preview uses and returns a
high-resolution PNG, plus a "Download PNG" control on the form that downloads
the certificate matching the current field values.

## In scope

- Install the full `puppeteer` package (not `puppeteer-core`) as a
  `dependencies` entry. Add `.puppeteerrc.cjs` at the repo root pointing
  Chrome's download cache at `.cache/puppeteer`, and add `.cache` to
  `.gitignore` - these are the project's already-settled deployment decisions
  from `build-plan.md`'s "Deployment notes," applied now so the install itself
  doesn't relitigate them.
- A shared, lazily-launched Puppeteer browser instance (`lib/puppeteer-browser.ts`):
  launched once on first use and reused across requests (never relaunched per
  request), with launch args `--no-sandbox`, `--disable-setuid-sandbox`,
  `--disable-dev-shm-usage`. A small in-process queue caps concurrent renders
  at 2 - further requests wait for a free slot rather than opening unbounded
  pages.
- An internal print route at `/print/certificate` that reads `recipientName`,
  `course`, `date`, `instructorName` from the query string (each defaulting to
  `""`, same as the live form) and renders only the existing `Certificate`
  component with no form, no app chrome, and no extra wrapper. This route has
  no UI entry point; it exists solely as the page Puppeteer navigates to so the
  server render is the same markup/CSS as the browser preview.
- `id="certificate"` added to `Certificate`'s root element so Puppeteer can
  target it directly with an element screenshot instead of manual clip math.
- `GET /api/export/png`: builds the print-route URL for the current request's
  own origin from the same four query params, gets a page from the shared
  browser (queued if 2 renders are already in flight), navigates to it, awaits
  `document.fonts.ready` before capturing (so self-hosted fonts are loaded,
  per `build-plan.md`), screenshots the `#certificate` element at
  `deviceScaleFactor: 2`, closes the page, and returns the PNG bytes with
  `Content-Type: image/png` and `Content-Disposition: attachment` using a
  filename slugged from recipient name and course (falling back to
  `certificate.png` when both are blank). A render failure returns a 500 JSON
  `{ "error": string }` body instead of a broken image.
- A "Download PNG" link in `CertificateForm`, styled with the existing
  `accent`/`accent-ink`/`accent-hover` tokens, pointing at
  `/api/export/png` with the current field values as query params, so it
  always downloads whatever the preview currently shows.

## Out of scope

- PDF export (feature 4) - the shared browser/queue helper is written so
  feature 4 can reuse it, but no PDF route or button here.
- The template/style picker (feature 5), brand settings and the logo mark
  (feature 6), certificate history and remembered form values (feature 7),
  and input polish - date picker, Zod validation, long-name auto-fit, empty
  states (feature 8).
- Deploying to Render. `build-plan.md` is explicit that the first deploy
  happens manually once this route works locally and is not its own
  build-plan step; nothing here touches hosting.
- Any change to `CertificateForm`'s existing four fields or their layout
  beyond adding the download link.

## Build loop

Build one small step at a time. Per `blueprint/config.json`,
`workflow.stepReview` is `feature`, so this produces one review packet after
all steps instead of pausing after each one. `workflow.checkpointCommits` is
`disabled`, so no checkpoint commits during the build; `/complete` makes the
final feature commit. Never accept a review packet that has not been read;
split any diff too large to review.

## Build steps

- [x] **Step 1 - Install Puppeteer and pin its Chrome cache** - Add
  `.puppeteerrc.cjs` at the repo root:
  ```js
  module.exports = {
    cacheDirectory: require("path").join(__dirname, ".cache", "puppeteer"),
  };
  ```
  Add `.cache` to `.gitignore`. Run `npm install puppeteer` so it lands in
  `dependencies` (not `devDependencies`). *Done when:* `puppeteer` appears
  under `dependencies` in `package.json`, `.cache/puppeteer` contains a
  downloaded Chrome build, and `npm run lint` / `npm run build` still pass.

- [x] **Step 2 - Build the internal print route** - Add `id="certificate"` to
  the root `div` in `components/certificate/Certificate.tsx`. Create
  `app/print/certificate/page.tsx` as a server component that reads the four
  query params from `searchParams` (each `typeof value === "string" ? value : ""`)
  and renders `<Certificate recipientName={...} course={...} date={...}
  instructorName={...} />` with nothing else around it. *Done when:* `npm run
  build` passes, and in the dev server (ask the user to run `npm run dev`)
  visiting `/print/certificate?recipientName=Jane&course=Testing&date=Today&instructorName=Sam`
  renders only that certificate with those values, no header or form.

- [x] **Step 3 - Shared browser/queue helper and the PNG export route** -
  Create `lib/puppeteer-browser.ts` exporting an async function that: launches
  (or reuses) one shared `puppeteer` browser with the three launch flags
  above, limits concurrent in-flight renders to 2 via a small queue, opens a
  new page per render, navigates it to a given URL, awaits
  `page.evaluate(() => document.fonts.ready)`, screenshots the `#certificate`
  element handle with `deviceScaleFactor: 2`, closes the page, and returns the
  PNG `Buffer`. Create `app/api/export/png/route.ts` with a `GET` handler that
  reads the four query params (each defaulting to `""`), builds the
  `/print/certificate` URL from `request.nextUrl.origin`, calls the helper,
  and returns the buffer with `Content-Type: image/png` and
  `Content-Disposition: attachment; filename="<slug>.png"` (slug from
  recipient name + course, lowercased and hyphenated, or `certificate` when
  both are blank). Wrap the render call in try/catch; on failure, log the
  error server-side and return a 500 with JSON `{ "error": "Failed to render
  certificate" }`. *Done when:* `npm run build` passes, and (with the user's
  dev server running) `curl -i "http://localhost:PORT/api/export/png?recipientName=Jane&course=Testing"`
  returns `Content-Type: image/png` with a body starting with the PNG magic
  bytes (`\x89PNG`).

- [x] **Step 4 - Wire the Download PNG control into the form** - In
  `CertificateForm`, add an `<a>` element below the four fields whose `href`
  is `/api/export/png` plus a `URLSearchParams` built from the current
  `recipientName`/`course`/`date`/`instructorName` state, with a `download`
  attribute as a filename fallback, styled with the existing accent tokens
  (for example `rounded-md bg-accent px-4 py-2 text-sm font-medium
  text-accent-ink hover:bg-accent-hover`). *Done when:* `npm run build`
  passes, and (dev server) typing values into the form then clicking "Download
  PNG" downloads a PNG whose text matches what the live preview currently
  shows.

## Files / areas

- `.puppeteerrc.cjs` - new
- `.gitignore` - add `.cache`
- `package.json` / `package-lock.json` - add `puppeteer` to `dependencies`
- `components/certificate/Certificate.tsx` - add `id="certificate"` to the
  root element only
- `app/print/certificate/page.tsx` - new
- `lib/puppeteer-browser.ts` - new
- `app/api/export/png/route.ts` - new
- `components/certificate-form/CertificateForm.tsx` - add the Download PNG
  link

## Data / contracts

- `GET /print/certificate?recipientName&course&date&instructorName` - internal
  only, each param an optional string defaulting to `""`; renders the bare
  `Certificate` component. Not linked from anywhere in the UI.
- `GET /api/export/png?recipientName&course&date&instructorName` - same four
  optional string params. Success: `200`, `image/png` body, `Content-Disposition:
  attachment`. Failure: `500`, `application/json` body `{ "error": string }`.
- No persisted data; nothing is written to `localStorage` or any store.

## Testing

- No test command is configured yet (per `AGENTS.md`). The one pure-logic
  piece (the filename slug) is small enough, and has no runner to hold a test,
  to verify by reading the code and the manual download check in Step 4 rather
  than adding a runner mid-feature.
- Verify with `npm run lint` and `npm run build` after each step. Step 2 and
  Step 4 need a manual check against the user's running dev server (no
  `Browser tests` command exists yet, so this is the available evidence,
  matching the pattern from features 1-2). Step 3 is verified with `curl`
  against the running dev server, checking the response's `Content-Type` and
  PNG magic bytes.

## Notes for the AI

- Do not add Zod or any other validation here - blank fields render a blank
  certificate, same as the live preview today. Validation is feature 8.
- Do not add a PDF route or button - write the browser/queue helper in
  `lib/puppeteer-browser.ts` so feature 4 can reuse it, but PNG is the only
  export in this feature.
- Do not install `shadcn/ui` or any UI library for the one download link; keep
  it a plain `<a>` styled with the existing Tailwind tokens, consistent with
  `Field` in `CertificateForm.tsx`.
- Do not add deployment config, a Render service, or CI changes - deployment
  is an explicit manual step after this feature works locally.
- `deviceScaleFactor: 2` is the chosen point inside `build-plan.md`'s stated
  2-3 range; it is a reversible internal choice, not a product decision to
  reopen.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":9702,"specSha256":"a19d42cfd4b4b66ae71e38e12c1f6337b0d0465f7446b3d0b646c519218bab0e","branch":"refs/heads/feature/png-export","head":"2ba7c6b73261677e224359de2172fa2e36bd327f","baseRef":"refs/heads/master","baseCommit":"2ba7c6b73261677e224359de2172fa2e36bd327f","sourceTree":"a220b758f6260f14e48688612e3540c8f05571aa","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

```
npm run dev
```
then open `/`, fill in a recipient name and course, and click "Download PNG"

Expected:

a `.png` file downloads immediately, and opening it shows the certificate with exactly the text you typed, at roughly double the on-screen resolution

This proves:

the full export pipeline - form state to print route to Puppeteer screenshot to downloaded file - works end-to-end with real data, not just the server-side pieces curl already confirmed.
