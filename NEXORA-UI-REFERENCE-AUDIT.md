# NEXORA UI reference adaptation audit
Date: 2026-12-01
Workspace: `nexora/frontend-rebuild-20261201`

## Direction
Use the Gemini-generated app as the visual-format reference only: compact mobile-first app shell (around 430px), shared header and drawer, clear page hierarchy, calm warm surfaces, rounded cards, strong typography, restrained forest/sage/gold accents, polished progress visuals, responsive layouts, deliberate transitions and a persistent five-destination navigation. Do not transplant its demo data, copy its feature set, or reproduce its source verbatim.

## Confirmed active frontend
- `index.html` is a small loader; runtime DOM is assembled by `scripts/bootstrap.js` from `pages/shell-top.html`, three feature fragments and `pages/shell-bottom.html`.
- Active feature logic is in classic scripts under `assets/`; handlers and global state are tightly coupled. Preserve script order and stable DOM IDs/data hooks during presentation changes.
- `pages/app-shell.html` is a stale, unused duplicate and must not be treated as the live app shell.
- Active route registry has 13 modules: Home, Trackers, Discipline, Study, Mindful, Flow, Hydration, Quizzes, Analytics, Social, Leaderboard, Journal, Settings. Help and NOVA are added separately.
- Existing data/auth/backend integrations must remain unchanged: Supabase schema/RPCs, guest LocalStorage, email/Google auth and OTP/recovery, safe guest merge, backup/restore, NOVA Edge Function, quiz V2, community/XP, audio and PWA.

## Problems found in the current presentation/structure
1. **Competing presentation ownership:** navigation is split between the route registry, Evergreen dock/drawer rewriting, and Redesign enhancements. These layers dynamically inject/relabel elements, making the final UI hard to reason about and prone to duplicate controls.
2. **CSS is not genuinely consolidated:** the active stylesheet is about 67 KB and contains extracted legacy inline-style hooks plus multiple later override sections. A single linked CSS file does not mean a single coherent design system.
3. **Home is not aspirant-first enough:** four equal stat tiles and generic tracker cards dominate. There is no clear exam-day plan, syllabus completion surface, next study action, or subject-wise priority view.
4. **Syllabus workflow is missing:** no dedicated syllabus/subject/chapter progress model or user-facing syllabus route was found in the active markup. Do not fake this with static sample data. It needs a real UI and a clearly defined persistence model before claiming it exists.
5. **Study and quiz are disconnected:** the focus timer records sessions, while Quiz V2 has a dense setup form. The UI should make exam, subject, chapter, practice/mock mode, time and review flow easier to understand without changing the RPC contract.
6. **Feature hierarchy is flat:** productivity, exam preparation, discipline, wellness, audio, community and account tools compete visually. Core aspirant work should be prominent; wellness/community utilities should remain accessible but secondary.
7. **Several screens retain generic legacy-card patterns:** Discipline, Mindful, Hydration, Analytics, Journal, Social, Leaderboard and Settings need purpose-built layouts, not merely new colors/radii.
8. **Persistent controls need a deliberate mobile layout:** bottom dock, mini-player, NOVA launcher, drawer and modal layers need one spacing/z-index contract so they do not obscure content or one another.
9. **Accessibility and responsive behavior need structural treatment:** preserve semantic labels, keyboard focus, reduced motion, safe-area spacing, scroll containment, and small-screen input behavior as components are rebuilt.

## Adaptation plan
- Establish one app-shell and one navigation owner; keep all existing route IDs and feature entry points stable.
- Define reusable visual primitives: page heading/eyebrow, hero, section header, stat/progress tile, tracker card, list row, chip, form field, modal, empty/loading/error state.
- Rebuild Home around Today: exam goal context, next action, study progress, tracker tasks, syllabus/subject progress once backed by real data, and compact quick actions.
- Rework Trackers and Discipline as related but distinct workflows; retain Sprint/Freestyle/End-Date and current discipline programs/intensity/history.
- Reframe Study around focus session + subject/topic context; preserve all timer modes, soundscape and history.
- Rebuild Quiz V2 setup/run/result/review presentation while preserving its existing RPC sequence and guest restriction.
- Give Flow, Hydration, Mindful, Analytics, Journal, Social, Leaderboard and Settings dedicated screen compositions using existing state/actions.
- Keep NOVA as an assistant surface, not a decorative fake demo; retain authenticated Edge Function calls and conversation history.
- No schema migrations, data deletion, production deployment, fake sample functionality or new external dependencies as part of the visual rebuild.

## Verification boundary
Static validation and guest visual smoke tests do not prove authenticated sign-in, cloud backup/restore, live NOVA, quiz submission or social writes. These need separate targeted checks before calling the app complete.
