import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_DIR = path.resolve(here, "..");
export const APP_DIR = path.resolve(SERVER_DIR, "..");
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(APP_DIR, "data");
export const GUIDES_DIR = path.join(DATA_DIR, "guides");
/** Guides kept as plain Markdown files (one per app), so a person can edit them. */
export const GUIDES_MD_DIR = path.join(DATA_DIR, "guides-md");
/** One JSON file per finished run, so a chat can be reopened from Recents. */
export const CHATS_DIR = path.join(DATA_DIR, "chats");
/** A re-check of an app that already has a guide waits here until a person approves it. */
export const PROPOSALS_DIR = path.join(DATA_DIR, "proposals");
/** One JSON file per guide: what was written, proposed, approved or kept, newest last. */
export const HISTORY_DIR = path.join(DATA_DIR, "history");
export const AUDIT_FILE = path.join(DATA_DIR, "audit.json");
export const LIBRARY_DIR = process.env.LIBRARY_DIR ? path.resolve(process.env.LIBRARY_DIR) : path.join(APP_DIR, "library");
export const WEB_DIST = path.join(APP_DIR, "web", "dist");
export const PROMPT_FILE = path.join(SERVER_DIR, "prompts", "agent.md");
/** The Chromium that `npx playwright install chromium` put in the user's cache, unless CHROMIUM_PATH names one. */
function findChromium(): string {
  const base = path.join(os.homedir(), ".cache", "ms-playwright");
  try {
    for (const d of fs.readdirSync(base).filter(n => /^chromium-\d+$/.test(n)).sort().reverse()) {
      const exe = path.join(base, d, "chrome-linux64", "chrome");
      if (fs.existsSync(exe)) return exe;
    }
  } catch { /* no cache folder */ }
  return "";
}
export const CHROMIUM = process.env.CHROMIUM_PATH ?? findChromium();
