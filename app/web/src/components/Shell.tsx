import { Children, useEffect } from "react"
import { Link, NavLink, Outlet, useLocation } from "react-router-dom"
import { ArrowRight, Library, Plus, Workflow, type LucideIcon } from "lucide-react"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { url } from "@/lib/api"
import { niceApp } from "@/components/bits"
import { refreshChats, refreshGuides, set, useStore } from "@/lib/store"

// Sidebar: layout, spacing and classes follow the bionis-dashboard block (registry.watermelon.sh), with our links.
const row = "h-12 gap-2.5 rounded-xl border border-transparent px-3 text-base tracking-tight font-normal text-muted-foreground transition-colors hover:bg-white data-active:border-border data-active:bg-white data-active:font-medium data-active:text-foreground data-active:shadow-[1px_2px_12px_rgba(158,158,158,0.08)] [&_svg]:size-5! group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&>span]:hidden"

function Item({ to, icon: Icon, label, count, end = true, onClick }: { to: string; icon?: LucideIcon; label: string; count?: number; end?: boolean; onClick?: () => void }) {
  const { pathname } = useLocation()
  const active = end ? pathname === to : pathname.startsWith(to)
  return (
    <SidebarMenuItem>
      <SidebarMenuButton tooltip={label} isActive={active} className={row} render={<NavLink to={to} end={end} onClick={onClick} />}>
        {Icon && <Icon strokeWidth={1.75} />}
        <span className="flex-1 truncate">{label}</span>
        {count !== undefined && <span className="ml-auto rounded bg-white px-2 py-1 text-sm leading-none text-muted-foreground tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.06)]">{count}</span>}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

const label = "h-auto px-3 py-1 text-base font-normal tracking-tight text-muted-foreground"
const group = "gap-2 p-0"

// The sidebar button: a rounded frame with a short bar on the side the panel sits on.
export const SidebarIcon = ({ right = false }: { right?: boolean }) => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="3.5" />
    <path d={right ? "M16.5 9.5v5" : "M7.5 9.5v5"} />
  </svg>
)

function AppSidebar() {
  const guides = useStore((s) => s.guides)
  const { pathname } = useLocation()
  const { setOpenMobile, toggleSidebar, state } = useSidebar()
  const collapsed = state === "collapsed"
  // Recents: saved chats, newest first. A row reopens that conversation.
  const recent = useStore((s) => s.chats).slice(0, 12)
  useEffect(() => { setOpenMobile(false) }, [pathname, setOpenMobile])
  return (
    <Sidebar collapsible="icon" className="h-full border-r border-sidebar-border">
      <SidebarHeader className={collapsed ? "h-16 flex-row items-center justify-center border-b border-sidebar-border px-3 md:h-20" : "h-16 flex-row items-center justify-between gap-2 border-b border-sidebar-border px-4 md:h-20"}>
        {collapsed
          ? null
          : <Link to="/how" className="flex min-w-0 flex-1 items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground"><img src={url("logo.png")} alt="" className="size-6 shrink-0" /><span className="truncate">Composio OAuth take-home task</span></Link>}
        <button onClick={toggleSidebar} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="flex size-9.5 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-white">
          <SidebarIcon />
        </button>
      </SidebarHeader>
      <SidebarContent className="gap-4 overflow-x-hidden overflow-y-auto px-3 py-4">
        <SidebarGroup className={group}>
          <SidebarGroupContent><SidebarMenu className="gap-1">
            <Item to="/run" icon={Plus} label="New" onClick={() => set({ fresh: Date.now() })} />
            <Item to="/guides" icon={Library} label="Guides" count={guides.length} end={false} />
            <Item to="/how" icon={Workflow} label="How it works" />
          </SidebarMenu></SidebarGroupContent>
        </SidebarGroup>
        {recent.length > 0 && (
          <SidebarGroup className={`${group} group-data-[collapsible=icon]:hidden`}>
            <SidebarGroupLabel className={label}>Recents</SidebarGroupLabel>
            <SidebarGroupContent><SidebarMenu className="gap-0.5">
              {recent.map((g) => (
                <SidebarMenuItem key={g.id}>
                  <SidebarMenuButton isActive={pathname === `/run/${g.id}`} className="h-9 rounded-lg px-3 text-[15px] font-normal tracking-tight text-foreground hover:bg-white data-active:bg-[#ececec] data-active:font-normal" render={<NavLink to={`/run/${g.id}`} />}>
                    <span className="truncate">{niceApp(g.app)}: OAuth app setup</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu></SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="gap-6 border-t border-sidebar-border px-3 py-3 group-data-[collapsible=icon]:hidden">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-[linear-gradient(347deg,#f7f9fc_47.58%,#2684ff_306.43%)] p-4">
          <div className="flex items-center justify-between">
            <img src={url("logo.png")} alt="" className="size-8" />
            <span className="rounded-full border border-border bg-white px-2.5 py-1 text-xs leading-none font-medium tracking-tight text-muted-foreground">Built by</span>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-base font-semibold tracking-tight text-foreground">Rifad M.</p>
            <p className="text-sm tracking-tight text-muted-foreground">Head of Technology &amp; AI. See the other systems I have built.</p>
          </div>
          <a href="https://appsheetdeveloper.com/dossier/" target="_blank" rel="noreferrer" className="group/btn flex h-11 w-full items-center justify-center gap-1 rounded-xl bg-primary pr-2 pl-3 text-sm font-medium tracking-tight text-primary-foreground transition-colors hover:bg-[#333]">
            View dossier <ArrowRight className="size-5 transition-transform duration-150 group-hover/btn:translate-x-0.5" strokeWidth={1.75} />
          </a>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

// Mobile only: the sidebar is a drawer, so a menu button sits at the top of each screen.
export function PageHeader({ children }: { title?: string; children?: React.ReactNode }) {
  const { isMobile } = useSidebar()
  if (!isMobile && !Children.toArray(children).length) return null
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3 has-[>div:empty]:border-0 [&:not(:has(*))]:hidden">
      {isMobile && <SidebarTrigger className="-ml-1" />}
      {children}
    </header>
  )
}

export default function Shell() {
  useEffect(() => { refreshGuides(); refreshChats() }, [])
  return (
    <SidebarProvider className="h-screen" style={{ "--sidebar-width": "18.125rem", "--sidebar-width-icon": "4.25rem" } as React.CSSProperties}>
      <AppSidebar />
      <SidebarInset className="min-h-0 overflow-hidden"><Outlet /></SidebarInset>
    </SidebarProvider>
  )
}
