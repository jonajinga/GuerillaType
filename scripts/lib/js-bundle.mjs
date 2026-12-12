/* Bundling the site's scripts at build time (plans/bundling.md, release
   452). esbuild reads src/assets/js and writes the bundle to
   .cache/js-bundle/out with a manifest; eleventy.config.js runs it before
   the pages are written (so the pages' preload lists can be read from the
   manifest, scripts/lib/module-graph.mjs) and puts it in _site/assets/js
   after the copy of the source, before the imports are versioned.

   Code splitting, ES modules, no runtime: what the browser receives is
   still plain modules. Every module that anything outside the bundle
   asks for by its address is an entry, written at that same address:

     A. every /assets/js/ address named in the site's own files
        (templates, inline module scripts, the service worker), and in the
        scripts themselves;
     B. every module a script asks for by an address it builds as it runs
        (rewritten below).
   The roots of the preload lists must be entries too (closure, below).

   Code that two entries share goes into a chunk named by its contents
   (/assets/js/chunks/). A module is in exactly one place, so it runs
   once on a page whichever entry asked for it.

   Every module that is not an entry is also copied as it is written, to
   its own address, as before bundling: nothing the site serves asks for
   one, but a gate imports modules by path in the browser (about 870
   times, profiles.js above all), without the build's ?v=, so it has
   always had a copy of its own beside the page's; it still does.

   Addresses built as the page runs. In a chunk, a relative address would
   resolve from /assets/js/chunks/, so before esbuild reads a file each
   one becomes the module's full address (/assets/js/...):
     R1. import("./x.js" + V), a literal followed by a version or a retry;
     R2. import(`../panels/${file}.js`), a folder and a name;
     R3. any other quoted "./x.js" or "../x.js" that is not an import's
         own specifier: Stats' PARTS table, the panels' fresh(), the
         workers' new URL("./x.js", import.meta.url).
   esbuild leaves an import it cannot follow as it is, so these load the
   entry at its address, with the build's ?v= added by the versioner. */
import fs from "node:fs";
import path from "node:path";

export const JS_ROOT = path.resolve("src/assets/js");
export const OUT_DIR = path.resolve(".cache/js-bundle/out");
export const MANIFEST = path.resolve(".cache/js-bundle/manifest.json");
const SKIP_DIR = /^og(\/|$)/;

const posix = (p) => p.split(path.sep).join("/");
const exists = (rel) => !SKIP_DIR.test(rel) && fs.existsSync(path.join(JS_ROOT, rel)) && fs.statSync(path.join(JS_ROOT, rel)).isFile();

function walk(dir, test, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!["node_modules", ".git"].includes(e.name)) walk(p, test, out); }
    else if (test(p)) out.push(p);
  }
  return out;
}

export function sourceModules() {
  return walk(JS_ROOT, (p) => p.endsWith(".js")).map((p) => posix(path.relative(JS_ROOT, p))).filter((r) => !SKIP_DIR.test(r));
}

