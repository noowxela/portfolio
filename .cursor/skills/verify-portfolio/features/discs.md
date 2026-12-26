# Discs

Board at `/discs/#side`. Drive: `node .cursor/skills/verify-portfolio/verify.mjs drive discs`.

The drive presses `02 v3 · 3D`, asserts that button is pressed, and asserts the Side section contains a `canvas`. Proof: `artifacts/discs/`.

## Gotchas

- Header `Discs` stays hidden until the clock is triple-clicked. Use the URL.
- Wait until the canvas exists. A missing canvas is the failure, not a dark first frame.
- Proving v3 does not prove `02 v2`. Pressing v3 again returns to SVG.
