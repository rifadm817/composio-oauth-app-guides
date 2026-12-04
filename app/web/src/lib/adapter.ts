import type { ChatModelAdapter, ThreadMessage } from "@assistant-ui/react"
import { getJSON, sse, url, type Guide, type LibFile, type Part } from "@/lib/api"
import { blocks, fillBlocks, summary, tidyActions } from "@/lib/summary"
import { endRun, get, mergeSection, refreshChats, refreshGuides, set, startRun } from "@/lib/store"

// Runtime adapter. Two paths:
//   1. A guide or draft for the app is already in the library: answer from it at once, no run.
//   2. No document, or the user asks to check the internet: POST /api/run and read the SSE stream.
// Files and the guide become `file` parts so the registry Thread renders them.
const prep = (a: Part[]) => a.map((p) => (p.type === "tool-call" ? { ...p, argsText: p.argsText ?? JSON.stringify(p.args ?? {}) } : p))
const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
// Words that mean "do the live check", with or without an app name around them.
const CHECK = /\b(check|verify|re-?check|refresh|update|again|latest)\b|\b(on |in |from |with |the )*(internet|web|online)\b|\b(please|it|this|that|further|now|for me)\b/gi
const FILLER = /\b(integrate|integration|connect|use|with|my|own|add|me|us|about|show|give|get|find|write|make|create|need|want|a|an|the|guide|for|to|of|on|how|do|i|set|up|setup|oauth|app|please|what|is|can|you)\b/gi
const WANTS_CHECK = /\b(check|verify|re-?check|refresh|update|again|latest|internet|web|online)\b/i

function fileParts(): any[] {
  const { guide, files } = get()
  const out: any[] = []
  if (guide?.app) out.push({ type: "file", data: "guide", mimeType: "application/x-guide", filename: guide.app })
  files.filter((f: LibFile, i: number) => files.findIndex((x: LibFile) => x.path === f.path) === i).forEach((f: LibFile) => out.push({ type: "file", data: f.path, mimeType: "text/markdown", filename: f.title }))
  return out
}

const ASK = "Say **check the internet** and the agent will read the provider's own docs now and write a checked guide."

/** The message content for the current store state: tool list, the answer text, the file cards. */
// The components show once per chat. A later answer about a guide is one line and the document card.
export function content(parts: any[], failure = "", again = false): any[] {
  const tools = parts.filter((p) => p.type === "tool-call")
  const { guide, running } = get()
  const text = running ? null
    : !guide?.app ? `**The run stopped before the guide was written.** ${failure || "No guide came back."} Send the app name again.`
    : guide.proposal && tools.length ? `**I checked ${guide.app} again and found changes: +${guide.proposal.added}, -${guide.proposal.removed} lines.** Review them in the Changes tab. The saved guide stays as it is until you approve.`
    : again ? (tools.length ? `**The ${guide.app} guide is updated.** Open it below.` : `**The ${guide.app} guide is below.** ${ASK}`)
    : guide.origin === "agent" ? summary(guide)
    : `**I have a draft for ${guide.app}.** It was written from reference docs and the agent has not checked it, so it has no difficulty rating, no times and no evidence labels yet. Open it below.\n\n${ASK}`
  return [...tools, ...(text ? [{ type: "text", text }] : []), ...fileParts()]
}

