import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function walk(dir, pred, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, pred, out);
    else if (pred(full)) out.push(full);
  }
  return out;
}

function rel(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

describe('vite config', () => {
  const src = read('vite.config.ts');

  test('base is /portfolio/', () => {
    assert.match(src, /base:\s*['"]\/portfolio\/['"]/);
  });

  test('dev server is port 3001 with strictPort', () => {
    assert.match(src, /server:\s*\{[^}]*port:\s*3001[^}]*strictPort:\s*true/);
  });

  test('preview is port 3002 with strictPort', () => {
    assert.match(src, /preview:\s*\{[^}]*port:\s*3002[^}]*strictPort:\s*true/);
  });
});

describe('no Next.js leftovers', () => {
  test('no app/ directory', () => {
    assert.equal(fs.existsSync(path.join(root, 'app')), false);
  });

  test('no next.config.*', () => {
    const hits = fs.readdirSync(root).filter((name) => /^next\.config\./.test(name));
    assert.deepEqual(hits, []);
  });

  test('no next, next/*, or next-themes imports', () => {
    const files = [
      ...walk(path.join(root, 'src'), (f) => /\.(tsx?|jsx?|mjs)$/.test(f)),
      ...walk(path.join(root, 'components'), (f) => /\.(tsx?|jsx?|mjs)$/.test(f)),
      ...walk(path.join(root, 'lib'), (f) => /\.(tsx?|jsx?|mjs)$/.test(f)),
      ...walk(path.join(root, 'data'), (f) => /\.(tsx?|jsx?|mjs)$/.test(f)),
    ];
    const importRe = /(?:from\s+|import\s*\(\s*)['"](next(?:-themes|\/[^'"]*)?)['"]/;
    const bad = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      if (importRe.test(text)) bad.push(rel(file));
    }
    assert.deepEqual(bad, []);
  });
});

describe('no StrictMode in src/', () => {
  test('src/ does not mention StrictMode', () => {
    const files = walk(path.join(root, 'src'), (f) => /\.(tsx?|jsx?)$/.test(f));
    const bad = files.filter((file) => /\bStrictMode\b/.test(fs.readFileSync(file, 'utf8'))).map(rel);
    assert.deepEqual(bad, []);
  });
});

describe('theme key', () => {
  test('src/theme.tsx stores theme under the key theme', () => {
    const src = read('src/theme.tsx');
    assert.match(src, /const KEY = ['"]theme['"]/);
    assert.match(src, /localStorage\.getItem\(KEY\)/);
  });

  test('index.html blocking script reads localStorage theme and sets html.dark', () => {
    const html = read('index.html');
    assert.match(html, /localStorage\.getItem\(['"]theme['"]\)/);
    assert.match(html, /classList\.toggle\(['"]dark['"]/);
  });
});

describe('Disc3D tilt', () => {
  test('TILT is 30 degrees and HOVER_TILT is 16 degrees', () => {
    const src = read('components/discs/Disc3D.tsx');
    assert.match(src, /const TILT = \(30 \* Math\.PI\) \/ 180/);
    assert.match(src, /const HOVER_TILT = \(16 \* Math\.PI\) \/ 180/);
  });
});

describe('demos', () => {
  const src = read('data/demos.ts');
  const slugs = [...src.matchAll(/^\s*slug:\s*'([^']+)'/gm)].map((m) => m[1]);
  const thumbs = [...src.matchAll(/^\s*thumb:\s*'([^']+)'/gm)].map((m) => m[1]);
  const shots = [...src.matchAll(/^\s*shot:\s*'([^']+)'/gm)].map((m) => m[1]);
  const featured = [...src.matchAll(/^\s*featured:\s*true/gm)];

  test('slugs are unique', () => {
    assert.ok(slugs.length > 0);
    assert.equal(new Set(slugs).size, slugs.length);
  });

  test('each thumb is /thumbs/<slug>.svg and the file exists', () => {
    assert.equal(thumbs.length, slugs.length);
    for (let i = 0; i < slugs.length; i++) {
      assert.equal(thumbs[i], `/thumbs/${slugs[i]}.svg`);
      assert.equal(fs.existsSync(path.join(root, 'public', thumbs[i])), true, `missing public${thumbs[i]}`);
    }
  });

  test('optional shot files exist under public/', () => {
    for (const shot of shots) {
      assert.equal(fs.existsSync(path.join(root, 'public', shot)), true, `missing public${shot}`);
    }
  });

  test('exactly 3 demos are featured', () => {
    assert.equal(featured.length, 3);
  });
});

describe('routes match meta', () => {
  test('src/routes.tsx loaders and src/routes.meta.json stay in sync', () => {
    const routesSrc = read('src/routes.tsx');
    const loaderBlock = routesSrc.slice(routesSrc.indexOf('export const loaders'), routesSrc.indexOf('satisfies'));
    const loaderPaths = [...loaderBlock.matchAll(/^\s*'([^']*)':\s*\(\)\s*=>/gm)].map((m) => m[1].replace(/^\//, ''));
    const metaPaths = JSON.parse(read('src/routes.meta.json')).map((r) => r.path).filter((p) => p !== '404');
    assert.ok(loaderPaths.length > 0, 'could not read loaders from src/routes.tsx');
    assert.deepEqual([...loaderPaths].sort(), [...metaPaths].sort());
  });
});

describe('public assets go through asset()', () => {
  test('JSX src/href/poster literals do not use raw /thumbs, /portrait, or /models paths', () => {
    const files = [
      ...walk(path.join(root, 'components'), (f) => /\.(tsx|jsx)$/.test(f)),
      ...walk(path.join(root, 'src'), (f) => /\.(tsx|jsx)$/.test(f)),
    ];
    const raw = /(?:\s|^)(?:src|href|poster)\s*=\s*(?:\{\s*)?['"`](\/(?:thumbs|portrait|models)\/[^'"`]+)['"`]/g;
    const bad = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const match of text.matchAll(raw)) bad.push(`${rel(file)}: ${match[1]}`);
    }
    assert.deepEqual(bad, []);
  });
});

describe('Vite env, not Next public env', () => {
  test('source does not read NEXT_PUBLIC_ or GITHUB_PAGES', () => {
    const files = [
      path.join(root, 'vite.config.ts'),
      path.join(root, 'index.html'),
      ...walk(path.join(root, 'src'), () => true),
      ...walk(path.join(root, 'components'), () => true),
      ...walk(path.join(root, 'lib'), () => true),
      ...walk(path.join(root, 'data'), () => true),
    ].filter((file) => fs.statSync(file).isFile());
    const bad = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      if (text.includes('NEXT_PUBLIC_') || text.includes('GITHUB_PAGES')) bad.push(rel(file));
    }
    assert.deepEqual(bad, []);
  });
});
