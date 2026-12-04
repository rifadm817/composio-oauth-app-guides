const WINDOW = 3_600_000;
const MAX = Number(process.env.RUNS_PER_HOUR ?? 3);
const hits = new Map<string, number[]>();
const active = new Set<string>();

export function clientIp(h: (n: string) => string | undefined, fallback: string): string {
  return h("cf-connecting-ip")?.trim() || h("x-forwarded-for")?.split(",")[0].trim() || fallback;
}

/** Returns a release function, or an error string. */
export function acquire(ip: string): { release: () => void } | { error: string; status: number } {
  if (process.env.NO_RATE_LIMIT === "1") return { release: () => {} };
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(t => now - t < WINDOW);
  if (active.has(ip)) return { error: "One run at a time. Wait for the current one to finish.", status: 429 };
  if (recent.length >= MAX) return { error: `Limit is ${MAX} runs per hour. Try again later, or open a ready guide.`, status: 429 };
  recent.push(now); hits.set(ip, recent); active.add(ip);
  return { release: () => { active.delete(ip); } };
}
