/* Writes the site's icons from their drawings (art/icons/site.json,
   lib/icon-family.js): one file for each in src/assets/img/icons/, which
   the stylesheets use as masks, and the paths that scripts draw with, in
   src/assets/js/util/icons.js and the others in SCRIPTS below.
     node scripts/gen-icons.mjs          write them
     node scripts/gen-icons.mjs --check  fail if a file is not what it would write (npm run icons) */
import { readFileSync, writeFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { family, familyId } from "../lib/icon-family.js";
import { menuSprite } from "../lib/menu-icons.js";

const DIR = new URL("../src/assets/img/icons/", import.meta.url);
const SCRIPTS = ["util/icons.js", "util/dom.js", "util/results-card-view.js", "share/share.js"];
const check = process.argv.includes("--check"), wrong = [];
const put = (url, text) => { const was = existsSync(url) ? readFileSync(url, "utf8") : null; if (was === text) return; check ? wrong.push(url.pathname.split("/src/")[1]) : writeFileSync(url, text); };

const names = new Set(Object.keys(family).map((id) => `${id}.svg`));
for (const f of readdirSync(DIR)) if (!names.has(f)) { if (check) wrong.push(`assets/img/icons/${f} (no such icon)`); else rmSync(new URL(f, DIR)); }
for (const [id, f] of Object.entries(family)) put(new URL(`${id}.svg`, DIR), `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="currentColor" fill-rule="evenodd"><path d="${f.d[20]}"/></svg>\n`);

/* The menus' icons in one file, so that a page's menu carries a name for
   each and not its drawing: every page has the whole menu in it, and the
   browser keeps the file. The five sections have their filled form too. */
put(new URL("../src/assets/img/menu-icons.svg", import.meta.url), menuSprite());

/* A stylesheet's mask names its file with the drawing's own mark, because a
   browser keeps a picture for a year: a new drawing needs a new address. */
const CSS = new URL("../src/assets/css/partials/", import.meta.url);
for (const f of readdirSync(CSS, { recursive: true })) if (f.endsWith(".css")) {
  const url = new URL(f, CSS), src = readFileSync(url, "utf8");
  put(url, src.replace(/\/assets\/img\/icons\/([a-z0-9-]+)\.svg(\?v=[0-9a-f]+)?/g, (m, id) => { if (!family[id]) throw new Error(`gen-icons: ${f} asks for ${id}.svg, which the family does not have`); return `/assets/img/icons/${id}.svg?v=${createHash("sha256").update(family[id].d[20]).digest("hex").slice(0, 8)}`; }));
}

/* Each script that draws icons keeps the few it needs between two marks, so
   a page never loads the whole list for one cross. "next=arrow-right" keeps
   arrow-right under the name next. */
let paths = 0;
for (const file of SCRIPTS) {
  const url = new URL(`../src/assets/js/${file}`, import.meta.url), src = readFileSync(url, "utf8"), a = src.indexOf("/* icons:start"), b = src.indexOf("/* icons:end */");
  if (a < 0 || b < 0) throw new Error(`gen-icons: ${file} has lost its marks`);
  const keys = [...new Set(/\/\* icons:start ([^*]*)\*\//.exec(src)[1].match(/[A-Za-z0-9=-]+/g))];
  const lines = keys.map((k) => { const [key, name = key] = k.split("="), id = familyId(name); if (!id) throw new Error(`gen-icons: ${file} asks for "${name}", which the family does not have`); return `  ${JSON.stringify(key)}: "${family[id].d[20]}",`; });
  paths += keys.length;
  put(url, `${src.slice(0, src.indexOf("*/", a) + 2)}\n${lines.join("\n")}\n  ${src.slice(b)}`);
}
if (check) { if (wrong.length) { console.log(`  FAIL  these are not what gen-icons writes: ${wrong.join(", ")}. Run node scripts/gen-icons.mjs.`); process.exit(1); } console.log(`  PASS  ${names.size} icon files and ${paths} paths in ${SCRIPTS.length} scripts are the drawings of art/icons/site.json`); }
