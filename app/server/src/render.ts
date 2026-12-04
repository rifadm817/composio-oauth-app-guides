import type { Guide } from "./schema.ts";
import { rangeText } from "./store.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const LABEL: Record<string, string> = { official: "Official", reported: "Reported", tested: "Tested", unverified: "Unverified" };
const COLOR: Record<string, string> = { official: "#18212f", reported: "#7a4f00", tested: "#17663a", unverified: "#c23b0c" };

/** Strip HTML from uploaded markdown: drop script/style blocks, then all tags. */
export function stripHtml(md: string): string {
  return md
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?[a-zA-Z][^>]*>/g, "")
    .replace(/javascript:/gi, "");
}

function evHtml(e: Guide["difficulty"]["evidence"], g: Guide): string {
  const n = e.source_ids.map(id => { const i = g.sources.findIndex(s => s.id === id); return i >= 0 ? `<a href="#src-${esc(id)}">[${i + 1}]</a>` : ""; }).join(" ");
  const label = `<span class="ev" style="color:${COLOR[e.label]}">${LABEL[e.label]}</span>`;
  return `${e.label === "unverified" ? `<span class="unv">${label}</span>` : label} ${n}${e.quote ? `<div class="quote">${esc(e.quote)}</div>` : ""}`;
}

export function guideHtml(g: Guide, base: string): string {
  const li = (items: string[]) => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
  const badge: Record<string, string> = { easy: "#17663a;background:#e8f3ec", medium: "#7a4f00;background:#fbf0d9", hard: "#a12f10;background:#fbe7e1", "partner-only": "#18212f;background:#f7f8f9" };
  const upl = g.origin === "uploaded" ? `<p class="note">Added by a user. Not checked.</p>` : "";
  const body = g.origin !== "agent" && g.uploaded_markdown
    ? `<pre class="md">${esc(stripHtml(g.uploaded_markdown))}</pre>`
    : `
<p class="lead"><span class="badge" style="color:${badge[g.difficulty.level]}">${esc(g.difficulty.level)}</span> ${esc(g.difficulty.reason)} ${evHtml(g.difficulty.evidence, g)}</p>
<dl class="facts">
<div><dt>Setup time</dt><dd>${esc(rangeText(g.time.setup))} ${"evidence" in g.time.setup ? evHtml(g.time.setup.evidence, g) : `<span class="unv ev" style="color:${COLOR.unverified}">Unverified</span>`}</dd></div>
<div><dt>Approval wait</dt><dd>${esc(rangeText(g.time.approval))} ${"evidence" in g.time.approval ? evHtml(g.time.approval.evidence, g) : `<span class="unv ev" style="color:${COLOR.unverified}">Unverified</span>`}</dd></div>
<div><dt>Composio</dt><dd>${g.composio.managed ? "Managed OAuth" : "Bring your own app"}${g.composio.toolkit ? ` <code>${esc(g.composio.toolkit)}</code>` : ""}</dd></div>
<div><dt>Last checked</dt><dd>${esc(g.checked_at)}</dd></div>
</dl>
${g.gates.length ? `<h2>Review stages</h2>${li(g.gates.map(x => `<b>${esc(x.name)}</b>: ${esc(x.required_for)}${x.recurs ? ` Repeats ${esc(x.recurs)}.` : ""}`))}` : ""}
${g.limits_while_waiting.length ? `<h2>Limits while you wait</h2>${li(g.limits_while_waiting.map(x => `${esc(x.limit)} (${esc(x.applies_to)}) ${evHtml(x.evidence, g)}`))}` : ""}
<h2>Blockers</h2>${li(g.blockers.map(x => `<b>${esc(x.blocker)}</b> Fix: ${esc(x.fix)} ${evHtml(x.evidence, g)}`))}
<h2>Requirements</h2>${li(g.requirements.map(x => `<b>${esc(x.item)}</b>: ${esc(x.why)} ${evHtml(x.evidence, g)}`))}
<h2>Steps</h2><ol>${g.steps.map(s => `<li><span class="who ${s.who}">${s.who === "you" ? "You do" : "Agent does"}</span> ${esc(s.text)}${s.url ? ` <a href="${esc(s.url)}" rel="noopener"><code>${esc(s.url)}</code></a>` : ""}${s.why_human ? ` <i>${esc(s.why_human)}</i>` : ""} ${evHtml(s.evidence, g)}</li>`).join("")}</ol>
${g.composio.own_app_reasons.length ? `<h2>When you still want your own app</h2>${li(g.composio.own_app_reasons.map(esc))}` : ""}
<h2>Sources</h2><ol class="src">${g.sources.map(s => `<li id="src-${esc(s.id)}"><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> <code>${esc(s.url)}</code> ${esc(s.kind)}, ${esc(s.fetched)}, read ${esc(s.read_at)}</li>`).join("")}</ol>
<h2>What is unverified</h2>${g.unverified.length ? li(g.unverified.map(esc)) : "<p>Nothing listed.</p>"}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(g.app)}: OAuth app guide</title>
<style>
:root{--ink:#18212f;--body:#414a59;--muted:#5f6775;--line:#dfe2e6;--surface:#f7f8f9;--accent:#2440f0}
*{box-sizing:border-box}body{margin:0;background:#fff;color:var(--body);font:16px/26px "Inter Tight",Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:720px;margin:0 auto;padding:48px 20px 96px}h1{color:var(--ink);font-size:28px;line-height:34px;margin:0 0 8px;font-weight:600}
h2{color:var(--ink);font-size:20px;line-height:28px;margin:32px 0 8px;font-weight:600}a{color:var(--accent)}code{font:13px "JetBrains Mono",ui-monospace,Menlo,monospace;background:var(--surface);padding:1px 4px;border-radius:4px;word-break:break-all}
.meta{color:var(--muted);font-size:13px;margin-bottom:24px}.meta a{margin-right:12px}.lead{font-size:18px;line-height:28px;color:var(--ink)}
.badge{font-size:13px;font-weight:600;padding:2px 8px;border-radius:6px;text-transform:capitalize}
.facts{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:24px 0}.facts div{background:var(--surface);border-radius:8px;padding:12px}.facts dt{font-size:12px;color:var(--muted)}.facts dd{margin:0;color:var(--ink)}
.ev{font-size:12px;font-weight:600}.unv{border-bottom:1px dotted currentColor}.quote{font-size:13px;line-height:18px;color:var(--muted);margin:2px 0 6px;border-left:2px solid var(--line);padding-left:8px}
.who{font:600 11px "JetBrains Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.04em;margin-right:6px}.who.you{color:#a12f10}.who.agent{color:var(--accent)}
li{margin:6px 0}.src{font-size:14px;line-height:22px}.note{background:#fbf0d9;color:#7a4f00;padding:8px 12px;border-radius:8px}pre.md{white-space:pre-wrap;font:14px/22px "JetBrains Mono",ui-monospace,monospace}
@media(max-width:600px){.facts{grid-template-columns:1fr}}
</style></head><body><main>
<h1>${esc(g.app)}: OAuth app guide</h1>
<div class="meta"><a href="${esc(base)}">Open the app</a><a href="${esc(base)}g/${esc(g.slug)}.md">Download .md</a>${g.website ? `<a href="${esc(g.website)}" rel="noopener">${esc(g.website)}</a>` : ""}</div>
${upl}${body}
</main></body></html>`;
}

