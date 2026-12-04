// Builds app/library/: Composio docs copied from docs/source, n8n credential pages by sparse checkout.
// n8n docs are under the Commons Clause licence: reference only, never committed, never copied into guides.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, "../..");
const src = path.resolve(app, "../docs/source");
const lib = path.join(app, "library");
fs.mkdirSync(lib, { recursive: true });

for (const f of ["managed-auth.md", "custom-vs-managed.md", "composio-toolkits.json", "auth-guides-links.txt", "auth-guides-index.txt", "auth-guide-googleapps.txt"]) {
  const from = path.join(src, f);
  if (fs.existsSync(from)) { fs.copyFileSync(from, path.join(lib, f)); console.log("copied", f); } else console.log("missing", f);
}
fs.writeFileSync(path.join(lib, "README.md"), `# Library

Reference files for the guide agent.

- managed-auth.md, composio-toolkits.json: which apps Composio manages OAuth for (139) and which are bring your own (548).
- custom-vs-managed.md: when to use your own OAuth app.
- auth-guides-links.txt, auth-guides-index.txt: Composio's own-app guides.
- n8n/: n8n credential pages (reference only).
`);

if (process.argv.includes("--no-n8n")) process.exit(0);
const n8n = path.join(lib, "n8n");
if (fs.existsSync(n8n)) { console.log("n8n already present"); process.exit(0); }
const tmp = fs.mkdtempSync("/tmp/n8n-docs-");
const git = (...a) => execFileSync("git", a, { cwd: tmp, stdio: "inherit" });
try {
  git("clone", "--depth", "1", "--filter=blob:none", "--sparse", "https://github.com/n8n-io/n8n-docs.git", ".");
  git("sparse-checkout", "set", "docs/integrations/builtin/credentials");
  const from = path.join(tmp, "docs/integrations/builtin/credentials");
  fs.mkdirSync(n8n, { recursive: true });
  for (const f of fs.readdirSync(from)) if (f.endsWith(".md")) fs.copyFileSync(path.join(from, f), path.join(n8n, f));
  console.log("n8n credential pages:", fs.readdirSync(n8n).length);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
