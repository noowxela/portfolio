import fs from 'node:fs';
import path from 'node:path';
import { removePath } from './fsutil.mjs';

function removeMarkdownUnder(root, relDir) {
  const abs = path.join(root, relDir);
  if (!fs.existsSync(abs)) return;
  const walk = (current) => {
    for (const name of fs.readdirSync(current)) {
      const full = path.join(current, name);
      const st = fs.statSync(full);
      if (st.isDirectory()) walk(full);
      else if (name.endsWith('.md') || name.endsWith('.mdc')) fs.unlinkSync(full);
    }
  };
  walk(abs);
}

export function applyCondition(workspace, prereg, condition, blockId) {
  if (condition === 'A') return;

  if (condition === 'C') {
    for (const rel of prereg.bareDocsRemove) removePath(workspace, rel);
    return;
  }

  if (condition !== 'B') throw new Error(`unknown condition ${condition}`);
  const block = prereg.blocks.find((item) => item.id === blockId);
  if (!block) throw new Error(`unknown block ${blockId}`);

  for (const rel of block.paths) {
    const abs = path.join(workspace, rel);
    if (!fs.existsSync(abs)) continue;
    const st = fs.statSync(abs);
    if (st.isDirectory()) removeMarkdownUnder(workspace, rel);
    else fs.unlinkSync(abs);
  }
}

export function restoreLiveDocs(scoringRoot, snapshotRoot, liveFiles) {
  for (const rel of liveFiles) {
    const from = path.join(snapshotRoot, rel);
    const to = path.join(scoringRoot, rel);
    if (!fs.existsSync(from)) continue;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  }
}
