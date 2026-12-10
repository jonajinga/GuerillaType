/* A copy of the tree to build in, for a gate or a release run that needs
   a second build with other settings (release-check's accounts build,
   check-support's switched-on build).

   syncTree makes the copy (the books hard-linked, see below; the rest
   copied, since a build writes in its own tree, src/data/custom-sample.json
   included), kept between runs and brought up to date by size and time, so
   a second run copies only what changed. Times are kept, because
   share-copy compares the build's time with its sources'. linkModules
   points the copy's node_modules at the real ones. */
import { mkdirSync, readdirSync, statSync, lstatSync, rmSync, linkSync, copyFileSync, utimesSync, symlinkSync, realpathSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const MIRROR_SKIP = new Set(["_site", "node_modules", ".git", ".cache", ".claude", "audit", ".wrangler", ".tmp-dbg"]);
const esc = (p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const DATA_RE = new RegExp(`^(${esc(join(ROOT, "src", "data", "books"))}|${esc(join(ROOT, "src", "content"))})/`);

export function syncTree(from, to, top = true) {
  mkdirSync(to, { recursive: true });
  const want = new Set();
  for (const e of readdirSync(from, { withFileTypes: true })) {
    if (MIRROR_SKIP.has(e.name) || (top && e.name.endsWith(".log"))) continue;
    want.add(e.name);
    const a = join(from, e.name), b = join(to, e.name);
    if (e.isDirectory()) { syncTree(a, b, false); continue; }
    if (!e.isFile()) continue;
    const sa = statSync(a);
    let sb = null;
    try { sb = lstatSync(b); } catch {}
    if (sb && sb.isFile() && sb.size === sa.size && Math.abs(sb.mtimeMs - sa.mtimeMs) < 1) continue;
    if (sb && !sb.isFile()) rmSync(b, { recursive: true, force: true });
    /* The books (src/data/books and src/content, 350 of the tree's 390
       MB) are only read by a build, so they are hard-linked, not copied;
       a file git replaces is a new file, and is linked again next run. */
    if (DATA_RE.test(a)) {
      try { if (sb) rmSync(b, { force: true }); linkSync(a, b); continue; } catch { /* another disk: copy */ }
    }
    copyFileSync(a, b);
    utimesSync(b, sa.atime, sa.mtime);
  }
  for (const e of readdirSync(to, { withFileTypes: true })) {
    if (!want.has(e.name) && !MIRROR_SKIP.has(e.name)) rmSync(join(to, e.name), { recursive: true, force: true });
  }
}

/* `mirror` is the copy's folder; `rel` a folder of the real tree. */
export function linkModules(mirror, rel) {
  const real = realpathSync(join(ROOT, rel));
  const at = join(mirror, rel);
  try { if (lstatSync(at).isSymbolicLink() && realpathSync(at) === real) return; rmSync(at, { recursive: true, force: true }); } catch {}
  symlinkSync(real, at);
}
