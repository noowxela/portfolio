# Phase 3 status

Genuine blinded A/B/C × 3 replicates were **not** run in the Cloud Agent VM that prepared this harness.

## Why live scores are absent

The environment was checked for an agent/LLM CLI and credentials:

- No `cursor-agent`, `claude`, `openai`, `llm`, `ollama`, `aider`, `codex`, `gemini`, or `grok` binary
- No `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `XAI_API_KEY`, `CURSOR_API_KEY`, or similar model credentials
- `PHASE3_AGENT_CMD` was unset

`node eval/phase3/harness.mjs probe` therefore exits 2. No per-replicate scores were recorded. No median table was produced. No prose block was pruned.

## What is ready

- Live inventory of remaining agent-facing text
- Pre-registered tasks, 0–10 rubric, and prune rule
- Blinded workspace builder, objective scorers, and fail-closed aggregator

Re-run the protocol on a machine that has a real agent runner. Do not fill `results/scorecard.md` by hand.
