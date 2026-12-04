import { useEffect, useState } from "react"
import { useParams, useSearchParams } from "react-router-dom"
import { AssistantRuntimeProvider, Suggestions, useAui, useLocalRuntime } from "@assistant-ui/react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Panel } from "@/components/GuidePanel"
import { Thread } from "@/components/assistant-ui/elements/thread.aui"
import { Indicator, ToolGroup } from "@/components/ThreadParts"
import { adapter, loadChat } from "@/lib/adapter"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/Shell"
import { RecentGuides } from "@/components/RecentGuides"
import { ChatHeader } from "@/components/ChatHeader"
import { useMedia } from "@/hooks/use-media"
import { set, useStore } from "@/lib/store"

// /run?app=Name starts the run for that app once (used by the reference cards on the Guides page).
function AutoStart() {
  const aui = useAui()
  const [params, setParams] = useSearchParams()
  const app = params.get("app")
  useEffect(() => {
    if (!app) return
    setParams({}, { replace: true })
    aui.thread().append(app)
  }, [app]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}

export default function Run() {
  const { id } = useParams()
  const fresh = useStore((s) => s.fresh) // New in the sidebar: a fresh chat even when one is open
  // A saved chat is loaded first, then the thread is created with its messages. A new chat starts at once.
  const [initial, setInitial] = useState<any[] | null | undefined>(id ? undefined : null)
  useEffect(() => {
    set({ guide: null, parts: [], files: [], openFiles: [], tab: "guide", running: false, panel: false, error: "", chatId: id ?? "" })
    if (!id) return setInitial(null)
    setInitial(undefined)
    let live = true
    loadChat(id).then((m) => { if (live) setInitial(m) })
    return () => { live = false }
  }, [id, fresh])
  if (initial === undefined) return <div className="flex min-h-0 flex-1 flex-col gap-3 px-8 py-10"><Skeleton className="h-6 w-1/3" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4 w-1/2" /></div>
  return <Chat key={id ?? `new-${fresh}`} initial={initial} />
}

function Chat({ initial }: { initial: any[] | null }) {
  const runtime = useLocalRuntime(adapter, initial ? { initialMessages: initial } : {})
  const aui = useAui({ suggestions: Suggestions([]) })
  const guide = useStore((s) => s.guide)
  const panel = useStore((s) => s.panel)
  const expanded = useStore((s) => s.expanded)
  const wide = useMedia("(min-width: 1100px)")

  const close = () => set({ panel: false })
  return (
    <AssistantRuntimeProvider aui={aui} runtime={runtime}>
      <AutoStart />
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <PageHeader><ChatHeader guide={guide} panel={panel} /></PageHeader>
          <div className="min-h-0 flex-1"><Thread components={{ ToolGroup, Indicator, EmptyExtra: RecentGuides }} /></div>
        </div>
        {wide ? (
          panel && (
            <div className="flex shrink-0 border-l border-border transition-[width] duration-200" style={{ width: expanded ? "70%" : "clamp(560px, 46%, 860px)" }}>
              <Panel guide={guide} onClose={close} />
            </div>
          )
        ) : (
          <Sheet open={panel} onOpenChange={(o) => set({ panel: o })}>
            <SheetContent side="right" className="flex w-full max-w-[720px] flex-col gap-0 p-0 sm:max-w-[720px]">
              <SheetTitle className="sr-only">Guide</SheetTitle>
              <Panel guide={guide} />
            </SheetContent>
          </Sheet>
        )}
      </div>
    </AssistantRuntimeProvider>
  )
}
