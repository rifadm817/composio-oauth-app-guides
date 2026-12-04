import type { ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { openGuide } from "@/lib/store"

// Chat blocks: a fenced block in a message whose language names a component and whose body is JSON.
// The chat Markdown maps the language to the component (BLOCKS, used in thread.aui.tsx).
//   guide-summary   how hard, how long        guide-actions   what to do next, and whose step it is
//   guide-values    what to type or copy during setup
function parse<T>(code: string): T | null { try { return JSON.parse(code) as T } catch { return null } } // null while streaming
const Ground = ({ children, label }: { children: ReactNode; label: string }) => (
  <div data-slot="chat-block" role="group" aria-label={label} className="my-4 flex w-full max-w-[640px] flex-col gap-2.5 rounded-[24px] bg-[#f5f5f5] p-2.5">{children}</div>
)
const card = "rounded-[18px] bg-white px-5 py-4"
const eyebrow = "pb-1 text-[13px] leading-[18px] text-[#8a8a8a]"
function useRise() {
  const still = useReducedMotion()
  return (i: number) => (still ? {} : { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35, delay: 0.1 + i * 0.08 } })
}

// ---- guide-summary ----
const SEG = [["official", "official", "#1f1f1f"], ["tested", "tested", "#17663a"], ["reported", "reported", "#a3a3a3"], ["uncertain", "unconfirmed", "#e8a58c"]] as const
export type SummaryRow = { name: string; value?: string; pct?: number; tone?: "grey" | "amber"; text?: string; note?: string; quiet?: boolean }
export type SummaryData = { app: string; rows: SummaryRow[]; evidence: { official: number; tested: number; reported: number; uncertain: number } }
export function GuideSummary({ code }: { code: string }) {
  const still = useReducedMotion()
  const d = parse<SummaryData>(code)
  if (!d?.rows) return null
  const e = d.evidence ?? { official: 0, tested: 0, reported: 0, uncertain: 0 }
  const total = e.official + e.tested + e.reported + e.uncertain
  const grow = (pct: number, i: number) => ({ initial: { width: still ? `${pct}%` : "0%" }, animate: { width: `${pct}%` }, transition: { duration: 0.6, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] as const } })
  return (
    <Ground label={`${d.app} summary`}>
      <div className={`${card} space-y-3`}>
        {d.rows.map((r, i) => {
          const amber = r.tone === "amber"
          const cols = "grid grid-cols-[92px_minmax(0,1fr)_auto] items-center gap-x-4 text-[15px] leading-6"
          if (r.text !== undefined) return (
            <div key={r.name} className={cols}>
              <span className="text-[#5c5c5c]">{r.name}</span>
              <span className="col-span-2 text-[#3d3d3d]">{r.text}</span>
            </div>
          )
          const none = (r.pct ?? 0) <= 0
          return (
            <div key={r.name} className={cols}>
              <span className="text-[#5c5c5c]">{r.name}</span>
              <span className={`relative block h-2.5 overflow-hidden rounded-full ${none ? "border border-dashed border-[#d6d6d6]" : "bg-[#f1f1f1]"}`}>
                {!none && <motion.span className="absolute inset-y-0 left-0 rounded-full" style={{ background: amber ? "#f0c869" : "#bdbdbd" }} {...grow(Math.max(8, Math.min(100, r.pct ?? 0)), i)} />}
              </span>
              <span className="min-w-[104px] text-right tabular-nums" style={{ color: r.quiet ? "#8a8a8a" : amber ? "#7a4f00" : "#3d3d3d" }}>{r.value}</span>
              {r.note && <span className="col-span-2 col-start-2 -mt-0.5 text-[13px] leading-[18px] text-[#8a8a8a]">{r.note}</span>}
            </div>
          )
        })}
      </div>
      <div className={`${card} grid grid-cols-[92px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3.5 text-[15px] leading-6`}>
        <span className="text-[#5c5c5c]">Evidence</span>
        <span className="flex h-2.5 gap-[3px]" role="img" aria-label={`${e.official} official, ${e.tested} tested, ${e.reported} reported, ${e.uncertain} unconfirmed`}>
          {SEG.map(([k, , colour], i) => e[k] > 0 && (
            <motion.span key={k} className="block h-full min-w-1.5 rounded-full" style={{ background: colour, flexBasis: 0 }} initial={{ flexGrow: still ? e[k] : 0 }} animate={{ flexGrow: e[k] }} transition={{ duration: 0.6, delay: 0.45 + i * 0.08, ease: [0.22, 1, 0.36, 1] }} />
          ))}
        </span>
        <span className="min-w-[104px] text-right tabular-nums text-[#3d3d3d]">{total} claims</span>
        <span className="col-span-2 col-start-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] leading-[18px] text-[#6b6b6b] tabular-nums">
          {SEG.map(([k, name, colour]) => e[k] > 0 && (
            <span key={k} className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: colour }} />{e[k]} {name}</span>
          ))}
        </span>
      </div>
    </Ground>
  )
}

