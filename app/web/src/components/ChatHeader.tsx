import { useEffect, useRef, useState } from "react"
import { useAuiState } from "@assistant-ui/react"
import { ChevronDown, Share } from "lucide-react"
import { SidebarIcon } from "@/components/Shell"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { niceApp } from "@/components/bits"
import { url, type Guide } from "@/lib/api"
import { set } from "@/lib/store"

// Header bar of a chat: the title (click to rename) with a menu, then Share and the guide panel button.
// Returns null on a new chat, so the greeting screen has no bar.
export function ChatHeader({ guide, panel }: { guide: Guide | null; panel: boolean }) {
  const first = useAuiState((s) => { const m = s.thread.messages.find((x) => x.role === "user"); const c = m?.content.find((p) => p.type === "text"); return c && c.type === "text" ? c.text : "" })
  const auto = guide?.app ? `${niceApp(guide.app)}: OAuth app setup` : first ? "New guide" : ""
  const [name, setName] = useState("")
  const [editing, setEditing] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { setName("") }, [first])
  useEffect(() => { if (editing) input.current?.select() }, [editing])
  if (!auto) return null
  const title = name || auto
  const link = guide?.slug ? `${location.origin}${url("g/" + guide.slug)}` : ""
  const share = () => { if (!link) return toast("The link is ready when the guide is written"); navigator.clipboard?.writeText(link); toast("Link copied") }
  return (
    <div className="flex min-w-0 flex-1 items-center gap-1">
      {editing ? (
        <input ref={input} defaultValue={title} aria-label="Chat title" onBlur={(e) => { setName(e.target.value.trim()); setEditing(false) }} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setEditing(false) }}
          className="h-8 w-full max-w-[420px] rounded-lg border border-[#2684ff] bg-[#f5f5f5] px-2.5 text-[14px] leading-5 text-foreground outline-none" />
      ) : (
        <button type="button" onClick={() => setEditing(true)} title="Rename" className="h-8 min-w-0 truncate rounded-lg px-2.5 text-[14px] leading-5 text-foreground transition-colors hover:bg-[#ececec]">{title}</button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-7 shrink-0 rounded-lg" aria-label="Chat menu" />}><ChevronDown className="size-4" /></DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => setEditing(true)}>Rename</DropdownMenuItem>
          <DropdownMenuItem disabled={!link} onClick={share}>Copy link</DropdownMenuItem>
          {guide?.slug && <DropdownMenuItem render={<a href={url(`g/${guide.slug}.md`)} download />} nativeButton={false}>Download .md</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="ml-auto flex shrink-0 items-center gap-1">
        <Button variant="ghost" size="sm" className="h-8 gap-1.5 rounded-lg px-2.5 text-[14px] font-normal" onClick={share}><Share className="size-4" strokeWidth={1.75} /> Share</Button>
        <Button variant="ghost" size="icon" className="size-8 rounded-lg" aria-label={panel ? "Close the guide panel" : "Open the guide panel"} aria-pressed={panel} disabled={!guide} onClick={() => set({ panel: !panel })}><SidebarIcon right /></Button>
      </div>
    </div>
  )
}
