/* The account service's routes, read from its source (docs/accounts-api.md).

   Routes are declared by hand in workers/api/src/index.ts, in route():
     - `m === "GET" && pathname === "/x"` (one line);
     - `const v = match(pathname, "/x/:id");` then `v && m === "GET"`;
     - `if (pathname === "/x") { if (m === "GET") ... }` blocks;
     - the live races' own router, live/routes.ts, which splits the path
       into `parts` and tests `parts[1] === "name"` and `parts.length`.
   This module reads those shapes and returns one record per route.
   Both the page generator and the gate use it, so they cannot disagree. */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname, posix } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = join(ROOT, "workers/api/src");

const read = (f) => readFileSync(join(SRC, f), "utf8");

/* alias or function name -> source file (relative to src/) */
function importMap(text, dir = "") {
  const map = {};
  const file = (rel) => posix.normalize(posix.join(dir, rel.replace(/\.js$/, ".ts")));
  for (const m of text.matchAll(/^import \* as (\w+) from "(\.[^"]+)";/gm)) map[m[1]] = file(m[2]);
  for (const m of text.matchAll(/^import \{([^}]+)\} from "(\.[^"]+)";/gm))
    for (const n of m[1].split(",")) {
      const [fn, as] = n.trim().split(/\s+as\s+/);
      map[as || fn] = { file: file(m[2]), fn };
    }
  return map;
}

