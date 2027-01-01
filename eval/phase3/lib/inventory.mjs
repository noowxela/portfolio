import fs from 'node:fs';
import path from 'node:path';
import { repoRoot } from './paths.mjs';

function walkMarkdown(relDir, { skipArchive = false } = {}) {
  const abs = path.join(repoRoot, relDir);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  const walk = (current, rel) => {
    for (const name of fs.readdirSync(current)) {
      const full = path.join(current, name);
      const childRel = `${rel}/${name}`.replace(/^\//, '');
      const st = fs.statSync(full);
      if (st.isDirectory()) {
        if (skipArchive && name === 'archive') continue;
        walk(full, childRel);
      } else if (name.endsWith('.md') || name.endsWith('.mdc')) {
        out.push(childRel);
      }
    }
  };
  walk(abs, relDir);
  return out.sort();
}

export function listLiveAgentFacingFiles() {
  const files = [];
  for (const rel of ['AGENTS.md', 'CLAUDE.md']) {
    if (fs.existsSync(path.join(repoRoot, rel))) files.push(rel);
  }
  if (fs.existsSync(path.join(repoRoot, '.cursor/rules'))) {
    files.push(...walkMarkdown('.cursor/rules'));
  }
  files.push(...walkMarkdown('.cursor/skills'));
  files.push(...walkMarkdown('docs', { skipArchive: true }));
  return [...new Set(files)].sort();
}

export function fileBytes(rel) {
  return fs.statSync(path.join(repoRoot, rel)).size;
}

export function buildInventory(prereg) {
  const live = listLiveAgentFacingFiles();
  const claimed = new Set();
  const blocks = prereg.blocks.map((block) => {
    const files = [];
    for (const rel of block.paths) {
      const abs = path.join(repoRoot, rel);
      if (!fs.existsSync(abs)) {
        throw new Error(`inventory: missing block path ${rel}`);
      }
      const st = fs.statSync(abs);
      if (st.isDirectory()) {
        files.push(...walkMarkdown(rel));
      } else {
        files.push(rel);
      }
    }
    const unique = [...new Set(files)].sort();
    for (const file of unique) claimed.add(file);
    return {
      id: block.id,
      title: block.title,
      files: unique,
      bytes: unique.reduce((sum, file) => sum + fileBytes(file), 0),
    };
  });

  const ungrouped = live.filter((file) => !claimed.has(file));
  return {
    generatedAt: new Date().toISOString(),
    liveFiles: live.map((file) => ({ path: file, bytes: fileBytes(file) })),
    liveBytes: live.reduce((sum, file) => sum + fileBytes(file), 0),
    blocks,
    ungrouped,
    rulesDirPresent: fs.existsSync(path.join(repoRoot, '.cursor/rules')),
    archivePresent: fs.existsSync(path.join(repoRoot, 'docs/archive')),
  };
}
