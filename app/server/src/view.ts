import type { Guide } from "./schema.ts";
import { guideMarkdown } from "./render.ts";
import { addHistory, dropProposal, lineChange, readGuide, readHistory, readProposal, saveGuide, saveProposal } from "./store.ts";

/** A guide as the web app gets it: with its Markdown, a waiting proposal if there is one, and its history. */
export function guideView(slug: string) {
  const g = readGuide(slug);
  if (!g) return null;
  const markdown = guideMarkdown(g);
  const p = readProposal(slug);
  const proposal = p ? { markdown: guideMarkdown(p), checked_at: p.checked_at, ...lineChange(markdown, guideMarkdown(p)) } : null;
  return { ...g, markdown, proposal, history: readHistory(slug) };
}

/** Save what a run wrote. An app that already has a guide gets a proposal, never a silent overwrite. */
/** A re-check never drops a sourced figure silently: a time the saved guide has with a source, and the new run could not find, is carried over with its source. */
export function keepFigures(prev: Guide, g: Guide): Guide {
  for (const k of ["setup", "approval"] as const) {
    const old: any = prev.time?.[k], now: any = g.time?.[k];
    if (!old || old.unknown || !now?.unknown) continue;
    const ids: string[] = [];
    for (const id of old.evidence?.source_ids ?? []) {
      const src = prev.sources.find(x => x.id === id);
      if (!src) continue;
      let hit = g.sources.find(x => x.url === src.url);
      if (!hit) { hit = { ...src, id: `k${g.sources.length + 1}` }; g.sources.push(hit); }
      ids.push(hit.id);
    }
    if (ids.length) (g.time as any)[k] = { ...old, evidence: { ...old.evidence, source_ids: ids } };
  }
  return g;
}

export function saveRun(g: Guide): void {
  const prev = readGuide(g.slug);
  // No guide yet, or only an unchecked draft: the agent's guide is the first checked version and is saved at once.
  if (!prev || prev.origin !== "agent") { saveGuide(g); addHistory(g.slug, "written"); return; }
  keepFigures(prev, g);
  const c = lineChange(guideMarkdown(prev), guideMarkdown(g));
  if (c.added + c.removed === 0) { addHistory(g.slug, "kept"); return; } // the check found nothing new
  saveProposal(g);
  addHistory(g.slug, "proposed", c.added, c.removed);
}

/** Approve: the proposal becomes the guide. Keep: the proposal is dropped. */
export function decide(slug: string, approve: boolean): boolean {
  const p = readProposal(slug), prev = readGuide(slug);
  if (!p || !prev) return false;
  const c = lineChange(guideMarkdown(prev), guideMarkdown(p));
  if (approve) saveGuide(p);
  dropProposal(slug);
  addHistory(slug, approve ? "approved" : "kept", c.added, c.removed);
  return true;
}