/* The comment directly above `export function name` (or `function name`). */
function commentAbove(file, fn) {
  if (!existsSync(join(SRC, file))) return "";
  const lines = readFileSync(join(SRC, file), "utf8").split("\n");
  const at = lines.findIndex((l) => new RegExp(`^(export )?(async )?function ${fn}\\b`).test(l));
  if (at < 1) return "";
  let i = at - 1;
  const out = [];
  if (/\*\/\s*$/.test(lines[i])) {
    while (i >= 0) { out.unshift(lines[i]); if (/\/\*/.test(lines[i])) break; i--; }
  } else if (/^\s*\/\//.test(lines[i])) {
    while (i >= 0 && /^\s*\/\//.test(lines[i])) { out.unshift(lines[i]); i--; }
  }
  return out.join("\n").replace(/\/\*+|\*+\//g, " ").replace(/^\s*(\/\/|\*)\s?/gm, "").replace(/\s+/g, " ").trim();
}

const sortKey = (r) => r.path + " " + r.method;

export function extractRoutes() {
  const idx = read("index.ts");
  const imports = importMap(idx);
  const lines = idx.split("\n");
  const start = lines.findIndex((l) => /^async function route\(/.test(l));
  const end = lines.findIndex((l, i) => i > start && /^}/.test(l));
  const vars = {};
  const routes = [];
  let block = null; // path of an open `if (pathname === "...") {`
  let answer = null; // the open `tradeAnswer` style block: { path }
  const add = (method, path, handler, line) => routes.push({ method, path, handler, line, src: "index.ts" });
  const handlerOf = (s) => {
    const m = s.match(/return\s+(?:await\s+)?(\w+)\.(\w+)\(/) || s.match(/return\s+(\w+)\(/);
    if (!m) return null;
    return m[2] ? { mod: m[1], fn: m[2] } : { mod: null, fn: m[1] };
  };
  for (let i = start + 1; i < end; i++) {
    const l = lines[i];
    if (/^\s*(\/\/|\/\*|\*)/.test(l)) continue;
    const dv = l.match(/^\s*const (\w+) = match\(pathname, "([^"]+)"\);/);
    if (dv) { vars[dv[1]] = dv[2]; continue; }
    const pb = l.match(/^  if \(pathname === "([^"]+)"\) \{$/);
    if (pb) { block = pb[1]; continue; }
    if (block && /^  \}/.test(l)) { block = null; continue; }
    if (answer) {
      if (/^  \}/.test(l)) { answer = null; continue; }
      const a = l.match(/\.answer === "(\w+)"\)\s*return\s+(\w+)\.(\w+)/);
      if (a) add("POST", answer.replace(":answer", a[1]), { mod: a[2], fn: a[3] }, i + 1);
      continue;
    }
    const methods = [...l.matchAll(/\bm === "(GET|POST|PUT|DELETE|PATCH)"/g)].map((x) => x[1]);
    if (!methods.length) continue;
    let path = null;
    const lit = l.match(/pathname === "([^"]+)"/);
    if (lit) path = lit[1];
    else if (block) path = block;
    else {
      const cond = l.slice(0, l.indexOf("return") > 0 ? l.indexOf("return") : l.length);
      const v = [...cond.matchAll(/\b(\w+)\b/g)].map((x) => x[1]).find((w) => vars[w]);
      if (v) path = vars[v];
    }
    if (!path) throw new Error(`accounts-routes: index.ts line ${i + 1} tests a method but no path I can read: ${l.trim()}`);
    if (/\.answer|:answer/.test(path) && /\{\s*$/.test(l)) { answer = path; continue; }
    const h = handlerOf(l);
    for (const method of methods) add(method, path, h, i + 1);
  }
  /* The live races' router. */
  const live = read("live/routes.ts").split("\n");
  const ls = live.findIndex((l) => /^export async function route\(/.test(l));
  const liveImports = importMap(read("live/routes.ts"), "live");
  for (let i = ls + 1; i < live.length; i++) {
    const l = live[i];
    if (/^}/.test(l)) break;
    const m = l.match(/\bm === "(GET|POST|PUT|DELETE)"/);
    const n = l.match(/parts\.length === (\d)/);
    if (!m || !n || !/parts\[1\]/.test(l)) continue;
    const segs = ["live"];
    for (let k = 1; k < +n[1]; k++) {
      const s = l.match(new RegExp(`parts\\[${k}\\] === "([^"]+)"`));
      segs.push(s ? s[1] : ":id");
    }
    const h = l.match(/return\s+(\w+)\(/);
    routes.push({ method: m[1], path: "/" + segs.join("/"), handler: h ? { mod: null, fn: h[1], live: true } : null, line: i + 1, src: "live/routes.ts" });
  }
  /* The one live route whose reply depends on a header (socket or facts). */
  for (const r of routes) {
    if (r.src === "index.ts" && r.handler && !r.handler.live) {
      const imp = r.handler.mod ? imports[r.handler.mod] : imports[r.handler.fn];
      if (imp) { r.file = typeof imp === "string" ? imp : imp.file; if (imp.fn) r.handler.fn = imp.fn; }
    } else if (r.handler && r.handler.live) {
      const imp = liveImports[r.handler.fn];
      r.file = imp ? imp.file : "live/routes.ts";
      if (imp && imp.fn) r.handler.fn = imp.fn;
    }
    r.comment = r.handler && r.file ? commentAbove(r.file, r.handler.fn) : "";
    r.area = r.file || r.src;
    r.key = `${r.method} ${r.path}`;
  }
  /* A parameter's name does not matter to a client: `:id` and `:code` are
     one shape. Keys keep the source names; two routes may not share one. */
  const seen = new Set();
  const out = [];
  for (const r of routes) { if (seen.has(r.key)) continue; seen.add(r.key); out.push(r); }
  out.sort((a, b) => (sortKey(a) < sortKey(b) ? -1 : 1));
  return out;
}

/* The rows a page lists: the keys, from the text between the markers. */
export function keysInPage(text) {
  const m = text.match(/<!-- routes:start -->([\s\S]*?)<!-- routes:end -->/);
  if (!m) return null;
  const keys = [];
  for (const row of m[1].matchAll(/^\| (GET|POST|PUT|DELETE|PATCH) \| `([^`]+)` \|/gm)) keys.push(`${row[1]} ${row[2]}`);
  return keys;
}
