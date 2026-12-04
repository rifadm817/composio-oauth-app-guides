import fs from "node:fs";
import path from "node:path";
import { CHROMIUM, LIBRARY_DIR, SERVER_DIR } from "./paths.ts";

export function bwrapAvailable(): boolean {
  return process.env.AGENT_NO_BWRAP !== "1" && ["/usr/bin/bwrap", "/bin/bwrap"].some(p => fs.existsSync(p));
}

/**
 * Writes a wrapper script that runs the Codex binary inside bubblewrap, and returns its path.
 * Inside: read-only /usr and the minimum /etc, the library (read-only), the server's src and node_modules
 * (read-only, for the MCP server), a private writable run folder. Not mounted: the home folder and everything else.
 */
export function codexWrapper(runHome: string): string | undefined {
  if (!bwrapAvailable()) return undefined;
  let bin: string;
  try { bin = fs.realpathSync(path.join(SERVER_DIR, "node_modules", "@openai", "codex-linux-x64", "vendor", "x86_64-unknown-linux-musl", "bin", "codex")); }
  catch { return undefined; }
  const node = fs.realpathSync(process.execPath);
  const lib = fs.realpathSync(LIBRARY_DIR);
  const ro = (p: string) => ["--ro-bind", p, p];
  const args: string[] = [
    "--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin", "--symlink", "usr/lib", "/lib", "--symlink", "usr/lib64", "/lib64", "--symlink", "usr/sbin", "/sbin",
    "--dir", "/etc", ...["ssl", "ca-certificates", "resolv.conf", "hosts", "nsswitch.conf", "passwd", "group", "localtime"].flatMap(f => fs.existsSync(`/etc/${f}`) ? ro(`/etc/${f}`) : []),
    "--proc", "/proc", "--dev", "/dev", "--tmpfs", "/tmp",
    "--bind", runHome, runHome,
    ...ro(bin), ...(node.startsWith("/usr/") ? [] : ro(node)),
    ...ro(lib),
    // the browser for try_console (read-only), when it is installed outside /usr
    ...(fs.existsSync(CHROMIUM) && !CHROMIUM.startsWith("/usr/") ? ro(path.dirname(fs.realpathSync(CHROMIUM))) : []),
    ...ro(path.join(SERVER_DIR, "src")), ...ro(path.join(SERVER_DIR, "node_modules")), ...ro(path.join(SERVER_DIR, "package.json")),
    "--unshare-pid", "--unshare-ipc", "--unshare-uts", "--die-with-parent", "--new-session", "--chdir", lib,
  ];
  const q = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;
  const bw = fs.existsSync("/usr/bin/bwrap") ? "/usr/bin/bwrap" : "/bin/bwrap";
  // The SDK writes the --output-schema file in the host tmp folder; bind that one file into the sandbox.
  const script = `#!/bin/sh
extra=""
prev=""
for a in "$@"; do
  if [ "$prev" = "--output-schema" ]; then extra="--ro-bind $a $a"; fi
  prev="$a"
done
exec ${bw} ${args.map(q).join(" ")} $extra ${q(bin)} "$@"
`;
  const file = path.join(runHome, "codex-wrap.sh");
  fs.writeFileSync(file, script, { mode: 0o700 });
  return file;
}
