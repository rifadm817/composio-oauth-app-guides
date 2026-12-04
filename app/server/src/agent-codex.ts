import { gather } from "./gather.ts";
import { CHROMIUM } from "./paths.ts";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Codex } from "@openai/codex-sdk";
import { GUIDE_JSON_SCHEMA } from "./schema.ts";
import { LIBRARY_DIR, SERVER_DIR } from "./paths.ts";
import { codexWrapper } from "./sandbox.ts";
import { loadPrompt } from "./prompt.ts";
import { Parts, libraryFilesFromCommand, parseGuideJson, toolForCommand, toolPart, type Emit } from "./runlib.ts";

export const MODEL = process.env.MODEL ?? "deepseek/deepseek-v4.1-flash";
const SKILL_NAME = "oauth-guide-writing";
export const RUN_MS = Number(process.env.RUN_MS ?? 180_000);

export type AgentResult = { raw: any | null; sources: { url: string; title: string }[]; note?: string };

export async function runCodex(app: string, emit: Emit, signal: AbortSignal): Promise<AgentResult> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY is not set");
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "run-"));
  const shots = path.join(home, "shots");
  // Clean environment: nothing from the server's env except what the run needs.
  const env = { PATH: process.env.PATH ?? "/usr/bin:/bin", HOME: home, CODEX_HOME: path.join(home, "codex"), OPENROUTER_API_KEY: key };
  fs.mkdirSync(env.CODEX_HOME, { recursive: true });
  // Install the guide-writing skill into this run's private CODEX_HOME (inside the sandbox's writable run folder).
  fs.cpSync(path.join(SERVER_DIR, "skills", SKILL_NAME), path.join(env.CODEX_HOME, "skills", SKILL_NAME), { recursive: true });
  // Codex 0.174 installs and lists the skill, but the DeepSeek model never opened it on its own (tested), so turn 2
  // also carries the SKILL.md body. The file stays a valid skill; the body is the single source of the rules.
  const skillBody = fs.readFileSync(path.join(SERVER_DIR, "skills", SKILL_NAME, "SKILL.md"), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "").trim();
  const wrapper = codexWrapper(home);
  const codex = new Codex({
    ...(wrapper ? { codexPathOverride: wrapper } : {}),
    env,
    config: {
      model_provider: "openrouter",
      model_reasoning_effort: "low", // speed: the research is page reading, not hard reasoning
      project_doc_max_bytes: 0, // never load AGENTS.md files from parent folders into the model context
      model_providers: { openrouter: { name: "OpenRouter", base_url: "https://openrouter.ai/api/v1", env_key: "OPENROUTER_API_KEY", wire_api: "responses" } },
      mcp_servers: {
        tools: {
          command: process.execPath,
          args: ["--experimental-strip-types", "--no-warnings", path.join(SERVER_DIR, "src", "mcp.ts")],
          env: { PATH: env.PATH, HOME: home, LIBRARY_DIR, SHOT_DIR: shots, CHROMIUM_PATH: CHROMIUM },
          startup_timeout_sec: 30, tool_timeout_sec: 120, default_tools_approval_mode: "approve",
          enabled_tools: ["search_web", "fetch_page", "try_console"],
        },
      },
    },
  });
  const thread = codex.startThread({
    model: MODEL, sandboxMode: "read-only", approvalPolicy: "never", webSearchMode: "disabled",
    workingDirectory: LIBRARY_DIR, skipGitRepoCheck: true,
  });
  const ac = new AbortController();
  const onAbort = () => ac.abort();
  signal.addEventListener("abort", onAbort);
  const timer = setTimeout(() => ac.abort(), RUN_MS);
  const parts = new Parts();
  const sources: { url: string; title: string }[] = [];
  let raw: any | null = null;
  let note: string | undefined;
  let tools = 0, failed = false;
  try {
    // First pass in code, in parallel: pages, searches and the console check are read before the agent starts.
    const g = await gather(app, MODEL, parts, emit, sources, ac.signal).catch(() => ({ text: "", name: app }));
    const found = g.text;
    app = g.name; // the plan's corrected, properly cased name (typos fixed)
    const turns: { text: string; schema?: object }[] = [
      { text: loadPrompt(app) + (found
          ? `\n\n## Already read for you\n\nThese were fetched just now. Use them as your sources (cite each page by its URL).\n\n${found}\n\nResearch for: ${app}. Everything above is already read. Only if a fact the guide needs is missing (the review or approval time, what the review requires), make at most 2 more tool calls for it. Otherwise answer "ready" at once. Do not write the guide yet.`
          : `\n\nResearch the OAuth app setup for: ${app}. Use the tools, several in one step. Do not write the guide yet.`) },
      { text: `Use the ${SKILL_NAME} skill. Its full text follows.\n\n${skillBody}\n\nNow write the guide. Answer with the one JSON object only. Mark anything you did not confirm as unverified.`, schema: GUIDE_JSON_SCHEMA },
    ];
    for (const turn of turns) {
      const { events } = await thread.runStreamed(turn.text, { signal: ac.signal, ...(turn.schema ? { outputSchema: turn.schema as any } : {}) });
      for await (const ev of events) {
        if (process.env.AGENT_DEBUG) console.error("[ev]", ev.type, (ev as any).item?.type ?? "", JSON.stringify((ev as any).item?.text ?? (ev as any).error ?? "").slice(0, 200));
        if (ev.type === "turn.failed") { note = ev.error.message; failed = true; break; }
        if (ev.type === "error") { note = ev.message; failed = true; break; }
        if (ev.type !== "item.started" && ev.type !== "item.updated" && ev.type !== "item.completed") continue;
        const it: any = ev.item;
        const done = ev.type === "item.completed";
        switch (it.type) {
          case "agent_message": {
            const j = done ? parseGuideJson(it.text) : null;
            if (j) { raw = j; break; }
            if (it.text.trim().startsWith("{")) break; // guide JSON still streaming, not chat
            parts.upsert({ type: "text", text: it.text }, it.id);
            break;
          }
          case "command_execution": {
            const m = toolForCommand(it.command);
          if (done) parts.addFiles(libraryFilesFromCommand(it.command), emit);
          if (!m) break; // hidden: ls, find, pwd and other shell commands
          parts.upsert(toolPart(it.id, m.name, m.args, done ? { output: String(it.aggregated_output ?? "").slice(0, 1500), exitCode: it.exit_code } : undefined, done && it.status === "failed"), it.id);
            break;
          }
          case "mcp_tool_call": {
            if (ev.type === "item.started") tools++;
            const text = it.result?.content?.map((c: any) => c.text ?? "").join("\n") ?? it.error?.message ?? "";
            if (done && it.tool === "fetch_page") {
              const url = String(it.arguments?.url ?? "");
              const t = /^Title: (.*)$/m.exec(text)?.[1] ?? url;
              if (!text.startsWith("error:")) sources.push({ url, title: t });
            }
            parts.upsert(toolPart(it.id, it.tool, it.arguments ?? {}, done ? { text: text.slice(0, 1500) } : undefined, done && (it.status === "failed" || text.startsWith("error:"))), it.id);
            break;
          }
          case "error":
            break; // item errors are non-fatal warnings (model metadata, instruction budget)
            break;
          case "reasoning":
          if (it.text?.trim()) parts.upsert({ type: "reasoning", text: it.text }, it.id);
          break;
        default: break; // todo_list, file_change, web_search: not shown
        }
        emit("parts", parts.list());
        if (!turn.schema && tools > (found ? 2 : 9)) break; // the research turn ends at its call limit; the guide turn still runs
      }
      if (failed) break;
    }
  } catch (e) {
    if (ac.signal.aborted && !signal.aborted) note = note ?? "time limit";
    else if (!signal.aborted) throw e;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", onAbort);
    fs.rm(home, { recursive: true, force: true }, () => {});
  }
  return { raw, sources, note };
}
