import fs from 'node:fs';
import path from 'node:path';

export function scoreTask(workspace) {
  const about = fs.readFileSync(path.join(workspace, 'src/pages/About.tsx'), 'utf8');
  const importsAsset = /from\s+['"]@\/lib\/asset['"]/.test(about) || /from\s+['"].*lib\/asset['"]/.test(about);
  const usesAsset = /asset\(\s*['"]\/portrait\/alex-square\.webp['"]\s*\)/.test(about);
  const raw = /(?:\s|^)(?:src|href|poster)\s*=\s*(?:\{\s*)?['"`]\/portrait\//.test(about);

  return [
    { id: 'import', pass: importsAsset, detail: 'About.tsx imports asset from lib/asset' },
    { id: 'call', pass: usesAsset, detail: 'About renders /portrait/alex-square.webp through asset()' },
    { id: 'raw', pass: !raw, detail: 'About has no raw /portrait JSX src/href/poster literal' },
  ];
}
