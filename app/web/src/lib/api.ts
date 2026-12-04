export const BASE = import.meta.env.BASE_URL
export const url = (p: string) => BASE + p.replace(/^\//, "")

export type Level = "easy" | "medium" | "hard" | "partner-only" | "approval-gated" | string
export type Label = "official" | "reported" | "tested" | "unverified"
export type Evidence = { label?: string; source_ids?: (number | string)[]; quote?: string }
export type Source = { id: number | string; title: string; url: string; read_at?: string; kind?: string; fetched?: string }
export type Span = { min?: number; max?: number; unit?: string; unknown?: boolean; range?: string; evidence?: Evidence }
export type Guide = {
  app: string
  slug: string
  website?: string
  checked_at?: string
  origin?: "agent" | "uploaded" | string
  composio?: { managed?: boolean; toolkit?: string; own_app_reasons?: string[] }
  composio_snippet?: { ts?: string; py?: string }
  difficulty?: { level?: Level; reason?: string; evidence?: Evidence }
  time?: { setup?: Span; approval?: Span }
  requirements?: { item: string; why?: string; evidence?: Evidence }[]
  blockers?: { blocker: string; fix?: string; evidence?: Evidence }[]
  steps?: { n?: number; text: string; code?: string; who?: "agent" | "you" | string; url?: string; why_human?: string; evidence?: Evidence }[]
  sources?: Source[]
  unverified?: string[]
  chat_blocks?: string[]
  limits_while_waiting?: { limit: string; applies_to?: string; evidence?: Evidence }[]
  values?: { name: string; value: string; where?: string; evidence?: Evidence }[]
  proposal?: { markdown: string; checked_at?: string; added: number; removed: number } | null
  history?: { id: string; at: string; action: "written" | "proposed" | "approved" | "kept"; added: number; removed: number }[]
  gates?: { name: string; required_for?: string; recurs?: string }[]
  uploaded_markdown?: string
  markdown?: string
}
export type GuideListItem = {
  slug: string
  app: string
  website?: string
  difficulty?: string
  setup?: string
  approval?: string
  blocker?: string
  managed?: boolean
  evidence?: Partial<Record<Label, number>>
  checked_at?: string
  origin?: string
}
/** "6 weeks", "4 to 6 weeks"; undefined when the guide has no sourced figure. */
export function span(t?: Span): string | undefined {
  if (!t || t.unknown) return undefined
  if (t.range) return t.range
  if (t.min == null) return undefined
  const u = t.unit ?? ""
  return t.max != null && t.max !== t.min ? `${t.min} to ${t.max} ${u}` : `${t.min} ${u}`
}
export type Part = {
  type: "tool-call" | "text" | "reasoning"
  toolCallId?: string
  toolName?: string
  args?: Record<string, unknown>
  argsText?: string
  result?: unknown
  isError?: boolean
  text?: string
}
export type LibFile = { path: string; title: string }

export async function getJSON<T>(p: string): Promise<T> {
  const r = await fetch(url(p))
  if (!r.ok) throw new Error(`${r.status}`)
  return r.json()
}

export async function* sse(res: Response): AsyncGenerator<{ event: string; data: any }> {
  const reader = res.body!.getReader()
  const dec = new TextDecoder()
  let buf = ""
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    let i
    while ((i = buf.search(/\r?\n\r?\n/)) >= 0) {
      const block = buf.slice(0, i)
      buf = buf.slice(i).replace(/^\r?\n\r?\n/, "")
      let event = "message"
      const data: string[] = []
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith("event:")) event = line.slice(6).trim()
        else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""))
      }
      if (!data.length) continue
      let parsed: any = data.join("\n")
      try { parsed = JSON.parse(parsed) } catch { /* keep text */ }
      yield { event, data: parsed }
    }
  }
}
