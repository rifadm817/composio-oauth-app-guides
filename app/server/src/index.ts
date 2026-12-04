import fs from "node:fs";
import path from "node:path";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import { Guide, slugify } from "./schema.ts";
import { listGuides, readAudit, searchApps, readGuide, saveGuide, uniqueSlug } from "./store.ts";
import { guideHtml, guideMarkdown, stripHtml } from "./render.ts";
import { engineName, runAgent } from "./run.ts";
import { decide, guideView } from "./view.ts";
import { acquire, clientIp } from "./ratelimit.ts";
import { CHATS_DIR, LIBRARY_DIR, PROMPT_FILE, WEB_DIST } from "./paths.ts";
import { MODEL } from "./agent-codex.ts";
import { resolveLibraryPath } from "./tools.ts";

const PORT = Number(process.env.PORT ?? 4300);
let BASE = process.env.BASE_PATH ?? "/";
if (!BASE.startsWith("/")) BASE = "/" + BASE;
if (!BASE.endsWith("/")) BASE += "/";
const prefix = BASE === "/" ? "" : BASE.slice(0, -1);

const app = new Hono().basePath(prefix || "/");
app.use("*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("Referrer-Policy", "no-referrer");
});

app.get("/api/health", c => c.json({ ok: true, engine: engineName() }));

// ---- run (SSE) ----
// Runs in progress, by id. The Stop button calls /api/run/:id/stop, because a closed connection
// does not always reach this server through a proxy or tunnel.
const RUNS = new Map<string, AbortController>();
app.post("/api/run/:id/stop", c => { RUNS.get(c.req.param("id"))?.abort(); return c.json({ ok: true }); });
app.post("/api/run", async c => {
  const body = z.object({ app: z.string().trim().min(1).max(120) }).safeParse(await c.req.json().catch(() => null));
  if (!body.success) return c.json({ error: "Send {app: name or URL}" }, 400);
  const ip = clientIp(n => c.req.header(n), "local");
  const lock = acquire(ip);
  if ("error" in lock) return c.json({ error: lock.error }, lock.status as 429);
  return streamSSE(c, async s => {
    const ac = new AbortController();
    s.onAbort(() => ac.abort());
    const runId = Math.random().toString(36).slice(2, 12);
    RUNS.set(runId, ac);
    void s.writeSSE({ event: "run", data: JSON.stringify({ id: runId }) }).catch(() => {});
    // keep what the chat needs to be shown again later
    const kept: { parts: unknown; files: unknown; slug: string | null; error: string; title?: string } = { parts: [], files: [], slug: null, error: "" };
    const emit = (event: string, data: any) => {
      if (event === "parts") kept.parts = data;
      else if (event === "files") kept.files = Array.isArray(data) ? data : data?.files ?? [];
      else if (event === "guide") { kept.slug = data?.slug ?? data?.guide?.slug ?? null; kept.title = data?.guide?.app ?? data?.app; } // the title is the app's real name, not what was typed
      else if (event === "error") kept.error = String(data?.message ?? "");
      if (!ac.signal.aborted) void s.writeSSE({ event, data: JSON.stringify(data) }).catch(() => {});
    };
    const t0 = Date.now();
    const ping = setInterval(() => emit("ping", {}), 15_000);
    try { await runAgent(body.data.app, emit, ac.signal); }
    catch (e) { emit("error", { message: (e as Error).message.replace(/sk-[A-Za-z0-9_-]+/g, "[key]").slice(0, 400) }); }
    finally { clearInterval(ping); lock.release(); RUNS.delete(runId); }
    const seconds = Math.round((Date.now() - t0) / 1000);
    if (!ac.signal.aborted) {
      const id = Date.now().toString(36);
      try {
        fs.mkdirSync(CHATS_DIR, { recursive: true });
        fs.writeFileSync(path.join(CHATS_DIR, `${id}.json`), JSON.stringify({ id, app: body.data.app, at: new Date().toISOString(), seconds, ...kept }));
        emit("chat", { id });
      } catch { /* the chat is not saved; the run itself is unaffected */ }
    }
    emit("done", { seconds });
    await new Promise(r => setTimeout(r, 50));
  });
});

