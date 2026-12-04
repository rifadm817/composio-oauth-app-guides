// Tool implementations shared by the MCP server (Codex engine) and the plain tool loop.
// Nothing here writes to stdout: the MCP server uses stdout for its transport.
import dns from "node:dns/promises";
import net from "node:net";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { JSDOM, VirtualConsole } from "jsdom";
import { Readability } from "@mozilla/readability";
import { CHROMIUM, LIBRARY_DIR } from "./paths.ts";

export const LIMITS = {
  maxSearches: 4,
  maxFetches: 8,
  maxConsole: 1,
  fetchBytes: 2_000_000,
  fetchTimeoutMs: 10_000,
  textChars: 8_000,
  hops: 5,
};

// ---------- SSRF guard ----------
export function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
  }
  if (net.isIPv6(ip)) {
    const l = ip.toLowerCase();
    if (l === "::" || l === "::1") return true;
    if (l.startsWith("::ffff:")) return isPrivateIp(l.slice(7));
    return l.startsWith("fc") || l.startsWith("fd") || l.startsWith("fe8") || l.startsWith("fe9") ||
      l.startsWith("fea") || l.startsWith("feb") || l.startsWith("ff");
  }
  return true;
}

export async function assertPublicUrl(raw: string): Promise<URL> {
  let u: URL;
  try { u = new URL(raw); } catch { throw new Error("not a valid URL"); }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("only http and https URLs");
  if (u.username || u.password) throw new Error("URLs with credentials are not allowed");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal")) throw new Error("private host");
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
  if (!addrs.length) throw new Error("host does not resolve");
  for (const a of addrs) if (isPrivateIp(a.address)) throw new Error("private or reserved address blocked");
  return u;
}

// ---------- fetch_page ----------
export type PageResult = { url: string; finalUrl: string; title: string; text: string; truncated: boolean; status: number };

async function readCapped(res: Response, cap: number): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let n = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); n += value.length;
    if (n >= cap) { await reader.cancel(); break; }
  }
  return Buffer.concat(chunks).subarray(0, cap).toString("utf8");
}

export async function fetchPage(rawUrl: string): Promise<PageResult> {
  let url = (await assertPublicUrl(rawUrl)).toString();
  const first = url;
  for (let hop = 0; hop <= LIMITS.hops; hop++) {
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(LIMITS.fetchTimeoutMs),
      headers: { "user-agent": "Mozilla/5.0 (compatible; OAuthGuideBot/0.1)", accept: "text/html,text/plain,application/json,text/markdown" },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = (await assertPublicUrl(new URL(res.headers.get("location")!, url).toString())).toString();
      continue;
    }
    if (res.status >= 400) { await res.body?.cancel().catch(() => {}); throw new Error(`HTTP ${res.status}: this URL does not exist. Use a URL from the site index or search.`); }
    const ctype = (res.headers.get("content-type") ?? "").toLowerCase();
    if (!/text\/|application\/json|application\/xhtml/.test(ctype)) throw new Error(`unsupported content type: ${ctype || "unknown"}`);
    const body = await readCapped(res, LIMITS.fetchBytes);
    let title = "", text = body;
    if (ctype.includes("html") || ctype.includes("xhtml")) {
      const vc = new VirtualConsole();
      const dom = new JSDOM(body, { url, virtualConsole: vc });
      const doc = dom.window.document;
      title = doc.title ?? "";
      const art = new Readability(doc.cloneNode(true) as Document).parse();
      text = art?.textContent ?? "";
      if (text.trim().length < 500) {
        doc.querySelectorAll("script,style,noscript,svg").forEach(e => e.remove());
        text = doc.body?.textContent ?? text;
      }
      title = art?.title || title;
    }
    text = text.replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n\n").trim();
    if (text.length < 300) throw new Error("no readable content: the page is empty or needs JavaScript. Use another URL.");
    const truncated = text.length > LIMITS.textChars;
    return { url: first, finalUrl: url, title, text: text.slice(0, LIMITS.textChars), truncated, status: res.status };
  }
  throw new Error("too many redirects");
}

// ---------- site index (llms.txt and sitemaps) ----------
const NOISE = /\/(blog|changelog|release-notes|releasenotes|error-messages|news|press)(\/|-|$)/i;
const LOCALE = /\/(de|fr|es|it|pt|pt-br|ja|ko|zh|zh-cn|zh-tw|ru|nl|sv|pl|tr|ar|id|vi|th)(\/|$)/i;

