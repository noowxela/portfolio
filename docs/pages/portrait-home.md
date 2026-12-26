# Home: the particle portrait stage

`/` is one full-screen stage (`100dvh`, no page scroll). The old scroll story is at `/noelite` ([tron-home.md](./tron-home.md)). Design: [SDD 029](../archive/sdd/029-portrait-home.md).

`src/pages/Home.tsx` renders `Landing`. Code lives in `components/landing/`. `Landing` owns the DOM and lazy-loads `portraitScene.ts`, the page's single WebGL renderer.

## Intent

The portrait is Alex as cyan line particles, two sheets like a coin. Hover or focus a corner and the particles morph into that entry's pose (`poses.ts`). Drag or wheel turns the portrait. Contact opens a window on this page; it is not a route.

Corners: 01 Work, 02 Journey, 03 About, 04 Contact. On phones the first tap selects, the second tap opens.

## Leaving for a page (Work, Journey, About)

A click does not navigate immediately. The name glitches, particles stream into the chosen corner, then `RouteCurtain` (mounted in `src/RootLayout.tsx`) covers the page below the header. After 720 ms the router navigates. The header stays visible.

The destination plays a staggered entrance only when it finds a fresh flag (`sessionStorage['route-enter']`, under 6 s, for its own path). Direct visits, reloads, back / forward, and new tabs skip it. The curtain also drops if navigation never lands (5 s). Header Work / Journey / About play the same exit while home is open (`registerHomeExit` / `requestHomeExit`). Modifier and middle clicks still open a new tab.

Reduced motion: no exit animation; the home fades in 0.12 s and the route changes after 130 ms. No WebGL: the static portrait shrinks into the clicked corner.

## Sound

`lib/sound.ts` plays a short blip on header links and home corners. Nothing plays before the first click, tap, or key. The header speaker (`localStorage['gridlog-sound']`) mutes every page.

## Fallbacks

- `prefers-reduced-motion`: no sway, inertia, push, or reveal. The canvas renders only on change.
- Missing WebGL, a failed renderer, a failed photo, or a lost context: a static cyan-duotoned photo. Corners and contact still work.
