# About

`/about` is a still bio. It is not the home film and not the gallery. Code lives in `src/pages/About.tsx`. Hex styles live in `components/home/tron.css`. Pointer glow is `components/about/AboutHexGlow.tsx`.

## Intent

Legacy cyan on a quiet ground. A faint hex field sits behind a centered column: name, role, bio, Focus, Toolkit, hobbies marquee, then a three-column footer. Moving the pointer lights hex strokes in a small circle. Nothing is pinned or scrubbed.

About follows `src/theme.tsx`. The home page does not. Name and role use Oxanium; body copy uses Inter. Copy comes from `data/site.ts`.

## Arrival

Opening About from the home's 03 corner plays the curtain, then a staggered entrance: hex field, intro lines, marquee, footer. Direct visits and reloads show the page at once. See [portrait-home.md](./portrait-home.md).

## Gotchas

- The hex field is `pointer-events: none`. The glow listener is on `.about-page`.
- Reduced motion does not attach the glow and hides `.about-hex-glow`.
- The hobbies band is duplicated for a seamless loop; the second copy is `aria-hidden`. Reduced motion stops the animation and lets the names wrap.
- The role still carries `data-lag` from the old hero. About has no smoother, so that attribute does nothing.
- Header clock text changes every minute. Do not treat it as page content.
