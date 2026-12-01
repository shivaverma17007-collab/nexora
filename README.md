# NEXORA

NEXORA is a responsive, installable personal-growth and study application served as a Cloudflare Worker static asset site.

## Active application structure

- `index.html` — application markup, shared state, authentication UI and module logic.
- `assets/nexora-polish.css/js` — custom selection controls and focused interface polish.
- `assets/nexora-redesign.css/js` — responsive workspace, modal and navigation components.
- `assets/nexora-evergreen.css/js` — current evergreen theme, module accents, loading layer, navigation and presentation enhancements.
- `assets/nexora-quiz-v2.js` — Supabase-backed practice and mock-test interface.
- `assets/nexora.css` — retained for the separate privacy/terms pages only; it is not part of the main app stylesheet stack.
- `sw.js` and `manifest.json` — installable PWA caching and application metadata.
- `supabase/functions/nexora-ai/index.ts` — NOVA backend Edge Function.
- `supabase/migrations/` — tracked database migrations.

## Development workflow

- Make and validate changes on the `testing` branch.
- Keep `main` unchanged until the owner explicitly approves a release.
- Keep production Supabase data intact. Database schema changes must be reviewed before applying.
- Never commit service-role keys, provider secrets, personal user data or production credentials.
- Do not deploy a Worker or promote database changes without explicit release approval.

## Runtime dependencies

The frontend uses the Supabase JavaScript client and the configured Supabase project. Quiz RPC names must match the deployed `nexora_quiz_*_v2` database functions. NOVA requests are served by the authenticated `nexora-ai` Edge Function.

## Deployment

The Cloudflare Worker is configured by `wrangler.jsonc` to serve static assets from the repository root. Confirm the Cloudflare build/deployment status in the Cloudflare dashboard before describing a GitHub commit as live.

## Frontend validation

Run the dependency-free static checks with Node.js 22:

```sh
node scripts/validate-static.mjs
```

The check validates inline and external JavaScript syntax, CSS block structure, local asset references, the PWA precache list and the web-app manifest. GitHub Actions runs it on pushes and pull requests targeting `testing`.
