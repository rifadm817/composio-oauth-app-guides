// Real one-run test. Needs OPENROUTER_API_KEY in the environment. Usage: npm run smoke -- Slack
process.env.NO_RATE_LIMIT = "1";
process.env.DATA_DIR = process.env.DATA_DIR ?? "/tmp/smoke-data";
const { runAgent } = await import("../src/run.ts");
const app = process.argv[2] ?? "Slack";
const t0 = Date.now();
let parts: any[] = [];
const ac = new AbortController();
await runAgent(app, (event, data: any) => {
  if (event === "parts") parts = data;
  else if (event === "section") console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s] section ${data.name}`);
  else if (event === "guide") console.log(`[guide] ${data.slug}: ${data.guide.difficulty.level}, ${data.guide.sources.length} sources, ${data.guide.steps.length} steps`);
  else console.log(`[${event}]`, JSON.stringify(data).slice(0, 300));
}, ac.signal);
for (const p of parts) console.log(p.type === "text" ? `TEXT: ${p.text.slice(0, 160)}` : `TOOL ${p.toolName} ${JSON.stringify(p.args).slice(0, 100)} -> ${p.isError ? "ERR " : ""}${p.result === undefined ? "(no result)" : JSON.stringify(p.result).slice(0, 120)}`);
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)}s, parts: ${parts.length}`);
