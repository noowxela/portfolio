# Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3001/portfolio/](http://localhost:3001/portfolio/). Leave port 3000 for the other checkout. Preview is [http://localhost:3002/portfolio/](http://localhost:3002/portfolio/).

| Route | Page |
| --- | --- |
| `/` | Particle portrait stage |
| `/noelite` | Previous Legacy-to-Ares scroll story |
| `/work` | Demo gallery |
| `/about` | Bio and contact |
| `/journey` | Work experience as a git log |
| `/noelite2` | Scroll-driven 3D ride |
| `/discs` | Disc versions board |

No env vars are required for local dev. Public files go through `asset()` so they load under `/portfolio/`.

```bash
npm run build      # tsc --noEmit, Vite build, one HTML shell per route
npm run preview    # port 3002
npm run lint
npm run typecheck
npm test
npm run check:repo
npm run check:docs
```

CI also runs those checks, then `npm run check:shells` and `npm run smoke` after the build. `VITE_SITE_URL` defaults to `https://noowxela.github.io/portfolio`. GitHub Pages publishes `dist/` at `/portfolio/`.
