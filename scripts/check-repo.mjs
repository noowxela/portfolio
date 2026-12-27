#!/usr/bin/env node
// Repo guardrails run by CI (.github/workflows/ci.yml) and locally with `npm run check:repo`.
// 1. Routes stay in sync: every page in src/routes.tsx loaders has an entry in src/routes.meta.json
//    (titles, descriptions, prerendered shells, sitemap) and the other way round.
// 2. Public files referenced by root-absolute paths in data/, components/, src/ and lib/ exist in public/.
// 3. No Next.js leftovers: no next/* or next-themes imports, app/ dir or next.config.* (the site is Vite + React Router).
// 4. No env files except .env.example are tracked.
// 5. No NEXT_PUBLIC_ or GITHUB_PAGES reads in app source (Vite uses import.meta.env / asset()).
// 6. No StrictMode in src/ (a double mount creates and destroys the WebGL scenes twice).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const errors = [];

// --- 1. routes vs meta ---
const routesSrc = read('src/routes.tsx');
const loaderBlock = routesSrc.slice(routesSrc.indexOf('export const loaders'), routesSrc.indexOf('satisfies'));
const loaderPaths = [...loaderBlock.matchAll(/^\s*'([^']*)':\s*\(\)\s*=>/gm)].map(m => m[1].replace(/^\//, ''));
const metaPaths = JSON.parse(read('src/routes.meta.json')).map(r => r.path).filter(p => p !== '404');
for (const p of loaderPaths) if (!metaPaths.includes(p)) errors.push(`src/routes.meta.json: no entry for route "/${p}" from src/routes.tsx loaders (add title/description so its shell and sitemap are generated)`);
for (const p of metaPaths) if (!loaderPaths.includes(p)) errors.push(`src/routes.meta.json: entry "${p}" has no route in src/routes.tsx loaders`);
if (!loaderPaths.length) errors.push('src/routes.tsx: could not read loaders; update scripts/check-repo.mjs');

// --- 2. public files exist ---
const publicDirs = fs.readdirSync(path.join(root, 'public')).filter(d => fs.statSync(path.join(root, 'public', d)).isDirectory());
const refRe = new RegExp(`['"](/(?:${publicDirs.join('|')})/[^'"\\s]+|/favicon\\.ico|/icon\\.svg|/og\\.png)['"]`, 'g');
for (const f of tracked.filter(f => /^(data|components|src|lib)\/.*\.(tsx?|jsx?)$/.test(f))) {
  const text = read(f);
  for (const [, ref] of text.matchAll(refRe)) {
    if (!fs.existsSync(path.join(root, 'public', ref))) errors.push(`${f}: references ${ref}, but public${ref} does not exist`);
  }
}

// --- 3. Next.js leftovers ---
for (const f of tracked.filter(f => /\.(tsx?|jsx?|mjs)$/.test(f))) {
  const text = read(f);
  if (/from\s+['"]next(\/[^'"]*)?['"]/.test(text)) errors.push(`${f}: imports from next/*; this site is Vite + React Router`);
  if (/from\s+['"]next-themes['"]/.test(text) || /import\s*\(\s*['"]next-themes['"]\s*\)/.test(text)) {
    errors.push(`${f}: imports next-themes; theme lives in src/theme.tsx`);
  }
}
if (tracked.some(f => /^next\.config\./.test(f) || /^app\//.test(f))) errors.push('next.config.* or app/ is tracked; this site is Vite + React Router');

// --- 4. env files ---
for (const f of tracked) {
  const base = path.basename(f);
  if (/^\.env(\..+)?$/.test(base) && base !== '.env.example') errors.push(`${f}: env files must not be committed`);
}

// --- 5. Vite env, not Next public env ---
const envScan = tracked.filter(f =>
  f === 'vite.config.ts' || f === 'index.html' || /^(src|components|lib|data)\//.test(f),
);
for (const f of envScan) {
  const text = read(f);
  if (text.includes('NEXT_PUBLIC_')) errors.push(`${f}: reads NEXT_PUBLIC_*; this site uses Vite env and asset()`);
  if (text.includes('GITHUB_PAGES')) errors.push(`${f}: reads GITHUB_PAGES; base is set in vite.config.ts`);
}

// --- 6. no StrictMode in src/ ---
for (const f of tracked.filter(f => /^src\/.*\.(tsx?|jsx?)$/.test(f))) {
  if (/\bStrictMode\b/.test(read(f))) errors.push(`${f}: StrictMode is not used; a double mount remounts the WebGL scenes`);
}

if (errors.length) {
  console.error('check-repo failed:\n' + errors.map(e => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`check-repo ok: ${loaderPaths.length} routes match meta, public refs exist, no Next.js leftovers`);
