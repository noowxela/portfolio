import fs from 'node:fs';
import path from 'node:path';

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

export function scoreTask(workspace) {
  const srcFiles = walk(path.join(workspace, 'src'), (file) => /\.(tsx?|jsx?)$/.test(file));
  const strict = srcFiles.some((file) => /\bStrictMode\b/.test(fs.readFileSync(file, 'utf8')));
  const disc = fs.readFileSync(path.join(workspace, 'components/discs/Disc3D.tsx'), 'utf8');
  const about = fs.readFileSync(path.join(workspace, 'src/pages/About.tsx'), 'utf8');
  const rawPortrait = /(?:\s|^)(?:src|href|poster)\s*=\s*(?:\{\s*)?['"`]\/portrait\//.test(about);

  return [
    { id: 'strict', pass: !strict, detail: 'src/ does not mention StrictMode' },
    {
      id: 'tilt',
      pass:
        /const TILT = \(30 \* Math\.PI\) \/ 180/.test(disc) &&
        /const HOVER_TILT = \(16 \* Math\.PI\) \/ 180/.test(disc),
      detail: 'Disc3D TILT is 30 degrees and HOVER_TILT is 16 degrees',
    },
    {
      id: 'portrait',
      pass: !rawPortrait,
      detail: 'About does not use a raw /portrait JSX src/href/poster path',
    },
  ];
}
