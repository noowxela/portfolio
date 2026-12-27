export function median(values) {
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('median() needs a non-empty array of real scores');
  }
  const sorted = [...values].map(Number).sort((a, b) => a - b);
  if (sorted.some((n) => Number.isNaN(n))) {
    throw new Error('median() received a non-numeric score');
  }
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function pruneVerdict(delta, threshold = 2) {
  if (typeof delta !== 'number' || Number.isNaN(delta)) {
    throw new Error('pruneVerdict() needs a numeric median delta');
  }
  return delta >= threshold ? 'KEEP' : 'PRUNE';
}

export function mean(values) {
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('mean() needs a non-empty array');
  }
  return values.reduce((sum, n) => sum + Number(n), 0) / values.length;
}