export function guideMarkdown(g: Guide): string {
  if (g.origin !== "agent" && g.uploaded_markdown) return stripHtml(g.uploaded_markdown);
  const src = (e: { source_ids: string[]; label: string }) => {
    const n = e.source_ids.map(id => g.sources.findIndex(s => s.id === id) + 1).filter(Boolean).map(i => `[${i}]`).join("");
    return `(${LABEL[e.label]}${n ? " " + n : ""})`;
  };
  const t = (r: Guide["time"]["setup"]) => "unknown" in r ? "No figure" : `${rangeText(r)} ${"evidence" in r ? src(r.evidence) : "(Unverified)"}`;
  const L: string[] = [];
  L.push(`# ${g.app}: OAuth app guide`, "", `**${g.difficulty.level[0].toUpperCase()}${g.difficulty.level.slice(1)}.** ${g.difficulty.reason} ${src(g.difficulty.evidence)}`, "");
  L.push(`- Setup time: ${t(g.time.setup)}`, `- Approval wait: ${t(g.time.approval)}`, `- Composio: ${g.composio.managed ? "managed OAuth" : "bring your own app"}${g.composio.toolkit ? ` (${g.composio.toolkit})` : ""}`, `- Last checked: ${g.checked_at}`, "");
  if (g.gates.length) L.push("## Review stages", ...g.gates.map(x => `- **${x.name}**: ${x.required_for}${x.recurs ? ` Repeats ${x.recurs}.` : ""}`), "");
  if (g.limits_while_waiting.length) L.push("## Limits while you wait", ...g.limits_while_waiting.map(x => `- ${x.limit} (${x.applies_to}) ${src(x.evidence)}`), "");
  L.push("## Blockers", ...g.blockers.map(x => `- **${x.blocker}** Fix: ${x.fix} ${src(x.evidence)}`), "");
  L.push("## Requirements", ...g.requirements.map(x => `- **${x.item}**: ${x.why} ${src(x.evidence)}`), "");
  L.push("## Steps", ...g.steps.map(s => `${s.n}. **${s.who === "you" ? "You do" : "Agent does"}:** ${s.text}${s.url ? ` ${s.url}` : ""}${s.why_human ? ` _${s.why_human}_` : ""} ${src(s.evidence)}`), "");
  if (g.values?.length) L.push("## Values to enter", ...g.values.map(v => `- **${v.name}:** \`${v.value}\`${v.where ? ` (${v.where})` : ""} ${src(v.evidence)}`), "");
  L.push("## Sources", ...g.sources.map((s, i) => `${i + 1}. ${s.title}, ${s.url} (${s.kind}, ${s.fetched}, read ${s.read_at})`), "");
  L.push("## What is unverified", ...(g.unverified.length ? g.unverified.map(u => `- ${u}`) : ["- Nothing listed."]), "");
  return L.join("\n");
}
