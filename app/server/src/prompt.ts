import fs from "node:fs";
import path from "node:path";
import { LIBRARY_DIR, PROMPT_FILE } from "./paths.ts";
import { lookupToolkit } from "./store.ts";

/** The prompt is read on every run, so prompts/agent.md can be edited without a restart. */
export function loadPrompt(app: string): string {
  // The Composio list lookup is done here, so the agent does not spend tool calls on it.
  const kit = lookupToolkit(app);
  const composio = kit
    ? `Found in the Composio list: "${kit.name}", toolkit slug ${kit.slug}, ${kit.managed ? "under \"Composio-managed OAuth available\" (managed: true)" : "under \"Bring your own OAuth app\" (managed: false)"}.`
    : "Not found in the Composio list by this name. If the input is a website or an unusual name, run one `grep -i` on `managed-auth.md` with the provider's name; else managed is false.";
  // Composio's own-app guide for this app, if the link list has one
  let own = "";
  try {
    const slug = (kit?.slug ?? app).toLowerCase().replace(/[^a-z0-9]+/g, "_");
    own = fs.readFileSync(path.join(LIBRARY_DIR, "auth-guides-links.txt"), "utf8").split("\n").find(l => l.trim().toLowerCase().endsWith("/" + slug))?.trim() ?? "";
  } catch { /* no link list */ }
  return fs.readFileSync(PROMPT_FILE, "utf8")
    .replaceAll("{{OWN_GUIDE}}", own ? `Composio's own-app guide for this app: ${own} (fetch it once with \`fetch_page\`).` : "Composio has no own-app guide page for this app.")
    .replaceAll("{{COMPOSIO}}", composio)
    .replaceAll("{{APP}}", app.replace(/[\r\n]+/g, " ").slice(0, 120))
    .replaceAll("{{DATE}}", new Date().toISOString().slice(0, 10));
}
