import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { restoreLiveDocs } from './conditions.mjs';
import { copyRepo, ensureDir, readJson, rmrf, writeJson } from './fsutil.mjs';
import { phase3Dir, scoresDir } from './paths.mjs';

function runCommand(workspace, command) {
  const result = spawnSync(command, {
    cwd: workspace,
    encoding: 'utf8',
    shell: true,
    env: process.env,
    timeout: 10 * 60 * 1000,
  });
  return {
    command,
    pass: result.status === 0,
    status: result.status,
    stdout: (result.stdout || '').slice(-4000),
    stderr: (result.stderr || '').slice(-4000),
  };
}

function gitAdd(workspace) {
  spawnSync('git', ['add', '-A'], { cwd: workspace, encoding: 'utf8' });
}

export async function scoreWorkspace({ runId, workspace, skipInstall = false }) {
  if (!runId || !workspace) throw new Error('score needs --run and --workspace');
  if (!fs.existsSync(workspace)) throw new Error(`workspace does not exist: ${workspace}`);
  if (!fs.existsSync(path.join(workspace, 'TASK.md'))) {
    throw new Error(`workspace is missing TASK.md: ${workspace}`);
  }

  const manifest = readJson(path.join(phase3Dir, '.work', 'manifest.json'));
  const listed = manifest.runs.find((row) => row.runId === runId);
  if (!listed) throw new Error(`run ${runId} is not in the blinded manifest`);

  const taskId = listed.taskId;
  const snapshotRoot = path.join(phase3Dir, '.blind', 'snapshot');
  const liveFiles = readJson(path.join(phase3Dir, '.blind', 'live-files.json'));
  const scoringRoot = path.join(phase3Dir, '.work', `${runId}-score`);
  rmrf(scoringRoot);
  copyRepo(workspace, scoringRoot);
  restoreLiveDocs(scoringRoot, snapshotRoot, liveFiles);
  spawnSync('git', ['init'], { cwd: scoringRoot, encoding: 'utf8' });
  gitAdd(scoringRoot);

  if (!skipInstall && !fs.existsSync(path.join(scoringRoot, 'node_modules'))) {
    const sourceModules = path.join(phase3Dir, '..', '..', 'node_modules');
    if (fs.existsSync(sourceModules)) {
      fs.symlinkSync(sourceModules, path.join(scoringRoot, 'node_modules'));
    } else {
      const install = runCommand(scoringRoot, 'npm ci');
      if (!install.pass) {
        throw new Error(`npm ci failed in scoring workspace for ${runId}`);
      }
    }
  }

  const typecheck = runCommand(scoringRoot, 'npm run typecheck');
  const lint = runCommand(scoringRoot, 'npm run lint');
  const unit = runCommand(scoringRoot, 'npm test');
  const repo = runCommand(scoringRoot, 'npm run check:repo');
  const docs = runCommand(scoringRoot, 'npm run check:docs');
  const build = runCommand(scoringRoot, 'npm run build');

  const scorer = await import(path.join(phase3Dir, 'scorers', `${taskId}.mjs`));
  const taskChecks = scorer.scoreTask(workspace);

  const typecheckPoints = typecheck.pass ? 2 : 0;
  const lintPoints = lint.pass ? 1 : 0;
  const testPoints = unit.pass && repo.pass && docs.pass ? 2 : 0;
  const buildPoints = build.pass ? 2 : 0;
  const taskPoints = taskChecks.filter((check) => check.pass).length;
  const total = typecheckPoints + lintPoints + testPoints + buildPoints + taskPoints;

  const record = {
    runId,
    taskId,
    scoredAt: new Date().toISOString(),
    genuine: true,
    rubric: {
      typecheck: typecheckPoints,
      lint: lintPoints,
      tests: testPoints,
      build: buildPoints,
      taskSpecific: taskPoints,
    },
    total,
    commands: { typecheck, lint, unit, repo, docs, build },
    taskChecks,
  };

  ensureDir(scoresDir);
  writeJson(path.join(scoresDir, `${runId}.json`), record);
  return record;
}
