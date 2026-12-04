import { Link, useNavigate } from "react-router-dom"
import { niceApp } from "@/components/bits"
import { TINT } from "@/pages/Guides"
import { useStore } from "@/lib/store"

// Under the composer on a new chat: the three newest guides as preview cards, and a link to all of them.
export function RecentGuides() {
  const guides = useStore((s) => s.guides)
  const nav = useNavigate()
  const list = guides.slice(0, 3)
  if (!list.length) return null
  return (
    <div className="mt-10 w-full px-2">
      <div className="flex items-center justify-between">
        <p className="text-[14px] leading-5 text-muted-foreground">Recent guides</p>
        <Link to="/guides" className="text-[14px] leading-5 text-muted-foreground transition-colors hover:text-foreground">View all</Link>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {list.map((g) => {
          const c = TINT[g.origin === "draft" ? "draft" : g.origin !== "agent" ? "uploaded" : (g.difficulty ?? "").toLowerCase()] ?? TINT.uploaded
          return (
            <button key={g.slug} type="button" onClick={() => nav(`/guides/${g.slug}`)} className="group/card overflow-hidden rounded-[14px] border text-left outline-offset-2 transition-shadow hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]" style={{ borderColor: c.edge, background: c.foot }}>
              <div className="relative h-[104px] overflow-hidden border-b px-[13%] pt-5" style={{ background: c.bg, borderColor: c.edge }}>
                <div aria-hidden className="absolute inset-x-[15%] top-3.5 h-full rotate-[1.5deg] rounded-t-[8px] border border-[#e0e0e0] bg-[#f6f6f6]" />
                <div className="relative h-full rounded-t-[8px] border border-b-0 border-[#e0e0e0] bg-white px-3.5 pt-3.5 transition-transform duration-200 group-hover/card:-translate-y-1">
                  <span className="block h-2 w-2/5 rounded-full bg-[#dedede]" />
                  <span className="mt-2.5 block h-1.5 w-4/5 rounded-full bg-[#ececec]" /><span className="mt-1.5 block h-1.5 w-3/5 rounded-full bg-[#ececec]" /><span className="mt-1.5 block h-1.5 w-2/3 rounded-full bg-[#ececec]" />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                <span className="truncate text-[14px] leading-5 text-foreground">{niceApp(g.app)}</span>
                <span className="shrink-0 text-[13px] leading-[18px] text-muted-foreground">{g.origin === "agent" && g.difficulty ? g.difficulty[0].toUpperCase() + g.difficulty.slice(1).replace(/-/g, " ") : "Draft"}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
