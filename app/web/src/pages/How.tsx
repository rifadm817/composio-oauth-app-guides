import { Link, useNavigate } from "react-router-dom"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"
import { Diagram } from "@/components/Diagram"
import { HowCards } from "@/components/HowCards"
import { EvidenceLabel, LABELS } from "@/components/bits"
import { PageHeader } from "@/components/Shell"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import type { Label } from "@/lib/api"

const LEAD = "To connect users through your own OAuth app, you register it with the provider and often pass a review. Name the app here and you get the setup guide: how hard it is, how long it takes, what you need, and which steps are yours. The guide links its sources and marks unverified information."
// The three things a developer has to tell apart before any setup makes sense.
const TERMS: [string, string][] = [
  ["Provider OAuth app", "The app you register with the provider (Google, Slack, TikTok). It holds the client ID and secret, the redirect address and the scopes. Its name is what your users see on the consent screen, and it is what the provider reviews."],
  ["Your integration", "Your product's code that sends a user to that consent screen and then calls the provider's API for them."],
  ["Your users' connections", "Each user who clicks Allow gets their own connection, with their own token. Limits on an unreviewed app (a warning screen, a cap on users) land here."],
  ["Managed or your own", "Composio already runs a reviewed OAuth app for many providers. On it your users can connect today, under Composio's name. Your own app shows your name and your limits, and it is the one that needs the setup and the review. Each guide says which case the app is in."],
]
const STEPS = [
  "Name an app, or paste its website.",
  "A guide already in the library opens at once.",
  "For a new app, or when you ask it to check the internet, the agent reads the provider's own docs, opens the developer console and writes the guide.",
  "The agent stops at sign-in. The steps that need your account are marked as yours.",
]

const toMarkdown = () => [
  "# How it works", "", LEAD, "", "## Architecture", "",
  "You type an app name. The server starts an agent (Codex SDK, a DeepSeek model through OpenRouter) in a read-only sandbox limited to the docs library. The agent uses a reference library and three tools: web search, a page reader and a console check. It researches first, then writes the guide, with source links and evidence labels. The guide is saved with its own link and a .md file.", "",
  "## What an OAuth app is", "", ...TERMS.map(([k, v]) => `- ${k}: ${v}`), "",
  "## Steps", "", ...STEPS.map((s, i) => `${i + 1}. ${s}`), "",
  "## Evidence labels", "", ...(Object.keys(LABELS) as Label[]).map((k) => `- ${LABELS[k].name}: ${LABELS[k].line}`), "",
  "## Next steps", "", "Write a guide, or browse the guides.", "",
].join("\n")

export default function How() {
  const nav = useNavigate()
  const copy = async () => { try { await navigator.clipboard.writeText(toMarkdown()); toast("Copied") } catch { toast("Could not copy") } }
  const h2 = "t-h2 scroll-mt-8 mt-8 mb-3 text-foreground"
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader />
      <div id="how-scroll" className="min-h-0 flex-1 overflow-y-auto scroll-smooth">
        <div className="mx-auto flex w-full max-w-[1180px] justify-center gap-12 px-6 py-8">
          <article className="min-w-0 max-w-[1120px] flex-1">
            <Breadcrumb><BreadcrumbList>
              <BreadcrumbItem><span className="text-muted-foreground">Composio OAuth take-home task</span></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>How it works</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList></Breadcrumb>
            <div className="mt-4 flex items-start justify-between gap-4">
              <h1 className="t-title text-foreground">How it works</h1>
              <Button variant="ghost" className="h-8 shrink-0 gap-1.5 rounded-lg px-3 text-[14px] font-medium" onClick={copy}><Copy className="size-4" />Copy page</Button>
            </div>
            <p className="t-lead mt-3 max-w-[60ch]">{LEAD}</p>

            <h2 id="terms" className={h2}>What an OAuth app is</h2>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TERMS.map(([k, v]) => (
                <div key={k} className="rounded-[20px] bg-[#f5f5f5] p-5">
                  <dt className="text-[15px] leading-6 font-medium text-foreground">{k}</dt>
                  <dd className="mt-1.5 text-[14px] leading-[22px] text-[#5c5c5c]">{v}</dd>
                </div>
              ))}
            </dl>

            <h2 id="steps" className={h2}>Three steps</h2>
            <HowCards />

            <h2 id="flow" className={h2}>Architecture</h2>
            <Diagram />

            <h2 id="labels" className={h2}>Evidence labels</h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(Object.keys(LABELS) as Label[]).map((k) => (
                <li key={k} className="rounded-[20px] bg-[#f5f5f5] p-5">
                  <span className="grid size-10 place-items-center rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]"><EvidenceLabel label={k} iconOnly className="[&_svg]:size-[18px]" /></span>
                  <p className="mt-4 text-[15px] leading-6 font-medium" style={{ color: LABELS[k].color }}>{LABELS[k].name}</p>
                  <p className="mt-1 text-[14px] leading-5 text-[#4d4d4d]">{LABELS[k].line}</p>
                </li>
              ))}
            </ul>

            <section id="next" className="mt-10 mb-16 grid scroll-mt-8 overflow-hidden rounded-[28px] border border-border bg-white md:grid-cols-2">
              <div className="flex flex-col p-8">
                <h2 className="t-h2 text-foreground">Write your first guide</h2>
                <ul className="mt-4 space-y-2.5 text-[16px] leading-6 text-[#4d4d4d]">
                  {["Name any app that uses OAuth.", "Watch each step as the agent works.", "Share the guide as a link or a .md file."].map((t) => (
                    <li key={t} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-foreground" strokeWidth={2} />{t}</li>
                  ))}
                </ul>
                <div className="mt-8 flex items-center gap-5 md:mt-auto md:pt-8">
                  <Button className="h-11 rounded-full px-6 text-[15px] font-medium" onClick={() => nav("/run")}>Write a guide</Button>
                  <Link to="/guides" className="t-ui text-muted-foreground underline underline-offset-4 hover:text-foreground">Browse guides</Link>
                </div>
              </div>
              <div aria-hidden className="bg-[#ebeae6] pt-10 pl-10">
                <div className="h-full rounded-tl-[16px] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                  <p className="text-[17px] leading-6 font-semibold text-foreground">Gmail</p>
                  <div className="mt-4 divide-y divide-border border-y border-border text-[14px] leading-5">
                    {[["Difficulty", "Hard", "official"], ["Restricted-scope review", "About 6 weeks", "official"], ["Your work", "3 of 5 steps", "tested"], ["Setup time", "Not published", "unverified"]].map(([k, v, l]) => (
                      <div key={k} className="flex items-center gap-3 py-3">
                        <span className="flex-1 text-muted-foreground">{k}</span>
                        <span className="font-medium text-foreground tnum">{v}</span>
                        <span className="w-[92px]"><EvidenceLabel label={l as Label} className="text-[13px]" /></span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  )
}
