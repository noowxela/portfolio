import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const phase3Dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const repoRoot = path.resolve(phase3Dir, '../..');
export const workDir = path.join(phase3Dir, '.work');
export const blindDir = path.join(phase3Dir, '.blind');
export const scoresDir = path.join(phase3Dir, 'results', 'scores');
export const mappingPath = path.join(blindDir, 'mapping.json');
export const preregPath = path.join(phase3Dir, 'preregistration.json');
