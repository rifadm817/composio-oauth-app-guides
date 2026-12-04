import { span, type Evidence, type Guide, type Span } from "@/lib/api"

// The chat answer for a finished guide, in a fixed order (DESIGN.md 5.4, answer template v3):
// an opening sentence, the summary card, a short numbered list, one closing line.
// The card travels inside the text as a fenced block, language "guide-summary", with a JSON body;
// the chat Markdown turns that block into the GuideSummary component.
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)
const dot = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : s.trim() + ".")

const UNIT: Record<string, number> = { minute: 15, hour: 35, day: 55, week: 80, month: 100 }
// Bar length for a time: by its unit, so minutes are short and weeks are long. 0 = no figure.
const timePct = (v?: string) => { const m = v?.match(/(minute|hour|day|week|month)/i); return v && m ? UNIT[m[1].toLowerCase()] : v ? 50 : 0 }
const LEVEL: Record<string, [number, "green" | "amber" | "red"]> = { easy: [33, "green"], medium: [66, "amber"], hard: [100, "red"], "partner-only": [100, "red"] }

/** Only the components of the answer, for when the model writes the words. */
export const blocks = (g: Guide) => summary(g).split("\n\n").filter((x) => x.startsWith("```guide-")).join("\n\n")

/** A "Do next" block written by the model: checked, and given the label and link text the chat shows. Broken JSON is dropped. */
export function tidyActions(text: string, g: Guide): string {
  return text.replace(/```guide-actions\s*\n([\s\S]*?)\n?```/g, (_m, body) => {
    try {
      const d = JSON.parse(body)
      const seen = new Set<string>()
      const items = (Array.isArray(d.items) ? d.items : []).slice(0, 20).map((x: any) => {
        let u: URL | null = null
        try { u = new URL(String(x.url ?? "")); if (u.pathname.replace(/\/+$/, "").length === 0 || seen.has(u.href)) u = null } catch { u = null }
        if (u) seen.add(u.href)
        return { text: String(x.text ?? "").slice(0, 160), who: x.who === "agent" ? "agent" : "you", url: u?.href, link: u ? (u.hostname.replace(/^www\./, "") + u.pathname).replace(/\/+$/, "") : undefined, label: g.origin === "agent" ? "saved" : "draft" }
      }).filter((x: any) => x.text)
      if (!items.length) return ""
      return "```guide-actions\n" + JSON.stringify({ items, total: Number(d.total) || items.length }) + "\n```"
    } catch { return "" }
  })
}

const fence = (name: string, data: unknown) => "```" + name + "\n" + JSON.stringify(data) + "\n```"
const spanText = (t?: Span) => span(t)
const spanPct = (v?: string) => { const m = /([\d.]+)(?: to ([\d.]+))? (\w+)/.exec(v ?? ""); if (!m) return 0; const n = Number(m[2] ?? m[1]) * (/week/.test(m[3]) ? 7 : /month/.test(m[3]) ? 30 : /hour/.test(m[3]) ? 1 / 24 : 1); return Math.min(100, 20 + (n / 60) * 80) }

// A block the model picked for a follow-up, filled from the guide. Empty string when the guide has no data for it.
export function blockFor(name: string, g: Guide): string {
  const gates = g.gates ?? []
  const limits = (g.limits_while_waiting ?? []).map((x) => x.limit).filter(Boolean)
  if (name === "guide-review") {
    const wait = spanText(g.time?.approval)
    return gates.length || wait ? fence(name, { gates: gates.map((x) => ({ name: x.name, for: x.required_for, recurs: x.recurs })), wait, pct: spanPct(wait), limits }) : ""
  }
  if (name === "guide-blockers") {
    const items = (g.blockers ?? []).slice(0, 6).map((b) => ({ blocker: b.blocker, fix: b.fix, label: b.evidence?.label ?? "unverified" }))
    return items.length ? fence(name, { items }) : ""
  }
  if (name === "guide-routes") {
    const managed = !!g.composio?.managed
    const review = gates.length ? gates.map((x) => x.name).join(", ") : "No review found in the provider's docs"
    return fence(name, { managed, rows: [
      { name: "Ready", managed: "Today, no setup", own: gates.length ? "After setup and review" : "After setup" },
      { name: "Name on the consent screen", managed: "Composio", own: "Your app's name and logo" },
      { name: "Review", managed: "None for you", own: review },
      { name: "Limits before approval", managed: "None listed", own: limits.length ? limits.join(" ") : "None listed" },
    ] })
  }
  const all = summary(g).split("\n\n").find((x) => x.startsWith("```" + name + "\n"))
  return all ?? ""
}
// Follow-up answer: each block the model named is filled from the guide; one block at most.
export function fillBlocks(text: string, g: Guide): string {
  let used = false
  return text.replace(/```(guide-[a-z]+)\s*\n?[\s\S]*?```/g, (_m, name) => { if (used) return ""; const b = blockFor(name, g); if (b) used = true; return b }).replace(/\n{3,}/g, "\n\n").trim()
}

