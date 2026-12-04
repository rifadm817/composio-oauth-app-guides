import { ArrowDown, ArrowRight, BookOpen, FileSearch, Globe, MousePointerClick, Search } from "lucide-react"

// The architecture, top to bottom: what you send, what runs, what comes back. One component for every width.
function Box({ tag, dark, tone, title, text, className = "" }: { tag: string; dark?: boolean; tone?: "blue" | "green"; title: string; text: string; className?: string }) {
  return (
    <div className={`min-w-0 flex-1 rounded-[10px] border border-border bg-white p-3 ${className}`}>
      <span className={tone === "blue" ? "rounded-[6px] bg-[#dceefb] px-1.5 py-0.5 text-[12px] leading-4 font-medium text-[#1f6aa3]" : tone === "green" ? "rounded-[6px] bg-[#dcefe3] px-1.5 py-0.5 text-[12px] leading-4 font-medium text-[#17663a]" : dark ? "rounded-[6px] bg-[#1f1f1f] px-1.5 py-0.5 text-[12px] leading-4 font-medium text-white" : "rounded-[6px] bg-[#f2f3f5] px-1.5 py-0.5 text-[12px] leading-4 font-medium text-[#1f1f1f]"}>{tag}</span>
      <p className="mt-2.5 text-[14px] leading-5 font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-[13px] leading-[18px] text-muted-foreground">{text}</p>
    </div>
  )
}
const Right = () => <span aria-hidden className="grid shrink-0 place-items-center text-[#8a8a8a] max-md:py-0.5 md:w-5"><ArrowRight className="hidden size-4 md:block" strokeWidth={1.75} /><ArrowDown className="size-4 md:hidden" strokeWidth={1.75} /></span>
const Down = ({ label }: { label: string }) => (
  <div aria-hidden className="flex items-center justify-center gap-2 py-1.5 text-[#8a8a8a]"><ArrowDown className="size-4" strokeWidth={1.75} /><span className="text-[12px] leading-4">{label}</span></div>
)
const TOOLS = [
  { icon: FileSearch, name: "Docs library", text: "Composio's managed-app list and auth docs. Looked up first, before any web search." },
  { icon: Search, name: "Web search", text: "Finds the provider's own OAuth and review pages." },
  { icon: Globe, name: "Page reader", text: "Reads those pages. Each page read becomes a source in the guide." },
  { icon: MousePointerClick, name: "Console check", text: "Opens the provider's developer console, as far as the sign-in page." },
]

export function Diagram() {
  const row = "flex flex-col items-stretch gap-1.5 md:flex-row md:gap-1"
  return (
    <figure className="rounded-[14px] border border-border bg-[#fafafa] p-3 sm:p-4" aria-label="Architecture: you send an app name to the web app; the server starts an agent in a sandbox; the agent uses a docs library and three research tools; it writes a guide that is saved and shared.">
      <div className={row}>
        <Box tag="You" dark title="App name or website" text="You type it in the chat." />
        <Right />
        <Box tag="Web app" title="Chat and guide panel" text="Shows each step as the agent takes it." />
        <Right />
        <Box tag="Server" title="One run per request" text="Starts the agent and sends its steps to your screen." />
      </div>
      <Down label="starts" />
      <div className="rounded-[12px] border border-dashed border-[#9ccbee] bg-[#fbfdff] p-3">
        <p className="text-[12px] leading-4 text-[#8a8a8a]">Sandbox: the agent works read-only, limited to the docs library</p>
        <div className="mt-2.5 flex flex-col gap-2 md:flex-row md:items-stretch md:gap-1">
          <Box tag="Agent" tone="blue" title="Researches, then writes" text="Codex SDK with a DeepSeek model through OpenRouter. It reads the sources first, then writes the guide from one fixed writing skill." className="md:max-w-[220px] border-[#4aa8e8]! bg-[#f6fbff]!" />
          <Right />
          <div className="grid min-w-0 flex-[2] grid-cols-1 gap-1.5 sm:grid-cols-2">
            {TOOLS.map((t) => (
              <div key={t.name} className="flex gap-2.5 rounded-[10px] border border-border bg-white p-3">
                <t.icon className="mt-0.5 size-4 shrink-0 text-[#2b7fbd]" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-[14px] leading-5 font-semibold text-foreground">{t.name}</p>
                  <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">{t.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Down label="writes" />
      <div className={row}>
        <Box tag="Output" tone="green" title="The guide" text="Difficulty, time, requirements, blockers and steps. The guide links sources and flags unverified details." />
        <Right />
        <div className="min-w-0 flex-1 rounded-[10px] border border-border bg-white p-3">
          <span className="rounded-[6px] bg-[#f2f3f5] px-1.5 py-0.5 text-[12px] leading-4 font-medium text-[#1f1f1f]">Library</span>
          <p className="mt-2.5 flex items-center gap-1.5 text-[14px] leading-5 font-semibold text-foreground"><BookOpen className="size-4" strokeWidth={1.75} />Saved and shareable</p>
          <p className="mt-1 text-[13px] leading-[18px] text-muted-foreground">Each guide has its own link and a .md file.</p>
        </div>
        <Right />
        <Box tag="You" dark title="Do your steps" text={'Sign-in, forms and the review. The guide marks them "You do".'} />
      </div>
    </figure>
  )
}
export const DiagramStack = Diagram