// ---- a question about a saved guide, answered from that guide by the model (no web, a few seconds) ----
app.post("/api/ask", async c => {
  const body = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/), question: z.string().trim().min(1).max(500) }).safeParse(await c.req.json().catch(() => null));
  const g = body.success ? readGuide(body.data.slug) : null;
  if (!body.success || !g) return c.json({ error: "not found" }, 404);
  if (!process.env.OPENROUTER_API_KEY) return c.json({ answer: "" });
  const prompt = fs.readFileSync(path.join(path.dirname(PROMPT_FILE), "answer.md"), "utf8")
    .replaceAll("{{APP}}", g.app)
    .replaceAll("{{STATUS}}", g.origin === "agent" ? "This guide was checked by the agent against the provider's docs." : "This guide is a draft written from reference docs and not yet checked. Say so in your last sentence.")
    .replaceAll("{{DRAFT_BLOCK}}", g.origin === "agent" ? "" : 'This guide is a draft, so the page cannot fill components. For a how-to question only, you may write the steps yourself as one block, valid JSON on one line: ```guide-actions\n{"items":[{"text":"one action, 120 characters at most","who":"you","url":"only a specific page the guide gives"}],"total":5}\n``` with every step in order, 20 at most.')
    .replaceAll("{{GUIDE}}", guideMarkdown(g).slice(0, 14000));
  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST", signal: AbortSignal.timeout(25_000),
      headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, max_tokens: 1500, temperature: 0.2, reasoning: { effort: "low" }, messages: [{ role: "system", content: prompt }, { role: "user", content: body.data.question }] }),
    });
    const j: any = await r.json();
    return c.json({ answer: String(j?.choices?.[0]?.message?.content ?? "").trim() });
  } catch { return c.json({ answer: "" }); }
});

// ---- saved chats ----
app.get("/api/chats", c => {
  if (!fs.existsSync(CHATS_DIR)) return c.json([]);
  const out = [];
  for (const f of fs.readdirSync(CHATS_DIR).filter(f => f.endsWith(".json")).sort().reverse().slice(0, 30)) {
    try { const j = JSON.parse(fs.readFileSync(path.join(CHATS_DIR, f), "utf8")); out.push({ id: j.id, app: j.title || j.app, at: j.at, slug: j.slug }); } catch { /* skip a broken file */ }
  }
  return c.json(out);
});
// A library answer is a conversation too: the web app posts it here so it shows in Recents.
app.post("/api/chats", async c => {
  const body = z.object({
    slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
    id: z.string().regex(/^[a-z0-9]{1,16}$/).optional(),
    messages: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(20000) })).max(40).optional(),
  }).safeParse(await c.req.json().catch(() => null));
  const g = body.success ? readGuide(body.data.slug) : null;
  if (!body.success || !g) return c.json({ error: "not found" }, 404);
  const { messages } = body.data;
  fs.mkdirSync(CHATS_DIR, { recursive: true });
  const row = (id: string, at: string) => JSON.stringify({ id, app: g.app, at, seconds: 0, parts: [], files: [], slug: g.slug, error: "", messages: messages ?? [] });
  // a follow-up in an open chat updates that chat
  const open = body.data.id ? path.join(CHATS_DIR, `${body.data.id}.json`) : "";
  if (open && fs.existsSync(open)) {
    try { fs.writeFileSync(open, row(body.data.id!, JSON.parse(fs.readFileSync(open, "utf8")).at)); return c.json({ id: body.data.id }); } catch { /* write a new one */ }
  }
  const files = fs.readdirSync(CHATS_DIR).filter(f => f.endsWith(".json")).sort();
  for (const f of files.slice(0, Math.max(0, files.length - 200))) fs.rmSync(path.join(CHATS_DIR, f), { force: true }); // keep the newest 200
  const id = Date.now().toString(36);
  fs.writeFileSync(path.join(CHATS_DIR, `${id}.json`), row(id, new Date().toISOString()));
  return c.json({ id });
});
app.get("/api/chats/:id", c => {
  const id = c.req.param("id");
  if (!/^[a-z0-9]{1,16}$/.test(id)) return c.json({ error: "not found" }, 404);
  try { return c.json(JSON.parse(fs.readFileSync(path.join(CHATS_DIR, `${id}.json`), "utf8"))); } catch { return c.json({ error: "not found" }, 404); }
});

