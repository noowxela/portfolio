#!/usr/bin/env node
/**
 * Smoke-test the built portfolio the way GitHub Pages serves it.
 * Serves dist/ on 127.0.0.1:${VERIFY_PORT||3100}/portfolio/ via scripts/serve-pages.mjs.
 * Does not drive ports 3000 or 3001. Does not kill a server this script did not start.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const PORT = Number(process.env.VERIFY_PORT || 3100);
const BASE = `http://127.0.0.1:${PORT}/portfolio`;

if (PORT === 3000 || PORT === 3001) {
  console.error(`smoke refuses to drive port ${PORT}; use VERIFY_PORT (default 3100)`);
  process.exit(1);
}

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/ is missing. Run npm run build before npm run smoke.');
  process.exit(1);
}

function portOpen(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port }, () => {
      socket.end();
      resolve(true);
    });
    socket.on('error', () => resolve(false));
  });
}

async function waitReady(timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.status === 200) return;
    } catch {
      // server still booting
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`portfolio did not answer 200 on ${BASE}/ within ${timeoutMs}ms`);
}

async function fetchStatus(url) {
  const res = await fetch(url, { redirect: 'follow' });
  return res.status;
}

async function checkRoutes() {
  const meta = JSON.parse(fs.readFileSync(path.join(root, 'src/routes.meta.json'), 'utf8'));
  const home = await fetchStatus(`${BASE}/`);
  if (home !== 200) throw new Error(`GET ${BASE}/ returned ${home}, expected 200`);

  for (const route of meta) {
    if (route.path === '' || route.path === '404') continue;
    const withSlash = `${BASE}/${route.path}/`;
    const withoutSlash = `${BASE}/${route.path}`;
    const a = await fetchStatus(withSlash);
    const b = await fetchStatus(withoutSlash);
    if (a !== 200) throw new Error(`GET ${withSlash} returned ${a}, expected 200`);
    if (b !== 200) throw new Error(`GET ${withoutSlash} returned ${b}, expected 200`);
  }
}

async function drive(page, base, feature) {
  if (feature === 'about') {
    await page.goto(`${base}/about/`, { waitUntil: 'networkidle' });
    const main = page.locator('main');
    await main.getByRole('heading', { level: 1, name: 'Alex Woon Jun Rong' }).waitFor();
    await main.getByRole('heading', { level: 2, name: 'Focus' }).waitFor();
    await main.getByRole('heading', { level: 2, name: 'What I work in' }).waitFor();
    return;
  }
  if (feature === 'home') {
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    const entries = page.getByRole('navigation', { name: 'Home' });
    await entries.getByRole('link', { name: 'Work' }).waitFor();
    await page.getByRole('heading', { level: 1, name: 'alex woon' }).waitFor();
    const siteNav = page.getByRole('navigation', { name: 'Site navigation' });
    await siteNav.getByRole('link', { name: 'alexW' }).waitFor();
    await siteNav.getByRole('link', { name: 'Journey', exact: true }).waitFor();
    return;
  }
  if (feature === 'journey') {
    await page.goto(`${base}/journey/`, { waitUntil: 'networkidle' });
    const main = page.locator('main');
    await main.getByRole('heading', { level: 1, name: /^Journey: .*work experience$/ }).waitFor();
    const row = main.getByRole('list', { name: 'Work experience, oldest first' });
    await row.getByRole('heading', { level: 2, name: 'Multimedia University' }).waitFor();
    await main.getByRole('button', { name: /Auronex Sdn Bhd/ }).click();
    await page.waitForFunction(() => location.hash === '#ef5e76');
    const cur = main.locator('.gl-panel.is-cur');
    await cur.getByRole('heading', { level: 2, name: /Auronex Sdn Bhd/ }).waitFor();
    await page.waitForTimeout(700);
    return;
  }
  if (feature === 'noelite2') {
    await page.goto(`${base}/noelite2/`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { level: 1, name: 'Alex Woon' }).waitFor();
    return;
  }
  if (feature === 'noelite') {
    await page.goto(`${base}/noelite/`, { waitUntil: 'networkidle' });
    await page.getByRole('region', { name: 'Introduction' }).waitFor();
    return;
  }
  if (feature === 'work') {
    await page.goto(`${base}/work/?v=grid`, { waitUntil: 'networkidle' });
    const grid = page.getByRole('button', { name: 'Grid' });
    await grid.waitFor();
    if ((await grid.getAttribute('aria-pressed')) !== 'true') await grid.click();
    await page.getByRole('list', { name: 'Projects' }).waitFor();
    await page.getByRole('button', { name: 'Mount Replay, open details' }).waitFor();
    if ((await grid.getAttribute('aria-pressed')) !== 'true') throw new Error('Grid button is not pressed');
    if (!page.url().includes('v=grid')) throw new Error(`url is ${page.url()}, expected v=grid`);
    return;
  }
  if (feature === 'discs') {
    await page.goto(`${base}/discs/#side`, { waitUntil: 'networkidle' });
    const side = page.locator('#side');
    await side.getByRole('button', { name: '02 v3 · 3D' }).click();
    await side.locator('canvas').waitFor();
    const pressed = await side.getByRole('button', { name: '02 v3 · 3D' }).getAttribute('aria-pressed');
    if (pressed !== 'true') throw new Error('02 v3 · 3D is not pressed');
    return;
  }
  throw new Error(`unknown feature ${feature}`);
}

async function runBrowser() {
  if (process.env.PLAYWRIGHT_BROWSERS_PATH?.includes('cursor-sandbox-cache')) {
    delete process.env.PLAYWRIGHT_BROWSERS_PATH;
  }
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  const features = ['home', 'work', 'about', 'discs', 'journey', 'noelite', 'noelite2'];
  const consoleErrors = [];
  try {
    for (const feature of features) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      page.setDefaultTimeout(20000);
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(`${feature}: ${msg.text()}`);
      });
      page.on('pageerror', (err) => {
        consoleErrors.push(`${feature}: ${err instanceof Error ? err.message : String(err)}`);
      });
      try {
        await drive(page, BASE, feature);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
  if (consoleErrors.length) {
    throw new Error(`console errors:\n${consoleErrors.map((e) => `  - ${e}`).join('\n')}`);
  }
}

let child = null;
let started = false;

async function main() {
  const alreadyOpen = await portOpen(PORT);
  if (alreadyOpen) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.status !== 200) {
        throw new Error(`port ${PORT} is taken and ${BASE}/ returned ${res.status}; refusing to share it`);
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('refusing')) throw error;
      throw new Error(`port ${PORT} is already taken. Set VERIFY_PORT to a free port.`);
    }
  } else {
    child = spawn('node', ['scripts/serve-pages.mjs'], {
      cwd: root,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, VERIFY_PORT: String(PORT) },
    });
    started = true;
    child.stderr.on('data', (chunk) => process.stderr.write(chunk));
    await waitReady(30000);
  }

  await checkRoutes();
  await runBrowser();
  console.log(`smoke ok: ${BASE}/`);
}

function stopOwnServer() {
  if (!started || !child || child.killed) return;
  try {
    child.kill('SIGTERM');
  } catch {
    // already gone
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  stopOwnServer();
}
