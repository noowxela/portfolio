# Phase 3 blinded ablation harness

Operator tooling for the agent-facing text audit. This directory is not part of the site's agent reading path.

## Commands

```bash
node eval/phase3/harness.mjs inventory
node eval/phase3/harness.mjs plan
node eval/phase3/harness.mjs probe
node eval/phase3/harness.mjs prepare
node eval/phase3/harness.mjs score --run <id> --workspace eval/phase3/.work/<id>
node eval/phase3/harness.mjs aggregate
node eval/phase3/harness.mjs status
```

`probe` and `run` fail closed when no LLM/agent runner is available. They never write estimated scores.

See [PROTOCOL.md](./PROTOCOL.md) and [preregistration.json](./preregistration.json).
