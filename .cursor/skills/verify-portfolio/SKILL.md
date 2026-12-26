---
name: verify-portfolio
description: "Drive the portfolio Vite + React Router site in a browser and prove a page works. Use when changing portfolio UI, routing, or the discs board, or when asked to verify the portfolio app."
---

# Verify portfolio

Static Vite site at `/portfolio/`. Header: `alexW`, Work, Journey, About. Discs is a direct URL until the clock is triple-clicked.

Never drive ports 3000 or 3001. Build `dist/` and serve `127.0.0.1:3100/portfolio/` (`VERIFY_PORT` to move it). One verification server at a time. If 3100 is taken by something this run did not start, pick another port. Do not kill that process.

```bash
node .cursor/skills/verify-portfolio/verify.mjs launch
node .cursor/skills/verify-portfolio/verify.mjs doctor
node .cursor/skills/verify-portfolio/verify.mjs drive home
node .cursor/skills/verify-portfolio/verify.mjs drive work
node .cursor/skills/verify-portfolio/verify.mjs drive journey
node .cursor/skills/verify-portfolio/verify.mjs drive about
node .cursor/skills/verify-portfolio/verify.mjs drive noelite
node .cursor/skills/verify-portfolio/verify.mjs drive noelite2
node .cursor/skills/verify-portfolio/verify.mjs drive discs
node .cursor/skills/verify-portfolio/verify.mjs cleanup
```

Routes use a trailing slash. Playwright is the harness (`npx playwright install chromium` once). If `PLAYWRIGHT_BROWSERS_PATH` points into a Cursor sandbox cache, `drive` drops it and uses the normal cache.

`launch` runs `npm run build`, then `node scripts/serve-pages.mjs`. Ready means `GET /portfolio/` is 200. Pid and port live in `.verify/run.json`. It refuses to start if a verification pid is alive or the port is open.

`doctor` is read-only. It passes when `.verify/run.json` exists, that pid is alive, and the port matches `VERIFY_PORT`.

`drive <feature>` opens headless Chromium against the verification server only. Features are in `features/README.md`. Drive the feature file's path.

Each successful drive writes `artifacts/<feature>/page.png`, `main.aria.txt`, and `meta.json`. Proof is the action plus the resulting state. A screenshot alone is not enough.

`cleanup` SIGTERMs the process group in `.verify/run.json` and deletes `.verify/`. It does not delete `artifacts/`. Do not kill a server this run did not start.

`verify.mjs` is the only helper. It is not a library.
