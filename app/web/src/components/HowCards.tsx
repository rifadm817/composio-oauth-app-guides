import { BookOpen, FileSearch, Globe, MousePointerClick, Search, User } from "lucide-react"

// Three step cards for How it works. Look: docs/reference/ui-reference-9-how-cards.png
// (soft grey ground, white rounded panels, thin connector lines, grey placeholder bars, one light-blue accent).
const BLUE = "#4aa8e8", BLUE_BG = "#dceefb", LINE = "#e2e2e2", BAR = "#ebebeb"
const Bar = ({ w, c = BAR, h = 8 }: { w: number | string; c?: string; h?: number }) => <span className="block shrink-0 rounded-full" style={{ width: w, height: h, background: c }} />
const Node = ({ on, children }: { on?: boolean; children: React.ReactNode }) => (
  <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-full bg-[#f1f1f1] ring-4 ring-white" style={on ? { background: BLUE_BG, boxShadow: `0 0 0 1.5px ${BLUE}`, color: BLUE } : { boxShadow: `0 0 0 1.5px ${LINE}`, color: "#b5b5b5" }}>{children}</span>
)
const panel = "rounded-[20px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
const num = "text-[12px] leading-4 text-[#8a8a8a] tabular-nums"

function Shell({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-[#f5f5f5]">
      <div aria-hidden className="relative flex h-[300px] flex-col justify-center px-8 pt-8">{children}</div>
      <div className="px-8 pt-6 pb-10 text-center">
        <p className="text-[17px] leading-6 font-medium tracking-[-0.01em] text-foreground">{title}</p>
        <p className="mx-auto mt-2 max-w-[34ch] text-[14px] leading-5 text-[#4d4d4d]">{text}</p>
      </div>
    </li>
  )
}

export function HowCards() {
  return (
    <ol className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Shell title="Name an app" text="Type an app name or paste its website. A guide in the library opens at once.">
        <div className="relative mx-auto flex w-full max-w-[300px] items-center justify-between">
          <span className="absolute inset-x-6 top-1/2 h-px" style={{ background: LINE }} />
          <Node><User className="size-5" strokeWidth={1.75} /></Node>
          <Node><Search className="size-5" strokeWidth={1.75} /></Node>
          <Node on><BookOpen className="size-5" strokeWidth={1.75} /></Node>
        </div>
        <div className={`${panel} mx-auto mt-8 w-full max-w-[340px] p-5`}>
          <div className="flex items-center justify-between"><Bar w={84} /><span className="flex gap-1"><Bar w={14} c={BLUE} /><Bar w={30} c={BLUE_BG} /></span></div>
          {[["Gmail", "hard"], ["Slack", "medium"], ["GitHub", "easy"]].map(([a, d]) => (
            <div key={a} className="mt-4 flex items-center gap-3">
              <span className="size-6 shrink-0 rounded-full bg-[#f0f0f0]" />
              <span className="text-[13px] leading-4 text-[#5e5e5e]">{a}</span>
              <span className="flex-1"><Bar w="70%" /></span>
              <span className={num}>{d}</span>
            </div>
          ))}
        </div>
      </Shell>

      <Shell title="The agent investigates" text="For a new app it reads the provider's own docs and opens the developer console, as far as the sign-in page.">
        <span className="absolute top-0 left-10 h-10 w-px" style={{ background: LINE }} />
        <div className={`${panel} mx-auto w-full max-w-[340px] p-5`}>
          <div className="flex items-center gap-2"><Bar w={70} /><span className="min-w-0 flex-1"><Bar w="100%" /></span><span className={`${num} shrink-0`}>118 s</span></div>
          {([[FileSearch, "Searched the docs", "3", false], [Globe, "Read the pages", "9", false], [MousePointerClick, "Tried the console", "1", false], [User, "Stopped at sign-in", "you", true]] as const).map(([Icon, t, n, you]) => { const on = !you; return (
            <div key={t} className="mt-3.5 flex items-center gap-3 rounded-[10px]" style={{ color: you ? "#1f1f1f" : BLUE }}>
              <span className="grid size-7 shrink-0 place-items-center rounded-full" style={you ? { background: "#1f1f1f", color: "#fff" } : { background: BLUE_BG }}><Icon className="size-3.5" strokeWidth={1.75} /></span>
              <span className="text-[13px] leading-4" style={{ color: you ? "#1f1f1f" : "#5e5e5e", fontWeight: you ? 500 : 400 }}>{t}</span>
              <span className="flex-1"><Bar w="60%" c={on ? BLUE_BG : BAR} /></span>
              <span className="text-[12px] leading-4 tabular-nums">{n}</span>
            </div>
          ) })}
        </div>
      </Shell>

      <Shell title="You get a guide" text="How hard, how long, what blocks approval, and which steps are yours. Source links and evidence labels show what was checked.">
        <span className="absolute top-0 right-12 h-8 w-px" style={{ background: LINE }} />
        <div className={`${panel} mx-auto w-full max-w-[340px] p-5`}>
          <div className="flex items-center justify-between"><Bar w={96} /><span className="flex gap-1.5"><Bar w={8} /><Bar w={36} /></span></div>
          {[["Difficulty", "86%", "hard"], ["Your work", "60%", "3 of 5 steps"], ["Wait", "80%", "6 weeks"]].map(([k, w, v], i) => (
            <div key={k} className="mt-3.5 flex items-center gap-3">
              <span className="w-[68px] shrink-0 text-[13px] leading-4 text-[#5e5e5e]">{k}</span>
              <span className="flex-1"><Bar w={w} h={14} c={i === 2 ? "#fbefd3" : BAR} /></span>
              <span className="text-[12px] leading-4 tabular-nums" style={{ color: i === 2 ? "#7a4f00" : "#8a8a8a" }}>{v}</span>
            </div>
          ))}
        </div>
        <div className={`${panel} mx-auto mt-3 flex w-full max-w-[340px] items-center gap-3 px-5 py-4`}>
          <span className={num}>13 sourced</span>
          <span className="relative h-1.5 flex-1 rounded-full bg-[#ececec]"><span className="absolute inset-y-0 left-0 w-[64%] rounded-full bg-[#1f1f1f]" /><span className="absolute inset-y-0 left-[64%] w-[22%] rounded-r-full bg-[#17663a]" /></span>
          <span className={num} style={{ color: "#c23b0c" }}>4 unconfirmed</span>
        </div>
      </Shell>
    </ol>
  )
}
