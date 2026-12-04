import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ListFilter, MoreHorizontal, Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { niceApp } from "@/components/bits"
import { PageHeader } from "@/components/Shell"
import { url } from "@/lib/api"
import { refreshGuides, useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

// Card colours by difficulty: preview ground, border, footer.
export const TINT: Record<string, { bg: string; edge: string; foot: string }> = {
  easy: { bg: "#dcefe3", edge: "#bcd9c6", foot: "#f8fcf9" },
  medium: { bg: "#fbefd3", edge: "#ead9ae", foot: "#fffcf5" },
  hard: { bg: "#f8dcd8", edge: "#ecbdb6", foot: "#fff8f7" },
  uploaded: { bg: "#ececec", edge: "#d9d9d9", foot: "#fafafa" },
  draft: { bg: "#e6e1f7", edge: "#cfc7ec", foot: "#faf9fe" }, // lavender = draft, not checked yet
}

const RANK: Record<string, number> = { easy: 1, medium: 2, hard: 3, "approval-gated": 4, "partner-only": 5 }
const weeks = (t?: string) => { const m = t?.match(/(\d+)\s*(?:to|-)?\s*(\d+)?\s*(day|week|month)/i); if (!m) return 0; const n = +(m[2] ?? m[1]); return n * (/month/i.test(m[3]) ? 4.3 : /week/i.test(m[3]) ? 1 : 1 / 7) }

export default function Guides() {
  const guides = useStore((s) => s.guides)
  const nav = useNavigate()
  const [q, setQ] = useState("")
  const [tab, setTab] = useState<"all" | "checked" | "draft" | "managed" | "byo">("all")
  const [finding, setFinding] = useState(false)
  const [sort, setSort] = useState("newest")
  const [drag, setDrag] = useState(false)
  const [dlg, setDlg] = useState(false)
  const [paste, setPaste] = useState("")
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(true)
  const file = useRef<HTMLInputElement>(null)
  const search = useRef<HTMLInputElement>(null)
  useEffect(() => { refreshGuides().then(() => setLoading(false)) }, [])
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setFinding(true); setTimeout(() => search.current?.focus(), 0) } }
    addEventListener("keydown", f); return () => removeEventListener("keydown", f)
  }, [])

  async function post(markdown: string, app: string) {
    const r = await fetch(url("api/guides/upload"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ markdown, app }) })
    if (!r.ok) return toast("Upload failed")
    toast("Guide added")
    setDlg(false); setPaste(""); setName("")
    refreshGuides()
  }
  async function upload(f?: File | null) {
    if (!f) return
    if (!/\.md$/i.test(f.name)) return toast("Only .md files")
    await post(await f.text(), f.name.replace(/\.md$/i, ""))
  }
  const list = guides
    .filter((g) => `${g.app} ${g.blocker ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    .filter((g) => tab === "all" || (tab === "checked" ? g.origin === "agent" : tab === "draft" ? g.origin !== "agent" : tab === "managed" ? g.managed === true : g.managed === false))
    .sort((a, b) => sort === "hardest" ? (RANK[(b.difficulty ?? "").toLowerCase()] ?? 0) - (RANK[(a.difficulty ?? "").toLowerCase()] ?? 0)
      : sort === "wait" ? weeks(b.approval) - weeks(a.approval)
      : Number(b.origin === "agent") - Number(a.origin === "agent") || (b.origin === "agent" ? (b.checked_at ?? "").localeCompare(a.checked_at ?? "") : a.app.localeCompare(b.app)))

  return (
    <div className="flex min-h-0 flex-1 flex-col" onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]) }}>
      <PageHeader />
      <div className={cn("min-h-0 flex-1 overflow-y-auto px-6 pb-12 pt-6 sm:px-10", drag && "bg-surface")}>
        <div className="mx-auto max-w-[1100px]">
          <h1 className="t-title">Guides</h1>
          <div className="mt-5 flex flex-wrap items-center gap-1">
            {([["all", "All"], ["managed", "Composio-managed"], ["byo", "Bring your own"]] as const).map(([k, name]) => (
              <button key={k} onClick={() => setTab(k)} className={cn("h-8 rounded-lg px-3 text-[14px] leading-5 transition-colors", tab === k ? "bg-tab font-medium text-foreground" : "text-foreground hover:bg-surface")}>{name}</button>
            ))}
            <div className="ml-auto flex items-center gap-1">
              {(finding || q) && (
                <label className="flex h-8 w-[220px] items-center gap-2 rounded-lg bg-tab px-2.5">
                  <input ref={search} autoFocus value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => !q && setFinding(false)} placeholder="Search guides" aria-label="Search guides" className="min-w-0 flex-1 bg-transparent text-[14px] leading-5 outline-none placeholder:text-faint" />
                  <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
                </label>
              )}
              <Button variant="ghost" size="icon" className="size-8 rounded-lg" aria-label="Search guides" onClick={() => setFinding(true)}><Search className="size-[18px]" strokeWidth={1.75} /></Button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 rounded-lg" aria-label="Sort" />}><ListFilter className="size-[18px]" strokeWidth={1.75} /></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {([["newest", "Newest"], ["hardest", "Hardest"], ["wait", "Longest wait"]] as const).map(([k, name]) => (
                    <DropdownMenuItem key={k} onClick={() => setSort(k)} className={sort === k ? "font-medium" : ""}>{name}</DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="ghost" size="icon" className="size-8 rounded-lg" aria-label="Add a .md guide" onClick={() => setDlg(true)}><Plus className="size-[18px]" strokeWidth={1.75} /></Button>
            </div>
          </div>
          {drag && <p className="mt-3 text-[14px] text-muted-foreground">Drop a .md file to add it.</p>}
          {loading ? (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[240px] rounded-[14px]" />)}</div>
          ) : list.length === 0 ? (
            <div className="mt-16 text-center text-[15px] text-muted-foreground">
              {guides.length ? "No guide matches." : "No guides yet."}
              <div><Button className="mt-3 h-9 rounded-[10px] px-4" onClick={() => nav("/run")}>New run</Button></div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((g) => {
                const plain = g.origin !== "agent" // uploaded or draft: a Markdown guide the agent has not checked
                const c = TINT[g.origin === "draft" ? "draft" : plain ? "uploaded" : (g.difficulty ?? "").toLowerCase()] ?? TINT.uploaded
                const meta = g.origin === "draft" ? ["Draft", "not checked"] : g.origin === "uploaded" ? ["Uploaded", g.checked_at?.slice(0, 10)] : [g.difficulty ? g.difficulty[0].toUpperCase() + g.difficulty.slice(1).replace(/-/g, " ") : null, g.approval && g.approval !== "Unverified" ? `${g.approval} wait` : "Wait unverified"]
                return (
                  <div key={g.slug} role="link" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && nav(`/guides/${g.slug}`)} onClick={() => nav(`/guides/${g.slug}`)} className="group/card cursor-pointer overflow-hidden rounded-[14px] border outline-offset-2 transition-shadow hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]" style={{ borderColor: c.edge, background: c.foot }}>
                    <div className="relative h-[176px] overflow-hidden border-b px-[13%] pt-8" style={{ background: c.bg, borderColor: c.edge }}>
                      <div aria-hidden className="absolute inset-x-[15%] top-6 h-full rotate-[1.5deg] rounded-t-[10px] border border-[#e0e0e0] bg-[#f6f6f6]" />
                      <div className="relative h-full rounded-t-[10px] border border-b-0 border-[#e0e0e0] bg-white px-5 pt-5 transition-transform duration-200 group-hover/card:-translate-y-1">
                        <p className="text-[15px] leading-5 font-semibold text-foreground">{niceApp(g.app)}: OAuth app setup</p>
                        <p className="mt-2 line-clamp-4 text-[13px] leading-[18px] text-muted-foreground ">{g.origin === "draft" ? g.blocker || "Draft from reference docs. Not checked by the agent yet." : g.origin === "uploaded" ? "Added by a user, not checked." : g.blocker || "No blocker listed."}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] leading-6 text-foreground">{niceApp(g.app)}</p>
                        <p className="truncate text-[13px] leading-[18px] text-muted-foreground tnum">{meta.filter(Boolean).join(" · ")}</p>
                      </div>
                      {g.managed && <span className="shrink-0 text-[12px] leading-4 text-muted-foreground">Managed</span>}
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="-mr-1.5 size-8 rounded-lg" aria-label="More" onClick={(e) => e.stopPropagation()} />}><MoreHorizontal className="size-4" /></DropdownMenuTrigger>
                        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                          {plain && <DropdownMenuItem onClick={() => nav(`/run?app=${encodeURIComponent(g.app)}`)}>Check with the agent</DropdownMenuItem>}
                          <DropdownMenuItem onClick={() => { navigator.clipboard?.writeText(`${location.origin}${url("g/" + g.slug)}`); toast("Link copied") }}>Copy link</DropdownMenuItem>
                          <DropdownMenuItem render={<a href={url(`g/${g.slug}.md`)} download />} nativeButton={false}>Download .md</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
      <input ref={file} type="file" accept=".md,text/markdown,text/plain" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = "" }} />
      <Dialog open={dlg} onOpenChange={setDlg}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>Add a guide</DialogTitle>
            <DialogDescription>Upload a .md file or paste it. It shows as added by a user, not checked.</DialogDescription>
          </DialogHeader>
          <Button variant="outline" className="h-10 justify-start rounded-lg" onClick={() => file.current?.click()}>Choose a .md file</Button>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="App name" aria-label="App name" className="h-10 rounded-lg border border-border px-3 text-[15px] outline-none focus:border-[#bdbdbd]" />
          <Textarea value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="Or paste markdown here" className="min-h-32 rounded-lg" />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDlg(false)}>Cancel</Button>
            <Button disabled={!paste.trim()} onClick={() => post(paste, name || "Untitled")}>Add guide</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
