# Architecture

Vite SPA with one HTML shell per route. Home (`/`) is one full-screen stage: the name, four corner entries, and a 3D particle portrait. The previous GSAP scroll story lives at `/noelite`. The demo gallery is `/work`. About stays a short page.

## Stack

- Vite 8, React 19, React Router 8, Tailwind CSS v4 (`@tailwindcss/vite`)
- Three.js for the home particle portrait (`components/landing/`), the `/journey` particle mark, the `/noelite` mosaic, and `/noelite2`
- GSAP for portrait pose tweens on `/`; `ScrollTrigger` and `ScrollSmoother` on `/noelite` only
- Theme in `src/theme.tsx`: class on `html`, `localStorage['theme']`, system default. A blocking script in `index.html` sets `html.dark` before first paint
- GitHub Pages base path is always `/portfolio/`. `scripts/prerender-shells.mjs` writes each route's title and Open Graph tags into `dist/`

## Routes

| Route | What it renders |
| --- | --- |
| `/` | Particle portrait stage (`src/pages/Home.tsx`, `components/landing/`, [SDD 029](./archive/sdd/029-portrait-home.md), [walkthrough](./pages/portrait-home.md)) |
| `/noelite` | Previous home: Legacy-to-Ares scroll story (`src/pages/Noelite.tsx`, `components/home/`) |
| `/work` | Gallery layouts (`src/pages/Work.tsx`, `data/demos.ts`) |
| `/about` | Bio and contact (`src/pages/About.tsx`) |
| `/journey` | grid.log work experience (`src/pages/Journey.tsx`, `components/journey/`, `data/experience.ts`, [SDD 030](./archive/sdd/030-journey-gridlog.md), [walkthrough](./pages/journey-gridlog.md)) |
| `/noelite2` | Scroll-driven 3D ride (`src/pages/Noelite2.tsx`, `components/noelite2/`, [SDD 028](./archive/sdd/028-journey-home.md)); was `/journey` until 2026-10-18 |
| `/discs` | Temporary board of the disc versions (`src/pages/Discs.tsx`) |

`src/RootLayout.tsx` wraps every route with `ThemeProvider`, the fixed header (`NavPill`), and `RouteCurtain`. Fonts are self-hosted in `src/fonts.css`. The smoother wrapper exists only inside `/noelite`, so the header stays `position: fixed` outside it. `NavPill` uses its dark Tron bar on `/`, `/noelite`, `/noelite2`, and `/journey`.

## Home stage (`/`)

The first visit paints a static loading screen from `index.html` (`#boot`, class `booting` on `html`, remembered as `localStorage['portfolio-booted']`). `src/boot.ts` keeps it up until Oxanium 600 is ready and, on `/`, the portrait sets `data-ready` (or the fallback photo settles). It fades in 0.4s, drops immediately under `prefers-reduced-motion`, and gives up after 8s. Later visits skip it. See [SDD 033](./archive/sdd/033-first-load.md).

`Landing` renders the DOM and lazy-loads `portraitScene.ts`, which owns the page's single `WebGLRenderer`. One WebGL renderer per page. Photos become instanced line particles; each entry has a pose in `poses.ts`. The render loop runs only while something moves.

Clicking Work, Journey, or About plays a home exit, drops `RouteCurtain` (mounted in `src/RootLayout.tsx`), and navigates after 720 ms. The destination plays a staggered entrance only when it finds a fresh `sessionStorage['route-enter']` flag for its own path. Direct visits, reloads, and back / forward stay untouched. See [portrait-home.md](./pages/portrait-home.md).

## `/noelite` scroll (previous home)

The story is Legacy cyan, then a scrubbed handoff, then Ares red. `TronHome` is a client component. `useHomeScroll` loads GSAP in the browser.

Desktop (`min-width: 768px` and no reduced motion):

1. `ScrollSmoother` with `effects: true` reads `data-speed` (parallax) and `data-lag` (trailing).
2. A pinned scrub on the hero moves the cyan grid and the corner disc, and carries the mosaic name up with the horizon while scaling it from 1 to 0.62. Mosaic travel is 24% of the floor height; if the floor `yPercent` tween changes, this travel must change with it.
3. A pinned scrub on the handoff writes `--tron` from Legacy cyan `#5ce1ff` to Ares red `#ff2b2b`.
4. A pinned scrub moves the featured-project track sideways. `data-speed` on those pinned cards stays close to `1` so the cards do not jump vertically.

The hero keeps its own cyan `--tron`. Identity, work, and exit keep red. The nav edge follows the token on `html`.

Phones and `prefers-reduced-motion` skip the smoother and every pin. Scenes stack. The handoff is a static gradient. A scroll listener still flips the nav token when the band passes.

## Data

- `data/site.ts` — name, role, tagline, contact
- `data/demos.ts` — gallery items. `featured: true` picks the three cards on the `/noelite` track
- `data/headerNavLinks.ts` — Home, Work, Journey, About, Discs. On `/`, Work / Journey / About play the home exit. Discs stays out of the header until the clock is clicked three times in a row; the next three clicks hide it again
- `data/experience.ts` — `/journey` steps

## Theme

`/`, `/noelite`, `/noelite2`, and `/journey` paint their own night scene and ignore the light theme. Gallery and About follow `src/theme.tsx`. While `/noelite` is mounted, `html` gets `tron-home` and `scroll-behavior: auto` so CSS smooth scroll does not fight ScrollSmoother. `/` adds `tron-home` and `landing-page` (no page scroll).

Sound (`lib/sound.ts`) starts only after a real click, tap, or key. The header speaker stores the choice in `localStorage['gridlog-sound']`.