// ---- guide-actions ----
export type ActionsData = { items: { text: string; who: "you" | "agent"; url?: string; link?: string; doc?: string; label?: string; source?: string }[]; total: number }
const PROOF: Record<string, [string, string]> = { official: ["Official", "#5c5c5c"], tested: ["Tested", "#17663a"], reported: ["Reported", "#7a4f00"], unverified: ["Unverified", "#c23b0c"], draft: ["Draft, not checked", "#8a8a8a"], saved: ["From the saved guide", "#5c5c5c"] }
export function GuideActions({ code }: { code: string }) {
  const rise = useRise()
  const d = parse<ActionsData>(code)
  if (!d?.items?.length) return null
  const shown = d.items.slice(0, 20) // every step, up to 20
  const rest = Math.max(d.total, d.items.length) - shown.length
  return (
    <Ground label="Do next">
      <ol className={`${card} py-2`}>
        {shown.map((s, i) => {
          const [name, color] = PROOF[s.label ?? "unverified"] ?? PROOF.unverified
          return (
            <motion.li key={i} className="flex items-start gap-3 border-b border-[#f0f0f0] py-3 last:border-0" {...rise(i)}>
              <span className="w-4 shrink-0 text-[15px] leading-[22px] text-[#8a8a8a] tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-[22px] text-[#3d3d3d]">{s.text}</span>
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-[18px]">
                  <span style={{ color }}>{name}</span>
                  {s.source && s.label !== "unverified" && <span className="text-[#8a8a8a]">from {s.source}</span>}
                </span>
              </span>
              {(s.url || s.doc) && <a href={s.url ?? s.doc} target="_blank" rel="noreferrer" title={s.url ? s.link : "The page this step was read from"} className="mt-0.5 shrink-0 rounded-full border border-[#e0e0e0] px-2.5 py-0.5 text-[13px] leading-5 text-foreground no-underline transition-colors hover:bg-[#f5f5f5]">{s.url ? "Open" : "Docs"}</a>}
              <span className={`mt-0.5 shrink-0 rounded-[6px] px-1.5 py-0.5 text-[12px] leading-4 font-medium ${s.who === "agent" ? "bg-[#dceefb] text-[#1f6aa3]" : "bg-[#1f1f1f] text-white"}`}>{s.who === "agent" ? "Agent" : "You"}</span>
            </motion.li>
          )
        })}
      </ol>
      {rest > 0 && (
        <button type="button" className="mx-3 mb-1 self-start rounded-lg px-2 py-1 text-[13px] leading-[18px] text-[#5c5c5c] transition-colors hover:bg-white hover:text-foreground" onClick={() => openGuide()}>
          +{rest} more steps: open the guide
        </button>
      )}
    </Ground>
  )
}

