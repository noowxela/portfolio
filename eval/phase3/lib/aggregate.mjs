import fs from 'node:fs';
import path from 'node:path';
import { mean, median, pruneVerdict } from './stats.mjs';
import { readJson, writeJson } from './fsutil.mjs';
import { mappingPath, phase3Dir, scoresDir } from './paths.mjs';

function loadScores() {
  if (!fs.existsSync(scoresDir)) {
    throw new Error('no scores directory; genuine replicates have not been recorded');
  }
  const files = fs.readdirSync(scoresDir).filter((name) => name.endsWith('.json'));
  const scores = new Map();
  for (const name of files) {
    const record = readJson(path.join(scoresDir, name));
    if (record.genuine !== true) {
      throw new Error(`${name} is not marked genuine; refusing to aggregate`);
    }
    if (typeof record.total !== 'number') {
      throw new Error(`${name} is missing a numeric total`);
    }
    scores.set(record.runId, record);
  }
  return scores;
}

function replicateScore(taskScores) {
  if (taskScores.length !== 5) {
    throw new Error(`expected 5 task scores, got ${taskScores.length}`);
  }
  return mean(taskScores);
}

export function aggregateScorecard() {
  if (!fs.existsSync(mappingPath)) {
    throw new Error('missing blinded mapping; run prepare first');
  }
  const prereg = readJson(path.join(phase3Dir, 'preregistration.json'));
  const mapping = readJson(mappingPath);
  const scores = loadScores();

  for (const run of mapping.runs) {
    if (!scores.has(run.runId)) {
      throw new Error(`missing genuine score for run ${run.runId}; refusing to invent a value`);
    }
  }

  const byKey = new Map();
  for (const run of mapping.runs) {
    const key = `${run.condition}|${run.blockId || '-'}|${run.replicate}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(scores.get(run.runId).total);
  }

  const replicateMeans = new Map();
  for (const [key, taskScores] of byKey) {
    replicateMeans.set(key, replicateScore(taskScores));
  }

  const collect = (condition, blockId) => {
    const values = [];
    for (let replicate = 1; replicate <= prereg.replicatesPerCondition; replicate++) {
      const key = `${condition}|${blockId || '-'}|${replicate}`;
      if (!replicateMeans.has(key)) {
        throw new Error(`missing replicate mean for ${key}`);
      }
      values.push(replicateMeans.get(key));
    }
    return values;
  };

  const medianA = median(collect('A', null));
  const medianC = median(collect('C', null));
  const inventory = readJson(path.join(phase3Dir, 'inventory.json'));

  const rows = prereg.blocks.map((block) => {
    const medianB = median(collect('B', block.id));
    const delta = medianA - medianB;
    const inv = inventory.blocks.find((item) => item.id === block.id);
    return {
      block: block.id,
      bytes: inv ? inv.bytes : null,
      medianA,
      medianB,
      medianC,
      medianDelta: delta,
      verdict: pruneVerdict(delta, 2),
    };
  });

  const scorecard = {
    generatedAt: new Date().toISOString(),
    genuine: true,
    medianA,
    medianC,
    pruneRule: prereg.pruneRule,
    rows,
  };

  const table = [
    '| Block | Bytes | Median A | Median B | Median C | Median Δ | Verdict |',
    '| --- | ---: | ---: | ---: | ---: | ---: | --- |',
    ...rows.map(
      (row) =>
        `| ${row.block} | ${row.bytes} | ${row.medianA.toFixed(2)} | ${row.medianB.toFixed(2)} | ${row.medianC.toFixed(2)} | ${row.medianDelta.toFixed(2)} | ${row.verdict} |`,
    ),
  ].join('\n');

  writeJson(path.join(phase3Dir, 'results', 'scorecard.json'), scorecard);
  fs.writeFileSync(path.join(phase3Dir, 'results', 'scorecard.md'), `${table}\n`);
  return { scorecard, table };
}