/* R1 to R3, on one file's text. `found` collects the entries they name. */
const R1 = /(\bimport\s*\(\s*)(["'])(\.\.?\/[^"'\n]+?\.js)\2(\s*\+)/g;
const R2 = /(\bimport\s*\(\s*`)(\.\.?\/[^`$\n]*?)\$\{/g;
const R3 = /(?<!\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(["'])(\.\.?\/[\w./-]+\.js)\1/g;
export function rewrite(rel, text, found = new Set()) {
  const dir = path.posix.dirname(rel);
  const abs = (spec) => path.posix.normalize(path.posix.join(dir, spec));
  let out = text.replace(R1, (m, a, q, spec, plus) => { const t = abs(spec); if (exists(t)) found.add(t); return `${a}${q}/assets/js/${t}${q}${plus}`; });
  out = out.replace(R2, (m, a, prefix) => {
    const full = abs(prefix + "x");
    const folder = path.posix.dirname(full), start = path.posix.basename(full).slice(0, -1);
    for (const f of fs.existsSync(path.join(JS_ROOT, folder)) ? fs.readdirSync(path.join(JS_ROOT, folder)) : []) {
      if (f.endsWith(".js") && f.startsWith(start)) found.add(path.posix.join(folder, f));
    }
    return `${a}/assets/js/${folder}/${start}\${`;
  });
  out = out.replace(R3, (m, q, spec) => { const t = abs(spec); if (!exists(t)) return m; found.add(t); return `${q}/assets/js/${t}${q}`; });
  return out;
}

/* A and B: the entries, as paths under src/assets/js. An address, not a
   path a build script reads ("src/assets/js/x.js", "../assets/js/x.js"). */
const NAMED = /(?<![\w.])\/assets\/js\/([\w./-]+?\.js)\b/g;
const LAZY = /\bimport\s*\(\s*(["'])(\.\.?\/[\w./-]+\.js)\1\s*\)/g;

export function collectEntries() {
  const entries = new Set();
  const named = NAMED;
  /* A. The site's own files outside the scripts. */
  const siteFiles = walk(path.resolve("src"), (p) => /\.(njk|md|html)$/.test(p) && !p.startsWith(JS_ROOT + path.sep));
  for (const f of siteFiles) for (const m of fs.readFileSync(f, "utf8").matchAll(named)) if (exists(m[1])) entries.add(m[1]);
  /* B, and A in the scripts. */
  for (const rel of sourceModules()) {
    const text = fs.readFileSync(path.join(JS_ROOT, rel), "utf8");
    rewrite(rel, text, entries);
    for (const m of text.matchAll(named)) if (exists(m[1])) entries.add(m[1]);
    /* C. A module loaded later by name, import("./x.js"), keeps its own
       file and address instead of a hashed chunk: the browser fetches it
       on its own either way, and gates and readers know it by its name. */
    for (const m of text.matchAll(LAZY)) {
      const t = posix(path.join(path.posix.dirname(rel), m[2]));
      if (!t.startsWith("..") && !SKIP_DIR.test(t) && exists(t)) entries.add(t);
    }
  }
  /* D. Modules a gate reaches inside the page, as the page's own copy,
     by their address and the page's version: an entry keeps that
     address. The file is small and only passes names on; pages still
     load the chunk. */
  for (const rel of GATE_ENTRIES) if (exists(rel)) entries.add(rel);
  return [...entries].sort();
}
const GATE_ENTRIES = ["viz/hand-guide.js", "engine/audio-context.js"];

/* The bundle: writes OUT_DIR and MANIFEST. Returns the manifest. */
export async function bundle({ minify = true } = {}) {
  const esbuild = await import("esbuild");
  const entries = collectEntries();
  fs.rmSync(path.dirname(OUT_DIR), { recursive: true, force: true });
  const plugin = {
    name: "gt-addresses",
    setup(build) {
      /* Addresses the rewrite made absolute, the vendor folders and the
         CDN: left as they are, for the browser. */
      build.onResolve({ filter: /^(\/assets\/|https?:)/ }, (a) => (a.kind === "entry-point" ? null : { path: a.path, external: true }));
      /* og/ is lib/og, copied for the replay page and the browser-drawn
         card, and kept byte for byte (check-share-local-png): imported
         at its own address, never bundled. */
      build.onResolve({ filter: /^\.\.?\// }, (a) => {
        const abs = path.resolve(a.resolveDir, a.path);
        const t = posix(path.relative(JS_ROOT, abs));
        if (SKIP_DIR.test(t)) return { path: `/assets/js/${t}`, external: true };
        /* Outside the scripts (satori, under vendor/): left at its own
           address, since it finds its wasm beside itself. */
        if (t.startsWith("..")) return { path: `/assets/${posix(path.relative(path.dirname(JS_ROOT), abs))}`, external: true };
        return null;
      });
      build.onLoad({ filter: /\.js$/ }, (a) => {
        const rel = posix(path.relative(JS_ROOT, a.path));
        if (rel.startsWith("..")) return null;
        return { contents: rewrite(rel, fs.readFileSync(a.path, "utf8")), loader: "js" };
      });
    },
  };
  const r = await esbuild.build({
    entryPoints: entries.map((rel) => path.join(JS_ROOT, rel)),
    outdir: OUT_DIR,
    outbase: JS_ROOT,
    entryNames: "[dir]/[name]",
    chunkNames: "chunks/[hash]",
    bundle: true,
    splitting: true,
    format: "esm",
    target: "es2022",
    platform: "browser",
    minify,
    legalComments: "inline",
    charset: "utf8",
    metafile: true,
    logLevel: "warning",
    logOverride: { "unsupported-dynamic-import": "silent" },
    plugins: [plugin],
  });
  const outRel = (p) => posix(path.relative(OUT_DIR, path.resolve(p)));
  const srcRel = (p) => posix(path.relative(JS_ROOT, path.resolve(p)));
  const manifest = { entries: {}, outputs: {} };
  for (const [file, o] of Object.entries(r.metafile.outputs)) {
    if (!file.endsWith(".js")) continue;
    const rel = outRel(file);
    manifest.outputs[rel] = {
      imports: o.imports.filter((i) => i.kind === "import-statement" && !i.external).map((i) => outRel(i.path)),
      inputs: Object.keys(o.inputs).map(srcRel),
      bytes: o.bytes,
    };
    if (o.entryPoint) manifest.entries[srcRel(o.entryPoint)] = rel;
  }
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest));
  return manifest;
}

/* What a page loads before it can run, for its preload list: each named
   entry's file and the chunks it imports, followed through their own
   imports, as /assets/js/ paths. A root that is not an entry fails, so a
   list never names a file the bundle does not have. */
export function closure(manifest, roots) {
  const order = [], seen = new Set();
  const visit = (out) => { if (seen.has(out)) return; seen.add(out); order.push(out); for (const i of (manifest.outputs[out] || {}).imports || []) visit(i); };
  for (const r of roots) {
    const out = manifest.entries[path.posix.normalize(r)];
    if (!out) throw new Error(`js-bundle: ${r} is not an entry of the bundle (name it in a template, or import it in a script by an address)`);
    visit(out);
  }
  return order.map((rel) => `/assets/js/${rel}`);
}

/* The manifest of this build, when this build bundles (GT_BUNDLED=1,
   set by eleventy.config.js as it bundles), or null. A gate names the
   built site's copy instead (GT_BUNDLE_MANIFEST=_site/.js-bundle.json). */
export function activeManifest() {
  const f = process.env.GT_BUNDLE_MANIFEST || (process.env.GT_BUNDLED === "1" ? MANIFEST : null);
  if (!f || !fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, "utf8"));
}
