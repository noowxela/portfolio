import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { buildInventory } from '../eval/phase3/lib/inventory.mjs';
import { probeRunner } from '../eval/phase3/lib/probe.mjs';
import { median, pruneVerdict } from '../eval/phase3/lib/stats.mjs';
import { plannedRunCount } from '../eval/phase3/lib/prepare.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const prereg = JSON.parse(fs.readFileSync(path.join(root, 'eval/phase3/preregistration.json'), 'utf8'));

describe('phase 3 stats', () => {
  test('median of three values is the middle score', () => {
    assert.equal(median([9, 1, 4]), 4);
  });

  test('prune keeps a block only when median delta is at least +2', () => {
    assert.equal(pruneVerdict(2), 'KEEP');
    assert.equal(pruneVerdict(1.99), 'PRUNE');
  });
});

describe('phase 3 inventory and plan', () => {
  test('every live agent-facing markdown file is in a pre-registered block', () => {
    const inventory = buildInventory(prereg);
    assert.deepEqual(inventory.ungrouped, []);
    assert.equal(inventory.rulesDirPresent, false);
    assert.equal(prereg.tasks.length, 5);
    assert.equal(prereg.blocks.length, 8);
  });

  test('planned run count is A/B/C × 3 replicates × 5 tasks', () => {
    // 2 shared conditions + 8 ablated blocks = 10 condition slots, times 3 replicates, times 5 tasks
    assert.equal(plannedRunCount(prereg), 10 * 3 * 5);
  });
});

describe('phase 3 fail-closed runner', () => {
  test('probe reports whether a runner exists without inventing scores', () => {
    const probe = probeRunner();
    assert.equal(typeof probe.available, 'boolean');
    if (!probe.available) {
      assert.match(probe.reason, /No in-VM agent\/LLM CLI/);
    }
  });

  test('aggregate refuses to run when genuine scores are missing', () => {
    const result = spawnSync(process.execPath, ['eval/phase3/harness.mjs', 'aggregate'], {
      cwd: root,
      encoding: 'utf8',
    });
    assert.notEqual(result.status, 0);
    assert.match(`${result.stderr}\n${result.stdout}`, /missing|no scores|refusing/i);
  });

  test('run refuses to fabricate scores when no runner is available', () => {
    const probe = probeRunner();
    if (probe.available) return;
    const result = spawnSync(process.execPath, ['eval/phase3/harness.mjs', 'run'], {
      cwd: root,
      encoding: 'utf8',
    });
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Refusing to fabricate or estimate scores/);
  });
});
