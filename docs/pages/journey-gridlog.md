# Journey: grid.log

`/journey` tells work history as a git log on the Tron grid. Design: [SDD 030](../archive/sdd/030-journey-gridlog.md). The 3D ride that used to live here is `/noelite2`.

`src/pages/Journey.tsx` renders `GridLog`. Code lives in `components/journey/`. Content lives in `data/experience.ts`.

## Intent

Five panels in one horizontal row, oldest first: MMU on `edu`, then Auronex, Oasis, Trinergy on `main`, then HEAD (contact and About). A branch rail at the bottom is the map. A particle mark of the current step's years sits behind the panels and morphs when the step changes. The URL hash follows the step (`replaceState`).

Wheel moves freely and snaps. Drag or swipe moves one panel. Arrows, Home / End, rail nodes, and dim panels also step. Hashes are a 6-hex FNV of the step id. To add a job, append a `Step` in `data/experience.ts`.

## Arrival, sound, WebGL

From the home Journey corner, the curtain covers the page and the entrance stages floor, bar, panel lines, then rail. Direct visits skip that. The particle field is built only after the entrance ends and the browser is idle (`main[data-field="ready"]`).

`playArrive` in `lib/sound.ts` blips when the row settles on a new step, never on first load. Audio starts only after a real click, tap, or key. A wheel is not an activation.

One WebGL context. Reduced motion or missing WebGL: static years mark, `main[data-mode="static"]`. Unmount calls `forceContextLoss()`.

## Gotchas

- Linked company headings end with ` ↗` in the accessible name.
- The level-1 heading is visually hidden and still in the accessibility tree.
- HEAD is the three dots, button `Next commit — available`, not a `.gl-node`.
- On phones the long Trinergy panel scrolls inside its own body; a horizontal swipe moves the row.