export function summary(g: Guide): string {
  const lvl = String(g.difficulty?.level ?? "").toLowerCase()
  const level = cap(lvl.replace(/-/g, " "))
  const reason = (g.difficulty?.reason ?? "").replace(/^(easy|medium|hard|partner[- ]only|approval[- ]gated)\s*[:.]\s*/i, "")
  const steps = g.steps ?? []
  const you = steps.filter((x) => (x.who ?? "you") === "you")
  const setup = span(g.time?.setup), wait = span(g.time?.approval)
  const n: Record<string, number> = { official: 0, reported: 0, tested: 0, unverified: g.unverified?.length ?? 0 }
  const add = (e?: Evidence) => { const k = e?.label ?? "unverified"; if (k in n) n[k]++ }
  add(g.difficulty?.evidence); g.requirements?.forEach((r) => add(r.evidence)); g.blockers?.forEach((x) => add(x.evidence)); steps.forEach((x) => add(x.evidence))
  const gates = g.gates ?? []
  const agentN = steps.length - you.length
  const card = {
    app: g.app,
    rows: [
      { name: "Difficulty", value: level.toLowerCase() || "not rated", pct: LEVEL[lvl]?.[0] ?? 0 },
      // effort: how many steps, and how many of them are the developer's
      { name: "Your work", value: steps.length ? `${you.length} of ${steps.length} steps` : "no steps yet", pct: steps.length ? (you.length / steps.length) * 100 : 0, note: steps.length ? (agentN ? `The agent does the other ${agentN}.` : "Every step needs your own account.") + (setup ? ` Setup takes ${setup}.` : "") : undefined },
      { name: "Review", text: gates.length ? gates.slice(0, 2).map((x) => x.name).join(", ") + (gates.length > 2 ? ` and ${gates.length - 2} more` : "") : "No review found in the provider's docs" },
      { name: "Wait", value: wait ?? "not published", pct: timePct(wait), tone: "amber", quiet: !wait, note: wait ? undefined : gates.length ? "The provider gives no review time." : undefined },
      { name: "Ship today", text: g.composio?.managed ? "Yes, on Composio's managed app" : "Only with your own app" },
    ],
    evidence: { official: n.official, tested: n.tested, reported: n.reported, uncertain: n.unverified },
  }
  const out = [`**${g.app}${level ? ` is ${level.toLowerCase()} to set up` : ""}.** ${g.composio?.managed ? ((g.gates ?? []).length ? "Composio has a managed app for it, so you can ship while your own app waits for approval." : "Composio has a managed app for it, so your users can connect today while you set up your own.") : "Composio has no managed app for it, so you bring your own."}`]
  const show = (b: string) => !g.chat_blocks || g.chat_blocks.includes(b) // the agent names the components the answer needs
  if (show("summary")) out.push("```guide-summary\n" + JSON.stringify(card) + "\n```")
  const list: string[] = []
  if (reason) list.push(`**Why:** ${dot(reason)}`)
  const b = g.blockers?.[0]
  if (b) list.push(`**Main blocker:** ${dot(b.blocker)}${b.fix ? ` Fix: ${dot(b.fix)}` : ""}`)
  if (list.length) out.push(list.map((x, i) => `${i + 1}. ${x}`).join("\n"))
  const short = (t: string) => (t.length > 130 ? t.slice(0, 127).replace(/\s+\S*$/, "") + "..." : t)
  // a link is shown only when it points at a page, never a bare home page, and only once
  const page = (u?: string) => { try { const x = new URL(u ?? ""); return x.pathname.replace(/\/+$/, "").length > 0 ? x : null } catch { return null } }
  const host = (u?: string) => { try { return new URL(u ?? "").hostname.replace(/^www\./, "") } catch { return "" } }
  const items = steps.map((x) => {
    const u = page(x.url); const fresh = !!u // a step on the same console page keeps its Open button
    const src = (g.sources ?? []).find((q) => x.evidence?.source_ids?.map(String).includes(String(q.id)))
    return { text: short(x.text), who: x.who ?? "you", url: fresh ? u!.href : undefined, link: fresh ? (u!.hostname.replace(/^www\./, "") + u!.pathname).replace(/\/+$/, "") : undefined, label: x.evidence?.label ?? "unverified", source: host(src?.url), doc: src?.url }
  })
  if (steps.length && show("actions")) out.push("```guide-actions\n" + JSON.stringify({ items, total: steps.length }) + "\n```")
  // the values to copy during setup, each with the page it was read on
  const vals = (g.values ?? []).map((v) => { const s = (g.sources ?? []).find((q) => v.evidence?.source_ids?.map(String).includes(String(q.id))); return { name: v.name, value: v.value, where: v.where, source: host(s?.url), doc: s?.url } })
  if (vals.length) out.push("```guide-values\n" + JSON.stringify({ items: vals }) + "\n```")
  out.push("The full guide has every step with its label and source.")
  return out.join("\n\n")
}
