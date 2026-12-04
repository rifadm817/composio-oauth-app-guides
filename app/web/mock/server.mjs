// Local mock of the BUILD-PLAN 9b contract, for front-end tests. Not shipped.
import http from "node:http"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT || 4300)
const ev = (label, ids = [1], quote = "") => ({ label, source_ids: ids, quote })

const gmail = {
  app: "Gmail", slug: "gmail", website: "https://developers.google.com/gmail", checked_at: "2026-12-04", origin: "agent",
  composio: {
    managed: true, toolkit: "gmail",
    snippet: {
      typescript: 'const connection = await composio.connectedAccounts.initiate(userId, authConfigId)\nconsole.log(connection.redirectUrl)',
      python: 'connection = composio.connected_accounts.initiate(user_id, auth_config_id)\nprint(connection.redirect_url)',
    },
  },
  difficulty: { level: "hard", reason: "Gmail read access is a restricted scope, so Google needs a security assessment before launch.", evidence: ev("official", [1, 2], "Restricted scopes require a security assessment.") },
  time: { setup: { range: "1 to 2 hours", evidence: ev("tested", [3]) }, approval: { range: "4 to 6 weeks", evidence: ev("official", [2]) } },
  requirements: [
    { item: "Google Cloud project", why: "The OAuth client lives in it.", evidence: ev("official", [1]) },
    { item: "Verified domain", why: "Google checks the domain on your consent screen.", evidence: ev("official", [1]) },
    { item: "Privacy policy URL", why: "Required on the consent screen.", evidence: ev("official", [1]) },
    { item: "Demo video", why: "Shows how each scope is used.", evidence: ev("reported", [4]) },
  ],
  blockers: [
    { blocker: "CASA security assessment", fix: "Book an approved assessor early. It repeats every year.", evidence: ev("official", [2]) },
    { blocker: "Review wait of several weeks", fix: "Use Composio's managed app while you wait.", evidence: ev("reported", [4]) },
  ],
  steps: [
    { n: 1, text: "Open the Google Cloud console and create a project.", who: "agent", url: "https://console.cloud.google.com/", evidence: ev("tested", [3]) },
    { n: 2, text: "Sign in with your Google account. The agent stops here.", who: "you", evidence: ev("tested", [3]) },
    { n: 3, text: "Add the OAuth consent screen and the gmail.readonly scope.", who: "you", code: "https://www.googleapis.com/auth/gmail.readonly", evidence: ev("official", [1]) },
    { n: 4, text: "Add the redirect URI from Composio.", who: "you", code: "https://backend.composio.dev/api/v1/auth-apps/add", evidence: ev("official", [1]) },
    { n: 5, text: "Submit for verification and book the CASA assessment.", who: "you", evidence: ev("unverified", []) },
  ],
  sources: [
    { id: 1, title: "Configure the OAuth consent screen", url: "https://developers.google.com/workspace/guides/configure-oauth-consent", read_at: "2026-12-04T09:10:00Z", kind: "official" },
    { id: 2, title: "Restricted scope verification", url: "https://support.google.com/cloud/answer/13464325", read_at: "2026-12-04T09:11:00Z", kind: "official" },
    { id: 3, title: "Google Cloud console", url: "https://console.cloud.google.com/", read_at: "2026-12-04T09:12:00Z", kind: "official" },
    { id: 4, title: "Composio: Gmail own-app guide", url: "https://docs.composio.dev/auth/gmail", read_at: "2026-12-04T09:09:00Z", kind: "reported" },
  ],
  unverified: ["Whether Google speeds up review for apps already verified under another scope."],
}
const mk = (app, level, reason, approval, managed, blocker, extra = {}) => ({
  app, slug: app.toLowerCase(), checked_at: "2026-12-03", origin: "agent",
  composio: { managed }, difficulty: { level, reason, evidence: ev("official", [1]) },
  time: { setup: { range: "10 minutes", evidence: ev("tested", [1]) }, approval: { range: approval, evidence: ev(approval === "none" ? "official" : "unverified", [1]) } },
  requirements: [{ item: "Developer account", why: "Owns the OAuth app.", evidence: ev("official", [1]) }],
  blockers: [{ blocker, fix: "Follow the steps below.", evidence: ev("official", [1]) }],
  steps: [{ n: 1, text: `Open the ${app} developer settings.`, who: "agent", evidence: ev("tested", [1]) }, { n: 2, text: "Register the app and copy the client ID.", who: "you", evidence: ev("official", [1]) }],
  sources: [{ id: 1, title: `${app} developer docs`, url: `https://docs.${app.toLowerCase()}.com/oauth`, read_at: "2026-12-03T10:00:00Z", kind: "official" }],
  unverified: [], ...extra,
})
const guides = new Map()
for (const g of [
  gmail,
  mk("GitHub", "easy", "GitHub has no review step for OAuth apps.", "none", true, "None. Registering takes minutes."),
  mk("Slack", "medium", "An unlisted app is easy. Marketplace listing needs review.", "2 to 4 weeks", true, "Marketplace review"),
  mk("TikTok", "hard", "Two gates: app review, then an audit.", "Unverified", false, "Audit before public posting"),
  mk("LinkedIn", "approval-gated", "Most products need LinkedIn's approval.", "Unverified", true, "Product approval"),
]) guides.set(g.slug, g)

