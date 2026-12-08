// Writes Quarters' drawing code and catalog into the site from the
// approved boards (art/quarters, quarters boards 1 and 2, approved by the
// owner on November 28, 2026; plans/quarters.md).
//
//   src/assets/js/quarters/art/*.js       the drawing code itself
//                                         (art/quarters kit, items, frames, room,
//                                         kinds, keycap, and their
//                                         tokens), comments taken out, so
//                                         the browser draws any room at
//                                         any step with any things in it
//                                         from about 50 KB compressed,
//                                         not from thousands of files
//   src/assets/js/quarters/iso/art/*.js   the isometric inside's drawing code
//                                         (art/quarters/iso: kit, room, finishes
//                                         and the things), comments taken
//                                         out; no page imports it yet
//                                         (plans/wq10-build.md); its gzip
//                                         size is held to ISO_GZIP_MAX
//   src/assets/js/engine/quarters-catalog.js
//                                         the things on sale: id, name,
//                                         place, grade; no drawing
//   src/assets/css/partials/pages/quarters-art.css
//                                         the drawings' tokens, light and
//                                         dark by every theme's own mode
//                                         (src/_data/themes.js), and
//                                         their motion, which stops when
//                                         the device asks for less
//
// Run: node scripts/quarters-art.mjs (or --check, which exits 1 when any
// file is stale; scripts/check-quarters.mjs runs it).
//
// Ink and paper follow the theme: the drawings' --q-ink and --q-paper are
// the site's --fg-0 and --bg-0, so every theme, custom ones included,
// draws them in its own ink. A material keeps its hue and takes its dark
// tones under a theme whose mode is dark.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ART = join(ROOT, "art");
export const OUT_DIR = join(ROOT, "src/assets/js/quarters/art");
export const ISO_OUT_DIR = join(ROOT, "src/assets/js/quarters/iso/art");
/* What the isometric inside may weigh, gzipped, all its files together (plans/wq10-build.md, phase 1: 120 KB). The art as the
   main room's centerpiece (centerpiece.mjs, 2.9 KB) took it to 123.1 KB on December 7, 2026, so the limit is 126 KB. */
export const ISO_GZIP_MAX = 126 * 1024;
/* The keyboards on the desk and the pets in their places load as chunks of their own, only when the house shows
   them (plans/wq10-phase6.md), each with a limit of its own. */
export const ISO_KEYBOARDS_MAX = 16 * 1024, ISO_PETS_MAX = 32 * 1024;
/* Field's outside (plans/wq10-phase7-outside.md) is fetched only when the outside shows the field quarters at a step that
   has the new drawing. It is two groups of files, each with a limit of its own (the measured size and 15 percent, at
   most 40 KB): the nature kit, which every later kind's outside draws with too, and the rest (the scene's library, the
   two outsides, the headquarters' rooms and deck). The page asks only for the files a step's outside draws with. */
export const ISO_OUTSIDE_NATURE_MAX = 16 * 1024, ISO_OUTSIDE_FIELD_MAX = 40 * 1024;
/* The fifteen things of the Door, the Roof and the Yard on Field's outside (art/quarters/iso/outside-things.mjs) are a
   chunk of their own, fetched only when one of them is placed, with a limit of its own: 5,409 bytes measured and 15
   percent (at most 12 KB). */
export const ISO_OUTSIDE_THINGS_MAX = 9700;
/* The Treehouse village's outside and the Houseboat's (plans/wq10-phase7-outside.md, the second release of outsides) are one chunk
   each, fetched only when that kind's outside shows, over a small one they share (the build context, the lathe, the panels, the
   render). Each has a limit of its own: the measured size and 15 percent (at most 40 KB). Measured, gzipped: the shared part 5,561 bytes
   (limit 6,400), the Treehouse village 4,435 (5,101), the Houseboat 5,067 (5,828). The things' chunk grew to 7,846 bytes with the
   tree's and the boat's anchors, so its limit is 9,023 (still at most 12 KB). */
export const ISO_OUTSIDE_SHARED_MAX = 6400, ISO_OUTSIDE_TREE_MAX = 5101, ISO_OUTSIDE_BOAT_MAX = 5828;
/* The Mountain cabin's and the Desert outpost's outsides (the third release of outsides) are built the same way: the shared part of
   the first two (above) takes a second small one, the shapes and wall furniture both draw with, and each kind has a chunk of its own,
   fetched only when its outside shows. Each limit is the measured size and 15 percent (at most 40 KB), filled in below. */
