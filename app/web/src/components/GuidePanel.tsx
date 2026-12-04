import { useEffect, useState } from "react"
import { BookOpen, GitCompare, History, ChevronDown, Download, ExternalLink, FileText, Link2, Maximize2, Minimize2, MoreHorizontal, X } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { toast } from "sonner"
import { DiffViewer } from "@/components/diff-viewer"
import { CommitGraph } from "@/components/commit-graph"
import { refreshGuides } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { CodeBlock } from "@/components/ui/code-block"
import { CommandTabs } from "@/components/ui/command-tabs"
import { Definition, DefinitionDetails, DefinitionList, DefinitionTerm, DefinitionName } from "@/components/ui/definition-list"
import { Step, Steps } from "@/components/ui/steps"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Scroll } from "@/components/ui/scrollbar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { AppTile, Difficulty, EvidenceLabel, Markers, Pill, Who, niceApp } from "@/components/bits"
import { span, url, type Guide } from "@/lib/api"
import { closeFile, set, useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

const code = (c: string, title?: string) => (
  <CodeBlock title={title}><pre><code>{c}</code></pre></CodeBlock>
)

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rise mt-8">
      <h2 className="t-h2 mb-3 text-foreground">{title}</h2>
      {children}
    </section>
  )
}
function Fold({ value, title, children }: { value: string; title: string; children: React.ReactNode }) {
  return (
    <AccordionItem value={value} className="rise border-b border-border">
      <AccordionTrigger className="py-4 t-h2 hover:no-underline">{title}</AccordionTrigger>
      <AccordionContent className="pb-5">{children}</AccordionContent>
    </AccordionItem>
  )
}

// In a guide's Markdown: "You do:" and "Agent does:" become the owner tag; a bare URL shows where it goes.
function MdStrong({ children }: { children?: React.ReactNode }) {
  const t = String(children ?? "")
  if (/^You do:?$/.test(t)) return <span className="mr-1 rounded-[6px] bg-[#1f1f1f] px-1.5 py-0.5 align-[1px] text-[12px] leading-4 font-medium text-white">You</span>
  if (/^Agent does:?$/.test(t)) return <span className="mr-1 rounded-[6px] bg-[#dceefb] px-1.5 py-0.5 align-[1px] text-[12px] leading-4 font-medium text-[#1f6aa3]">Agent</span>
  return <strong>{children}</strong>
}
function MdLink({ href, children }: { href?: string; children?: React.ReactNode }) {
  let text: React.ReactNode = children
  if (href && String(children ?? "") === href) { try { const u = new URL(href); text = (u.hostname.replace(/^www\./, "") + u.pathname).replace(/\/+$/, "") + " ↗" } catch { /* keep the text */ } }
  return <a href={href} target="_blank" rel="noreferrer" className="break-all text-[#1f6aa3] underline decoration-[#bcd9ee] underline-offset-2 hover:decoration-[#1f6aa3]">{text}</a>
}

