import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Budget, fetchPage, getText, registrable, scoreUrl, search, siteIndex, tryConsole } from "./tools.ts";
import { LIBRARY_DIR } from "./paths.ts";
import { lookupToolkit } from "./store.ts";
import { toolPart, type Emit, type Parts } from "./runlib.ts";

/**
 * The first research pass, done in code so it runs in parallel and takes seconds:
 * the model names the provider's pages and two searches, then every page, search and the console check run at once.
 * The agent starts with all of it already read and only fills gaps.
 */
export async function gather(app: string, model: string, parts: Parts, emit: Emit, sources: { url: string; title: string }[], signal: AbortSignal): Promise<{ text: string; name: string }> {
  let plan: { name?: string; pages?: string[]; queries?: string[]; console?: string; docs?: string[] } = {};
  // The plan is a lookup, so the model answers without reasoning (about 2 s, was 5 to 16 s and sometimes timed out). One retry.
  for (let attempt = 0; attempt < 2 && !plan.pages && !plan.docs; attempt++) try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST", signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
      headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model, max_tokens: 900, temperature: 0, reasoning: { enabled: false }, response_format: { type: "json_object" },
        messages: [{ role: "system", content: "You plan the research for a guide on setting up a developer's own OAuth app with a provider. Answer with one JSON object and nothing else: {\"name\": \"...\", \"docs\": [...], \"pages\": [...], \"queries\": [...], \"console\": \"...\"}. name: the provider or app name spelled correctly and properly cased (fix typos). docs: 1 or 2 origins of the provider's DEVELOPER documentation site, often a subdomain such as developer.example.com, developers.example.com, docs.example.com or api.example.com; never the marketing site (www). pages: up to 3 URLs on the provider's own documentation site that you are confident exist: the page on creating or registering an OAuth app, and the page on app review, verification or publishing. queries: exactly 2 web searches, one for how long the provider's app review or approval takes, one for what the review requires. console: the URL of the provider's developer console where apps are created. If the input is a website, treat it as the provider." },
          { role: "user", content: app }],
      }),
    });
    const j: any = await r.json();
    plan = JSON.parse(String(j?.choices?.[0]?.message?.content ?? "{}").replace(/^[^{]*/, "").replace(/[^}]*$/, ""));
    if (process.env.AGENT_DEBUG) console.error("[plan]", JSON.stringify(plan).slice(0, 400));
  } catch (e) { if (process.env.AGENT_DEBUG) console.error("[plan]", (e as Error).message); }
  const name = typeof plan.name === "string" && /^[\w .&+'-]{2,60}$/.test(plan.name.trim()) ? plan.name.trim() : app;
  const budget = new Budget();
  const out: string[] = [];
  const seen = new Set<string>();
  let n = 0;
  const step = async (name: string, args: Record<string, string>, run: () => Promise<string>) => {
    const id = `pre-${++n}`;
    parts.upsert(toolPart(id, name, args), id); emit("parts", parts.list());
    let text = "", bad = false;
    try { text = await run(); } catch (e) { text = `error: ${(e as Error).message}`; bad = true; }
    parts.upsert(toolPart(id, name, args, { text: text.slice(0, 1500) }, bad), id); emit("parts", parts.list());
    return bad ? "" : text;
  };
  const read = (url: string) => {
    if (!/^https?:\/\//.test(url) || seen.has(url)) return Promise.resolve("");
    seen.add(url);
    return step("fetch_page", { url }, async () => {
      const p = await fetchPage(url);
      if (p.status >= 400 || p.text.length < 200) throw new Error(`page not readable (${p.status})`);
      sources.push({ url, title: p.title || url });
      const t = `### Page: ${url}\nTitle: ${p.title}\n\n${p.text.slice(0, 7000)}`;
      out.push(t);
      return `Title: ${p.title}\n${p.text.slice(0, 600)}`;
    });
  };
  const host = (u: string) => { try { return new URL(u).hostname.split(".").slice(-2).join("."); } catch { return ""; } };
  const own = new Set((plan.pages ?? []).map(host).filter(Boolean));
  if (plan.console) own.add(host(plan.console));
  // Composio's own toolkit page (header lines only), when the app is in its list. Never fails the run.
  let kitPath = "";
  try {
    const kit = lookupToolkit(name) ?? lookupToolkit(app);
    if (kit) {
      const j = JSON.parse(fs.readFileSync(path.join(LIBRARY_DIR, "composio-toolkits.json"), "utf8"));
      const all = [...(j.managed_oauth ?? []), ...(j.bring_your_own_oauth ?? [])];
      kitPath = all.find((t: any) => t.slug === kit.slug)?.path ?? "";
    }
  } catch { kitPath = ""; }
  const composioPage = /^\/toolkits\/[\w.-]+\.md$/.test(kitPath) ? [step("fetch_page", { url: `https://docs.composio.dev${kitPath}` }, async () => {
    const url = `https://docs.composio.dev${kitPath}`;
    const raw = await getText(url);
    if (!raw) throw new Error("page not readable");
    const body = raw.replace(/^---\n[\s\S]*?\n---\n/, "").split(/\n## (?:Tools|Triggers)\b/)[0];
    const head = body.split("\n")
      .filter(l => !/^\s*!\[.*\]\(.*\)\s*$/.test(l) && !/^- \*\*(Tools|Triggers|Version):\*\*/.test(l))
      .join("\n").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, 6000);
    if (!head) throw new Error("no readable content");
    sources.push({ url, title: "Composio toolkit page (official)" });
    out.push(`### Composio toolkit page (Composio's own official page, cite it as a source; still read the provider's pages for review rules and times): ${url}\n${head}`);
    return head.slice(0, 600);
  }).catch(() => "")] : [];
  const docsOrigins = (plan.docs ?? []).filter(d => typeof d === "string" && /^https?:\/\//.test(d)).slice(0, 2).map(d => { try { return new URL(d).origin; } catch { return ""; } }).filter(Boolean);
  for (const d of docsOrigins) own.add(host(d));
  // Sibling developer hosts of the provider's registrable domain, probed in parallel (4 s each, about 8 s in all).
  const regs = [...new Set([...docsOrigins, plan.console ?? "", ...(plan.pages ?? [])].map(u => { try { return registrable(new URL(u).hostname); } catch { return ""; } }).filter(Boolean))].slice(0, 1);
  const siblings = regs.flatMap(r => ["developer", "developers", "docs", "api", "dev"].map(sub => `https://${sub}.${r}`)).filter(o => !docsOrigins.includes(o));
  const indexUrls: string[] = [];
  const answered = new Set<string>();
  const indexOne = async (o: string, ms: number) => {
    const found = await siteIndex(o, [], ms);
    if (found.length) answered.add(o);
    indexUrls.push(...found);
    return found;
  };
  const cap8 = <T,>(p: Promise<T>, fallback: T) => Promise.race([p, new Promise<T>(r => setTimeout(() => r(fallback), 8000))]);
  const provider = () => sources.filter(x => !/composio\.dev/.test(x.url)).length;
  const readCounted = (url: string) => read(url);
  await Promise.all([
    ...composioPage,
    ...docsOrigins.map(d => step("search_web", { query: `site index: ${new URL(d).host}` }, async () => {
      const found = await cap8(indexOne(d, 6000), [] as string[]);
      return found.slice(0, 8).join("\n") || "no site index found";
    })),
    ...(siblings.length ? [step("search_web", { query: `site index: developer, docs and api hosts of ${regs[0]}` }, async () => {
      await cap8(Promise.all(siblings.map(o => indexOne(o, 4000))), []);
      const hosts = [...answered].filter(o => siblings.includes(o)).map(o => new URL(o).host);
      return hosts.length ? `indexes found on ${hosts.join(", ")}` : "no sibling site index found";
    })] : []),
    ...(plan.pages ?? []).slice(0, 3).map(readCounted),
    ...(plan.queries ?? []).slice(0, 2).map(q => step("search_web", { query: q }, async () => {
      const hits = await search(q, budget);
      out.push(`### Search: ${q}\n` + hits.slice(0, 6).map((h, i) => `${i + 1}. ${h.title}\n   ${h.url}${h.snippet ? "\n   " + h.snippet : ""}`).join("\n"));
      const best = hits.find(h => own.has(host(h.url)) && !seen.has(h.url));
      if (best) await read(best.url); // the provider's own page for this question
      return hits.slice(0, 6).map((h, i) => `${i + 1}. ${h.title} ${h.url}`).join("\n") || "no results";
    })),
    ...(plan.console ? [step("try_console", { url: plan.console }, async () => {
      const c = await tryConsole(plan.console!, budget, path.join(os.tmpdir(), "gather-shots"));
      const t = JSON.stringify({ requestedUrl: c.requestedUrl, finalUrl: c.finalUrl, title: c.title, signInWall: c.signInWall, reason: c.reason }, null, 1);
      out.push(`### Console check: ${plan.console}\n${t}`);
      return t;
    })] : []),
  ]);
  // Ranked index: strong (score 3+) URLs only are auto-read, never weak-only ones.
  const ranked = [...new Set(indexUrls)].filter(u => !seen.has(u)).map(u => ({ u, s: scoreUrl(u) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  if (provider() < 3) {
    const pick = ranked.filter(x => x.s >= 3).slice(0, Math.max(4 - provider(), 0)).map(x => x.u);
    await Promise.all(pick.map(readCounted));
  }
  // Still under 2 provider pages: try the usual docs paths on each docs origin, quietly; 404s are ignored.
  if (provider() < 2) {
    const origins = [...new Set([...docsOrigins, ...answered, ...regs.map(r => `https://www.${r}`)])].slice(0, 4);
    const paths = ["/get-started/applications", "/get-started/scopes", "/docs/oauth", "/docs/authentication", "/oauth", "/authentication", "/apps", "/docs/apps"];
    const urls = origins.flatMap(o => ["", "/developers"].flatMap(pre => paths.map(pt => `${o}${pre}${pt}`)));
    const hits = (await Promise.all(urls.map(async u => {
      try { const pg = await fetchPage(u); return { u, pg }; } catch { return null; }
    }))).filter(Boolean) as { u: string; pg: Awaited<ReturnType<typeof fetchPage>> }[];
    for (const { u, pg } of hits.slice(0, 3)) {
      if (seen.has(u) || seen.has(pg.finalUrl)) continue;
      seen.add(u); seen.add(pg.finalUrl);
      const id = `pre-${++n}`;
      parts.upsert(toolPart(id, "fetch_page", { url: u }, { text: `Title: ${pg.title}\n${pg.text.slice(0, 600)}` }), id); emit("parts", parts.list());
      sources.push({ url: pg.finalUrl, title: pg.title || u });
      out.push(`### Page: ${pg.finalUrl}\nTitle: ${pg.title}\n\n${pg.text.slice(0, 7000)}`);
    }
  }
  const rest = ranked.filter(x => !seen.has(x.u)).slice(0, 20).map(x => x.u);
  if (rest.length) out.push(`### Real pages on the provider's docs site (fetch these, do not guess URLs)\n` + rest.join("\n"));
  return { text: out.join("\n\n"), name };
}