export const ISO_OUTSIDE_SHARED18_MAX = 3715, ISO_OUTSIDE_MOUNTAIN_MAX = 6420, ISO_OUTSIDE_DESERT_MAX = 5630;
export const CATALOG_JS = join(ROOT, "src/assets/js/engine/quarters-catalog.js");
export const CSS = join(ROOT, "src/assets/css/partials/pages/quarters-art.css");

/* The places sold (plans/quarters.md): the room's own (Q1) and Door,
   Roof and Yard, outside (Q2). The finishes, the views and the seasonal
   sets come in Q3. */
export const Q1_PLACES = ["shelf", "library", "desk", "wall", "window", "floor", "light", "pet", "door", "roof", "yard", "wallpaper", "flooring"];
/* Drawings that wait for code the site does not have yet. The gorilla
   weather vane waited for the master mark, which release 194 put in the
   site (SITE_CODE above draws it from there). */
const WAITS = new Set([]);
/* What earns a Revolutionary kind or style (decision 53, 57): the
   achievement's id in engine/achievements.js. */
const EARN = { airship: "wpm-100", sub: "streak-365", "style-lighthouse-hq": "days-250" };

/* The sources and how their imports are written in the site. */
const SOURCES = [
  ["vector-best/tokens.mjs", "vb-tokens.js", []],
  ["tokens.mjs", "art-tokens.js", []],
  ["quarters/keycap.mjs", "keycap.js", []],
  ["quarters/kit.mjs", "kit.js", [["../vector-best/tokens.mjs", "./vb-tokens.js"], ["../../lib/og/picture.js", "../../og/picture.js"], ["../tokens.mjs", "./art-tokens.js"]]],
  ["quarters/items.mjs", "items.js", [["./kit.mjs", "./kit.js"], ["./keycap.mjs", "./keycap.js"]]],
  ["quarters/frames.mjs", "frames.js", [["./kit.mjs", "./kit.js"]]],
  ["quarters/room.mjs", "room.js", [["./kit.mjs", "./kit.js"], ["./items.mjs", "./items.js"], ["./frames.mjs", "./frames.js"]]],
  ["quarters/kinds.mjs", "kinds.js", [["./kit.mjs", "./kit.js"], ["./items.mjs", "./items.js"], ["../../lib/og/flags.js", "../../og/flags.js"]]],
];

/* The isometric inside (art/quarters/iso, WQ10): the kit, the room, the
   finishes and the things. Each file keeps its name; "./x.mjs" becomes
   "./x.js", and the three imports that leave the folder point at the
   site's own copies. The boards and the checks stay in the art. */
export const ISO_SOURCES = ["kit", "room", "finishes", "things", "things-lib", "things-more", "things-new", "things-switch", "things-gap", "hero", "desk-things", "floor-things", "wall-things", "kind-insides", "centerpiece"];
const ISO_OUTSIDE = [["../kit.mjs", "../../art/kit.js"], ["../room.mjs", "../../art/room.js"], ["../../../lib/og/picture.js", "../../../og/picture.js"]];
/* The two chunks. The keyboards' core sits beside the core and takes the site's own tokens; the pets sit in a folder
   below and reach the kit and the hero things one level up. */
export const ISO_KEYBOARDS = ["desk-keyboards"];
export const ISO_PETS = ["birds", "coats", "homes", "index", "lib", "quad", "small"];
const KEYBOARDS_SWAPS = [["../../tokens.mjs", "../../art/art-tokens.js"]];
const PETS_SWAPS = [["../kit.mjs", "../kit.js"], ["../hero.mjs", "../hero.js"]];
/* Field's outside: the modules the Bungalow's and Field headquarters' outsides draw with (art/quarters/iso/scene,
   scene-hq and the nature kit), written under iso/art/outside/ with the same folders. Their imports are found by
   resolving each one against the art's own folder: a module of the core goes to its copy in iso/art/, the kit's tokens
   and the og picture file to the site's own, a module of this chunk to its own copy, and the two modules that reach the
   figures or the inside house (paint-hq and inside) to a small site module, iso/outside-site.js, that holds the two
   things the outside takes from them, and likewise the two modules that bring the inside's rugs and desk things only
   for tokens the outside never paints with (floor-things and desk-things, 23 KB gzipped between them and the room). An import that resolves to anything else stops the build. */