export const adapter: ChatModelAdapter = {
  async *run({ messages, abortSignal }) {
    const last = [...messages].reverse().find((m: ThreadMessage) => m.role === "user")
    const typed = last?.content.map((c) => (c.type === "text" ? c.text : "")).join(" ").trim() ?? ""
    const check = WANTS_CHECK.test(typed)
    const again = messages.some((m: ThreadMessage) => m.role === "assistant" && m.content.some((c) => c.type === "text" && c.text.includes("```guide-summary")))
    const named = typed.replace(CHECK, " ").replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim()
    // "check the internet" alone means the app of the guide on screen
    // a sentence such as "tell me about gmail" means the app it names
    const plain = typed.replace(FILLER, " ").replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim()
    // a message that names a guide in the library means that guide ("how to integrate gmail?")
    if (!get().guides.length) await refreshGuides() // the library list, in case the page has not loaded it yet
    const words = ` ${typed.toLowerCase().replace(/[^a-z0-9]+/g, " ")} `
    const known = get().guides.filter((g) => words.includes(` ${g.app.toLowerCase().replace(/[^a-z0-9]+/g, " ")} `)).sort((a, b) => b.app.length - a.app.length)[0]
    const app = check ? named || get().guide?.app || "" : known?.app || plain || typed
    if (!app) { yield { content: [{ type: "text", text: "Name an app first, for example Gmail." }] }; return }

    // 1. the library first: the saved guide, and the model answers the question from it
    const current = get().guide
    const target = known?.slug ?? (current?.slug && !check && messages.filter((m: ThreadMessage) => m.role === "user").length > 1 ? current.slug : slugOf(app))
    if (!check) {
      try {
        const doc = await getJSON<Guide>(`api/guides/${target}`)
        if (doc?.app) {
          const t0 = Date.now()
          set({ guide: doc, parts: [], files: [], openFiles: [], tab: "guide", running: false, error: "", startedAt: t0, endedAt: 0 })
          const steps = (done: boolean) => [
            { type: "tool-call", toolCallId: "lib-1", toolName: "search_docs", args: { query: doc.app }, argsText: JSON.stringify({ query: doc.app }), result: { text: "1 guide" } },
            { type: "tool-call", toolCallId: "lib-2", toolName: "read_file", args: { path: `${doc.app} guide` }, argsText: JSON.stringify({ path: `${doc.app} guide` }), ...(done ? { result: { text: "read" } } : {}) },
          ]
          yield { content: steps(false) }
          let words = ""
          try {
            const r = await fetch(url("api/ask"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: doc.slug, question: typed }), signal: abortSignal })
            words = (await r.json())?.answer ?? ""
          } catch { /* fall back to the fixed summary */ }
          // One card and one list per answer. A checked guide shows its own blocks, so the model's copy of the list is dropped.
          const own = !again && doc.origin === "agent" ? blocks(doc) : ""
          // first answer: the guide's own three blocks. Follow-up on a checked guide: the one block the model picked, filled from the guide. Draft: the model's list.
          const prose = own ? words.replace(/```guide-[a-z]+\s*\n?[\s\S]*?```/g, "").replace(/\n{3,}/g, "\n\n").trim() : doc.origin === "agent" ? fillBlocks(words, doc) : tidyActions(words, doc)
          const text = words ? [prose, own].filter(Boolean).join("\n\n") : (content([], "", again).find((x) => x.type === "text")?.text ?? "")
          set({ endedAt: Date.now() })
          yield { content: [...steps(true), { type: "text", text }, ...content([], "", again).filter((x) => x.type === "file")] }
          // save the whole conversation, so the chat reopens with its questions and answers
          const said = (m: ThreadMessage) => m.content.map((c) => (c.type === "text" ? c.text : "")).join("").trim()
          const log = [...messages.filter((m: ThreadMessage) => m.role === "user" || m.role === "assistant").map((m: ThreadMessage) => ({ role: m.role, text: said(m) })).filter((m) => m.text), { role: "assistant", text }]
          fetch(url("api/chats"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: doc.slug, id: get().chatId || undefined, messages: log }) })
            .then((r) => r.json()).then((j) => { if (j?.id) set({ chatId: j.id }); refreshChats() }).catch(() => {})
          return
        }
      } catch { /* no document for this name: run the agent */ }
    }

    // 2. the live run
    const before = get().guide
    startRun()
    const same = check && before?.app && slugOf(before.app) === slugOf(app) ? before : null
    set({ error: "", ...(same ? { guide: same } : {}) })
    let parts: any[] = []
    let failure = ""
    let runId = ""
    // Stop: tell the server by id as well, so the agent ends even when the closed connection is not seen there
    const stop = () => { if (runId) void fetch(url(`api/run/${runId}/stop`), { method: "POST", keepalive: true }).catch(() => {}) }
    abortSignal.addEventListener("abort", stop, { once: true })
    try {
      const res = await fetch(url("api/run"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ app }), signal: abortSignal })
      if (!res.ok || !res.body) throw new Error(res.status === 429 ? ((await res.json().catch(() => null))?.error ?? "Too many runs. Try again in an hour.") : `The server answered ${res.status}.`)
      for await (const { event, data } of sse(res)) {
        if (event === "run") { runId = data.id; if (abortSignal.aborted) stop() }
        else if (event === "parts") {
          const arr: Part[] = Array.isArray(data) ? data : data.parts ?? []
          parts = prep(arr)
          set({ parts: arr })
          yield { content: content(parts, "", again) }
        } else if (event === "section") { if (!same) mergeSection(data.name, data.data) }
        else if (event === "guide") { set({ guide: data.guide ?? data }); refreshGuides(); yield { content: content(parts, "", again) } }
        else if (event === "files") { set({ files: Array.isArray(data) ? data : data.files ?? [] }); yield { content: content(parts, "", again) } }
        else if (event === "error") failure = data.message ?? "The run stopped."
        else if (event === "chat") refreshChats()
        else if (event === "done") break
      }
    } catch (e: any) {
      if (e?.name !== "AbortError") failure = e?.message ?? "The connection to the server dropped."
    } finally {
      endRun()
    }
    parts = parts.map((p) => (p.type === "tool-call" && p.result === undefined ? { ...p, result: "" } : p))
    set({ parts })
    if (failure) set({ error: failure })
    yield { content: content(parts, failure, again) }
  },
}

/** A saved chat as the two messages it had, for reopening it from Recents. Sets the store for the panel too. */
export async function loadChat(id: string): Promise<any[] | null> {
  try {
    const c = await getJSON<{ app: string; parts: any; files: LibFile[]; slug: string | null; error: string; seconds?: number; messages?: { role: "user" | "assistant"; text: string }[] }>(`api/chats/${id}`)
    const guide = c.slug ? await getJSON<Guide>(`api/guides/${c.slug}`).catch(() => null) : null
    const arr: Part[] = Array.isArray(c.parts) ? c.parts : c.parts?.parts ?? []
    set({ guide, parts: arr, files: c.files ?? [], openFiles: [], tab: "guide", running: false, panel: false, error: c.error ?? "", startedAt: 1, endedAt: 1 + (c.seconds ?? 1) * 1000 })
    if (c.messages?.length) {
      const card = content([], "", true).filter((x) => x.type === "file")
      return c.messages.map((m) => m.role === "user"
        ? { role: "user", content: [{ type: "text", text: m.text }] }
        : { role: "assistant", content: [{ type: "text", text: m.text }, ...card], status: { type: "complete", reason: "stop" } })
    }
    const done = prep(arr).map((p: any) => (p.type === "tool-call" && p.result === undefined ? { ...p, result: "" } : p))
    return [
      { role: "user", content: [{ type: "text", text: c.app }] },
      { role: "assistant", content: content(done, c.error), status: { type: "complete", reason: "stop" } },
    ]
  } catch { return null }
}
