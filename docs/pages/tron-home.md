# /noelite: Legacy into Ares

Since 2026-10-18 this scroll story lives at `/noelite`. `/` is the particle portrait ([portrait-home.md](./portrait-home.md)). Design: [SDD 001](../archive/sdd/001-tron-home.md).

`src/pages/Noelite.tsx` loads featured demos and renders `TronHome`. Code lives in `components/home/`.

## Intent

Scroll is the timeline. Five scenes: Legacy hero (cyan), a pinned handoff that rewrites `--tron` to Ares red, identity, a sideways work track, and an exit to `/work`. Almost every glow reads `--tron`. The hero keeps cyan on itself. The header follows the token on `html`.

Desktop (`min-width: 768px`, motion allowed): `ScrollSmoother` (`smooth: 1.2`, `effects: true`), pins on hero / handoff / work, scrub so scroll position is the animation. `data-speed` is parallax; `data-lag` is trailing. Those attributes do nothing until the smoother exists.

The header lives in `src/RootLayout.tsx`, outside the smoother, because ScrollSmoother breaks `position: fixed` inside the moving content. While this page is mounted, `html` gets `tron-home` and `scroll-behavior: auto`.

## Gotchas

- Mosaic travel is 24% of the floor height and scale goes to 0.62. If the floor `yPercent` tween changes, this travel must change with it. See [risks.md](../risks.md).
- `data-speed` on the pinned project cards stays close to `1`. A strong value throws them vertically while the row slides sideways.
- Featured cards are `featured: true` in `data/demos.ts`. They all open `/work`; they do not deep-link a demo.
- Phones and reduced motion skip the smoother and every pin. The handoff is a static cyan/red band; a scroll listener cuts the nav token when the band passes.
- Crossing 768px or toggling reduced motion rebuilds or kills the pins (`gsap.matchMedia` in `useHomeScroll.ts`).
- The mosaic is one WebGL object. If WebGL is missing it shows plain text. Drag pauses the idle float; it does not snap back under the pointer.