export const ISO_OUTSIDE_FIELD = ["nature", "scene/lib", "scene/props", "scene/outside", "scene-hq/deck", "scene-hq/doors", "scene-hq/hq-lib", "scene-hq/room-hq", "scene-hq/outside-hq"];
/* The things' chunk: the two outsides import outsideThings from it, but on the site they take it from outside-site.js,
   which hands the call on to this module once the page has fetched it (and adds nothing until then), so the outside's
   chunk never pulls the things in. */
export const ISO_OUTSIDE_THINGS = ["outside-things"];
export const ISO_OUTSIDE_SHARED = ["outside-17-lib"], ISO_OUTSIDE_TREE = ["outside-tree"], ISO_OUTSIDE_BOAT = ["outside-boat"];
export const ISO_OUTSIDE_SHARED18 = ["outside-18-lib"], ISO_OUTSIDE_MOUNTAIN = ["outside-mountain"], ISO_OUTSIDE_DESERT = ["outside-desert"];
const ISO_OUTSIDE_KINDS = [...ISO_OUTSIDE_SHARED, ...ISO_OUTSIDE_TREE, ...ISO_OUTSIDE_BOAT, ...ISO_OUTSIDE_SHARED18, ...ISO_OUTSIDE_MOUNTAIN, ...ISO_OUTSIDE_DESERT];
export const OUTSIDE_SITE = join(ROOT, "src/assets/js/quarters/iso/outside-site.js");
const CORE_OF_ISO = new Set(ISO_SOURCES);
const OUTSIDE_SHIMMED = new Set(["scene-hq/paint-hq", "scene/inside", "floor-things", "desk-things", "outside-things"]);
/* The drawings measure their own text with Node's Buffer; the browser has none. */
const BYTE_LEN = "const ByteLen = (s) => new TextEncoder().encode(s).length;\n";

/* The master mark in the site (release 194): the art draws it from
   art/phase0/mark.mjs, which the site does not serve; the site's copy
   draws the same mark from lib/og/picture.js (markSvg, written from the
   same construction by scripts/gen-mark.mjs, with the same one-eye rule
   at small sizes), so the gorilla weather vane cuts the mark the site
   shows everywhere else. */
const SITE_CODE = {
  "quarters/kit.mjs": [
    ['import { BANDANAS } from "../../lib/og/picture.js";', 'import { BANDANAS, markSvg as SITE_MARK } from "../../lib/og/picture.js";'],
    ["let MARKMOD = null;", "let MARKMOD = { mark: (t, o) => SITE_MARK({ cut: \"head\", size: o.size, ink: t.ink, paper: t.paper, disc: false }) };"],
    ["let MARKGEOM = null;", "let MARKGEOM = { compactSvg: (svg) => svg };"],
    ['export async function loadMark() { MARKMOD = await import("../phase0/mark.mjs"); MARKGEOM = await import("../parts/geom.mjs"); }', "export async function loadMark() {}"],
  ],
};

/* Comments out: a block comment that starts a line, and a line that is
   only a line comment. Nothing inside a string or a pattern starts a
   line with them in these files. */
export function strip(src) {
  return src
    .replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n/gm, "")
    .replace(/^[ \t]*\/\/[^\n]*\n/gm, "")
    .replace(/\n{2,}/g, "\n");
}
const HEAD = (from) => `/* Generated by scripts/quarters-art.mjs from art/${from}, the approved quarters drawings; do not edit. */\n`;

export function codeFiles() {
  const out = {};
  for (const [from, to, swaps] of SOURCES) {
    let src = readFileSync(join(ART, from), "utf8");
    for (const [a, b] of SITE_CODE[from] || []) {
      if (!src.includes(a)) throw new Error(`quarters-art: ${from} no longer has ${a}`);
      src = src.split(a).join(b);
    }
    for (const [a, b] of swaps) {
      if (!src.includes(`"${a}"`)) throw new Error(`quarters-art: ${from} no longer imports ${a}`);
      src = src.split(`"${a}"`).join(`"${b}"`);
    }
    out[to] = HEAD(from) + strip(src);
  }
  return out;
}

/* One module of the isometric copy: the listed imports swapped, "./x.mjs" turned into "./x.js", any other import that
   leaves the folder refused, the comments out, and Node's Buffer replaced by the browser's own byte count. */
