# Journey

`/journey/` is grid.log. Drive: `node .cursor/skills/verify-portfolio/verify.mjs drive journey`.

The drive finds heading `Journey: … work experience`, list `Work experience, oldest first` with `Multimedia University`, then clicks the Auronex rail node. Hash becomes `#ef5e76` and the current heading is `Auronex Sdn Bhd`. Proof: `artifacts/journey/`.

## Gotchas

- Linked company headings end with ` ↗`. Match with a pattern.
- The level-1 heading is visually hidden.
- Wait for `main[data-field="ready"]` before judging particles. Reduced motion or no WebGL sets `main[data-mode="static"]`.
- HEAD is button `Next commit — available`, not a `.gl-node`.
- Arrival sound needs a prior click, tap, or key. The speaker is in the site header.
