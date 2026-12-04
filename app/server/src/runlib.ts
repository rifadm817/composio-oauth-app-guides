import fs from "node:fs";
import path from "node:path";
import { LIBRARY_DIR } from "./paths.ts";
import { resolveLibraryPath } from "./tools.ts";
import type { Part } from "./schema.ts";

export type Emit = (event: string, data: unknown) => void;

/** Library .md files named in a shell command that reads files. */
export function libraryFilesFromCommand(cmd: string): { path: string; title: string }[] {
  if (!/\b(cat|head|tail|sed|less|nl|bat|awk|grep|rg|more)\b/.test(cmd)) return [];
  const out: { path: string; title: string }[] = [];
  const tokens = cmd.replace(/^.*?-lc\s+/, "").split(/[\s'"`|;&<>()]+/).filter(Boolean);
  for (const t of tokens) {
    if (!/\.md$/i.test(t)) continue;
    const rel = t.replace(/^\.\//, "").replace(new RegExp("^" + LIBRARY_DIR.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "/"), "");
    const abs = resolveLibraryPath(rel);
    if (!abs || !fs.statSync(abs).isFile()) continue;
    out.push({ path: path.relative(fs.realpathSync(LIBRARY_DIR), abs), title: mdTitle(abs) });
  }
  return out;
}

export function mdTitle(abs: string): string {
  try {
    const head = fs.readFileSync(abs, "utf8").slice(0, 2000);
    const h = /^#\s+(.+)$/m.exec(head);
    if (h) return h[1].replace(/<[^>]+>/g, "").trim().slice(0, 100);
    const fm = /^title:\s*(.+)$/m.exec(head);
    if (fm) return fm[1].replace(/["']/g, "").trim();
  } catch { /* ignore */ }
  return path.basename(abs);
}

/** Map a Codex shell command to a UI tool part, or null to hide it (ls, find, pwd and the like). */
export function toolForCommand(cmd: string): { name: "search_docs" | "read_file"; args: Record<string, string> } | null {
  const c = cmd.replace(/^.*?-lc\s+/, "").replace(/^['"]|['"]$/g, "");
  const toks = c.split(/[\s'"`|;&<>()]+/).filter(Boolean);
  const g = toks.findIndex(t => t === "rg" || t === "grep");
  if (g >= 0) {
    const q = toks.slice(g + 1).find(t => !t.startsWith("-") && !/\.(md|json|txt|tsv)$/.test(t) && t !== "." && !/^\d+$/.test(t));
    return { name: "search_docs", args: { query: q ?? "" } };
  }
  if (/\b(cat|head|tail|sed|nl|less|more|bat)\b/.test(c)) {
    const f = toks.find(t => /\.(md|json|txt|tsv)$/.test(t));
    if (f) return { name: "read_file", args: { path: f.replace(/^\.\//, "") } };
  }
  return null;
}

export class Parts {
  private map = new Map<string, Part>();
  files: { path: string; title: string }[] = [];
  upsert(p: Part, id: string) { this.map.set(id, p); }
  list(): Part[] { return [...this.map.values()]; }
  addFiles(f: { path: string; title: string }[], emit: Emit) {
    const fresh = f.filter(x => !this.files.some(y => y.path === x.path));
    if (!fresh.length) return;
    this.files.push(...fresh);
    emit("files", this.files);
  }
}

export function toolPart(id: string, name: string, args: Record<string, unknown>, result?: unknown, isError = false): Part {
  return { type: "tool-call", toolCallId: id, toolName: name, args, argsText: JSON.stringify(args), ...(result !== undefined ? { result } : {}), ...(isError ? { isError } : {}) };
}

export function parseGuideJson(text: string): any | null {
  const t = text.trim();
  const s = t.indexOf("{"), e = t.lastIndexOf("}");
  if (s < 0 || e < s) return null;
  try { const j = JSON.parse(t.slice(s, e + 1)); return j && typeof j === "object" && j.difficulty ? j : null; } catch { return null; }
}