export async function getText(url: string, cap = 3_000_000, timeoutMs = 6000): Promise<string> {
  try {
    await assertPublicUrl(url);
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(timeoutMs), headers: { "user-agent": "Mozilla/5.0 (compatible; OAuthGuideBot/0.1)" } });
    if (res.status !== 200) { await res.body?.cancel().catch(() => {}); return ""; }
    await assertPublicUrl(res.url);
    const body = await readCapped(res, cap);
    return /^\s*(<!doctype html|<html)/i.test(body) ? "" : body; // a single-page app answering with its HTML shell is not an index
  } catch { return ""; }
}

function urlsIn(text: string, origin: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>|\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s<>"')\]]+)/g)) {
    const u = (m[1] ?? m[2] ?? m[3] ?? "").replace(/&amp;/g, "&").replace(/[.,;]+$/, "");
    if (u) out.add(u);
  }
  // llms.txt may list relative paths: [title](/docs/x)
  for (const m of text.matchAll(/\]\((\/[^)\s]+)\)/g)) out.add(origin + m[1]);
  return [...out];
}

const STRONG = ["oauth", "authoriz", "authentication", "app-review", "verification", "publish", "marketplace", "distribution", "scope", "redirect", "applications"];
const WEAK = ["developer", "integration", "credentials", "register", "create"];
const DOCS_HOST = /^(developers?|docs|api|dev)\./;
const MARKETING = /\/(connect-integration|integrations|templates|blog|customers|pricing|careers|legal|changelog|release-notes|error-messages|news|press)(\/|$)|\/help-center\//i;

/** Registrable domain, e.g. developer.typeform.com -> typeform.com, docs.x.co.uk -> x.co.uk. */
export function registrable(host: string): string {
  const l = host.split(".");
  return (l.length > 2 && /^(co|com|org|net|gov|ac)$/.test(l[l.length - 2]) ? l.slice(-3) : l.slice(-2)).join(".");
}

/** 3 per strong word hit, 1 per weak word; 0 for marketing paths. Docs hosts get a floor of 1 so they are listed, never auto-read. */
export function scoreUrl(u: string): number {
  let p: URL;
  try { p = new URL(u); } catch { return 0; }
  const path = p.pathname.toLowerCase();
  if (MARKETING.test(path)) { if (!path.includes("oauth")) return 0; }
  const strong = STRONG.filter(w => path.includes(w)).length + (/(^|\/)review(\/|$|-)/.test(path) ? 1 : 0);
  const weak = WEAK.filter(w => path.includes(w)).length;
  if (!strong && !DOCS_HOST.test(p.host)) return 0;
  return strong * 3 + weak;
}

export async function siteIndex(origin: string, words: string[] = [], timeoutMs = 6000): Promise<string[]> {
  let o: URL;
  try { o = await assertPublicUrl(origin); } catch { return []; }
  const base = o.origin;
  const reg = registrable(o.hostname);
  const [llmsA, llmsB, llmsC, sitemap] = await Promise.all([getText(`${base}/llms.txt`, 3_000_000, timeoutMs), getText(`${base}/developers/llms.txt`, 3_000_000, timeoutMs), getText(`${base}/docs/llms.txt`, 3_000_000, timeoutMs), getText(`${base}/sitemap.xml`, 3_000_000, timeoutMs)]);
  const urls = [...urlsIn(llmsA, base), ...urlsIn(llmsB, base), ...urlsIn(llmsC, base)];
  if (/<sitemapindex/i.test(sitemap)) {
    const kids = urlsIn(sitemap, base).filter(u => /\.xml(\.gz)?(\?|$)/i.test(u));
    const docsKids = kids.filter(u => /doc|developer|guide|help|api|en/i.test(u)).slice(0, 3);
    const texts = await Promise.all((docsKids.length ? docsKids : kids.slice(0, 1)).map(u => getText(u, 3_000_000, timeoutMs)));
    for (const t of texts) urls.push(...urlsIn(t, base));
  } else urls.push(...urlsIn(sitemap, base));
  const all = new Set(urls);
  const plain = (u: string) => u.replace(/\.md$/, "");
  const scored: { u: string; score: number; docs: boolean; len: number }[] = [];
  const seenU = new Set<string>();
  for (const u of urls) {
    let p: URL;
    try { p = new URL(u); } catch { continue; }
    if (p.protocol !== "https:" && p.protocol !== "http:") continue;
    if (registrable(p.hostname) !== reg) continue;
    if (/\.(xml|gz|png|jpe?g|svg|pdf|zip|css|js)(\?|$)/i.test(p.pathname)) continue;
    const path = p.pathname.toLowerCase();
    if (NOISE.test(path)) continue;
    if (LOCALE.test(path) && (all.has(u.replace(LOCALE, "/en/")) || !/\/en(\/|$)/.test(path))) continue;
    if (/\.md$/.test(p.pathname) && all.has(plain(u))) continue; // the HTML page is listed too
    const key = p.origin + p.pathname.replace(/\/$/, "");
    if (seenU.has(key)) continue;
    const score = scoreUrl(u);
    if (!score) continue;
    seenU.add(key);
    scored.push({ u, score, docs: DOCS_HOST.test(p.host) || /\/(docs|developers?)(\/|$)/.test(path), len: path.length });
  }
  scored.sort((a, b) => b.score - a.score || Number(b.docs) - Number(a.docs) || a.len - b.len);
  return scored.slice(0, 25).map(x => x.u);
}