const counts = (g) => {
  const c = { official: 0, reported: 0, tested: 0, unverified: 0 }
  const walk = (x) => { if (x && typeof x === "object") { if (x.label) c[x.label] = (c[x.label] ?? 0) + 1; Object.values(x).forEach(walk) } }
  walk(g.difficulty); walk(g.time); walk(g.requirements); walk(g.blockers); walk(g.steps)
  return c
}
const listItem = (g) => ({
  slug: g.slug, app: g.app, difficulty: g.difficulty?.level, approval: g.time?.approval?.range,
  blocker: g.blockers?.[0]?.blocker, managed: g.composio?.managed, evidence: g.origin === "uploaded" ? undefined : counts(g),
  checked_at: g.checked_at, origin: g.origin,
})
const toMd = (g) => g.markdown ?? `# ${g.app}\n\n${g.difficulty?.reason ?? ""}\n\n## Steps\n\n${(g.steps ?? []).map((s) => `${s.n}. (${s.who}) ${s.text}`).join("\n")}\n`
const audit = {
  rows: [
    { guide: "Slack", claim: "History reads limited to 1 request a minute", found: "Applies only to commercially distributed non-Marketplace apps, from 29 May 2025.", source: "https://api.slack.com/changelog", change: "Narrowed the claim", before: "All Slack apps are limited to 1 request a minute.", after: "Non-Marketplace apps distributed commercially are limited to 1 request a minute." },
    { guide: "LinkedIn", claim: "Partner-only", found: "The official page lists approval tiers and never says partner-only.", source: "https://learn.microsoft.com/linkedin/", change: "Renamed to approval-gated", before: "Difficulty: Partner-only", after: "Difficulty: Approval-gated" },
    { guide: "GitHub", claim: "Setup takes minutes", found: "No source gives a time.", source: "", change: "Marked Unverified", before: "Setup: 5 minutes (Official)", after: "Setup: Unverified" },
  ],
  unverified: [{ guide: "TikTok", item: "Review time", why: "TikTok does not publish it." }, "Gmail: whether prior verification speeds review up."],
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function run(req, res, body) {
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" })
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  let closed = false
  req.on("close", () => { closed = true })
  const app = String(body.app || "Gmail").trim()
  const g0 = guides.get(app.toLowerCase()) ?? { ...mk(app, "medium", `${app} review rules were read from its developer docs.`, "Unverified", false, "Review time not published"), slug: app.toLowerCase().replace(/[^a-z0-9]+/g, "-") }
  const parts = []
  const push = async (p, ms = 700) => { parts.push(p); send("parts", parts.map((x) => ({ ...x }))); await sleep(ms) }
  const done = async (id, result, ms = 600) => { const p = parts.find((x) => x.toolCallId === id); p.result = result; send("parts", parts.map((x) => ({ ...x }))); await sleep(ms) }
  const call = async (id, toolName, args, result, ms) => { await push({ type: "tool-call", toolCallId: id, toolName, args }, ms ?? 600); await done(id, result) }
  await call("c1", "shell", { command: `rg -n "${app} oauth" library` }, "2 matches")
  if (closed) return
  await call("c2", "shell", { command: "cat library/composio-gmail.md" }, "ok")
  send("files", [{ path: "composio-gmail.md", title: "Gmail with Composio" }, { path: "google-restricted-scopes.md", title: "Google restricted scopes review" }])
  await call("c3", "shell", { command: "cat library/google-restricted-scopes.md" }, "ok")
  await call("c4", "fetch_page", { url: `https://developers.google.com/workspace/guides/configure-oauth-consent` }, { title: "Configure the OAuth consent screen" })
  await call("c5", "try_console", { url: "https://console.cloud.google.com/" }, "stopped at sign-in")
  await push({ type: "text", text: `**${app}**: ${g0.difficulty.level}. ${g0.difficulty.reason}\n\n- You sign in and submit.\n- Agent did the reading.` }, 300)
  for (const k of ["difficulty", "time", "blockers", "requirements", "steps", "sources", "unverified"]) {
    if (g0[k] !== undefined) { send("section", { name: k, data: g0[k] }); await sleep(450) }
    if (closed) return
  }
  guides.set(g0.slug, g0)
  send("guide", { slug: g0.slug, guide: g0 })
  send("done", {})
  res.end()
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x")
  const json = (d, s = 200) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(d)) }
  const body = async () => { let b = ""; for await (const c of req) b += c; try { return JSON.parse(b) } catch { return {} } }
  if (u.pathname === "/api/run" && req.method === "POST") return run(req, res, await body())
  if (u.pathname === "/api/guides" && req.method === "GET") return json([...guides.values()].map(listItem))
  if (u.pathname === "/api/guides/upload" && req.method === "POST") {
    const b = await body()
    const app = String(b.app || "Uploaded guide").replace(/[<>]/g, "")
    const slug = app.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36)
    guides.set(slug, { app, slug, origin: "uploaded", checked_at: new Date().toISOString().slice(0, 10), markdown: String(b.markdown || "").replace(/<[^>]*>/g, "") })
    return json({ slug })
  }
  let m = u.pathname.match(/^\/api\/guides\/([^/]+)$/)
  if (m) { const g = guides.get(m[1]); return g ? json(g) : json({ error: "not found" }, 404) }
  if (u.pathname === "/api/audit") return json(audit)
  if (u.pathname === "/api/library") {
    const f = path.basename(u.searchParams.get("path") || "")
    const p = path.join(here, "library", f)
    if (!fs.existsSync(p)) { res.writeHead(404); return res.end("not found") }
    res.writeHead(200, { "content-type": "text/markdown" }); return res.end(fs.readFileSync(p))
  }
  m = u.pathname.match(/^\/g\/([^/]+?)(\.md)?$/)
  if (m) {
    const g = guides.get(m[1]); if (!g) { res.writeHead(404); return res.end("not found") }
    if (m[2]) { res.writeHead(200, { "content-type": "text/markdown; charset=utf-8" }); return res.end(toMd(g)) }
    res.writeHead(200, { "content-type": "text/html" }); return res.end(`<h1>${g.app.replace(/</g, "&lt;")}</h1><pre>${toMd(g).replace(/</g, "&lt;")}</pre>`)
  }
  res.writeHead(404); res.end("not found")
})
server.listen(PORT, "127.0.0.1", () => console.log(`mock on ${PORT}`))
