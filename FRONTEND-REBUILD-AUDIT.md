# NEXORA frontend rebuild — active implementation record

Working branch: `nexora/frontend-rebuild-20261201`

## Active runtime

The app does not load `pages/app-shell.html`. Its live DOM is assembled by `scripts/bootstrap.js` from `pages/shell-top.html`, `pages/features/personal-growth.html`, `pages/features/flow-wellbeing.html`, `pages/features/community-insights.html` and `pages/shell-bottom.html`.

The following paths own presentation and routing:
- `assets/nexora-app.css`: single active visual system.
- `assets/nexora-navigation.js`: 13-module route registry, drawer and render dispatch.
- `assets/nexora-evergreen.js`: five-tab navigation dock (Home, Trackers, Study, Flow, Settings) and presentation bridges.
- `assets/nexora-redesign.js`: Today, Progress, Tracker and Help enhancements.
- `assets/nexora-inline-extracted.js`: delegated legacy event handlers; IDs and data hooks remain stable.

## Confirmed defects and corrections

- The active HTML used 86 `data-nx-style` hooks whose extracted declarations were not part of the loaded stylesheet. The rules are consolidated into the active `assets/nexora-app.css`.
- A redundant four-tab placeholder (Home, Discipline, Study, Mindful) briefly existed before the five-tab controller mounted. The placeholder has been reduced to an empty nav mount point; obsolete handlers for those placeholder tabs have been removed.
- An alternative, unused navigation builder and a second drawer grouping pass caused presentation ownership to be split. The live Evergreen controller is the sole owner of the five-tab dock and drawer grouping. The five primary destinations mirror the reference layout: Home, Trackers, Study, Flow and Settings. Quiz, Social, Analytics and the remaining modules stay available in the drawer.
- Theme and account shortcuts in the header conflicted with the agreed placement. Theme selection remains in Settings; profile/account actions remain in the drawer.
- The Home page previously received a second heading above its own hero. It now has a date marker, a live tracker-task completion ring and task-aware quick actions linked to existing NEXORA feature handlers.
- The shared date helper previously used a UTC ISO string. It now uses the device's local calendar date to avoid local-day rollover errors.
- The service-worker cache key is versioned so installed clients can fetch the latest shell and style assets.

## Screen and feature coverage to preserve

Home/Today, Sprint/Freestyle/End-Date trackers, Discipline, Study, Mindful, Flow, Hydration, Analytics, Quizzes, Journal, Social, Leaderboard, Profile/Settings, Help and NOVA. Feature behavior remains in the existing feature scripts. Supabase tables/RPCs, auth/session handling, guest LocalStorage, backup/restore, NOVA Edge Function, quiz records, social records, XP, audio assets and PWA behavior are preserved.

## Verification boundary

GitHub static validation checks syntax, active asset references, shell templates, CSS structure and PWA assets. It is not proof of authenticated sign-in, cloud backup/restore, live NOVA requests, quiz submission or social write operations. Those still need targeted preview testing.

## Release safety

No Supabase schema/data mutation is part of this frontend redesign. Keep `main` unchanged. This branch is a preview/workspace only; production deployment requires explicit release approval.
