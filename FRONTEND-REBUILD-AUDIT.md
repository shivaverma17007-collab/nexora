# NEXORA frontend rebuild — active implementation record

Working branch: `nexora/frontend-rebuild-20261201`

## Current frontend direction
The supplied NEXORA screen board is the visual reference: forest-green and warm-ivory palette, editorial typography, generous spacing, restrained borders, purposeful cards, clear action hierarchy, and a fixed five-item mobile navigation.

## Active presentation architecture
- `index.html` loads one presentation stylesheet: `assets/nexora-app.css`.
- `assets/nexora-app.css` is now the single active design system for all app screens and responsive layouts.
- `assets/nexora-evergreen.js` owns the primary bottom navigation, drawer grouping, hydration summary, mini-player collapse and small presentation bridges.
- Primary bottom navigation routes: Home, Progress, Quiz, Social and Flow. Other modules remain reachable from the module drawer; NOVA remains available through its floating action.
- The old presentation CSS fragments remain in the repository as inactive source/history for now. They are not loaded by `index.html`.

## Runtime behavior intentionally preserved
- The classic-script feature modules remain in their existing dependency order.
- Existing DOM IDs, data attributes, feature handlers, local storage key (`nexora`), Supabase client wiring, quiz RPC calls, NOVA Edge Function integration, backup/restore behavior, service worker and PWA assets are retained.
- No Supabase schema, auth settings, secrets, account records, or user data are modified by this visual pass.
- No OTP/SMTP, branding workflow, or production release work is part of this pass.

## Scope of this visual pass
- Unified forest / ivory visual tokens and dark-theme counterpart.
- Responsive spacing, typography, surfaces, cards, stats, progress bars, buttons, chips and form controls.
- Dedicated styling for home, tracking, discipline, study, mindfulness, Flow, hydration, analytics, quizzes, journal, social, settings, NOVA, drawer, modal, mini-player and bottom navigation.
- Compact mobile navigation and safe-area padding to prevent controls from overlapping the app content.
- Existing feature logic is not deleted as a shortcut; legacy presentation fragments are left inactive until each dependency is proven unnecessary.

## Release boundary
A static or CI pass does not prove all interactive flows or real account behavior. This branch is a preview/workspace branch. Do not merge to `main` or deploy production as part of this commit. Do not change or delete backend data as part of frontend cleanup.
