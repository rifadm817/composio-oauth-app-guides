import { useSyncExternalStore } from "react"
import { getJSON, type Guide, type GuideListItem, type LibFile, type Part } from "./api"

export type ChatItem = { id: string; app: string; at: string; slug: string | null }

type Run = {
  guide: Guide | null
  parts: Part[]
  files: LibFile[]
  running: boolean
  startedAt: number
  endedAt: number
  openFiles: LibFile[]
  tab: string // "guide" or a file path
  panel: boolean // right panel open
  expanded: boolean
  fresh: number
  chatId: string
  allFiles: boolean
  guides: GuideListItem[]
  chats: ChatItem[]
  error: string
}

let state: Run = {
  guide: null, parts: [], files: [], running: false, startedAt: 0, endedAt: 0,
  openFiles: [], tab: "guide", panel: false, expanded: false, fresh: 0, chatId: "", allFiles: false, guides: [], chats: [], error: "",
}
const subs = new Set<() => void>()
export const get = () => state
export const set = (p: Partial<Run>) => { state = { ...state, ...p }; subs.forEach((f) => f()) }
export function useStore<T>(sel: (s: Run) => T): T {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => sel(state))
}

export function startRun() {
  set({ guide: null, parts: [], files: [], running: true, startedAt: Date.now(), endedAt: 0, openFiles: [], tab: "guide", panel: false, allFiles: false, error: "" })
}
export function endRun() { set({ running: false, endedAt: Date.now() }) }
export function mergeSection(name: string, data: unknown) {
  const g = { ...(state.guide ?? { app: "", slug: "" }), [name]: data } as Guide
  set({ guide: g })
}
export function openGuide() { set({ tab: "guide", panel: true }) }
export function openFile(f: LibFile) {
  const has = state.openFiles.some((x) => x.path === f.path)
  set({ openFiles: has ? state.openFiles : [...state.openFiles, f], tab: f.path, panel: true })
}
export function closeFile(path: string) {
  const openFiles = state.openFiles.filter((x) => x.path !== path)
  set({ openFiles, tab: state.tab === path ? "guide" : state.tab })
}
export async function refreshChats(): Promise<void> {
  try { set({ chats: await getJSON<ChatItem[]>("api/chats") }) } catch { /* offline */ }
}
export async function refreshGuides(): Promise<void> {
  try { set({ guides: await getJSON<GuideListItem[]>("api/guides") }) } catch { /* offline */ }
}
