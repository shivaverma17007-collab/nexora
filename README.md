# NEXORA

NEXORA is a responsive, installable personal-growth and study application delivered as a static web app.

## Active application structure

- `index.html` loads document metadata, the active design stylesheet and `scripts/bootstrap.js`.
- `scripts/bootstrap.js` assembles the live app from the five HTML fragments below, then loads feature scripts in a fixed classic-script order.
- `pages/shell-top.html` contains the welcome/auth gate, header, module drawer and opening workspace shell.
- `pages/features/personal-growth.html` contains Home, Syllabus, Discipline, Study, Mindful and Tracker screens.
- `pages/features/flow-wellbeing.html` contains Flow and Hydration screens.
- `pages/features/community-insights.html` contains Social, Leaderboard, Analytics, Quizzes, Journal and Settings.
- `pages/shell-bottom.html` contains the NOVA launcher, persistent audio player, navigation mount point, modal and audio element.
- `assets/nexora-app.css` is the one active app stylesheet and includes extracted layout rules required by the active markup.
- `assets/nexora-navigation.js` owns the route registry, drawer actions, five-tab navigation dock and screen rendering.
- `assets/nexora-evergreen.js` owns drawer grouping, hydration highlight, mini-player controls and small presentation bridges.
- `assets/nexora-redesign.js` enhances Today, Progress, Trackers and Help without replacing feature data or backend actions.
- `assets/nexora-quiz-v2.js` owns the Supabase-backed quiz interface.
- `sw.js` and `manifest.json` provide PWA caching and installation metadata.
- `supabase/functions/nexora-ai/index.ts` is the NOVA backend Edge Function.

Unused duplicate shell, monolithic frontend and superseded CSS files were removed. The live app now has one active stylesheet and one primary navigation owner.

## Development and release boundary

Work on the designated frontend rebuild/development branch. Keep `main` unchanged until the owner explicitly approves release. Keep production Supabase data intact. Do not deploy production or promote database changes without explicit approval. Never commit service-role keys, provider secrets or personal user data.

## Runtime dependencies

The frontend uses the configured Supabase project. Quiz RPC names must match deployed `nexora_quiz_*_v2` functions. NOVA requests are served by the authenticated `nexora-ai` Edge Function.

## Validation

Run `node scripts/validate-static.mjs` with Node.js 22. It checks bootstrap order, JavaScript syntax, CSS structure, local asset references, PWA precache and the manifest. Passing static validation does not establish end-to-end auth, backup, NOVA, quiz or social behavior.