function isoModule(from, swaps, nested = false) {
  let src = readFileSync(join(ART, from), "utf8");
  for (const [a, b] of swaps) src = src.split(`"${a}"`).join(`"${b}"`);
  src = src.replace(/"\.\/([\w-]+)\.mjs"/g, '"./$1.js"');
  if (nested) src = src.replace(/"\.\.\/([\w-]+)\.mjs"/g, '"../$1.js"');
  const bad = src.match(/(?:from|import\()\s*"\.[^"]*"/g)?.filter((m) => !/"\.\/[\w-]+\.js"|"\.\.\/\.\.\/(?:art\/[\w-]+\.js|\.\.\/og\/picture\.js)"|"\.\.\/(?:kit|hero)\.js"/.test(m));
  if (bad?.length) throw new Error(`quarters-art: ${from} imports something the site copy does not have: ${bad.join(", ")}`);
  src = strip(src);
  if (/\bBuffer\b/.test(src)) src = src.replace(/Buffer\.byteLength\(/g, "ByteLen(").replace(/^(import [^\n]*\n)(?!import)/m, `$1${BYTE_LEN}`);
  if (/\bBuffer\b/.test(src)) throw new Error(`quarters-art: ${from} still uses Buffer`);
  return HEAD(from) + src;
}
export function isoFiles() {
  const out = {};
  for (const name of ISO_SOURCES) out[name + ".js"] = isoModule(`quarters/iso/${name}.mjs`, ISO_OUTSIDE);
  return out;
}
/* Field's outside uses a part of each of these modules (the nature kit has twenty-odd kinds and the outside draws
   fourteen; scene/lib and hq-lib carry the inside's figures and fade boxes). The copy keeps what a module of the chunk
   or the site's own outside.js asks for (OUTSIDE_ENTRY) and what those declarations call, over and over until nothing
   changes, so the palm, the willow, the dune and the inside's own helpers stay on the art branch. A module that starts
   using another name just finds it kept, since asking is how a name is kept; the check draws every season and step. */
const OUTSIDE_ENTRY = {
  "scene/lib": ["tokens", "cssDecl", "usedNames"],
  "scene/outside": ["buildOutside", "paintOutside", "flagAt", "SEASONS"],
  "scene-hq/outside-hq": ["buildOutside", "paintOutside", "flagAt", "SEASONS", "YARD_CSS"],
  "outside-things": ["outsideThings", "isoThings", "OUTSIDE_THING_IDS", "ready"],
  "outside-17-lib": ["renderQ"],
  "outside-tree": ["buildTree"],
  "outside-boat": ["buildBoat"],
  "outside-mountain": ["buildMountain"],
  "outside-desert": ["buildDesert"],
};
const DECL = /^(export )?(async )?(function|const|let|class) ([\w$]+)/;
function parseChunks(src) {
  const lines = src.split("\n"), chunks = [];
  let cur = null;
  for (const l of lines) {
    const m = l.match(DECL);
    if (m) { cur = { text: l, name: m[4], exp: !!m[1], fixed: false }; chunks.push(cur); }
    else if (/^[A-Za-z_$]/.test(l)) { cur = { text: l, name: null, exp: false, fixed: true }; chunks.push(cur); }
    else if (cur) cur.text += "\n" + l;
    else chunks.push((cur = { text: l, name: null, exp: false, fixed: true }));
  }
  return chunks;
}
/* The code of a chunk without the text of its strings and templates (the expressions inside a template's ${} stay), so
   a word in a string is not taken for a name. Regular expressions are not looked for: none in these modules holds a quote. */
function codeOnly(src) {
  /* a comment is not code, and an apostrophe in one ("the shelter's") must not be taken for the start of a string */
  src = src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|\s)\/\/[^\n]*/g, "$1");
  let out = "", i = 0;
  const stack = [];                       // "`" while in a template's text, "{" in code inside ${}
  let mode = "code";
  while (i < src.length) {
    const c = src[i];
    if (mode === "code") {
      if (c === '"' || c === "'") { const q = c; i++; while (i < src.length && src[i] !== q) i += src[i] === "\\" ? 2 : 1; i++; out += '""'; continue; }
      if (c === "`") { mode = "tpl"; i++; continue; }
      if (c === "{") stack.push("{");
      if (c === "}") { if (stack.length && stack[stack.length - 1] === "${") { stack.pop(); mode = "tpl"; i++; out += " "; continue; } stack.pop(); }
      out += c; i++;
    } else {
      if (c === "\\") { i += 2; continue; }
      if (c === "`") { mode = "code"; i++; continue; }
      if (c === "$" && src[i + 1] === "{") { stack.push("${"); mode = "code"; i += 2; out += " "; continue; }
      i++;
    }
  }
  /* an object's keys are not names */
  return out.replace(/([{,]\s*)[\w$]+(\s*:)/g, "$1k$2");
}
/* a name by itself: not part of a longer name and not a property after a single dot (a spread's three dots are fine) */
const wordRe = (n) => new RegExp(`(?<![\\w$])(?<!(?<!\\.\\.)\\.)${n.replace(/\$/g, "\\$")}(?![\\w$])`, "g");
/* the names each module of the chunk takes from another, by what it still refers to */
function asked(mods) {
  const want = {};
  for (const [rel, src] of Object.entries(mods)) {
    const body = src.replace(/^import [^\n]*\n/gm, "");
    for (const m of src.matchAll(/^import (\{[^}]*\}|\* as (\w+)) from "([^"]+)"/gm)) {
      const dep = join(dirname(rel), m[3]).replace(/\.m?js$/, "");
      if (!mods[dep]) continue;
      const set = (want[dep] ||= new Set());
      if (m[2]) for (const x of body.matchAll(new RegExp(`\\b${m[2]}\\.([\\w$]+)`, "g"))) set.add(x[1]);
      else for (const part of m[1].slice(1, -1).split(",")) { const [from, as] = part.trim().split(/\s+as\s+/); if (from && wordRe(as || from).test(body)) set.add(from); }
    }
  }
  return want;
}
/* An import line keeps only the names the module still refers to, and goes when none is left. */
function dropUnusedImports(src) {
  const body = src.replace(/^import [^\n]*\n?/gm, "");
  return src.replace(/^import \{([^}]*)\} from ("[^"]+";?)\n?/gm, (m, names, from) => {
    const kept = names.split(",").map((x) => x.trim()).filter((x) => x && wordRe(x.split(/\s+as\s+/).pop()).test(body));
    return kept.length ? `import { ${kept.join(", ")} } from ${from}\n` : "";
  });
}
export function shakeOutside(mods) {
  mods = { ...mods };
  for (let again = true; again;) {
    again = false;
    const want = asked(mods);
    for (const rel of Object.keys(mods)) {
      const keep = new Set([...(OUTSIDE_ENTRY[rel] || []), ...(want[rel] || [])]);
      const chunks = parseChunks(mods[rel]), live = new Set(), todo = chunks.filter((c) => c.fixed || keep.has(c.name));
      todo.forEach((c) => live.add(c));
      while (todo.length) {
        const text = codeOnly(todo.pop().text);
        for (const c of chunks) if (!live.has(c) && wordRe(c.name).test(text)) { live.add(c); todo.push(c); }
      }
      chunks.splice(0, chunks.length, ...chunks.filter((c) => live.has(c)));
      let next = chunks.map((c) => c.text).join("\n");
      next = dropUnusedImports(next);
      if (next !== mods[rel]) { mods[rel] = next; again = true; }
    }
  }
  return mods;
}
/* One module of Field's outside. `rel` is its path under art/quarters/iso without the extension. */
export function outsideModule(rel) {
  const here = join("quarters/iso", rel + ".mjs");
  let src = readFileSync(join(ART, here), "utf8");
  const to = join(ISO_OUT_DIR, "outside", rel + ".js"), dirOut = dirname(to);
  const relTo = (target) => { let r = relative(dirOut, target); if (!r.startsWith(".")) r = "./" + r; return r; };
  src = src.replace(/((?:from|import\()\s*)"(\.[^"]*)"/g, (m, head, spec) => {
    const abs = join(dirname(here), spec), isoRel = abs.startsWith("quarters/iso/") ? abs.slice("quarters/iso/".length).replace(/\.mjs$/, "") : null;
    let target = null;
    if (isoRel && [...ISO_OUTSIDE_FIELD, ...ISO_OUTSIDE_KINDS].includes(isoRel)) target = join(ISO_OUT_DIR, "outside", isoRel + ".js");
    else if (isoRel && OUTSIDE_SHIMMED.has(isoRel)) target = OUTSIDE_SITE;
    else if (isoRel && CORE_OF_ISO.has(isoRel)) target = join(ISO_OUT_DIR, isoRel + ".js");
    else if (abs === "quarters/kit.mjs") target = join(OUT_DIR, "kit.js");
    else if (abs === "../lib/og/picture.js") target = join(ROOT, "src/assets/js/og/picture.js");
    if (!target) throw new Error(`quarters-art: ${here} imports something the site copy does not have: ${spec}`);
    return `${head}"${relTo(target)}"`;
  });
  return strip(src);
}
export function isoOutsideFiles() {
  const mods = {};
  for (const rel of [...ISO_OUTSIDE_FIELD, ...ISO_OUTSIDE_THINGS, ...ISO_OUTSIDE_KINDS]) mods[rel] = outsideModule(rel);
  const out = {};
  for (const [rel, src0] of Object.entries(shakeOutside(mods))) {
    let src = src0;
    if (/\bBuffer\b/.test(src)) src = src.replace(/Buffer\.byteLength\(/g, "ByteLen(").replace(/^(import [^\n]*\n)(?!import)/m, `$1${BYTE_LEN}`);
    if (/\bBuffer\b/.test(src)) throw new Error(`quarters-art: ${rel} still uses Buffer`);
    out[`outside/${rel}.js`] = HEAD(join("quarters/iso", rel + ".mjs")) + src;
  }
  return out;
}
/* The keyboards' chunk and the pets' chunk, by path under the iso copy's folder. */
export function isoChunkFiles() {
  const out = { keyboards: {}, pets: {} };
  for (const name of ISO_KEYBOARDS) out.keyboards[name + ".js"] = isoModule(`quarters/iso/${name}.mjs`, KEYBOARDS_SWAPS);
  for (const name of ISO_PETS) out.pets[`pets/${name}.js`] = isoModule(`quarters/iso/pets/${name}.mjs`, PETS_SWAPS, true);
  return out;
}
/* The gzip size of the copy, file by file and together (the files are
   gzipped one by one when served, so the sum is the honest measure). */
/* Field's outside in its three groups: the nature kit, the things, and the rest. */
export function outsideGroups(all = isoOutsideFiles()) {
  const g = { nature: {}, things: {}, shared: {}, tree: {}, boat: {}, shared18: {}, mountain: {}, desert: {}, rest: {} }, is = (list, n) => list.some((x) => n === `outside/${x}.js`);
  for (const [n, t] of Object.entries(all)) g[n === "outside/nature.js" ? "nature" : is(ISO_OUTSIDE_THINGS, n) ? "things" : is(ISO_OUTSIDE_SHARED, n) ? "shared" : is(ISO_OUTSIDE_TREE, n) ? "tree" : is(ISO_OUTSIDE_BOAT, n) ? "boat" : is(ISO_OUTSIDE_SHARED18, n) ? "shared18" : is(ISO_OUTSIDE_MOUNTAIN, n) ? "mountain" : is(ISO_OUTSIDE_DESERT, n) ? "desert" : "rest"][n] = t;
  return g;
}
export function isoSizes(files = isoFiles()) {
  const per = Object.entries(files).map(([n, t]) => [n, gzipSync(t, { level: 9 }).length]);
  return { per, total: per.reduce((a, [, n]) => a + n, 0) };
}

const list = (rows) => JSON.stringify(rows, null, 0).replace(/\},\{/g, "},\n  {").replace(/^\[/, "[\n  ").replace(/\]$/, ",\n]");
export async function catalogFile() {
  const I = await import(join(ART, "quarters/items.mjs"));
  /* The desk lamp comes with the desk from the Bungalow up and is not sold (the owner, November 28, 2026). */
  const K = await import(join(ART, "quarters/kinds.mjs"));
  const kinds = K.KINDS.map((k) => ({ id: k.id, name: k.name, grade: k.grade === "free" ? "free" : k.grade, steps: k.steps, ...(EARN[k.id] ? { earn: EARN[k.id] } : {}) }));
  const styles = K.STYLES.map((s) => ({ id: s.id, name: s.name, step: s.step, grade: s.grade, ...(EARN[s.id] ? { earn: EARN[s.id] } : {}) }));
  /* The Art place's frames (release 253): the plain wood frame free and
     everyone's, the rest sold at the quarters' grades. */
  const F = await import(join(ART, "quarters/frames.mjs"));
  const frames = F.FRAMES.map((f) => ({ id: f.id, name: f.name, grade: f.grade }));
  const rows = I.ITEMS.filter((it) => it.id !== "desk-lamp" && !WAITS.has(it.id) && Q1_PLACES.includes(it.place) && !it.season && ["standard", "rare", "unique"].includes(it.grade))
    .map((it) => ({ id: it.id, name: it.name.replace(/^Rug, (\w)/, (m, c) => `Rug, ${c}`), place: it.place, grade: it.grade, ...(it.motion ? { motion: it.motion } : {}) }));
  /* Wallpapers and floorings (release 288): drawn by room.mjs, sold like any thing. */
  const R = await import(join(ART, "quarters/room.mjs"));
  for (const w of [...R.WALLPAPERS, ...R.FLOORINGS]) rows.push({ id: w.id, name: w.name, place: w.place, grade: w.grade });
  return `/* The quarters things on sale (plans/quarters.md; quarters boards 1 and 2,
   decisions 7, 59 and 60, and the owner's answer D1: Standard, Rare and
   Unique things are all sold). Generated by scripts/quarters-art.mjs from
   art/quarters/items.mjs; do not edit. Each thing's drawing is the art's
   own (assets/js/quarters/art/items.js), found by the same id. */
export const THINGS = Object.freeze(${list(rows)}.map((t) => Object.freeze(t)));
/* The kinds of quarters (decisions 49 to 55): the field quarters are
   everyone's; a kind is had once and covers all five steps. */
export const KINDS = Object.freeze(${list(kinds)}.map((t) => Object.freeze(t)));
/* The styles of the field quarters' steps (decisions 57 and 58): only
   the outside of their step. */
export const STYLES = Object.freeze(${list(styles)}.map((t) => Object.freeze(t)));
/* The frames of the Art place (release 253): the plain wood frame is
   everyone's; the rest are sold at the quarters' grades. Drawn by
   assets/js/quarters/art/frames.js, found by the same id. */
export const FRAMES = Object.freeze(${list(frames)}.map((t) => Object.freeze(t)));
export const FREE_FRAME = ${JSON.stringify(F.FREE_FRAME)};
`;
}

export async function cssFile() {
  const K = await import(join(ART, "quarters/kit.mjs"));
  const T = (await import(join(ROOT, "src/_data/themes.js"))).default;
  const dark = T.rows.filter((t) => t.mode === "dark").map((t) => `[data-theme="${t.id}"]`).join(",");
  const decl = (mode) => Object.entries(K.VARS[mode]).filter(([k]) => !k.startsWith("q-ink") && !k.startsWith("q-paper")).map(([k, v]) => `--${k}:${v}`).join(";");
  /* The single plays of a page turned and a trophy shining wait for
     the phase that says when they play (plans/quarters.md, Q3). */
  const motion = K.MOTION_RULES.filter((r) => !/^\.(page-turn|shine-host)\{/.test(r)).map((r) => {
    const i = r.indexOf("@keyframes");
    const sel = r.slice(0, i).replace(/(^|\})\s*([^{}]+)\{/g, (m, a, s) => `${a}${s.split(",").map((x) => `.qart ${x.trim()}`).join(",")}{`);
    return sel + r.slice(i);
  }).join("\n");
  /* The pets' loops (release 308, scripts/pets-art.mjs) ride with the
     quarters', on the same classes of the same drawings. */
  const pets = await (await import("./lib/pets-css.mjs")).petCss();
  return `/* Quarters' drawings: their tokens and their motion. Generated by
   scripts/quarters-art.mjs from art/quarters/kit.mjs and the themes'
   modes (src/_data/themes.js); do not edit. */
.qart{--q-ink:var(--fg-0);--q-paper:var(--bg-0);${decl("light")}}
:is(${dark}) .qart{${decl("dark")}}
.qart .qv{${decl("light")}}
${motion}
${pets}
@media (prefers-reduced-motion:reduce){.qart *{animation:none!important}}
`;
}

export async function expected() {
  const files = {};
  for (const [name, text] of Object.entries(codeFiles())) files[join(OUT_DIR, name)] = text;
  for (const [name, text] of Object.entries(isoFiles())) files[join(ISO_OUT_DIR, name)] = text;
  const chunks = isoChunkFiles();
  for (const set of Object.values(chunks)) for (const [name, text] of Object.entries(set)) files[join(ISO_OUT_DIR, name)] = text;
  for (const [name, text] of Object.entries(isoOutsideFiles())) files[join(ISO_OUT_DIR, name)] = text;
  files[CATALOG_JS] = await catalogFile();
  files[CSS] = await cssFile();
  return files;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const files = await expected();
  if (process.argv.includes("--check")) {
    const stale = Object.entries(files).filter(([p, t]) => !existsSync(p) || readFileSync(p, "utf8") !== t).map(([p]) => p.replace(ROOT + "/", ""));
    if (stale.length) { console.error(`quarters-art: stale, run node scripts/quarters-art.mjs:\n  ${stale.join("\n  ")}`); process.exit(1); }
    const z = isoSizes();
    if (z.total > ISO_GZIP_MAX) { console.error(`quarters-art: the inside is ${z.total} bytes gzipped, over ${ISO_GZIP_MAX}:\n  ${z.per.map(([n, b]) => `${n} ${b}`).join("\n  ")}`); process.exit(1); }
    const ch = isoChunkFiles(), kz = isoSizes(ch.keyboards), pz = isoSizes(ch.pets);
    for (const [what, got, max, rows] of [["keyboards", kz.total, ISO_KEYBOARDS_MAX, kz.per], ["pets", pz.total, ISO_PETS_MAX, pz.per]]) {
      if (got > max) { console.error(`quarters-art: the ${what} chunk is ${got} bytes gzipped, over ${max}:\n  ${rows.map(([n, b]) => `${n} ${b}`).join("\n  ")}`); process.exit(1); }
    }
    const og = outsideGroups(), nz = isoSizes(og.nature), oz = isoSizes(og.rest), tz = isoSizes(og.things), sz = isoSizes(og.shared), trz = isoSizes(og.tree), bz = isoSizes(og.boat), s18 = isoSizes(og.shared18), mz = isoSizes(og.mountain), dz = isoSizes(og.desert);
    for (const [what, got, max, rows] of [["the outside's nature kit", nz.total, ISO_OUTSIDE_NATURE_MAX, nz.per], ["Field's outside", oz.total, ISO_OUTSIDE_FIELD_MAX, oz.per], ["the outside's things", tz.total, ISO_OUTSIDE_THINGS_MAX, tz.per], ["the Treehouse village and Houseboat's shared part", sz.total, ISO_OUTSIDE_SHARED_MAX, sz.per], ["the Treehouse village's outside", trz.total, ISO_OUTSIDE_TREE_MAX, trz.per], ["the Houseboat's outside", bz.total, ISO_OUTSIDE_BOAT_MAX, bz.per], ["the Mountain cabin and Desert outpost's shared part", s18.total, ISO_OUTSIDE_SHARED18_MAX, s18.per], ["the Mountain cabin's outside", mz.total, ISO_OUTSIDE_MOUNTAIN_MAX, mz.per], ["the Desert outpost's outside", dz.total, ISO_OUTSIDE_DESERT_MAX, dz.per]]) {
      if (got > max) { console.error(`quarters-art: ${what} is ${got} bytes gzipped, over ${max}:\n  ${rows.map(([n, b]) => `${n} ${b}`).join("\n  ")}`); process.exit(1); }
    }
    console.log(`quarters-art: Field's outside is ${(oz.total / 1024).toFixed(1)} KB gzipped (at most ${ISO_OUTSIDE_FIELD_MAX / 1024}), the nature kit ${(nz.total / 1024).toFixed(1)} KB (at most ${ISO_OUTSIDE_NATURE_MAX / 1024}) the outside's things ${(tz.total / 1024).toFixed(1)} KB (at most ${(ISO_OUTSIDE_THINGS_MAX / 1024).toFixed(1)}, ${ISO_OUTSIDE_THINGS_MAX} bytes), the shared part ${sz.total} bytes (at most ${ISO_OUTSIDE_SHARED_MAX}), the Treehouse village ${trz.total} (${ISO_OUTSIDE_TREE_MAX}) and the Houseboat ${bz.total} (${ISO_OUTSIDE_BOAT_MAX}), the shapes both Mountain and Desert share ${s18.total} (${ISO_OUTSIDE_SHARED18_MAX}), the Mountain cabin ${mz.total} (${ISO_OUTSIDE_MOUNTAIN_MAX}) and the Desert outpost ${dz.total} (${ISO_OUTSIDE_DESERT_MAX})`);
    console.log(`quarters-art: ${Object.keys(files).length} files current; the inside is ${(z.total / 1024).toFixed(1)} KB gzipped (at most ${ISO_GZIP_MAX / 1024}), the keyboards ${(kz.total / 1024).toFixed(1)} KB (at most ${ISO_KEYBOARDS_MAX / 1024}), the pets ${(pz.total / 1024).toFixed(1)} KB (at most ${ISO_PETS_MAX / 1024})`);
  } else {
    mkdirSync(OUT_DIR, { recursive: true });
    mkdirSync(ISO_OUT_DIR, { recursive: true });
    mkdirSync(join(ISO_OUT_DIR, "pets"), { recursive: true });
    mkdirSync(join(ISO_OUT_DIR, "outside/scene"), { recursive: true });
    mkdirSync(join(ISO_OUT_DIR, "outside/scene-hq"), { recursive: true });
    for (const [p, t] of Object.entries(files)) writeFileSync(p, t);
    console.log(`quarters-art: wrote ${Object.keys(files).length} files`);
  }
}
