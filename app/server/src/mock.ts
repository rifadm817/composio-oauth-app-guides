import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toolPart, type Emit } from "./runlib.ts";
import type { Part } from "./schema.ts";
import type { AgentResult } from "./agent-codex.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const sleep = (ms: number, s: AbortSignal) => new Promise<void>(r => { const t = setTimeout(r, ms); s.addEventListener("abort", () => { clearTimeout(t); r(); }, { once: true }); });
const SPEED = Number(process.env.MOCK_SPEED ?? 1);

/** Replays a recorded Gmail run: same event shapes as the real engines, with delays. */
export async function runMock(_app: string, emit: Emit, signal: AbortSignal): Promise<AgentResult> {
  const raw = JSON.parse(fs.readFileSync(path.join(here, "fixtures", "gmail.json"), "utf8"));
  const parts: Part[] = [];
  const push = async (p: Part, ms = 700) => { parts.push(p); emit("parts", [...parts]); await sleep(ms / SPEED, signal); };
  const finish = async (i: number, result: unknown, isError = false, ms = 900) => {
    const old = parts[i] as Extract<Part, { type: "tool-call" }>;
    parts[i] = toolPart(old.toolCallId, old.toolName, old.args, result, isError);
    emit("parts", [...parts]); await sleep(ms / SPEED, signal);
  };
  const ctx = (n: string) => `Checking ${n}.`;
  await push({ type: "reasoning", text: "Gmail is a Google product. Composio may manage it. Check the list, then Google's review rules." }, 600);
  await push({ type: "text", text: "Gmail. Checking Composio list first." }, 500);
  let i = parts.length;
  await push(toolPart("m1", "search_docs", { query: "gmail" }), 600);
  await finish(i, { output: "| [Gmail](/toolkits/gmail.md) | `GMAIL` |", exitCode: 0 });
  i = parts.length;
  await push(toolPart("m2", "read_file", { path: "custom-vs-managed.md" }), 600);
  emit("files", [{ path: "custom-vs-managed.md", title: "Custom vs managed OAuth" }]);
  await finish(i, { output: "# Custom vs managed OAuth ...", exitCode: 0 });
  await push({ type: "text", text: "Gmail managed by Composio. Now Google's review rules." }, 500);
  i = parts.length;
  await push(toolPart("m3", "search_web", { query: "Gmail API restricted scope verification security assessment" }), 600);
  await finish(i, { text: "1. Restricted scope verification\n   https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification" }, false, 1200);
  i = parts.length;
  await push(toolPart("m4", "fetch_page", { url: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification" }), 600);
  await finish(i, { text: "Title: Restricted scope verification\n... apps must be reverified ... at least every 12 months" }, false, 1800);
  i = parts.length;
  await push(toolPart("m5", "fetch_page", { url: "https://support.google.com/cloud/answer/13463817" }), 600);
  await finish(i, { text: "Title: OAuth app verification FAQ\n... 6 weeks ..." }, false, 1500);
  await push({ type: "text", text: "Google says 6 weeks, estimate only. Opening console." }, 500);
  i = parts.length;
  await push(toolPart("m6", "try_console", { url: "https://console.cloud.google.com/apis/credentials" }), 600);
  await finish(i, { text: JSON.stringify({ finalUrl: "https://accounts.google.com/v3/signin/identifier", signInWall: true, reason: "redirected to a sign-in URL; password field on the page" }) }, false, 2500);
  await push({ type: "text", text: "Console needs sign-in. First step is yours. Writing guide." }, 600);
  return { raw, sources: [] };
}
