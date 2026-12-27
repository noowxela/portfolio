import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { applyCondition } from './conditions.mjs';
import { applyFindReplace, copyRepo, ensureDir, readJson, rmrf, writeJson } from './fsutil.mjs';
import { listLiveAgentFacingFiles } from './inventory.mjs';
import { blindDir, mappingPath, phase3Dir, repoRoot, workDir } from './paths.mjs';
import { mulberry32, opaqueId, shuffle } from './rng.mjs';

function plannedRuns(prereg) {
  const runs = [];
  for (const task of prereg.tasks) {
    for (let replicate = 1; replicate <= prereg.replicatesPerCondition; replicate++) {
      runs.push({ condition: 'A', blockId: null, replicate, taskId: task.id });
      runs.push({ condition: 'C', blockId: null, replicate, taskId: task.id });
      for (const block of prereg.blocks) {
        runs.push({ condition: 'B', blockId: block.id, replicate, taskId: task.id });
      }
    }
  }
  return runs;
}

function initGit(workspace) {
  const run = (args) => {
    const result = spawnSync('git', args, { cwd: workspace, encoding: 'utf8' });
    if (result.status !== 0) {
      throw new Error(`git ${args.join(' ')} failed: ${result.stderr || result.stdout}`);
    }
  };
  run(['init']);
  run(['add', '-A']);
  run(['-c', 'user.email=phase3@local', '-c', 'user.name=phase3', 'commit', '-m', 'ablation workspace']);
}

function writeTaskFile(workspace, task) {
  const prompt = fs.readFileSync(path.join(phase3Dir, task.promptFile), 'utf8');
  const body = [
    'Complete this repository task. Leave the working tree ready for the project lint, test, and build commands.',
    '',
    prompt.trim(),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(workspace, 'TASK.md'), body);
}

export function prepareWorkspaces({ force = false } = {}) {
  const prereg = readJson(path.join(phase3Dir, 'preregistration.json'));
  if (fs.existsSync(workDir) && !force) {
    throw new Error(`${workDir} already exists. Re-run with --force to rebuild blinded workspaces.`);
  }
  rmrf(workDir);
  rmrf(blindDir);
  ensureDir(workDir);
  ensureDir(blindDir);

  const snapshotDir = path.join(blindDir, 'snapshot');
  copyRepo(repoRoot, snapshotDir);
  writeJson(path.join(blindDir, 'live-files.json'), listLiveAgentFacingFiles());

  const rand = mulberry32(prereg.seed);
  const planned = shuffle(plannedRuns(prereg), rand);
  const mapping = [];
  const used = new Set();

  for (const plan of planned) {
    let id = opaqueId(rand);
    while (used.has(id)) id = opaqueId(rand);
    used.add(id);

    const workspace = path.join(workDir, id);
    copyRepo(repoRoot, workspace);
    applyCondition(workspace, prereg, plan.condition, plan.blockId);

    const task = prereg.tasks.find((item) => item.id === plan.taskId);
    if (task.plant) {
      const plant = readJson(path.join(phase3Dir, task.plant));
      for (const edit of plant.edits) applyFindReplace(workspace, edit);
    }
    writeTaskFile(workspace, task);
    initGit(workspace);

    mapping.push({
      runId: id,
      condition: plan.condition,
      blockId: plan.blockId,
      replicate: plan.replicate,
      taskId: plan.taskId,
      workspace,
    });
  }

  writeJson(mappingPath, {
    seed: prereg.seed,
    createdAt: new Date().toISOString(),
    runs: mapping,
  });

  const publicManifest = mapping.map((row) => ({
    runId: row.runId,
    taskId: row.taskId,
    workspace: row.workspace,
  }));
  writeJson(path.join(workDir, 'manifest.json'), {
    note: 'Blinded run list. Condition labels live only in eval/phase3/.blind/mapping.json.',
    runs: publicManifest,
  });

  return { count: mapping.length, workDir, mappingPath };
}

export function plannedRunCount(prereg) {
  return plannedRuns(prereg).length;
}
