// MCP stdio server: search, fetch_page, try_console. Spawned by Codex. Never write to stdout except through the transport.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { Budget, fetchPage, fmtPage, search, tryConsole } from "./tools.ts";

const budget = new Budget();
const server = new McpServer({ name: "tools", version: "0.1.0" });
const ok = (text: string) => ({ content: [{ type: "text" as const, text }] });
const fail = (e: unknown) => ({ content: [{ type: "text" as const, text: `error: ${(e as Error).message}` }], isError: true });

server.registerTool("search_web", {
  description: "Search the web for a provider's developer docs. Returns up to 10 titles and URLs. At most 4 per run. Best effort: if it returns nothing useful, use fetch_page on a URL you know.",
  inputSchema: { query: z.string().min(2).max(200).describe("search query, for example 'Slack API OAuth app distribution review'") },
  annotations: { readOnlyHint: true, openWorldHint: true },
}, async ({ query }) => {
  try {
    const hits = await search(query, budget);
    return ok(hits.length ? hits.map((h, i) => `${i + 1}. ${h.title}\n   ${h.url}`).join("\n") : "no results; try fetch_page on a docs URL you know");
  } catch (e) { return fail(e); }
});

server.registerTool("fetch_page", {
  description: "Fetch one public web page and return its readable text (about 8,000 characters). Use it to read a provider's own docs. Public http(s) only.",
  inputSchema: { url: z.string().url().describe("http(s) URL") },
  annotations: { readOnlyHint: true, openWorldHint: true },
}, async ({ url }) => {
  try { budget.take("fetch"); return ok(fmtPage(await fetchPage(url))); } catch (e) { return fail(e); }
});

server.registerTool("try_console", {
  description: "Open a provider's developer console page once in a headless browser and report where it leads: the final URL, the title, and whether a sign-in wall stops it. Never signs in. One call per run.",
  inputSchema: { url: z.string().url().describe("developer console URL, for example https://github.com/settings/developers") },
  annotations: { readOnlyHint: true, openWorldHint: true },
}, async ({ url }) => {
  try {
    const r = await tryConsole(url, budget, process.env.SHOT_DIR);
    return ok(JSON.stringify(r, null, 2));
  } catch (e) { return fail(e); }
});

await server.connect(new StdioServerTransport());