// ---------- search ----------
export type SearchHit = { title: string; url: string; snippet?: string; via: string };
const searchCache = new Map<string, SearchHit[]>();
let lastSearchAt = 0;

function decodeEntities(s: string) {
  return s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
}

async function ddg(q: string): Promise<SearchHit[]> {
  const r = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, {
    signal: AbortSignal.timeout(8000), headers: { "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36" },
  });
  if (r.status !== 200) return [];
  const html = await r.text();
  const hits: SearchHit[] = [];
  const re = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(html)) && hits.length < 8) {
    let href = m[1];
    const u = /uddg=([^&]+)/.exec(href);
    if (u) href = decodeURIComponent(u[1]);
    if (href.startsWith("//")) href = "https:" + href;
    if (/^https?:/.test(href)) hits.push({ title: decodeEntities(m[2]), url: href, via: "duckduckgo" });
  }
  return hits;
}

async function bing(q: string): Promise<SearchHit[]> {
  const r = await fetch(`https://www.bing.com/search?q=${encodeURIComponent(q)}&setlang=en&cc=us`, {
    signal: AbortSignal.timeout(8000), headers: { "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36" },
  });
  if (r.status !== 200) return [];
  const html = await r.text();
  const hits: SearchHit[] = [];
  const re = /<li class="b_algo"[\s\S]*?<h2[^>]*><a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(html)) && hits.length < 8) {
    let href = m[1].replace(/&amp;/g, "&");
    const u = /[?&]u=a1([^&]+)/.exec(href);
    if (u) { try { href = Buffer.from(u[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"); } catch { /* keep */ } }
    if (/^https?:/.test(href) && !/bing\.com\/ck\//.test(href)) hits.push({ title: decodeEntities(m[2]), url: href, via: "bing" });
  }
  return hits;
}

function seedHits(q: string): SearchHit[] {
  const hits: SearchHit[] = [];
  const words = q.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !["oauth", "app", "the", "guide", "developer", "docs", "create", "setup", "review"].includes(w));
  try {
    const links = fs.readFileSync(path.join(LIBRARY_DIR, "auth-guides-links.txt"), "utf8").split("\n").filter(Boolean);
    for (const l of links) if (words.some(w => { const seg = l.trim().toLowerCase().replace(/\/+$/, "").split("/").pop() ?? ""; return seg === w || seg.startsWith(w); })) hits.push({ title: "Composio own-app guide", url: l.trim(), via: "seed" });
  } catch { /* library not built */ }
  return hits.slice(0, 6);
}

export async function search(query: string, budget: Budget): Promise<SearchHit[]> {
  budget.take("search");
  const key = query.trim().toLowerCase();
  const cached = searchCache.get(key);
  if (cached) return cached;
  const wait = 3000 - (Date.now() - lastSearchAt);
  if (wait > 0) await new Promise(r => setTimeout(r, wait));
  lastSearchAt = Date.now();
  let hits: SearchHit[] = [];
  try { hits = await ddg(query); } catch { /* next */ }
  if (!hits.length) {
    await new Promise(r => setTimeout(r, 1500));
    try { hits = await bing(query); } catch { /* next */ }
  }
  if (!hits.length) hits = seedHits(query);
  else hits = hits.concat(seedHits(query).filter(s => s.via === "seed")).slice(0, 10);
  searchCache.set(key, hits);
  return hits;
}

// ---------- try_console ----------
export type ConsoleResult = {
  requestedUrl: string; finalUrl: string; title: string; signInWall: boolean; blocked?: "bot-check";
  reason: string; textExcerpt: string; screenshotPath: string | null;
};

export async function tryConsole(rawUrl: string, budget: Budget, shotDir?: string): Promise<ConsoleResult> {
  budget.take("console");
  const u0 = await assertPublicUrl(rawUrl);
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.route("**/*", async route => {
      try { await assertPublicUrl(route.request().url()); await route.continue(); } catch { await route.abort(); }
    });
    const page = await ctx.newPage();
    await page.goto(u0.toString(), { timeout: 20_000, waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);
    await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
    let finalUrl = "", title = "", text = "";
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        finalUrl = page.url();
        title = await page.title();
        text = ((await page.evaluate(() => document.body?.innerText ?? "")) as string).replace(/\s+/g, " ").trim();
        break;
      } catch (e) {
        if (attempt) throw e; // a redirect destroyed the page context: wait, then read once more
        await page.waitForTimeout(1500);
        await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
      }
    }
    const hasPassword = (await page.locator("input[type=password]:visible").count()) > 0;
    const hasEmailOnly = (await page.locator("input[type=email]:visible, input[name=identifier]:visible").count()) > 0;
    const urlWall = /login|signin|sign-in|accounts\.|\/auth|sso|oauth\/authorize/i.test(finalUrl) && new URL(finalUrl).href !== u0.href;
    const hostChanged = new URL(finalUrl).host !== u0.host;
    const textWall = /sign in|log in|you'll need to sign in|create an account|log into/i.test(text.slice(0, 1500));
    const bot = /captcha|verify you are human|checking your browser|attention required/i.test(text.slice(0, 600) + " " + title);
    const reasons = [urlWall && "redirected to a sign-in URL", hostChanged && "redirected to another host", hasPassword && "password field on the page", hasEmailOnly && "login form on the page", textWall && "page text asks to sign in"].filter(Boolean) as string[];
    let screenshotPath: string | null = null;
    try {
      const dir = shotDir ?? fs.mkdtempSync(path.join(os.tmpdir(), "shot-"));
      fs.mkdirSync(dir, { recursive: true });
      screenshotPath = path.join(dir, `console-${Date.now()}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: false });
    } catch { screenshotPath = null; }
    return {
      requestedUrl: rawUrl, finalUrl, title,
      signInWall: reasons.length > 0 || bot,
      ...(bot ? { blocked: "bot-check" as const } : {}),
      reason: bot ? "bot check page" : reasons.join("; ") || "page loaded, no sign-in wall seen",
      textExcerpt: text.slice(0, 600), screenshotPath,
    };
  } finally {
    await browser.close().catch(() => {});
  }
}

// ---------- library helpers (loop engine) ----------
export function resolveLibraryPath(rel: string): string | null {
  if (!rel || rel.includes("\0")) return null;
  const abs = path.resolve(LIBRARY_DIR, rel);
  if (abs !== LIBRARY_DIR && !abs.startsWith(LIBRARY_DIR + path.sep)) return null;
  try {
    const real = fs.realpathSync(abs);
    const root = fs.realpathSync(LIBRARY_DIR);
    if (real !== root && !real.startsWith(root + path.sep)) return null;
    return real;
  } catch { return null; }
}

export function readLibraryFile(rel: string, maxChars = 12_000): { path: string; text: string; truncated: boolean } {
  const abs = resolveLibraryPath(rel);
  if (!abs || !fs.statSync(abs).isFile()) throw new Error("file not in library");
  const text = fs.readFileSync(abs, "utf8");
  return { path: rel, text: text.slice(0, maxChars), truncated: text.length > maxChars };
}

export function searchLibrary(query: string, limit = 12): { path: string; line: number; text: string }[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const out: { path: string; line: number; text: string }[] = [];
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (out.length >= limit) return;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(md|json|txt)$/.test(e.name)) {
        const lines = fs.readFileSync(p, "utf8").split("\n");
        for (let i = 0; i < lines.length && out.length < limit; i++) {
          const l = lines[i].toLowerCase();
          if (terms.every(t => l.includes(t))) out.push({ path: path.relative(LIBRARY_DIR, p), line: i + 1, text: lines[i].slice(0, 200) });
        }
      }
    }
  };
  if (fs.existsSync(LIBRARY_DIR)) walk(LIBRARY_DIR);
  return out;
}

// ---------- budget ----------
export class Budget {
  private n = { search: 0, fetch: 0, console: 0 };
  take(kind: "search" | "fetch" | "console") {
    const cap = kind === "search" ? LIMITS.maxSearches : kind === "fetch" ? LIMITS.maxFetches : LIMITS.maxConsole;
    if (this.n[kind] >= cap) throw new Error(`limit reached: at most ${cap} ${kind} calls per run`);
    this.n[kind]++;
  }
}

export function fmtPage(p: PageResult): string {
  return `URL: ${p.finalUrl}\nTitle: ${p.title}\n${p.truncated ? "(text truncated)\n" : ""}\n${p.text}`;
}
