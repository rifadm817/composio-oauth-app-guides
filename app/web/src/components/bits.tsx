import { Bot, CircleCheck, CircleDashed, Hand, Landmark, MessageSquare } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { Evidence, Label, Source } from "@/lib/api"
import { cn } from "@/lib/utils"

export const LABELS: Record<Label, { name: string; Icon: typeof Landmark; color: string; line: string }> = {
  official: { name: "Official", Icon: Landmark, color: "#18212f", line: "The provider's own docs say so." },
  reported: { name: "Reported", Icon: MessageSquare, color: "#7a4f00", line: "Developers report it, outside the provider's docs." },
  tested: { name: "Tested", Icon: CircleCheck, color: "#17663a", line: "The agent did it and saw the result." },
  unverified: { name: "Unverified", Icon: CircleDashed, color: "#c23b0c", line: "The agent found no source, so the guide gives no figure." },
}

export function normLabel(l?: string): Label {
  const k = (l ?? "unverified").toLowerCase()
  return (k in LABELS ? k : "unverified") as Label
}

export function EvidenceLabel({ label, className, iconOnly }: { label?: string; className?: string; iconOnly?: boolean }) {
  const L = LABELS[normLabel(label)]
  return (
    <span className={cn("inline-flex items-center gap-1 text-[13px] leading-[18px] font-medium", className)} style={{ color: L.color }}>
      <L.Icon className="size-3.5" aria-hidden />
      {!iconOnly && L.name}
    </span>
  )
}

export function Markers({ ev, sources }: { ev?: Evidence; sources?: Source[] }) {
  const ids = ev?.source_ids ?? []
  if (!ids.length) return null
  return (
    <span className="ml-1 inline-flex gap-0.5 align-baseline">
      {ids.map((id) => {
        const at = sources?.findIndex((x) => String(x.id) === String(id)) ?? -1
        const s = at >= 0 ? sources![at] : undefined
        return (
          <Popover key={String(id)}>
            <PopoverTrigger className="inline-flex h-4 min-w-4 -translate-y-[2px] cursor-pointer items-center justify-center rounded-[5px] bg-foreground/[0.06] px-1 align-middle font-mono text-[10px] font-medium text-muted-foreground hover:text-foreground">{at >= 0 ? at + 1 : "?"}</PopoverTrigger>
            <PopoverContent className="w-80 gap-1.5 p-3 text-[13px] leading-[18px]">
              {s ? (
                <>
                  <div className="font-semibold text-foreground">{s.title}</div>
                  <a href={s.url} target="_blank" rel="noreferrer" className="break-all font-mono text-[11px] text-muted-foreground underline">{s.url}</a>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <EvidenceLabel label={ev?.label} />
                    {s.read_at && <span>Read {s.read_at.slice(0, 10)}</span>}
                  </div>
                  {ev?.quote && <div className="border-l-2 border-border pl-2 text-[#3d3d3d]">{ev.quote}</div>}
                </>
              ) : (
                "Source not listed"
              )}
            </PopoverContent>
          </Popover>
        )
      })}
    </span>
  )
}

const DIFF: Record<string, [string, string]> = {
  easy: ["#17663a", "#e8f3ec"],
  medium: ["#7a4f00", "#fbf0d9"],
  hard: ["#a12f10", "#fbe7e1"],
}
export function Difficulty({ level }: { level?: string }) {
  if (!level) return null
  const k = level.toLowerCase()
  const [fg, bg] = DIFF[k] ?? ["#1f1f1f", "#f2f3f5"]
  const text = k === "partner-only" ? "Partner-only" : k === "approval-gated" ? "Approval-gated" : k.charAt(0).toUpperCase() + k.slice(1)
  return <Badge className="rounded-[6px] px-2 py-0.5 text-[13px] font-semibold" style={{ color: fg, background: bg }}>{text}</Badge>
}

export function Pill({ children }: { children: React.ReactNode }) {
  return <Badge variant="outline" className="rounded-[6px] px-2 py-0.5 text-[12px] font-normal text-muted-foreground">{children}</Badge>
}

export function Who({ who }: { who?: string }) {
  return who === "you" ? (
    <span className="inline-flex shrink-0 items-center gap-1 text-[13px] leading-[18px] font-medium text-foreground"><Hand className="size-3.5" />You do</span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1 text-[13px] text-muted-foreground"><Bot className="size-3.5" />Agent does</span>
  )
}

export function AppTile({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={cn("size-10 shrink-0 rounded-lg after:hidden", className)}>
      <AvatarFallback className="rounded-lg bg-tile text-[16px] font-semibold text-tile-ink">{name.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  )
}

const BRANDS: Record<string, string> = { github: "GitHub", linkedin: "LinkedIn", tiktok: "TikTok", youtube: "YouTube", hubspot: "HubSpot", paypal: "PayPal", openai: "OpenAI" }
export function niceApp(name: string): string {
  const k = name.trim().toLowerCase()
  return BRANDS[k] ?? (name ? name[0].toUpperCase() + name.slice(1) : name)
}