// ---- guide-values ----
export type ValuesData = { items: { name: string; value: string; where?: string; source?: string; doc?: string }[] }
function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500) } catch { /* clipboard blocked */ } }
  return (
    <button type="button" onClick={copy} aria-label={done ? "Copied" : "Copy"} title="Copy" className="grid size-7 shrink-0 place-items-center rounded-md text-[#8a8a8a] transition-colors hover:bg-[#ececec] hover:text-foreground">
      {done ? <Check className="size-3.5 text-[#17663a]" /> : <Copy className="size-3.5" />}
    </button>
  )
}
// A list is shown as chips: comma separated, or space separated tokens that all look like scope names (each has : . _ or /).
const parts = (v: string) => {
  const t = v.trim()
  if (/^https?:\/\/\S+$/.test(t)) return [t]
  if (t.includes(",")) return t.split(",").map((x) => x.trim()).filter(Boolean)
  const words = t.split(/\s+/)
  return words.length > 1 && words.every((x) => /[:._\/]/.test(x)) ? words : [t]
}
function Chip({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return (
    <button type="button" title="Copy" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1200) } catch { /* clipboard blocked */ } }}
      className="rounded-md bg-[#f5f5f5] px-2 py-1 font-mono text-[13px] leading-5 text-foreground transition-colors hover:bg-[#ececec]">{done ? "Copied" : text}</button>
  )
}
export function GuideValues({ code }: { code: string }) {
  const rise = useRise()
  const d = parse<ValuesData>(code)
  if (!d?.items?.length) return null
  return (
    <Ground label="Values to enter">
      <div className={`${card} py-2`}>
        <p className={`${eyebrow} pt-2`}>Values to enter</p>
        {d.items.map((v, i) => (
          <motion.div key={i} className="border-b border-[#f0f0f0] py-3 last:border-0" {...rise(i)}>
            <div className="flex items-baseline justify-between gap-3 text-[13px] leading-[18px]">
              <span className="text-[#3d3d3d]">{v.name}</span>
              {v.where && <span className="truncate text-[#8a8a8a]">{v.where}</span>}
            </div>
            {/* a list (scopes, fields) is one chip per item, each copied on its own; a single value is one line */}
            {parts(v.value).length > 1 ? (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {parts(v.value).map((x) => <Chip key={x} text={x} />)}
                <CopyButton text={v.value} />
              </div>
            ) : (
              <div className="mt-1.5 flex items-center gap-1 rounded-lg bg-[#f5f5f5] py-1 pr-1 pl-2.5">
                <code className="min-w-0 flex-1 font-mono text-[13px] leading-5 break-all text-foreground">{v.value}</code>
                <CopyButton text={v.value} />
              </div>
            )}
            {v.source && <a href={v.doc} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[12px] leading-4 text-[#8a8a8a] no-underline hover:text-foreground">from {v.source}</a>}
          </motion.div>
        ))}
      </div>
    </Ground>
  )
}

// ---- guide-review: the approval path, gate by gate, then the wait and what is limited meanwhile ----
export type ReviewData = { gates: { name: string; for?: string; recurs?: string }[]; wait?: string; pct?: number; limits: string[] }
export function GuideReview({ code }: { code: string }) {
  const rise = useRise()
  const d = parse<ReviewData>(code)
  if (!d) return null
  return (
    <Ground label="Review path">
      <div className={card}>
        <p className={eyebrow}>Review path</p>
        {d.gates.length === 0 && <p className="py-2 text-[15px] leading-6 text-[#3d3d3d]">No review found in the provider's docs.</p>}
        <ol className="mt-1">
          {d.gates.map((g, i) => (
            <motion.li key={i} className="relative flex gap-3 pb-4 last:pb-1" {...rise(i)}>
              {i < d.gates.length - 1 && <span className="absolute top-5 bottom-0 left-[9px] w-px bg-[#e4e4e4]" />}
              <span className="mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full border border-[#d6d6d6] bg-white text-[11px] leading-none text-[#5c5c5c] tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-[22px] text-[#1f1f1f]">{g.name}</span>
                {g.for && <span className="block text-[13px] leading-[18px] text-[#8a8a8a]">{g.for}</span>}
                {g.recurs && <span className="mt-1 inline-block rounded-[6px] bg-[#fdf3d7] px-1.5 py-0.5 text-[12px] leading-4 text-[#7a4f00]">Repeats {g.recurs}</span>}
              </span>
            </motion.li>
          ))}
        </ol>
      </div>
      <div className={`${card} grid grid-cols-[92px_minmax(0,1fr)_auto] items-center gap-x-4 py-3.5 text-[15px] leading-6`}>
        <span className="text-[#5c5c5c]">Wait</span>
        <span className={`relative block h-2.5 overflow-hidden rounded-full ${d.wait ? "bg-[#f1f1f1]" : "border border-dashed border-[#d6d6d6]"}`}>
          {d.wait && <span className="absolute inset-y-0 left-0 rounded-full bg-[#f0c869]" style={{ width: `${Math.max(8, Math.min(100, d.pct ?? 50))}%` }} />}
        </span>
        <span className="min-w-[104px] text-right tabular-nums" style={{ color: d.wait ? "#7a4f00" : "#8a8a8a" }}>{d.wait ?? "not published"}</span>
      </div>
      {d.limits.length > 0 && (
        <div className="px-4 pt-1 pb-2 text-[13px] leading-[19px] text-[#5c5c5c]">
          <span className="text-[#1f1f1f]">While you wait: </span>{d.limits.join(" ")}
        </div>
      )}
    </Ground>
  )
}

// ---- guide-blockers: what gets an app rejected or stuck, and the fix ----
export type BlockersData = { items: { blocker: string; fix?: string; label?: string }[] }
export function GuideBlockers({ code }: { code: string }) {
  const rise = useRise()
  const d = parse<BlockersData>(code)
  if (!d?.items?.length) return null
  return (
    <Ground label="What gets rejected">
      <div className={`${card} py-2`}>
        <p className={`${eyebrow} pt-2`}>What blocks approval</p>
        {d.items.map((b, i) => {
          const [name, color] = PROOF[b.label ?? "unverified"] ?? PROOF.unverified
          return (
            <motion.div key={i} className="border-b border-[#f0f0f0] py-3 last:border-0" {...rise(i)}>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[15px] leading-[22px] text-[#1f1f1f]">{b.blocker}</span>
                <span className="mt-0.5 shrink-0 text-[12px] leading-4" style={{ color }}>{name}</span>
              </div>
              {b.fix && <p className="mt-1.5 rounded-lg bg-[#f3f8f4] px-2.5 py-1.5 text-[13px] leading-[19px] text-[#2f4a39]"><span className="font-medium text-[#17663a]">Fix </span>{b.fix}</p>}
            </motion.div>
          )
        })}
      </div>
    </Ground>
  )
}

// ---- guide-routes: Composio's managed app against your own app ----
export type RoutesData = { managed: boolean; rows: { name: string; managed: string; own: string }[] }
export function GuideRoutes({ code }: { code: string }) {
  const d = parse<RoutesData>(code)
  if (!d?.rows?.length) return null
  const col = (title: string, tag: string, on: boolean, pick: "managed" | "own") => (
    <div className={`${card} flex-1 ${on ? "" : "opacity-60"}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[15px] leading-6 font-medium text-[#1f1f1f]">{title}</span>
        <span className={`shrink-0 whitespace-nowrap rounded-[6px] px-1.5 py-0.5 text-[12px] leading-4 font-medium ${pick === "managed" && on ? "bg-[#e3f3e8] text-[#17663a]" : "bg-[#f1f1f1] text-[#5c5c5c]"}`}>{tag}</span>
      </div>
      {on ? (
        <dl className="mt-3 space-y-2.5">
          {d.rows.map((r) => (
            <div key={r.name}>
              <dt className="text-[12px] leading-4 text-[#8a8a8a]">{r.name}</dt>
              <dd className="text-[14px] leading-5 text-[#3d3d3d]">{r[pick]}</dd>
            </div>
          ))}
        </dl>
      ) : <p className="mt-3 text-[14px] leading-5 text-[#5c5c5c]">Not available for this app. Your own app is the only route.</p>}
    </div>
  )
  return (
    <Ground label="Two routes">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        {col("Composio's managed app", d.managed ? "Ready today" : "Not offered", d.managed, "managed")}
        {col("Your own app", "Needs setup", true, "own")}
      </div>
    </Ground>
  )
}

const block = (C: (p: { code: string }) => ReactNode) => ({ CodeHeader: () => null, SyntaxHighlighter: ({ code }: { code: string }) => <C code={code} /> })
export const BLOCKS = { "guide-summary": block(GuideSummary), "guide-actions": block(GuideActions), "guide-values": block(GuideValues), "guide-review": block(GuideReview), "guide-blockers": block(GuideBlockers), "guide-routes": block(GuideRoutes) }
