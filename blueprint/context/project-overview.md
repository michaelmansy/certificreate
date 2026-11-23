# Certificreate - Project Overview

<!-- blueprint:source-hash b33e9990360f21cc8e0f76731d67c87bf37faec2aa2046303a5bf9c7d82226dc -->

> Turns a recipient's name, course, and date into a polished, on-brand course
> certificate, exported as a high-resolution PNG and a print-ready PDF in
> seconds.

## Problem

Course-completion certificates are made by hand today in Canva: duplicate the
design, retype the name/course/date, export. It's slow, error-prone, and can't
be automated or handed off. Certificreate turns three inputs into a finished
certificate in seconds, with room to add more designs later.

## Users

- **Primary:** Brad / Traversy Media, issuing certificates to students who
  finish a course.
- **Secondary (product direction):** other course creators, bootcamps,
  workshop hosts, and event organizers without a designer or Canva.
- **Later:** students self-serving their own certificate after completing a
  course.

No access tiers in v1 - no login, single implicit user per browser.

## Features

v1 is local-only: no auth, no server-side database. Build order from
`build-plan.md`:

1. **Certificate template** - the "Black Border" design as a self-contained,
   themeable HTML/CSS component with the logo mark.
2. **Form + live preview** - name/course/date/instructor inputs bound live to
   the template.
3. **PNG export** - headless-Chrome render route returns a high-resolution
   PNG; first feature deployed to Render, auto-deploy on from here.
4. **PDF export** - same render pipeline outputs a print-ready landscape PDF.
5. **Template/style system** - a few templates on one shared theme, plus a
   picker.
6. **Brand settings (local)** - logo, colors, instructor name, persisted and
   applied to the chosen template.
   - 6a. Instructor + colors (settings panel, theme overrides)
   - 6b. Logo upload (data URL, replaces the placeholder mark everywhere)
7. **Certificate history (local)** - re-openable history list plus remembered
   last form values.
8. **Input polish** - date picker/formatting, Zod validation, long-name
   auto-fit, empty states.
9. **Production hardening on Render** - instance sizing, concurrent-render
   queue behavior, env cleanup, custom domain.

Headline feature: 3-4 (the Puppeteer render pipeline) - it's what makes the
preview and the export byte-identical, and is the thing every later feature
depends on.

## Data model

### Template (code, static)

- `id` (string) - template identifier
- `name` (string) - display name
- `html` / `css` - the markup and styles
- `fonts` - self-hosted font assets (must match the browser preview exactly)
- `themeVars` (Record<string, string>) - CSS variables brand settings override
- `logoAsset` - default logo mark, replaced by an uploaded logo

### BrandSettings (localStorage, singleton)

- `logoDataUrl` (string | null) - uploaded logo, overrides the template default
- `instructorName` (string) - default signatory; editable per certificate
- `colors` (Record<string, string>) - theme-variable overrides applied at
  render time

### CertificateHistoryEntry (localStorage, list)

- `id` (string)
- `recipientName` (string)
- `course` (string)
- `date` (string, ISO date)
- `templateId` (string) - references `Template.id`
- `timestamp` (string, ISO) - when it was generated

> History stores the inputs, not the file. PNG/PDF are regenerated on
> re-download, never persisted as files.

### LastFormValues (localStorage, singleton)

- `recipientName`, `course`, `date`, `instructorName`, `templateId`

## Tech stack

- **Next.js (App Router) + TypeScript** - app framework
- **Tailwind v4 + shadcn/ui** - styling and UI components
- **Puppeteer (full package, not `puppeteer-core`)** - headless Chrome renders
  the same HTML/CSS template to PNG and PDF server-side, so preview and export
  never drift
- **Self-hosted web fonts** - guarantees the server render matches the browser
  preview
- **Zod** - input validation
- **Browser localStorage** - brand settings, certificate history, last form
  values; no database in v1
- **Render (web service)** - deploy target; auto-deploy once the first
  Puppeteer route works in production

## Monetization

Not in v1 - free tool to prove the flow and the render pipeline.

If it grows into a product: freemium SaaS. Free tier = watermarked
certificates, limited volume. Paid (Stripe) = no watermark, custom branding,
all templates, CSV bulk, cloud history, higher volume. None of this is built
in v1.

## UI/UX

One screen: form (name, course, date, template picker) alongside a live
certificate preview with Download PNG / Download PDF buttons; form stacks
above the preview on mobile. The preview is the real template scaled down.
Brand-settings panel and a history list sit alongside the form, both backed by
localStorage. No login anywhere in v1. Single route (`/`) - no multi-page
structure in v1.

Certificate artifact: formal/classic - serif display headline, letter-spaced
small-cap labels, blue double-line border with corner flourishes, centered
logo mark between instructor and date lines - and stays light/print-friendly
regardless of app theme.

## Deployment

- **Target:** Render web service (not serverless/edge - Puppeteer needs a
  persistent container)
- **Chrome:** full `puppeteer` (not `puppeteer-core` + a serverless Chromium
  build); `puppeteer` must be in `dependencies`, not `devDependencies`
- **Cache:** `.puppeteerrc.cjs` at repo root sets `cacheDirectory` to
  `.cache/puppeteer` so Chrome downloads at build time and ships with the
  deploy; add `.cache` to `.gitignore`
- **Launch flags:** `--no-sandbox`, `--disable-setuid-sandbox`,
  `--disable-dev-shm-usage`
- **Render model:** one browser launched at server boot, one page per
  request, never relaunch per request; cap concurrency at 1-2 renders with a
  small queue
- **Fonts:** served by the app via `@font-face`; await `document.fonts.ready`
  before capture
- **Instance:** Starter minimum, Standard (2GB) preferred; no free tier
  (spin-down + Chrome memory don't mix)
- **Rollout:** first deploy happens manually right after feature 3's PNG route
  works locally, not as its own build-plan step; auto-deploy stays on after
  that
- If "Could not find Chrome" resurfaces after a Puppeteer bump: clear the
  build cache and redeploy

## Open questions

- `blueprint/context/coding-standards.md` was tuned by `/onboard` before the
  tech stack was chosen, so it currently says no UI library is installed and
  describes the app chrome as light-by-default. `project-plan.md` now commits
  to shadcn/ui, Puppeteer, and a dark-mode-first app chrome (certificate
  artifact itself stays light). Update `coding-standards.md` to match once
  implementation starts.
- `project-plan.md` has no standalone Deployment (worksheet section 8) or
  Usage model (section 9) section; everything above under Deployment was
  pulled from the Tech section and `build-plan.md`'s "Deployment notes" instead.
