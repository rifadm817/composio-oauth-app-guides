// Fallback engine: plain OpenRouter chat-completions tool loop. Same tools, same events.
import path from "node:path";
import os from "node:os";
import { GUIDE_JSON_SCHEMA } from "./schema.ts";
import { Budget, fetchPage, fmtPage, readLibraryFile, search, searchLibrary, tryConsole } from "./tools.ts";
import { loadPrompt } from "./prompt.ts";
import { Parts, mdTitle, parseGuideJson, toolPart, type Emit } from "./runlib.ts";
import { MODEL, RUN_MS, type AgentResult } from "./agent-codex.ts";
import { LIBRARY_DIR } from "./paths.ts";

const fn = (name: string, description: string, props: Record<string, unknown>, required: string[]) =>
  ({ type: "function", function: { name, description, parameters: { type: "object", properties: props, required } } });
const TOOLS = [
  fn("search_web", "Search the web for a provider's developer docs. At most 4 per run.", { query: { type: "string" } }, ["query"]),
  fn("fetch_page", "Fetch one public web page as readable text.", { url: { type: "string" } }, ["url"]),
  fn("try_console", "Open a provider's developer console once; reports where it leads and whether a sign-in wall stops it. Never signs in.", { url: { type: "string" } }, ["url"]),
  fn("search_docs", "Search the docs library (markdown and JSON) for words. Returns file, line, text.", { query: { type: "string" } }, ["query"]),
  fn("read_file", "Read one library file by relative path.", { path: { type: "string" } }, ["path"]),
];

async function chat(body: object, signal: AbortSignal): Promise<any> {
  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST", signal: AbortSignal.any([signal, AbortSignal.timeout(90_000)]),
    headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, ...body }),
  });
  const j: any = await r.json();
  if (!r.ok) throw new Error(j?.error?.message ?? `OpenRouter ${r.status}`);
  return j;
}

export async function runLoop(app: string, emit: Emit, signal: AbortSignal): Promise<AgentResult> {
  if (!process.env.OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY is not set");
  const ac = new AbortController();
  const onAbort = () => ac.abort();
  signal.addEventListener("abort", onAbort);
  const timer = setTimeout(() => ac.abort(), RUN_MS);
  const budget = new Budget();
  const parts = new Parts();
  const sources: { url: string; title: string }[] = [];
  const messages: any[] = [{ role: "system", content: loadPrompt(app) }, { role: "user", content: `Write the guide for: ${app}` }];
  let note: string | undefined;
  let raw: any | null = null;
  let calls = 0;
  try {
    for (let step = 0; step < 12 && calls < 12; step++) {
      const r = await chat({ messages, tools: TOOLS, tool_choice: "auto" }, ac.signal);
      const msg = r.choices[0].message;
      messages.push(msg);
      if (msg.content?.trim()) { const j = parseGuideJson(msg.content); if (j) { raw = j; break; } parts.upsert({ type: "text", text: msg.content }, `m${step}`); emit("parts", parts.list()); }
      if (!msg.tool_calls?.length) break;
      for (const call of msg.tool_calls) {
        calls++;
        let args: any = {};
        try { args = JSON.parse(call.function.arguments || "{}"); } catch { /* empty */ }
        parts.upsert(toolPart(call.id, call.function.name, args), call.id); emit("parts", parts.list());
        let out: string, bad = false;
        try {
          switch (call.function.name) {
            case "search_web": out = (await search(String(args.query), budget)).map((h, i) => `${i + 1}. ${h.title}\n   ${h.url}`).join("\n") || "no results"; break;
            case "fetch_page": { budget.take("fetch"); const p = await fetchPage(String(args.url)); sources.push({ url: String(args.url), title: p.title || String(args.url) }); out = fmtPage(p); break; }
            case "try_console": out = JSON.stringify(await tryConsole(String(args.url), budget, path.join(os.tmpdir(), "loop-shots")), null, 2); break;
            case "search_docs": out = searchLibrary(String(args.query)).map(h => `${h.path}:${h.line}: ${h.text}`).join("\n") || "no matches"; break;
            case "read_file": { const f = readLibraryFile(String(args.path)); out = f.text; parts.addFiles([{ path: f.path, title: mdTitle(path.join(LIBRARY_DIR, f.path)) }], emit); break; }
            default: out = "unknown tool"; bad = true;
          }
        } catch (e) { out = `error: ${(e as Error).message}`; bad = true; }
        parts.upsert(toolPart(call.id, call.function.name, args, { text: out.slice(0, 1500) }, bad), call.id); emit("parts", parts.list());
        messages.push({ role: "tool", tool_call_id: call.id, content: out.slice(0, 9000) });
      }
    }
    if (!raw) {
      // Final call: ask for the guide as schema-constrained JSON, no tools.
      messages.push({ role: "user", content: "Now write the guide as the JSON object. Mark anything you did not confirm as unverified." });
      const r = await chat({ messages, response_format: { type: "json_schema", json_schema: { name: "guide", strict: true, schema: GUIDE_JSON_SCHEMA } } }, new AbortController().signal);
      raw = parseGuideJson(r.choices[0].message.content ?? "");
    }
  } catch (e) {
    if (ac.signal.aborted && !signal.aborted) note = "time limit"; else if (!signal.aborted) throw e;
  } finally { clearTimeout(timer); signal.removeEventListener("abort", onAbort); }
  return { raw, sources, note };
}
