#!/usr/bin/env node
// Docs guardrails: relative Markdown links, SDD INDEX consistency, and Next leftovers
// in current (non-archive, non-SDD-body) docs. Missing optional files are skipped so a
// pruned tree still passes. SDD bodies and docs/archive may mention Next; their links
// are still checked. INDEX may list files in docs/sdd/ or docs/archive/sdd/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

const FORBIDDEN = ['app/layout.tsx', 'app/page.tsx', 'next-themes', 'withBasePath', 'localhost:3000'];

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function toPosix(rel) {
  return rel.split(path.sep).join('/');
}

function listMarkdown(dirRel, { skipArchiveDir = false } = {}) {
  const dir = path.join(root, dirRel);
  if (!fs.existsSync(dir)) return [];
  const out = [];
  const walk = (current, relBase) => {
    for (const name of fs.readdirSync(current)) {
      const full = path.join(current, name);
      const rel = `${relBase}/${name}`.replace(/^\//, '');
      const st = fs.statSync(full);
      if (st.isDirectory()) {
        if (skipArchiveDir && name === 'archive') continue;
        walk(full, rel);
      } else if (name.endsWith('.md')) {
        out.push(rel);
      }
    }
  };
  walk(dir, dirRel);
  return out;
}

function currentDocFiles() {
  const files = [];
  if (exists('README.md')) files.push('README.md');
  const docsDir = path.join(root, 'docs');
  if (fs.existsSync(docsDir)) {
    for (const name of fs.readdirSync(docsDir)) {
      const full = path.join(docsDir, name);
      if (fs.statSync(full).isFile() && name.endsWith('.md')) files.push(`docs/${name}`);
    }
  }
  const pagesDir = path.join(root, 'docs/pages');
  if (fs.existsSync(pagesDir)) {
    for (const name of fs.readdirSync(pagesDir)) {
      const full = path.join(pagesDir, name);
      if (fs.statSync(full).isFile() && name.endsWith('.md')) files.push(`docs/pages/${name}`);
    }
  }
  files.push(...listMarkdown('.cursor/skills/verify-portfolio'));
  return files;
}

function markdownLinks(text) {
  const links = [];
  const re = /!?\[(?:[^\]]*)]\(([^)]+)\)/g;
  for (const match of text.matchAll(re)) {
    let href = match[1].trim();
    if (href.startsWith('<') && href.endsWith('>')) href = href.slice(1, -1);
    href = href.split(/\s+/)[0];
    links.push(href);
  }
  return links;
}

function isExternal(href) {
  return /^(https?:|mailto:|\/\/)/i.test(href);
}

function checkLinks(relFile) {
  const text = read(relFile);
  const fromDir = path.dirname(path.join(root, relFile));
  for (const href of markdownLinks(text)) {
    if (!href || href.startsWith('#') || isExternal(href)) continue;
    const target = href.split('#')[0].split('?')[0];
    if (!target) continue;
    const resolved = path.resolve(fromDir, target);
    if (!fs.existsSync(resolved)) {
      errors.push(`${relFile}: relative link ${href} does not resolve`);
    }
  }
}

function sddStatus(text) {
  const match = text.match(/^\- \*\*Status:\*\*\s*`([^`]+)`/m);
  return match ? match[1] : null;
}

function listSddFiles(dirRel) {
  const dir = path.join(root, dirRel);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.md') && name !== 'INDEX.md')
    .map((name) => `${dirRel}/${name}`);
}

function checkSddIndex() {
  const indexRel = 'docs/sdd/INDEX.md';
  if (!exists(indexRel)) {
    errors.push('docs/sdd/INDEX.md is missing');
    return;
  }

  const sddFiles = [...listSddFiles('docs/sdd'), ...listSddFiles('docs/archive/sdd')];
  const sddSet = new Set(sddFiles);

  const indexText = read(indexRel);
  const rows = [...indexText.matchAll(/^\|\s*\[([^\]]+)]\(([^)]+)\)\s*\|\s*([^|]+?)\s*\|/gm)].map((m) => ({
    label: m[1],
    href: m[2].trim(),
    status: m[3].trim(),
  }));

  const listed = [];
  for (const row of rows) {
    if (isExternal(row.href) || row.href.startsWith('#')) {
      errors.push(`docs/sdd/INDEX.md: SDD link ${row.href} must be a relative path`);
      continue;
    }
    const resolved = path.resolve(path.join(root, 'docs/sdd'), row.href.split('#')[0]);
    const rel = toPosix(path.relative(root, resolved));
    listed.push({ ...row, rel, file: path.basename(rel) });
    if (!sddSet.has(rel)) {
      errors.push(`docs/sdd/INDEX.md: lists ${row.href}, but ${rel} is not an SDD in docs/sdd/ or docs/archive/sdd/`);
    }
  }

  const listedSet = new Set(listed.map((row) => row.rel));
  for (const file of sddFiles) {
    if (!listedSet.has(file)) errors.push(`docs/sdd/INDEX.md: missing entry for ${file}`);
  }

  const numbers = listed.map((row) => {
    const match = row.file.match(/^(\d+)/);
    return match ? Number(match[1]) : NaN;
  });
  for (let i = 1; i < numbers.length; i++) {
    if (!(numbers[i] > numbers[i - 1])) {
      errors.push(`docs/sdd/INDEX.md: entries are not in numeric order (${listed[i - 1].file} then ${listed[i].file})`);
      break;
    }
  }

  for (const row of listed) {
    if (!exists(row.rel)) continue;
    const status = sddStatus(read(row.rel));
    if (!status) errors.push(`${row.rel}: missing Status line`);
    else if (status !== row.status) {
      errors.push(`docs/sdd/INDEX.md: ${row.file} status is "${row.status}", file Status is "${status}"`);
    }
  }
}

function checkForbidden(relFile) {
  const text = read(relFile);
  for (const needle of FORBIDDEN) {
    if (text.includes(needle)) errors.push(`${relFile}: contains stale leftover "${needle}"`);
  }
}

const current = currentDocFiles();
const sddBodies = listMarkdown('docs/sdd');
const archiveDocs = listMarkdown('docs/archive');

for (const file of current) checkLinks(file);
for (const file of sddBodies) checkLinks(file);
for (const file of archiveDocs) checkLinks(file);
for (const file of current) checkForbidden(file);
checkSddIndex();

if (errors.length) {
  console.error('check-docs failed:\n' + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(
  `check-docs ok: ${current.length} current docs, ${sddBodies.length} SDD files, ${archiveDocs.length} archive docs`,
);