// ---- guides ----
app.get("/api/guides", c => c.json(listGuides()));
app.get("/api/guides/:slug", c => { const g = guideView(c.req.param("slug")); return g ? c.json(g) : c.json({ error: "not found" }, 404); });

// Approve or keep: the decision on a waiting proposal.
app.post("/api/guides/:slug/proposal", async c => {
  const body = z.object({ action: z.enum(["approve", "keep"]) }).safeParse(await c.req.json().catch(() => null));
  if (!body.success) return c.json({ error: "Send {action: approve | keep}" }, 400);
  if (!decide(c.req.param("slug"), body.data.action === "approve")) return c.json({ error: "No proposal waits for this guide." }, 404);
  return c.json(guideView(c.req.param("slug")));
});

app.post("/api/guides/upload", async c => {
  const body = z.object({ markdown: z.string().min(1), app: z.string().max(120).optional() }).safeParse(await c.req.json().catch(() => null));
  if (!body.success) return c.json({ error: "Send {markdown, app?}" }, 400);
  if (Buffer.byteLength(body.data.markdown) > 200 * 1024) return c.json({ error: "Markdown is over 200 KB." }, 413);
  const md = stripHtml(body.data.markdown);
  const heading = /^#\s+(.+)$/m.exec(md)?.[1]?.replace(/[*_`]/g, "").trim();
  const name = (body.data.app?.trim() || heading || "Uploaded guide").slice(0, 120);
  const slug = uniqueSlug(name, "uploaded");
  const today = new Date().toISOString().slice(0, 10);
  const unv = { label: "unverified" as const, source_ids: [], quote: "" };
  const g: Guide = {
    app: name, slug, website: "", checked_at: today, origin: "uploaded",
    composio: { managed: false, toolkit: null, auth_types: [], lookup_read_at: today, own_app_reasons: [] },
    difficulty: { level: "medium", reason: "Added by a user. Not checked.", evidence: unv },
    time: { setup: { unknown: true }, approval: { unknown: true } },
    gates: [], limits_while_waiting: [], requirements: [], blockers: [], steps: [], sources: [],
    unverified: ["This guide was added by a user. No claim in it has been checked."],
    uploaded_markdown: md,
  };
  saveGuide(Guide.parse(g));
  return c.json({ slug });
});

app.get("/api/apps", c => c.json(searchApps(c.req.query("q") ?? "")));

// ---- audit ----
app.get("/api/audit", c => c.json(readAudit()));

// ---- library file viewer ----
app.get("/api/library", c => {
  const rel = c.req.query("path") ?? "";
  const abs = resolveLibraryPath(rel);
  if (!abs || !/\.(md|txt|json|tsv)$/i.test(abs) || !fs.statSync(abs).isFile()) return c.json({ error: "not in library" }, 404);
  const buf = fs.readFileSync(abs);
  return c.body(buf.subarray(0, 400_000).toString("utf8"), 200, { "Content-Type": "text/plain; charset=utf-8" });
});

// ---- share pages ----
app.get("/g/:file", c => {
  const file = c.req.param("file");
  const wantMd = file.endsWith(".md");
  const g = readGuide(wantMd ? file.slice(0, -3) : file);
  if (!g) return c.text("Guide not found.", 404);
  if (wantMd) return c.body(guideMarkdown(g), 200, { "Content-Type": "text/markdown; charset=utf-8" });
  return c.html(guideHtml(g, BASE));
});

// ---- front end (after API routes) ----
if (fs.existsSync(path.join(WEB_DIST, "index.html"))) {
  const strip = (p: string) => (prefix && p.startsWith(prefix) ? p.slice(prefix.length) : p);
  app.use("*", serveStatic({ root: path.relative(process.cwd(), WEB_DIST) || ".", rewriteRequestPath: strip }));
  app.get("*", c => {
    if (/\/api\//.test(c.req.path)) return c.json({ error: "not found" }, 404);
    return c.html(fs.readFileSync(path.join(WEB_DIST, "index.html"), "utf8"));
  });
}

const server = serve({ fetch: app.fetch, hostname: "127.0.0.1", port: PORT }, i => {
  console.error(`guide server on http://127.0.0.1:${i.port}${BASE} engine=${engineName()}`);
});
for (const sig of ["SIGINT", "SIGTERM"] as const) process.on(sig, () => { server.close(); process.exit(0); });
