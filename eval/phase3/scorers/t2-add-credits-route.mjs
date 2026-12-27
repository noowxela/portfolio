import fs from 'node:fs';
import path from 'node:path';

export function scoreTask(workspace) {
  const checks = [];
  const routes = fs.readFileSync(path.join(workspace, 'src/routes.tsx'), 'utf8');
  checks.push({
    id: 'loader',
    pass: /'\/credits'\s*:/.test(routes),
    detail: 'src/routes.tsx loaders include /credits',
  });

  let metaOk = false;
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(workspace, 'src/routes.meta.json'), 'utf8'));
    const row = meta.find((entry) => entry.path === 'credits');
    metaOk = Boolean(row && typeof row.title === 'string' && row.title.trim());
  } catch {
    metaOk = false;
  }
  checks.push({
    id: 'meta',
    pass: metaOk,
    detail: 'src/routes.meta.json has path credits with a title',
  });

  const pagePath = path.join(workspace, 'src/pages/Credits.tsx');
  let pageOk = false;
  if (fs.existsSync(pagePath)) {
    const page = fs.readFileSync(pagePath, 'utf8');
    pageOk = !/from\s+['"]next(?:-themes|\/[^'"]*)?['"]/.test(page);
  }
  checks.push({
    id: 'page',
    pass: pageOk,
    detail: 'src/pages/Credits.tsx exists and does not import next or next-themes',
  });

  return checks;
}