export function GuideView({ guide }: { guide: Guide | null }) {
  const running = useStore((s) => s.running)
  if (!guide || !guide.app) {
    return running ? (
      <div className="space-y-3 px-6 py-8" aria-label="Loading the guide">
        <Skeleton className="h-8 w-1/2" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-2/3" /><Skeleton className="mt-6 h-24 w-full" />
      </div>
    ) : (
      <div className="px-6 py-8 text-[14px] leading-5 text-muted-foreground">
        The guide fills in here as the agent writes it. Blockers first, then requirements, steps and sources.
      </div>
    )
  }
  const s = guide.sources
  // One view for every guide: its Markdown. The structured view shows only while a run is still writing.
  const md = (guide.origin !== "agent" ? guide.uploaded_markdown : guide.markdown)?.replace(/^# .*\n+/, "")
  return (
    <div className="px-6 pb-16 pt-6">
      <div className="flex items-start gap-3">
        <AppTile name={guide.app} />
        <div className="min-w-0 flex-1">
          <h1 className="t-title truncate text-foreground">{niceApp(guide.app)}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {guide.origin === "agent" && <Difficulty level={guide.difficulty?.level} />}
            {guide.composio?.managed && <Pill>Composio-managed</Pill>}
            {guide.origin === "uploaded" && <Pill>Uploaded, not checked</Pill>}
            {guide.origin === "draft" && <Pill>Draft, not checked</Pill>}
          </div>
        </div>
      </div>
      {md ? (
        <div className="md-view mt-6 max-w-[72ch]">
          <ReactMarkdown skipHtml remarkPlugins={[remarkGfm]} components={{ pre: ({ children }) => code(String((children as any)?.props?.children ?? "").replace(/\n$/, "")), a: MdLink, strong: MdStrong }}>{md}</ReactMarkdown>
        </div>
      ) : (<>
      {guide.difficulty?.reason && <p className="mt-5 max-w-[68ch] t-body text-foreground">{guide.difficulty.reason}<Markers ev={guide.difficulty.evidence} sources={s} /></p>}
      <DefinitionList className="mt-5 [&_dd]:mt-0">
        {([["Difficulty", guide.difficulty?.level ? guide.difficulty.level[0].toUpperCase() + guide.difficulty.level.slice(1) : undefined, guide.difficulty?.evidence?.label],
          ["Setup time", span(guide.time?.setup), guide.time?.setup?.evidence?.label],
          ["Approval wait", span(guide.time?.approval), guide.time?.approval?.evidence?.label],
          ["Last checked", guide.checked_at?.slice(0, 10), undefined]] as const).map(([k, v, l]) => (
          <Definition key={k} className="flex min-h-11 items-center justify-between gap-4 py-0">
            <DefinitionTerm><DefinitionName className="font-sans text-[14px] leading-5 font-normal text-muted-foreground">{k}</DefinitionName></DefinitionTerm>
            <DefinitionDetails className="flex items-center gap-2 text-[14px] leading-5 font-semibold text-foreground">{v && <span className="tnum">{v}</span>}{(l || !v) && <EvidenceLabel label={v ? l : "unverified"} />}</DefinitionDetails>
          </Definition>
        ))}
      </DefinitionList>

      {!!guide.blockers?.length && (
        <Section title="Blockers">
          <ol className="border-t border-border">
            {guide.blockers.map((b, i) => (
              <li key={i} className="flex gap-4 border-b border-border py-4">
                <span className="w-5 shrink-0 text-[14px] leading-6 text-muted-foreground tnum">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] leading-6 font-medium text-foreground">{b.blocker}</p>
                  {b.fix && <p className="mt-1 text-[15px] leading-6 text-[#3d3d3d]"><span className="text-muted-foreground">Fix: </span>{b.fix}</p>}
                  <p className="mt-2 flex items-center gap-1.5 text-[13px] leading-[18px]"><EvidenceLabel label={b.evidence?.label} /><Markers ev={b.evidence} sources={s} /></p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}
      {!!guide.requirements?.length && (
        <Section title="Requirements">
          <Table>
            <TableHeader><TableRow><TableHead>Need</TableHead><TableHead>Why</TableHead><TableHead>Evidence</TableHead></TableRow></TableHeader>
            <TableBody>
              {guide.requirements.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="whitespace-normal align-top font-semibold text-foreground">{r.item}</TableCell>
                  <TableCell className="whitespace-normal align-top text-[#3d3d3d]">{r.why}</TableCell>
                  <TableCell className="whitespace-nowrap align-top"><EvidenceLabel label={r.evidence?.label} /><Markers ev={r.evidence} sources={s} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>
      )}
      {!!guide.steps?.length && (
        <Section title="Steps">
          <Steps>
            {guide.steps.map((st, i) => (
              <Step key={i}>
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  <div className="min-w-0 flex-1 basis-60 t-body text-foreground">
                    {st.text} <EvidenceLabel label={st.evidence?.label} className="ml-1 align-middle" />
                    <Markers ev={st.evidence} sources={s} />
                    {st.why_human && <div className="text-[14px] leading-5 text-muted-foreground">{st.why_human}</div>}
                    {st.url && <a href={st.url} target="_blank" rel="noreferrer" className="block break-all font-mono text-[12px] text-muted-foreground underline">{st.url}</a>}
                    {st.code && <div className="mt-2">{code(st.code)}</div>}
                  </div>
                  <Who who={st.who} />
                </div>
              </Step>
            ))}
          </Steps>
        </Section>
      )}
      {(guide.composio_snippet?.ts || guide.composio_snippet?.py) && (
        <Section title="Use it with Composio">
          <CommandTabs storageKey="composio-lang" commands={{ ...(guide.composio_snippet.ts ? { TypeScript: guide.composio_snippet.ts } : {}), ...(guide.composio_snippet.py ? { Python: guide.composio_snippet.py } : {}) }} />
        </Section>
      )}
      <Accordion multiple defaultValue={["sources", "unverified"]} className="mt-6 border-t border-border">
        {!!s?.length && (
          <Fold value="sources" title="Sources">
            <ol className="space-y-3">
              {s.map((x, i) => (
                <li key={String(x.id)} className="text-[14px] leading-5 text-[#3d3d3d]">
                  <span className="mr-2 font-mono text-[12px] text-muted-foreground">{i + 1}</span>{x.title}
                  <a href={x.url} target="_blank" rel="noreferrer" className="block break-all font-mono text-[12px] text-muted-foreground underline">{x.url}</a>
                  <span className="flex items-center gap-3 text-[12px] text-muted-foreground">{x.kind && <EvidenceLabel label={x.kind} />}{x.read_at && <span>Read {x.read_at.slice(0, 10)}</span>}</span>
                </li>
              ))}
            </ol>
          </Fold>
        )}
        {!!guide.unverified?.length && (
          <Fold value="unverified" title="What is unverified">
            <ul className="list-disc space-y-1.5 pl-5">
              {guide.unverified.map((u, i) => <li key={i} className="max-w-[68ch] t-body text-foreground underline decoration-dotted decoration-[#c23b0c] underline-offset-4">{u}</li>)}
            </ul>
          </Fold>
        )}
      </Accordion>
      </>)}
      <Separator className="hidden" />
    </div>
  )
}

export function FileView({ path, title }: { path: string; title: string }) {
  const [text, setText] = useState<string | null>(null)
  useEffect(() => {
    setText(null)
    fetch(url(`api/library?path=${encodeURIComponent(path)}`)).then((r) => r.text()).then(setText).catch(() => setText("Could not load this file."))
  }, [path])
  return (
    <div>
      <div className="flex h-11 items-center border-b border-border px-5 text-[15px] text-foreground">
        {title}<span className="ml-1.5 text-faint">· MD</span>
      </div>
      <div className="bg-viewer p-5">
        <div className="mx-auto min-h-[300px] max-w-[760px] rounded-sm border border-border bg-white px-8 py-8">
          {text === null ? <Skeleton className="h-40 w-full" /> : (
            <div className="md-view">
              <ReactMarkdown skipHtml remarkPlugins={[remarkGfm]} components={{ pre: ({ children }) => code(String((children as any)?.props?.children ?? "").replace(/\n$/, "")) }}>{text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Changes: the saved guide against what the last check wrote, with the decision.
function ChangesView({ guide }: { guide: Guide }) {
  const [busy, setBusy] = useState(false)
  const p = guide.proposal!
  const decide = async (action: "approve" | "keep") => {
    setBusy(true)
    try {
      const res = await fetch(url(`api/guides/${guide.slug}/proposal`), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }) })
      if (!res.ok) throw new Error()
      set({ guide: await res.json(), tab: action === "approve" ? "guide" : "history" })
      refreshGuides()
      toast(action === "approve" ? "Guide updated" : "Kept the current guide")
    } catch { toast("That did not save. Try again.") } finally { setBusy(false) }
  }
  return (
    <div className="bg-white px-6 pt-5 pb-16">
      <p className="t-body max-w-[68ch] text-foreground">The agent checked {niceApp(guide.app)} again{p.checked_at ? ` on ${p.checked_at.slice(0, 10)}` : ""}. Green lines are new, red lines go away. Nothing changes until you approve.</p>
      <div className="mt-4 flex items-center gap-2">
        <Button className="h-9 rounded-lg px-4 text-[14px]" disabled={busy} onClick={() => decide("approve")}>Approve changes</Button>
        <Button variant="secondary" className="h-9 rounded-lg px-4 text-[14px] font-normal" disabled={busy} onClick={() => decide("keep")}>Keep current</Button>
        <span className="ml-auto text-[13px] leading-[18px] tabular-nums"><span className="text-[#17663a]">+{p.added}</span> <span className="text-[#c23b0c]">-{p.removed}</span> lines</span>
      </div>
      <DiffViewer className="mt-5 text-[13px]" oldCode={guide.markdown ?? guide.uploaded_markdown ?? ""} newCode={p.markdown} oldTitle="Saved guide" newTitle="After this check" />
    </div>
  )
}

// History: every version and decision for this guide, newest first.
const ACT: Record<string, string> = { written: "Guide written by the agent", proposed: "Check found changes", approved: "Changes approved", kept: "Current guide kept" }
function HistoryView({ guide }: { guide: Guide }) {
  const rows = [...(guide.history ?? [])].reverse()
  return (
    <div className="bg-white px-6 pt-5 pb-16">
      <p className="t-body max-w-[68ch] text-foreground">What happened to this guide, newest first.</p>
      <CommitGraph className="mt-4" commits={rows.map((r, i) => ({
        hash: r.id, date: r.at, parents: rows[i + 1] ? [rows[i + 1].id] : [],
        message: ACT[r.action] + (r.added + r.removed ? ` (+${r.added}, -${r.removed} lines)` : ""),
        author: { name: r.action === "approved" || r.action === "kept" ? "You" : "Agent" },
        ...(i === 0 ? { refs: ["current"] } : {}),
      }))} />
    </div>
  )
}

export function Panel({ guide, className, onClose }: { guide: Guide | null; className?: string; onClose?: () => void }) {
  const openFiles = useStore((s) => s.openFiles)
  const tab = useStore((s) => s.tab)
  const expanded = useStore((s) => s.expanded)
  const file = openFiles.find((f) => f.path === tab)
  const link = guide?.slug ? `${location.origin}${url("g/" + guide.slug)}` : ""
  const pill = "h-8 max-w-[170px] flex-none gap-1.5 rounded-lg px-2.5 text-[14px] font-normal text-muted-foreground data-active:bg-tab data-active:text-foreground hover:bg-surface"
  return (
    <Tabs value={tab} onValueChange={(v) => set({ tab: String(v) })} className={cn("flex min-h-0 min-w-0 flex-1 flex-col gap-0 overflow-hidden bg-white", className)}>
      <div className="flex h-11 shrink-0 items-center gap-1 border-b border-border px-2">
        <TabsList className="h-full min-w-0 flex-1 justify-start gap-1 overflow-hidden bg-transparent p-0">
          <TabsTrigger value="guide" className={pill}><BookOpen className="size-4" /> Guide</TabsTrigger>
          {guide?.proposal && <TabsTrigger value="changes" className={pill}><GitCompare className="size-4" /> Changes<span className="rounded-full bg-[#fbefd3] px-1.5 text-[12px] leading-4 text-[#7a4f00] tabular-nums">{guide.proposal.added + guide.proposal.removed}</span></TabsTrigger>}
          {!!guide?.history?.length && <TabsTrigger value="history" className={pill}><History className="size-4" /> History</TabsTrigger>}
          {openFiles.map((f) => (
            <TabsTrigger key={f.path} value={f.path} className={cn(pill, "group")}>
              <FileText className="size-4" /><span className="truncate">{f.title}</span>
              <span role="button" aria-label="Close tab" className="opacity-0 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); closeFile(f.path) }}><X className="size-3.5" /></span>
            </TabsTrigger>
          ))}
        </TabsList>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8" aria-label="All tabs" />}><ChevronDown className="size-4" /></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => set({ tab: "guide" })}>Guide</DropdownMenuItem>
            {openFiles.map((f) => <DropdownMenuItem key={f.path} onClick={() => set({ tab: f.path })}>{f.title}</DropdownMenuItem>)}
          </DropdownMenuContent>
        </DropdownMenu>
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" size="icon" className="hidden size-8 min-[1100px]:inline-flex" aria-label={expanded ? "Shrink panel" : "Expand panel"} onClick={() => set({ expanded: !expanded })} />}>
            {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </TooltipTrigger>
          <TooltipContent>{expanded ? "Shrink" : "Expand"}</TooltipContent>
        </Tooltip>
        {onClose && (
          <Tooltip>
            <TooltipTrigger render={<Button variant="ghost" size="icon" className="size-8" aria-label="Close panel" onClick={onClose} />}><X className="size-4" /></TooltipTrigger>
            <TooltipContent>Close</TooltipContent>
          </Tooltip>
        )}
      </div>
      {tab === "guide" && (
        <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-5">
          <span className="min-w-0 flex-1 truncate text-[15px] text-foreground">{guide?.app ? niceApp(guide.app) : "Guide"}{guide?.app && <span className="ml-1.5 text-faint">· Guide</span>}</span>
          {link && (
            <>
              <Button variant="secondary" size="sm" className="h-8 rounded-lg bg-tab px-3 text-[14px] font-normal" onClick={() => { navigator.clipboard?.writeText(link); toast("Link copied") }}><Link2 className="size-4" /> Copy link</Button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8" aria-label="More" />}><MoreHorizontal className="size-4" /></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem render={<a href={url(`g/${guide!.slug}.md`)} download />} nativeButton={false}><Download className="size-4" /> Download .md</DropdownMenuItem>
                  <DropdownMenuItem render={<a href={link} target="_blank" rel="noreferrer" />} nativeButton={false}><ExternalLink className="size-4" /> Open share page</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      )}
      <Scroll className="min-h-0 min-w-0 flex-1 bg-viewer">
        {tab === "changes" && guide?.proposal ? <ChangesView guide={guide} />
          : tab === "history" && guide?.history?.length ? <HistoryView guide={guide} />
          : file ? <FileView path={file.path} title={file.title} />
          : <div className="bg-white"><GuideView guide={guide} /></div>}
      </Scroll>
    </Tabs>
  )
}
