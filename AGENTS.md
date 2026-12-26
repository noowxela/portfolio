This site is a Vite + React Router SPA. It is not a Next.js app. Do not add `app/`, `next.config`, or `next/*` imports.

`npm run dev` is Vite on port **3001**, strict, at [http://localhost:3001/portfolio/](http://localhost:3001/portfolio/). Preview is port **3002**. Leave **3000** for the other checkout. Do not use Vite's default 5173.

`vite.config.ts` sets `base: '/portfolio/'` for dev and production. In-app links stay unprefixed (`/work`). Public files go through `asset()` in `lib/asset.ts`. Do not read `NEXT_PUBLIC_*` or `GITHUB_PAGES`.

Do not wrap the tree in `<StrictMode>`. A double mount creates and destroys the WebGL scenes twice.

GitHub Pages publishes `dist/` from `.github/workflows/deploy-pages.yml`. `npm run build` is `tsc --noEmit`, `vite build`, then `scripts/prerender-shells.mjs` (one HTML shell per route). `VITE_SITE_URL` defaults to `https://noowxela.github.io/portfolio`.

Theme lives in `src/theme.tsx`. The storage key is `theme`. The blocking script in `index.html` sets `html.dark` before first paint.

Do not change disc tilt in `components/discs/*`. A `React.lazy` import is the only edit that belongs there.

Verify with `.cursor/skills/verify-portfolio`. It builds and serves `dist/` at `http://127.0.0.1:3100/portfolio/`. Do not drive ports 3000 or 3001.


## Rules and enforcement

| Rule | Enforced by |
| --- | --- |
| Not a Next.js app: no `app/`, `next.config`, or `next/*` imports | `npm run check:repo` (`scripts/check-repo.mjs`), run in CI |
| Every route in `src/routes.tsx` has an entry in `src/routes.meta.json`, and vice versa | `npm run check:repo`, run in CI |
| Public files referenced by root-absolute paths (`/thumbs/...`, `/portrait/...`, `/models/...`) exist in `public/` | `npm run check:repo`, run in CI |
| No env files committed | `npm run check:repo`, run in CI |
| Lint passes | `npm run lint`, run in CI |
| Types check, build and prerender succeed (a type error used to surface only in the Pages deploy) | `npm run build`, run in CI on pull requests and `main` |
| Public files go through `asset()` in `lib/asset.ts` so they load under `/portfolio/` | Review only |
| Do not wrap the tree in `<StrictMode>`; do not change disc tilt in `components/discs/*` | Review only (judgment calls) |
| Prove UI changes with `.cursor/skills/verify-portfolio` | Verification skill (manual run) |
