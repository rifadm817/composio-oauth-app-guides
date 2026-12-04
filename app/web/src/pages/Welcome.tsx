import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight } from "lucide-react"

// Welcome screen. Style values come from docs/reference/style-warp (type scale, tracking, 4 px buttons,
// terminal mockup, gold and blue-grey only inside the terminal), set on a light warm canvas.
const C = {
  canvas: "#faf9f6", ink: "#121212", sub: "#5c5c5a", mute: "#868684",
  term: "#2f2f2f", bar: "#383838", cream: "#faf9f6", stone: "#b4b4b2", gold: "#bd9f65", cobalt: "#8fa3bf", green: "#7ba564",
}
const mono = "'JetBrains Mono Variable', ui-monospace, monospace"
const CMD = "guide gmail"
type Row = [verb: string, what: string, note?: string]
const ROWS: Row[] = [
  ["search", "composio docs", '"gmail"'],
  ["read", "developers.google.com", "4 pages"],
  ["try", "console.cloud.google.com"],
  ["stop", "sign-in needed", "your step"],
]
const END = CMD.length + ROWS.length + 2

export default function Welcome() {
  const nav = useNavigate()
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const [t, setT] = useState(reduced ? END : 0)
  useEffect(() => {
    if (reduced) return
    const timers: ReturnType<typeof setTimeout>[] = []
    let at = 350
    for (let i = 1; i <= END; i++) {
      at += i <= CMD.length ? 55 : 420
      timers.push(setTimeout(() => setT(i), at))
    }
    return () => timers.forEach(clearTimeout)
  }, [reduced])
  const done = t >= END
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === "Enter" && done) nav("/how") }
    window.addEventListener("keydown", f)
    return () => window.removeEventListener("keydown", f)
  }, [done, nav])
  const shown = (i: number) => t > CMD.length + i
  const fade = (on: boolean): React.CSSProperties => ({ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(4px)", transition: "opacity 220ms ease-out, transform 220ms ease-out" })

  return (
    <main className="grid min-h-dvh place-items-center overflow-hidden px-6 py-10 sm:px-10" style={{ background: C.canvas, color: C.ink }}>
      <div className="grid w-full max-w-[1200px] items-center gap-10 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-16">
        <div>
          <p className="uppercase" style={{ fontSize: 11, lineHeight: 1.2, letterSpacing: "2.2px", color: C.mute }}>Composio OAuth take-home task</p>
          <h1 className="mt-6 text-[44px] sm:text-[68px]" style={{ fontWeight: 400, lineHeight: 1, letterSpacing: "-0.03em" }}>Welcome.</h1>
          <p className="mt-6 max-w-[440px]" style={{ fontSize: 20, lineHeight: 1.3, letterSpacing: "-0.2px", color: C.sub }}>
            Name an OAuth app. An agent reads its docs and writes the setup guide.
          </p>
          <div className="mt-10" style={fade(done)}>
            <button onClick={() => nav("/how")} disabled={!done} className="inline-flex items-center gap-2 outline-offset-4 transition-colors hover:bg-[#2f2f2f]" style={{ background: C.ink, color: C.cream, fontSize: 16, fontWeight: 500, borderRadius: 4, padding: "10px 16px" }}>
              How it works <ArrowRight className="size-4" strokeWidth={1.75} />
            </button>
            <p className="mt-4 hidden items-center gap-2.5 sm:flex" style={{ fontFamily: mono, fontSize: 14, color: C.sub }}>
              <span className="inline-block size-2 rounded-full" style={{ background: C.green }} />or press enter
            </p>
          </div>
        </div>

        <div className="w-full overflow-hidden" style={{ background: C.term, borderRadius: 8 }} aria-label="Example run for Gmail" role="img">
          <div className="flex h-8 items-center gap-2 px-3.5" style={{ background: C.bar }}>
            {["#ff5f57", "#febc20", "#28c840"].map((c) => <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}
          </div>
          <div className="min-h-[300px] px-5 py-5 sm:min-h-[330px] sm:px-6" style={{ fontFamily: mono, fontSize: 13, lineHeight: "26px", color: C.cream }}>
            <p><span style={{ color: C.green }}>$ </span>{CMD.slice(0, Math.min(t, CMD.length))}{t < CMD.length && <span className="animate-pulse">▍</span>}</p>
            <div className="mt-2">
              {ROWS.map(([verb, what, note], i) => (
                <p key={verb} className="flex gap-4 whitespace-nowrap" style={fade(shown(i))}>
                  <span className="w-[52px] shrink-0" style={{ color: C.cobalt }}>{verb}</span>
                  <span className="truncate">{what}</span>
                  {note && <span className="hidden sm:inline" style={{ color: C.gold }}>{note}</span>}
                </p>
              ))}
            </div>
            <div className="mt-4 pt-4" style={{ borderTop: `1px solid ${C.bar}`, ...fade(shown(ROWS.length)) }}>
              <p className="flex flex-wrap gap-x-4"><span className="w-[52px]" style={{ color: C.cobalt }}>guide</span><span>Gmail</span><span style={{ color: C.gold }}>hard</span></p>
              <p className="flex flex-wrap gap-x-4"><span className="w-[52px]" style={{ color: C.cobalt }}>review</span><span>about 6 weeks</span><span style={{ color: C.stone }}>official</span></p>
              <p className="flex flex-wrap gap-x-4"><span className="w-[52px]" style={{ color: C.cobalt }}>you do</span><span>sign in, submit for review</span></p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
