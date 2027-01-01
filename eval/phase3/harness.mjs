#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { aggregateScorecard } from './lib/aggregate.mjs';
import { buildInventory } from './lib/inventory.mjs';
import { plannedRunCount, prepareWorkspaces } from './lib/prepare.mjs';
import { probeRunner } from './lib/probe.mjs';
import { scoreWorkspace } from './lib/score.mjs';
import { readJson, writeJson } from './lib/fsutil.mjs';
import { phase3Dir } from './lib/paths.mjs';

function arg(name, fallback = null) {
  const index = process.argv.indexOf(name);
  if (index === -1) return fallback;
  return process.argv[index + 1] ?? fallback;
}

function hasFlag(name) {
  return process.argv.includes(name);
}

function loadPrereg() {
  return readJson(path.join(phase3Dir, 'preregistration.json'));
}

function cmdProbe() {
  const probe = probeRunner();
  console.log(JSON.stringify(probe, null, 2));
  process.exit(probe.available ? 0 : 2);
}

function cmdInventory() {
  const inventory = buildInventory(loadPrereg());
  writeJson(path.join(phase3Dir, 'inventory.json'), inventory);
  console.log(JSON.stringify(inventory, null, 2));
  if (inventory.ungrouped.length) {
    console.error(`ungrouped live files: ${inventory.ungrouped.join(', ')}`);
    process.exit(1);
  }
}

function cmdPlan() {
  const prereg = loadPrereg();
  const probe = probeRunner();
  const plan = {
    tasks: prereg.tasks.map((task) => task.id),
    blocks: prereg.blocks.map((block) => block.id),
    replicatesPerCondition: prereg.replicatesPerCondition,
    plannedRuns: plannedRunCount(prereg),
    pruneRule: prereg.pruneRule,
    runner: probe,
  };
  console.log(JSON.stringify(plan, null, 2));
}

function cmdPrepare() {
  const result = prepareWorkspaces({ force: hasFlag('--force') });
  console.log(JSON.stringify(result, null, 2));
}

async function cmdScore() {
  const runId = arg('--run');
  const workspace = arg('--workspace');
  const record = await scoreWorkspace({
    runId,
    workspace,
    skipInstall: hasFlag('--skip-install'),
  });
  console.log(JSON.stringify({ runId: record.runId, taskId: record.taskId, total: record.total }, null, 2));
}

function cmdAggregate() {
  const { table } = aggregateScorecard();
  console.log(table);
}

function cmdRun() {
  const probe = probeRunner();
  if (!probe.available) {
    console.error(probe.reason);
    console.error('Refusing to fabricate or estimate scores.');
    process.exit(2);
  }
  console.error('PHASE3_AGENT_CMD is set, but this harness does not ship a built-in model loop.');
  console.error('Prepare blinded workspaces, invoke the external runner yourself, then score each run.');
  console.error(`Runner command: ${probe.runnerCommand || probe.clis.map((row) => row.name).join(', ')}`);
  process.exit(3);
}

function cmdStatus() {
  const probe = probeRunner();
  const scoresDir = path.join(phase3Dir, 'results', 'scores');
  const scoreFiles = fs.existsSync(scoresDir)
    ? fs.readdirSync(scoresDir).filter((name) => name.endsWith('.json'))
    : [];
  console.log(
    JSON.stringify(
      {
        runnerAvailable: probe.available,
        reason: probe.reason,
        genuineScoreFiles: scoreFiles.length,
        scorecardPresent: fs.existsSync(path.join(phase3Dir, 'results', 'scorecard.md')),
      },
      null,
      2,
    ),
  );
}

const command = process.argv[2];
const commands = {
  probe: cmdProbe,
  inventory: cmdInventory,
  plan: cmdPlan,
  prepare: cmdPrepare,
  score: cmdScore,
  aggregate: cmdAggregate,
  run: cmdRun,
  status: cmdStatus,
};

if (!command || !commands[command]) {
  console.error('Usage: node eval/phase3/harness.mjs <probe|inventory|plan|prepare|score|aggregate|run|status>');
  process.exit(1);
}

await commands[command]();
