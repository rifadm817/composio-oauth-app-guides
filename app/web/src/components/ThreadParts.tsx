import { useEffect, useMemo, useState } from "react"
import { useAuiState, type ToolCallMessagePart } from "@assistant-ui/react"
import { BookOpen, FileSearch, FileText, Globe, MousePointerClick, Search, type LucideIcon } from "lucide-react"
import { DotMatrix } from "@/components/ui/dot-matrix"
import { NumberRoll } from "@/components/ui/number-roll"
import { ToolTimeline, type TimelineStep } from "@/components/assistant-ui/elements/tool-timeline"
import { ThinkingIndicator } from "@/components/assistant-ui/elements/thinking-indicator"
import { File } from "@/components/assistant-ui/elements/file"
import { type LibFile } from "@/lib/api"
import { openFile, openGuide, set, useStore } from "@/lib/store"

// Wiring only: these feed our run steps into the registry Tool timeline, Thinking indicator and File parts.
type Info = { verb: string; chip: string; icon: LucideIcon; href?: string; file?: LibFile; live: string }
const dom = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, "") } catch { return u } }
const stem = (path: string) => (path.split("/").pop() ?? path).replace(/\.md$/i, "").replace(/[-_]/g, " ")

function describe(p: ToolCallMessagePart, files: LibFile[]): Info {
  const a = (p.args ?? {}) as Record<string, any>
  const name = (p.toolName ?? "").toLowerCase()
  if (name.includes("fetch")) { const u = String(a.url ?? ""); return { verb: "Read", chip: dom(u), icon: Globe, href: u, live: `Reading ${dom(u)}` } }
  if (name.includes("console")) { const u = String(a.url ?? ""); return { verb: "Tried", chip: u.replace(/^https?:\/\//, ""), icon: MousePointerClick, href: u, live: "Trying the developer console" } }
  if (name === "search_web" || name === "search") { const q = String(a.query ?? ""); return { verb: "Searched the web", chip: q, icon: Search, live: "Searching the web" } }
  if (name === "read_file") {
    const path = String(a.path ?? "")
    const f = files.find((x) => x.path === path || path.endsWith(x.path) || x.path.endsWith(path))
    const file = { path: f?.path ?? path, title: f?.title ?? stem(path) }
    return { verb: "Read", chip: file.title, icon: FileText, file, live: `Reading ${file.title}` }
  }
  const q = String(a.query ?? a.pattern ?? a.command ?? "")
  return { verb: "Searched", chip: q, icon: FileSearch, live: "Searching the docs" }
}

function useCalls() {
  const parts = useAuiState((s) => s.message.parts)
  const calls = useMemo(() => parts.filter((p) => p.type === "tool-call") as unknown as ToolCallMessagePart[], [parts])
  const firstIdx = useMemo(() => parts.findIndex((p) => p.type === "tool-call"), [parts])
  return { calls, firstIdx }
}

export function ToolGroup({ group }: { group: { indices: readonly number[] } }) {
  const { calls, firstIdx } = useCalls()
  const streaming = useAuiState((s) => s.message.status?.type === "running")
  const files = useStore((s) => s.files)
  const startedAt = useStore((s) => s.startedAt)
  const endedAt = useStore((s) => s.endedAt)
  const [open, setOpen] = useState(false)
  const [, tick] = useState(0)
  useEffect(() => { if (!streaming) return; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t) }, [streaming])
  if (!calls.length || !group.indices.includes(firstIdx)) return null
  const infos = calls.map((c) => describe(c, files))
  const steps: TimelineStep[] = infos.map((x, i) => ({
    id: calls[i].toolCallId, verb: x.verb, chip: x.chip, icon: x.icon, href: x.href,
    onSelect: x.file ? () => openFile(x.file!) : undefined,
  }))
  const secs = Math.max(1, Math.round(((endedAt || Date.now()) - startedAt) / 1000))
  const cnt = (v: string, w: string, irregular?: string) => {
    const c = infos.filter((x) => x.verb === v).length
    return c ? <span key={v}>{v.toLowerCase()} <NumberRoll value={c} /> {c === 1 ? w : irregular ?? w + "s"}</span> : null
  }
  const bits = [cnt("Searched", "term"), cnt("Read", "source"), cnt("Searched the web", "query", "queries"), infos.some((x) => x.verb === "Tried") ? <span key="t">tried the console</span> : null].filter(Boolean)
  const resting = (
    <span className="tabular-nums">
      {bits.map((b, i) => <span key={i}>{i === 0 ? <span className="capitalize-first inline-block">{b}</span> : <>, {b}</>}</span>)} · <NumberRoll value={secs} /> s
    </span>
  )
  return (
    <div className="my-2 flex items-start gap-2.5">
      <DotMatrix state={streaming ? "loading" : "idle"} className="mt-1 size-4 shrink-0 text-[#5e5e5e]" />
      <ToolTimeline steps={steps} visibleSteps={steps.length} streaming={streaming} open={open} onOpenChange={setOpen} restingLabel={resting} activeLabel={infos[infos.length - 1].live} stats={[]} className="max-w-none flex-1" />
    </div>
  )
}

export function Indicator() {
  const { calls } = useCalls()
  const files = useStore((s) => s.files)
  const startedAt = useStore((s) => s.startedAt)
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t) }, [])
  if (calls.length) return null // the steps header already says what is happening
  const pending = [...calls].reverse().find((p) => p.result === undefined)
  const label = pending ? describe(pending, files).live : "Thinking"
  const secs = Math.max(0, Math.round((Date.now() - startedAt) / 1000))
  return <ThinkingIndicator className="my-2 min-w-0 [&>span:nth-child(2)]:max-w-[60ch]" label={label} elapsed={`${secs} s`} />
}

// File parts: the guide card and the source files. Click opens the right panel; nothing downloads.
export function ResultFile(part: { data?: string; mimeType?: string; filename?: string }) {
  const files = useStore((s) => s.files)
  const guide = useStore((s) => s.guide)
  const all = useStore((s) => s.allFiles)
  const isGuide = part.mimeType === "application/x-guide"
  const idx = files.findIndex((f) => f.path === part.data)
  if (!isGuide && !all && idx > 3) return idx === 4 ? (
    <button onClick={() => set({ allFiles: true })} className="mt-2 h-8 rounded-lg bg-tab px-3 text-[14px] leading-5 font-medium text-foreground">+{files.length - 4} more</button>
  ) : null
  const level = guide?.difficulty?.level
  const sub = isGuide ? (guide?.origin === "draft" ? "Guide · Draft, not checked" : guide?.origin === "uploaded" ? "Guide · Uploaded" : `Guide${level ? ` · ${level[0].toUpperCase()}${level.slice(1)}` : ""}`) : "Document · MD"
  const click = () => (isGuide ? openGuide() : openFile({ path: part.data ?? "", title: part.filename ?? "" }))
  return (
    <button onClick={click} className="rise mt-2 block w-full max-w-[560px] text-left">
      <File.Root variant="muted" size="lg" className="w-full rounded-xl bg-surface hover:bg-card-hover">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg" style={isGuide ? { background: "#e8f3ec", color: "#17663a" } : { background: "#f3e0e0", color: "#a8323a" }}>
          {isGuide ? <BookOpen className="size-5" /> : <FileText className="size-5" />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <File.Name className="flex-none text-[15px] leading-6 font-medium">{part.filename}</File.Name>
          <span className="text-[13px] leading-[18px] text-muted-foreground">{sub}</span>
        </span>
      </File.Root>
    </button>
  )
}
