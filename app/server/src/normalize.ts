import { Guide } from "./schema.ts";
import { slugify } from "./schema.ts";

// Turn the model's strict-schema JSON into our Guide shape. Never throws on model sloppiness:
// evidence without a source becomes unverified, bad ranges become unknown.
type Any = any; // eslint-disable-line

function ev(e: Any) {
  const label = ["official", "reported", "tested", "unverified"].includes(e?.label) ? e.label : "unverified";
  const ids: string[] = Array.isArray(e?.source_ids) ? e.source_ids.filter((x: Any) => typeof x === "string") : [];
  if (label !== "unverified" && ids.length === 0) return { label: "unverified" as const, source_ids: [], quote: "" };
  return { label, source_ids: label === "unverified" ? [] : ids, ...(e?.quote ? { quote: String(e.quote) } : {}) };
}
function range(r: Any) {
  if (!r || r.unknown === true || typeof r.min !== "number" || typeof r.max !== "number" || !r.unit) return { unknown: true as const };
  const e = ev(r.evidence);
  if (e.label === "unverified") return { unknown: true as const };
  return { min: r.min, max: r.max, unit: String(r.unit), evidence: e };
}
const blank = (s: Any) => (typeof s === "string" && s.trim() ? s : undefined);

export function normalizeGuide(raw: Any, appName: string, now = new Date()): Guide {
  const date = now.toISOString().slice(0, 10);
  const slug = slugify(raw?.app || appName);
  const g = {
    app: String(raw?.app || appName),
    slug,
    website: String(raw?.website || ""),
    checked_at: date,
    origin: "agent" as const,
    composio: {
      managed: !!raw?.composio?.managed,
      toolkit: blank(raw?.composio?.toolkit) ?? null,
      auth_types: raw?.composio?.auth_types ?? [],
      lookup_read_at: date,
      own_app_reasons: raw?.composio?.own_app_reasons ?? [],
    },
    ...(blank(raw?.composio_snippet?.ts) || blank(raw?.composio_snippet?.py) ? { composio_snippet: { ts: String(raw.composio_snippet.ts ?? ""), py: String(raw.composio_snippet.py ?? "") } } : {}),
    difficulty: {
      level: ["easy", "medium", "hard", "partner-only"].includes(raw?.difficulty?.level) ? raw.difficulty.level : "medium",
      reason: String(raw?.difficulty?.reason ?? ""),
      evidence: ev(raw?.difficulty?.evidence),
    },
    time: { setup: range(raw?.time?.setup), approval: range(raw?.time?.approval) },
    gates: (raw?.gates ?? []).map((x: Any) => ({ name: String(x.name), required_for: String(x.required_for ?? ""), ...(blank(x.recurs) ? { recurs: x.recurs } : {}) })),
    limits_while_waiting: (raw?.limits_while_waiting ?? []).map((x: Any) => ({ limit: String(x.limit), applies_to: String(x.applies_to ?? ""), evidence: ev(x.evidence) })),
    requirements: (raw?.requirements ?? []).map((x: Any) => ({ item: String(x.item), why: String(x.why ?? ""), evidence: ev(x.evidence) })),
    blockers: (raw?.blockers ?? []).map((x: Any) => ({ blocker: String(x.blocker), fix: String(x.fix ?? ""), evidence: ev(x.evidence) })),
    steps: (raw?.steps ?? []).map((x: Any, i: number) => ({
      n: typeof x.n === "number" ? x.n : i + 1, text: String(x.text), who: x.who === "agent" ? "agent" : "you",
      ...(blank(x.url) ? { url: x.url } : {}), ...(blank(x.why_human) ? { why_human: x.why_human } : {}), evidence: ev(x.evidence),
    })),
    sources: (raw?.sources ?? []).map((x: Any, i: number) => ({
      id: String(x.id ?? `s${i + 1}`), title: String(x.title ?? x.url), url: String(x.url), read_at: String(x.read_at || date),
      kind: x.kind === "reported" ? "reported" : "official", fetched: ["read", "snippet", "blocked"].includes(x.fetched) ? x.fetched : "snippet",
    })),
    unverified: (raw?.unverified ?? []).map(String),
    values: (raw?.values ?? []).filter((x: Any) => x?.name && x?.value).slice(0, 8).map((x: Any) => ({ name: String(x.name).slice(0, 60), value: String(x.value).slice(0, 400), where: String(x.where ?? ""), evidence: ev(x.evidence) })),
    chat_blocks: Array.isArray(raw?.chat_blocks) ? raw.chat_blocks.filter((b: string) => b === "summary" || b === "actions") : ["summary", "actions"],
  };
  // evidence that cites an unknown source id is not backed
  const ids = new Set(g.sources.map((s: Any) => s.id));
  const fix = (e: Any) => (e.label !== "unverified" && !e.source_ids.some((i: string) => ids.has(i)) ? { label: "unverified", source_ids: [], quote: "" } : e);
  g.difficulty.evidence = fix(g.difficulty.evidence);
  for (const k of ["limits_while_waiting", "requirements", "blockers", "steps", "values"] as const) for (const x of g[k] as Any[]) x.evidence = fix(x.evidence);
  g.values = g.values.filter((x: Any) => x.evidence.label !== "unverified"); // a value to copy must have a source
  return Guide.parse(g);
}
