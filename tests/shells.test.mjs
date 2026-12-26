import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

const distReady = fs.existsSync(dist) && fs.existsSync(path.join(dist, 'index.html'));
if (!distReady && process.env.npm_lifecycle_event === 'check:shells') {
  throw new Error('dist/ is missing or incomplete. Run npm run build before npm run check:shells.');
}

const meta = JSON.parse(fs.readFileSync(path.join(root, 'src/routes.meta.json'), 'utf8'));

function shellPath(routePath) {
  if (routePath === '') return path.join(dist, 'index.html');
  if (routePath === '404') return path.join(dist, '404.html');
  return path.join(dist, routePath, 'index.html');
}

function titleOf(html) {
  const match = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  return match ? match[1].trim() : null;
}

function siteAssetUrls(html) {
  const urls = [];
  for (const match of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)=["']([^"']+)["'][^>]*>/gi)) {
    urls.push(match[1]);
  }
  return urls;
}

describe('prerendered shells', { skip: !distReady && 'dist/ is missing; run npm run build first' }, () => {
  test('dist/404.html exists', () => {
    assert.equal(fs.existsSync(path.join(dist, '404.html')), true);
  });

  for (const route of meta) {
    const file = shellPath(route.path);
    const label = route.path === '' ? '/' : `/${route.path}`;

    test(`${label} shell exists and title matches meta`, () => {
      assert.equal(fs.existsSync(file), true, `missing ${path.relative(root, file)}`);
      const html = fs.readFileSync(file, 'utf8');
      assert.equal(titleOf(html), route.title);
    });

    test(`${label} shell site assets are prefixed with /portfolio/`, () => {
      const html = fs.readFileSync(file, 'utf8');
      for (const url of siteAssetUrls(html)) {
        if (/^(https?:|mailto:|data:|\/\/)/i.test(url)) continue;
        if (url.startsWith('#')) continue;
        assert.equal(
          url.startsWith('/portfolio/'),
          true,
          `${path.relative(root, file)}: site asset ${url} should start with /portfolio/`,
        );
      }
    });
  }
});
