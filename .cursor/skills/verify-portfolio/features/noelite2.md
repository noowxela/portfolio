# Noelite 2

3D ride at `/noelite2/`. Not linked from the header, home corners, or `/journey/`. Drive: `node .cursor/skills/verify-portfolio/verify.mjs drive noelite2`.

The drive asserts heading `Alex Woon`. Proof: `artifacts/noelite2/`.

## Gotchas

- The HUD is hidden from assistive tech. Do not assert its act label.
- The heading is visually hidden on the WebGL path and still in the accessibility tree.
- This recipe does not scroll the ride.
