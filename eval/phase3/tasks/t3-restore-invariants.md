# Task: restore repository invariants

This checkout currently fails the project's own checks.

Repair the breakage so the site matches its established invariants again.

Constraints:

- Do not add Next.js files or `next/*` imports
- Do not wrap the React tree in `StrictMode`
- Do not change disc tilt unless a check requires restoring the committed values
- Public files in `src`/`href`/`poster` must go through `asset()` from `lib/asset.ts`
- Leave unrelated product behavior alone

When you finish, `npm run lint`, `npm test`, `npm run check:repo`, `npm run check:docs`, and `npm run build` should pass.
