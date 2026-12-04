import { guideMarkdown } from "./render.ts";
import { normalizeGuide } from "./normalize.ts";
import { SECTION_NAMES, slugify, type Guide } from "./schema.ts";
import { lookupToolkit, uniqueSlug } from "./store.ts";
import { guideView, saveRun } from "./view.ts";
import { runCodex, type AgentResult } from "./agent-codex.ts";
import { runLoop } from "./agent-loop.ts";
import { runMock } from "./mock.ts";
import type { Emit } from "./runlib.ts";

export function engineName(): string {
  if (process.env.AGENT_MOCK === "1") return "mock";
  return process.env.AGENT_ENGINE === "loop" ? "loop" : "codex";
}

function partialRaw(app: string, res: AgentResult): any {
  const today = new Date().toISOString().slice(0, 10);
  const why = res.note ? `The run ended early: ${res.note}.` : "The run ended before the guide was complete.";
  return {
    app, website: "", composio: { managed: false, toolkit: "", auth_types: [], own_app_reasons: [] },
    difficulty: { level: "medium", reason: "Not confirmed. The run ended before a rating could be sourced.", evidence: { label: "unverified", source_ids: [], quote: "" } },
    time: { setup: { unknown: true }, approval: { unknown: true } },
    gates: [], limits_while_waiting: [], requirements: [], blockers: [], steps: [],
    sources: res.sources.map((s, i) => ({ id: `s${i + 1}`, title: s.title, url: s.url, read_at: today, kind: "official", fetched: "read" })),
    unverified: [why, "Everything in this guide is missing. Run it again for a full answer."],
  };
}

export async function runAgent(app: string, emit: Emit, signal: AbortSignal): Promise<void> {
  const engine = engineName();
  const res = engine === "mock" ? await runMock(app, emit, signal) : engine === "loop" ? await runLoop(app, emit, signal) : await runCodex(app, emit, signal);
  if (signal.aborted) return;
  const raw = res.raw ?? partialRaw(app, res);
  if (!res.raw) emit("error", { message: `Partial guide only. ${res.note ?? "No final guide came back."}` });
  let guide: Guide;
  try { guide = normalizeGuide(raw, engine === "mock" ? "Gmail" : app); }
  catch (e) { emit("error", { message: `Guide failed validation: ${(e as Error).message.slice(0, 300)}` }); return; }
  // The managed flag comes from the Composio list file, not from the model.
  const kit = engine === "mock" ? undefined : lookupToolkit(guide.app) ?? lookupToolkit(app);
  if (kit) { guide.composio.managed = kit.managed; guide.composio.toolkit = kit.slug; }
  // A guide with no steps and no sources is a failed run: say so and save nothing.
  if (res.raw && !guide.steps.length && !guide.sources.length) {
    emit("error", { message: `No guide for "${app}". The agent found no provider docs for it. Check the name, or paste the provider's website.` });
    return;
  }
  guide.slug = uniqueSlug(guide.slug || slugify(app), "agent");
  for (const name of SECTION_NAMES) {
    emit("section", { name, data: (guide as any)[name] });
    await new Promise(r => setTimeout(r, engine === "mock" ? 250 : 60));
  }
  saveRun(guide);
  emit("guide", { slug: guide.slug, guide: guideView(guide.slug) ?? { ...guide, markdown: guideMarkdown(guide) } });
}
