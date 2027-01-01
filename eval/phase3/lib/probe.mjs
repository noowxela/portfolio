import { spawnSync } from 'node:child_process';

const CLIS = [
  'cursor-agent',
  'agent',
  'claude',
  'claude-code',
  'openai',
  'llm',
  'ollama',
  'aider',
  'codex',
  'gemini',
  'grok',
  'grok-cli',
];

const KEYS = [
  'OPENAI_API_KEY',
  'ANTHROPIC_API_KEY',
  'XAI_API_KEY',
  'GROK_API_KEY',
  'CURSOR_API_KEY',
  'GEMINI_API_KEY',
  'GOOGLE_API_KEY',
  'GROQ_API_KEY',
  'TOGETHER_API_KEY',
];

function which(bin) {
  const result = spawnSync('bash', ['-lc', `command -v ${bin}`], { encoding: 'utf8' });
  const found = (result.stdout || '').trim();
  return result.status === 0 && found ? found : null;
}

export function probeRunner() {
  const clis = CLIS.map((name) => ({ name, path: which(name) })).filter((row) => row.path);
  const keys = KEYS.filter((name) => Boolean(process.env[name]));
  const runnerCommand = process.env.PHASE3_AGENT_CMD || null;
  const available = Boolean(runnerCommand) || (clis.length > 0 && keys.length > 0);
  return {
    available,
    runnerCommand,
    clis,
    keysPresent: keys,
    reason: available
      ? 'An agent command or CLI+API key pair is present.'
      : 'No in-VM agent/LLM CLI with credentials is available. Set PHASE3_AGENT_CMD to a real runner before executing replicates.',
  };
}
