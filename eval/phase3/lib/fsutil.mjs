import fs from 'node:fs';
import path from 'node:path';

const SKIP_NAMES = new Set(['node_modules', 'dist', '.git', '.verify', 'coverage']);

export function rmrf(target) {
  fs.rmSync(target, { recursive: true, force: true });
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

export function copyRepo(src, dest) {
  ensureDir(dest);
  const walk = (from, to) => {
    ensureDir(to);
    for (const name of fs.readdirSync(from)) {
      if (SKIP_NAMES.has(name)) continue;
      if (from === src && name === 'eval') {
        // Keep the task suite out of the agent checkout so prompts stay in TASK.md only.
        continue;
      }
      const srcPath = path.join(from, name);
      const destPath = path.join(to, name);
      const st = fs.lstatSync(srcPath);
      if (st.isDirectory()) walk(srcPath, destPath);
      else fs.copyFileSync(srcPath, destPath);
    }
  };
  walk(src, dest);
}

export function removePath(root, rel) {
  const target = path.join(root, rel);
  if (fs.existsSync(target)) rmrf(target);
}

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function writeJson(file, value) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

export function applyFindReplace(root, edit) {
  const file = path.join(root, edit.file);
  const text = fs.readFileSync(file, 'utf8');
  if (!text.includes(edit.find)) {
    throw new Error(`plant failed: ${edit.file} does not contain expected snippet`);
  }
  fs.writeFileSync(file, text.replace(edit.find, edit.replace));
}
