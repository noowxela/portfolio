import fs from 'node:fs';
import path from 'node:path';

export function scoreTask(workspace) {
  const checks = [];
  const demos = fs.readFileSync(path.join(workspace, 'data/demos.ts'), 'utf8');
  const hasSlug = /slug:\s*'night-circuit'/.test(demos);
  checks.push({ id: 'slug', pass: hasSlug, detail: 'data/demos.ts contains slug night-circuit' });

  const thumb = path.join(workspace, 'public/thumbs/night-circuit.svg');
  checks.push({
    id: 'thumb',
    pass: fs.existsSync(thumb),
    detail: 'public/thumbs/night-circuit.svg exists',
  });

  const objects = [...demos.matchAll(/\{[\s\S]*?\n  \}/g)].map((match) => match[0]);
  const night = objects.find((block) => /slug:\s*'night-circuit'/.test(block)) || '';
  const featured = objects.filter((block) => /featured:\s*true/.test(block));
  checks.push({
    id: 'featured',
    pass: featured.length === 3 && night.length > 0 && !/featured:\s*true/.test(night),
    detail: 'exactly three featured demos and night-circuit is not featured',
  });

  return checks;
}
