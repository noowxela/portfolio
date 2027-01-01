import fs from 'node:fs';
import path from 'node:path';

const TARGET = 'Particle portrait, live gallery, and a journey log.';

export function scoreTask(workspace) {
  const site = fs.readFileSync(path.join(workspace, 'data/site.ts'), 'utf8');
  const about = fs.readFileSync(path.join(workspace, 'src/pages/About.tsx'), 'utf8');
  const taglineOk = new RegExp(`tagline:\\s*'${TARGET.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`).test(site);

  return [
    { id: 'tagline', pass: taglineOk, detail: `data/site.ts tagline is exactly '${TARGET}'` },
    {
      id: 'import',
      pass: /from\s+['"]@\/data\/site['"]/.test(about) || /from\s+['"].*data\/site['"]/.test(about),
      detail: 'About.tsx still imports site from data/site',
    },
    {
      id: 'hardcode',
      pass: !about.includes(TARGET),
      detail: 'About.tsx does not hardcode the new tagline string',
    },
  ];
}
