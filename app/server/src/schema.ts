import { z } from "zod";

export const Evidence = z.object({
  label: z.enum(["official", "reported", "tested", "unverified"]),
  source_ids: z.array(z.string()),
  quote: z.string().optional(),
}).superRefine((e, ctx) => {
  if (e.label !== "unverified" && e.source_ids.length === 0)
    ctx.addIssue({ code: "custom", message: "evidence other than unverified needs a source id" });
});

const Range = z.union([
  z.object({ min: z.number(), max: z.number(), unit: z.string(), evidence: Evidence }),
  z.object({ unknown: z.literal(true) }),
]);

export const Guide = z.object({
  app: z.string(),
  slug: z.string(),
  website: z.string(),
  checked_at: z.string(),
  origin: z.enum(["agent", "uploaded", "draft"]), // draft = a Markdown file in data/guides-md, not checked by the agent
  composio: z.object({
    managed: z.boolean(),
    toolkit: z.string().nullable(),
    auth_types: z.array(z.string()),
    category: z.string().optional(),
    lookup_read_at: z.string(),
    own_app_reasons: z.array(z.string()),
  }),
  difficulty: z.object({
    level: z.enum(["easy", "medium", "hard", "partner-only"]),
    reason: z.string(),
    evidence: Evidence,
  }),
  time: z.object({ setup: Range, approval: Range }),
  gates: z.array(z.object({
    name: z.string(), required_for: z.string(), duration: Range.optional(), recurs: z.string().optional(),
  })),
  limits_while_waiting: z.array(z.object({ limit: z.string(), applies_to: z.string(), evidence: Evidence })),
  requirements: z.array(z.object({ item: z.string(), why: z.string(), evidence: Evidence })),
  blockers: z.array(z.object({ blocker: z.string(), fix: z.string(), evidence: Evidence })),
  steps: z.array(z.object({
    n: z.number(), text: z.string(), who: z.enum(["agent", "you"]),
    url: z.string().optional(), why_human: z.string().optional(), evidence: Evidence,
  })),
  cost: z.object({ fee: z.string().nullable(), evidence: Evidence }).optional(),
  sources: z.array(z.object({
    id: z.string(), title: z.string(), url: z.string(), read_at: z.string(),
    kind: z.enum(["official", "reported"]),
    fetched: z.enum(["read", "snippet", "blocked"]),
  })),
  unverified: z.array(z.string()),
  // the exact things the developer types or copies: redirect URL, scopes, fields. Only values with a source.
  values: z.array(z.object({ name: z.string(), value: z.string(), where: z.string(), evidence: Evidence })).optional(),
  // which components the chat answer shows for this guide
  chat_blocks: z.array(z.enum(["summary", "actions"])).optional(),
  changes_since: z.array(z.object({ date: z.string(), what: z.string() })).optional(),
  composio_snippet: z.object({ ts: z.string(), py: z.string() }).optional(),
  uploaded_markdown: z.string().optional(),
});
export type Guide = z.infer<typeof Guide>;

export const SECTION_NAMES = ["difficulty", "time", "requirements", "blockers", "steps", "sources", "unverified"] as const;

/** Hand-written JSON Schema for Codex outputSchema (OpenAI strict style: all props required, no extras).
 *  Looser than the zod schema on purpose (the server validates and repairs). */
const ev = {
  type: "object", additionalProperties: false, required: ["label", "source_ids", "quote"],
  properties: {
    label: { type: "string", enum: ["official", "reported", "tested", "unverified"] },
    source_ids: { type: "array", items: { type: "string" } },
    quote: { type: "string" },
  },
};
const rng = {
  type: "object", additionalProperties: false, required: ["min", "max", "unit", "unknown", "evidence"],
  properties: {
    min: { type: "number" }, max: { type: "number" }, unit: { type: "string" },
    unknown: { type: "boolean" }, evidence: ev,
  },
};
export const GUIDE_JSON_SCHEMA = {
  type: "object", additionalProperties: false,
  required: ["app", "website", "composio", "composio_snippet", "difficulty", "time", "gates", "limits_while_waiting", "requirements", "blockers", "steps", "sources", "unverified", "values", "chat_blocks"],
  properties: {
    app: { type: "string" }, website: { type: "string" },
    composio: {
      type: "object", additionalProperties: false,
      required: ["managed", "toolkit", "auth_types", "own_app_reasons"],
      properties: {
        managed: { type: "boolean" }, toolkit: { type: "string" },
        auth_types: { type: "array", items: { type: "string" } },
        own_app_reasons: { type: "array", items: { type: "string" } },
      },
    },
    composio_snippet: {
      type: "object", additionalProperties: false, required: ["ts", "py"],
      properties: { ts: { type: "string" }, py: { type: "string" } },
    },
    difficulty: {
      type: "object", additionalProperties: false, required: ["level", "reason", "evidence"],
      properties: { level: { type: "string", enum: ["easy", "medium", "hard", "partner-only"] }, reason: { type: "string" }, evidence: ev },
    },
    time: { type: "object", additionalProperties: false, required: ["setup", "approval"], properties: { setup: rng, approval: rng } },
    gates: {
      type: "array", items: {
        type: "object", additionalProperties: false, required: ["name", "required_for", "recurs"],
        properties: { name: { type: "string" }, required_for: { type: "string" }, recurs: { type: "string" } },
      },
    },
    limits_while_waiting: {
      type: "array", items: {
        type: "object", additionalProperties: false, required: ["limit", "applies_to", "evidence"],
        properties: { limit: { type: "string" }, applies_to: { type: "string" }, evidence: ev },
      },
    },
    requirements: {
      type: "array", items: {
        type: "object", additionalProperties: false, required: ["item", "why", "evidence"],
        properties: { item: { type: "string" }, why: { type: "string" }, evidence: ev },
      },
    },
    blockers: {
      type: "array", items: {
        type: "object", additionalProperties: false, required: ["blocker", "fix", "evidence"],
        properties: { blocker: { type: "string" }, fix: { type: "string" }, evidence: ev },
      },
    },
    steps: {
      type: "array", items: {
        type: "object", additionalProperties: false, required: ["n", "text", "who", "url", "why_human", "evidence"],
        properties: {
          n: { type: "number" }, text: { type: "string" }, who: { type: "string", enum: ["agent", "you"] },
          url: { type: "string" }, why_human: { type: "string" }, evidence: ev,
        },
      },
    },
    sources: {
      type: "array", items: {
        type: "object", additionalProperties: false, required: ["id", "title", "url", "read_at", "kind", "fetched"],
        properties: {
          id: { type: "string" }, title: { type: "string" }, url: { type: "string" }, read_at: { type: "string" },
          kind: { type: "string", enum: ["official", "reported"] }, fetched: { type: "string", enum: ["read", "snippet", "blocked"] },
        },
      },
    },
    unverified: { type: "array", items: { type: "string" } },
    values: {
      type: "array",
      items: {
        type: "object", additionalProperties: false, required: ["name", "value", "where", "evidence"],
        properties: { name: { type: "string" }, value: { type: "string" }, where: { type: "string" }, evidence: ev },
      },
    },
    chat_blocks: { type: "array", items: { type: "string", enum: ["summary", "actions"] } },
  },
} as const;

export type Part =
  | { type: "text"; text: string }
  | { type: "reasoning"; text: string }
  | { type: "tool-call"; toolCallId: string; toolName: string; args: Record<string, unknown>; argsText: string; result?: unknown; isError?: boolean };

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "guide";
}
