# File Structure

Vite + React Router SPA. Home (`/`) is a particle portrait stage; the old scroll story is `/noelite`. See [architecture.md](./architecture.md) for routes, motion, and theme.

## Layout

```
portfolio/
├── index.html                 # HTML shell; blocking theme script; first-visit #boot
├── src/
│   ├── main.tsx               # createRoot, RouterProvider, boot
│   ├── routes.tsx             # seven lazy routes + NotFound
│   ├── routes.meta.json       # title / description per route (must match routes.tsx)
│   ├── RootLayout.tsx         # ThemeProvider, NavPill, RouteCurtain
│   ├── theme.tsx              # light / dark / system; storage key `theme`
│   ├── boot.ts                # first-visit loading screen
│   ├── PageMeta.tsx           # client title and Open Graph tags
│   ├── globals.css
│   └── pages/                 # Home, Work, Journey, About, Noelite, Noelite2, Discs
├── components/
│   ├── landing/               # `/` portrait stage
│   ├── home/                  # `/noelite` scroll story; tron.css shared with About / Journey
│   ├── journey/               # `/journey` grid.log
│   ├── noelite2/              # `/noelite2` 3D ride
│   ├── gallery/               # `/work` layouts and the site header
│   ├── transition/            # home → page curtain and staggered entrance
│   └── discs/                 # `/discs` board; do not change tilt
├── data/                      # demos, site, nav, experience
├── lib/asset.ts               # prefix public paths with `/portfolio/`
├── lib/sound.ts               # site-wide Web Audio UI sounds
├── public/                    # thumbs, portrait photos, models, og.png
├── scripts/prerender-shells.mjs
├── scripts/serve-pages.mjs    # GitHub Pages stand-in on 127.0.0.1:3100
├── scripts/check-repo.mjs
└── vite.config.ts             # base `/portfolio/`, port 3001, preview 3002
```

`npm run build` typechecks, builds `dist/`, then writes one HTML shell per route.

## How a page is assembled

`src/main.tsx` mounts the router. `src/RootLayout.tsx` wraps every route. Each `src/pages/*.tsx` file sets `PageMeta` and renders the matching component. In-app links stay unprefixed (`/work`). Public files go through `asset()` in `lib/asset.ts`.

Gallery items live in `data/demos.ts`. Append a demo there and drop a thumbnail in `public/thumbs/`. `featured: true` picks the three cards on the `/noelite` track.

## Common edits

| Goal | Where |
| --- | --- |
| Add or change gallery items | `data/demos.ts` |
| Name, email, socials, About copy | `data/site.ts` |
| Header links | `data/headerNavLinks.ts` |
| Journey steps | `data/experience.ts` |
| Route title / description | `src/routes.meta.json` (keep in sync with `src/routes.tsx`) |
| Home poses | `components/landing/poses.ts` |
| Page entrance order | `components/transition/routeTransition.ts` |
