import fs from "node:fs";
import path from "node:path";
import { Guide, slugify } from "./schema.ts";
import { AUDIT_FILE, GUIDES_DIR, HISTORY_DIR, PROPOSALS_DIR, GUIDES_MD_DIR, LIBRARY_DIR } from "./paths.ts";

fs.mkdirSync(GUIDES_DIR, { recursive: true });

function safeSlug(slug: string): string | null {
  return /^[a-z0-9][a-z0-9-]{0,80}$/.test(slug) ? slug : null;
}

export function readGuide(slug: string): Guide | null {
  const s = safeSlug(slug);
  if (!s) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(GUIDES_DIR, `${s}.json`), "utf8"));
    const r = Guide.safeParse(raw);
    return r.success ? r.data : null;
  } catch { return readDraft(s); }
}

/** A draft guide: data/guides-md/<slug>.md with `app:` and `website:` in its front matter. The text is shown as written. */
function readDraft(slug: string): Guide | null {
  let text: string;
  try { text = fs.readFileSync(path.join(GUIDES_MD_DIR, `${slug}.md`), "utf8"); } catch { return null; }
  const fm = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  const field = (k: string) => new RegExp(`^${k}:\\s*(.*)$`, "m").exec(fm?.[1] ?? "")?.[1]?.replace(/^["']|["']$/g, "").trim() ?? "";
  const md = fm ? text.slice(fm[0].length) : text;
  const app = field("app") || /^#\s+(.+?)(?::.*)?$/m.exec(md)?.[1] || slug;
  const day = fs.statSync(path.join(GUIDES_MD_DIR, `${slug}.md`)).mtime.toISOString().slice(0, 10);
  const kit = toolkits().find(t => slugify(t.name) === slugify(app) || t.slug === slug);
  return {
    app, slug, website: field("website"), checked_at: day, origin: "draft",
    composio: { managed: kit?.managed ?? false, toolkit: kit?.slug ?? null, auth_types: [], lookup_read_at: day, own_app_reasons: [] },
    difficulty: { level: "medium", reason: "", evidence: { label: "unverified", source_ids: [], quote: "" } },
    time: { setup: { unknown: true }, approval: { unknown: true } },
    gates: [], limits_while_waiting: [], requirements: [], blockers: [], steps: [], sources: [],
    unverified: ["This is a draft written from reference docs. The agent has not checked it."],
    uploaded_markdown: md.trim(),
  } as Guide;
}

export function saveGuide(g: Guide): void {
  const s = safeSlug(g.slug);
  if (!s) throw new Error("bad slug");
  const file = path.join(GUIDES_DIR, `${s}.json`);
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(g, null, 2));
  fs.renameSync(tmp, file);
}

// ---- proposals and history ----
export type HistoryRow = { id: string; at: string; action: "written" | "proposed" | "approved" | "kept"; added: number; removed: number };
const fileIn = (dir: string, slug: string) => path.join(dir, `${safeSlug(slug)}.json`);
export function readProposal(slug: string): Guide | null {
  try { return JSON.parse(fs.readFileSync(fileIn(PROPOSALS_DIR, slug), "utf8")); } catch { return null; }
}
export function saveProposal(g: Guide): void {
  fs.mkdirSync(PROPOSALS_DIR, { recursive: true });
  fs.writeFileSync(fileIn(PROPOSALS_DIR, g.slug), JSON.stringify(g, null, 2));
}
export function dropProposal(slug: string): void { fs.rmSync(fileIn(PROPOSALS_DIR, slug), { force: true }); }
export function readHistory(slug: string): HistoryRow[] {
  try { return JSON.parse(fs.readFileSync(fileIn(HISTORY_DIR, slug), "utf8")); } catch { return []; }
}
export function addHistory(slug: string, action: HistoryRow["action"], added = 0, removed = 0): void {
  fs.mkdirSync(HISTORY_DIR, { recursive: true });
  const rows = readHistory(slug);
  rows.push({ id: Date.now().toString(36), at: new Date().toISOString(), action, added, removed });
  fs.writeFileSync(fileIn(HISTORY_DIR, slug), JSON.stringify(rows.slice(-50)));
}
/** Lines only in the new text and lines only in the old one. */
export function lineChange(oldText: string, newText: string) {
  const a = new Set(oldText.split("\n").map(l => l.trim()).filter(Boolean));
  const b = new Set(newText.split("\n").map(l => l.trim()).filter(Boolean));
  let added = 0, removed = 0;
  for (const l of b) if (!a.has(l)) added++;
  for (const l of a) if (!b.has(l)) removed++;
  return { added, removed };
}

export function uniqueSlug(base: string, origin: "agent" | "uploaded"): string {
  let slug = slugify(base);
  const existing = readGuide(slug);
  if (!existing) return slug;
  // an agent run replaces an agent guide of the same app; uploads never overwrite
  if (origin === "agent" && (existing.origin === "agent" || existing.origin === "draft")) return slug; // the agent's guide also replaces a draft
  let i = 2;
  while (fs.existsSync(path.join(GUIDES_DIR, `${slug}-${i}.json`))) i++;
  return `${slug}-${i}`;
}

export function evidenceCounts(g: Guide) {
  const c = { official: 0, reported: 0, tested: 0, unverified: 0 };
  const add = (e?: { label: keyof typeof c }) => { if (e) c[e.label]++; };
  add(g.difficulty.evidence);
  for (const r of [g.time.setup, g.time.approval]) if ("evidence" in r) add(r.evidence);
  g.limits_while_waiting.forEach(x => add(x.evidence));
  g.requirements.forEach(x => add(x.evidence));
  g.blockers.forEach(x => add(x.evidence));
  g.steps.forEach(x => add(x.evidence));
  c.unverified += g.unverified.length;
  return c;
}

export function rangeText(r: Guide["time"]["setup"]): string {
  if ("unknown" in r) return "Unverified";
  const u = r.unit;
  return r.min === r.max ? `${r.min} ${u}` : `${r.min} to ${r.max} ${u}`;
}

export function listGuides() {
  const out = [];
  for (const f of fs.readdirSync(GUIDES_DIR)) {
    if (!f.endsWith(".json")) continue;
    const g = readGuide(f.slice(0, -5));
    if (!g) continue;
    out.push({
      slug: g.slug, app: g.app, website: g.website, difficulty: g.difficulty.level,
      setup: rangeText(g.time.setup),
      approval: rangeText(g.time.approval),
      blocker: g.blockers[0]?.blocker ?? "",
      managed: g.composio.managed,
      evidence: evidenceCounts(g),
      checked_at: g.checked_at, origin: g.origin,
    });
  }
  const have = new Set(out.map(g => g.slug));
  const drafts = [];
  if (fs.existsSync(GUIDES_MD_DIR)) for (const f of fs.readdirSync(GUIDES_MD_DIR).sort()) {
    const slug = f.endsWith(".md") ? f.slice(0, -3) : "";
    if (!slug || have.has(slug)) continue; // a guide written by the agent replaces the draft
    const g = readDraft(slug);
    if (!g) continue;
    // the card shows the draft's opening sentence
    const lead = (g.uploaded_markdown ?? "").split("\n").find(l => l.trim() && !l.startsWith("#"))?.replace(/[*_`]/g, "").trim() ?? "";
    drafts.push({ slug, app: g.app, website: g.website, difficulty: "", setup: "Unverified", approval: "Unverified", blocker: lead.split(/(?<=\.)\s/)[0].slice(0, 160), managed: g.composio.managed, evidence: { official: 0, reported: 0, tested: 0, unverified: 1 }, checked_at: g.checked_at, origin: g.origin });
  }
  return [...out.sort((a, b) => b.checked_at.localeCompare(a.checked_at)), ...drafts];
}

export type AuditRow = { guide: string; claim: string; before: string; after: string; found: string; source: string; change: string };
export type AuditFile = { rows: AuditRow[]; unverified: { item: string; why: string }[] };

export function readAudit(): AuditFile {
  try { return JSON.parse(fs.readFileSync(AUDIT_FILE, "utf8")); } catch { return { rows: [], unverified: [] }; }
}

let toolkitCache: { name: string; slug: string; managed: boolean }[] | null = null;
function toolkits() {
  if (toolkitCache) return toolkitCache;
  try {
    const j = JSON.parse(fs.readFileSync(path.join(LIBRARY_DIR, "composio-toolkits.json"), "utf8"));
    toolkitCache = [
      ...j.managed_oauth.map((t: { name: string; slug: string }) => ({ name: t.name, slug: t.slug, managed: true })),
      ...j.bring_your_own_oauth.map((t: { name: string; slug: string }) => ({ name: t.name, slug: t.slug, managed: false })),
    ];
  } catch { toolkitCache = []; }
  return toolkitCache!;
}

/** The Composio list entry for an app name, or undefined. The list is the only source for `composio.managed`. */
export function lookupToolkit(app: string) {
  const k = slugify(app).replace(/-/g, "");
  const alias: Record<string, string> = { x: "twitter", xtwitter: "twitter", googlemail: "gmail" };
  const want = alias[k] ?? k;
  return toolkits().find(t => slugify(t.name).replace(/-/g, "") === want || t.slug.toLowerCase().replace(/[^a-z0-9]/g, "") === want);
}

/** Up to 20 app names matching q, saved guides first, then Composio toolkits. */
export function searchApps(q: string) {
  const needle = q.trim().toLowerCase();
  const guides = listGuides();
  const out: { name: string; slug: string; managed: boolean; hasGuide: boolean }[] = [];
  const seen = new Set<string>();
  const add = (name: string, slug: string, managed: boolean, hasGuide: boolean) => {
    const k = slugify(name);
    if (seen.has(k)) return;
    seen.add(k); out.push({ name, slug, managed, hasGuide });
  };
  const match = (n: string) => !needle || n.toLowerCase().includes(needle);
  const rank = (n: string) => (n.toLowerCase().startsWith(needle) ? 0 : 1);
  for (const g of guides.filter(g => match(g.app)).sort((a, b) => rank(a.app) - rank(b.app))) add(g.app, g.slug, g.managed, true);
  for (const t of toolkits().filter(t => match(t.name)).sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name))) {
    if (out.length >= 20) break;
    add(t.name, slugify(t.name), t.managed, false);
  }
  return out.slice(0, 20);
}
