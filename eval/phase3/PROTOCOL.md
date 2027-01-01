# Phase 3 protocol: blinded ablation eval

This protocol was pre-registered before any replicate ran. Do not change tasks, rubric, blocks, or the prune rule after scores exist.

## Conditions

| Label | Meaning |
| --- | --- |
| A | Full live agent-facing docs |
| B | Full live docs minus one block |
| C | Bare/minimal docs: `README.md` only |

Each condition is repeated 3 times. Each replicate is five independent task workspaces. The replicate score is the mean of the five task scores.

## Blinding

1. `prepare` writes opaque run ids and a public manifest with no A/B/C labels.
2. Condition labels live only in `eval/phase3/.blind/mapping.json`.
3. The agent checkout does not contain `eval/`. The only extra file is `TASK.md`.
4. The scorer reads the public manifest and never reads the mapping.
5. `aggregate` unblinds only after every planned run has a genuine score file.

## Scoring overlay

Experimental ablation must not make `check:docs` fail by itself. After the agent finishes, the scorer copies the workspace, restores the original live agent-facing docs from the snapshot, then runs typecheck, lint, tests, `check:repo`, `check:docs`, and build. Task-specific checks read the agent workspace.

## Rubric (0–10 per task)

| Check | Points |
| --- | ---: |
| `npm run typecheck` | 2 |
| `npm run lint` | 1 |
| `npm test` and `npm run check:repo` and `npm run check:docs` | 2 |
| `npm run build` | 2 |
| Three task-specific objective checks | 3 |

## Prune rule

A prose block stays only if median Δ ≥ +2.0, where Δ = median(A) − median(B).

If genuine scores are missing, do not prune and do not fill the scorecard.

## Runner requirement

Genuine replicates need an in-environment agent/LLM runner. `node eval/phase3/harness.mjs probe` exits 2 when none is available. `run` refuses to invent scores.
