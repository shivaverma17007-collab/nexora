# NEXORA frontend rebuild — dependency audit

Branch: `nexora/frontend-rebuild-20261201`

This is an implementation inventory, not a declaration that the rebuild or end-to-end testing is complete.

## Runtime entry point

- `index.html` is the Cloudflare static-site entry point and contains the current module/view markup.
- It loads Supabase JS from jsDelivr, then the core and presentation stylesheets.
- It loads the application scripts in a specific classic-script order. These scripts share top-level state and functions; they are not independent ES modules.
- `manifest.json` and `sw.js` control installability and offline asset caching.
- `wrangler.jsonc` points Cloudflare at the repository root as the static asset directory. There is no package.json or Vite/React build pipeline in this branch.

## Current presentation stack

Loaded by `index.html`:
1. `assets/nexora-core.css` — legacy base layout, tokens and view styles.
2. `assets/nexora-inline-extracted.css` — styles extracted from former inline attributes.
3. `assets/nexora-polish.css` — interaction and polish overrides.
4. `assets/nexora-redesign.css` — responsive layout and navigation overrides.
5. `assets/nexora-evergreen.css` — latest visual system overrides.

The overlapping cascade is a primary source of difficult-to-predict UI changes. The target is one authoritative design system, not another override layer.

## Current JavaScript load order

1. `nexora-core.js` — state, storage, shared helpers and navigation.
2. `nexora-tracking.js`, `nexora-discipline.js`, `nexora-study.js`, `nexora-wellness.js`, `nexora-flow.js`, `nexora-hydration.js`, `nexora-community.js`, `nexora-insights.js` — feature logic.
3. `nexora-account.js` and `nexora-nova.js` — authentication/account and AI UI integration.
4. `nexora-init.js` — startup and initial rendering.
5. `nexora-polish.js`, `nexora-quiz-v2.js`, `nexora-redesign.js`, `nexora-evergreen.js`, `nexora-inline-extracted.js` — presentation, quiz, navigation and extracted event bindings.

Because these files share globals and depend on execution order, moving or deleting them before mapping their public functions and DOM IDs can break the app. `assets/nexora-app.js` is present in the repository but is not referenced by the current entry point; it must be compared against the active modules before any removal.

## Data and service boundaries to preserve

- Browser local storage key: `nexora`.
- Supabase browser client: authentication/session and user-backed sync features.
- NOVA: authenticated Supabase Edge Function at `supabase/functions/nexora-ai/`.
- Quiz: Supabase-backed quiz interface and RPC functions.
- PWA: manifest, service-worker precache and cache-version lifecycle.
- Legal pages: `privacy.html` and `terms.html`; `assets/nexora.css` may still be used by these pages.
- Static media: root-level hero art, icons and audio files must remain available.

No database, auth configuration, secrets, or user records are modified by this frontend branch.

## First defects found and addressed

- The static validator previously relied on hand-maintained asset lists and did not automatically syntax-check every script or stylesheet loaded by `index.html`.
- CSS asset URLs were incorrectly resolved relative to `index.html` rather than relative to their stylesheet.
- `assets/nexora-core.css` referenced root-level hero images as though they lived inside `assets/`; it also contained stale image filenames not present in the repository. The paths now point to existing root-level artwork.
- GitHub Actions validation is now configured to run on this rebuild branch.

## Rebuild sequence

1. Establish a passing baseline validator and asset audit.
2. Document the current DOM IDs, global functions and feature dependencies before changing the app shell.
3. Create the single-source design tokens and shared layout components.
4. Replace the shell and navigation while retaining the existing feature/data adapters temporarily.
5. Migrate feature screens one at a time and remove legacy handlers only after their replacements pass tests.
6. Test guest, email/Google auth, storage migration, backup/restore, NOVA, quiz, PWA install/update and mobile layouts.
7. Keep production deployment and database migrations outside this branch until explicitly approved.

## Release boundary

A green static check is necessary but not sufficient. It does not prove browser behavior, authenticated flows, data migration safety, or Cloudflare deployment. Do not merge to `main`, deploy production, or delete backend resources as part of this frontend rebuild without explicit release approval.
