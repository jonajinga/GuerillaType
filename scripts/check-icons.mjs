/* check-icons: the site's icons are our own, and each says one thing
   (plans/icons.md, art/icons/STANDARD.md, art/icons/site.json).

   It holds:
   A. every file in src/assets/img/icons/ and every path the scripts keep
      is what scripts/gen-icons.mjs writes from the family;
   B. the table of meanings: every icon has a name, an idea, and words to
      find it by; no two icons share an address or a drawing; every old
      name in ALIAS leads to an icon, and no old name is also a new one;
   C. a link shows the icon of its address, in the menus, the Settings
      groups, Every mode, the games, today's kinds, and Everything;
   D. every icon a template or a script asks for by name is there;
   E. nothing from another set is left: no pasted 24-unit line drawing,
      and no other set's name in the site's files;
   F. in the built site, when there is one, the pages carry the family;
   G. all of it again for the other build: the menus with accounts have
      places the menus without them have not, and the reverse.

   Node only. Usage: npm run icons */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { family, familyId, placeIcon, ALIAS, ICON_SIZES } from "../lib/icon-family.js";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `\n      ${detail}` : ""}`); };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const walk = (dir, ext) => readdirSync(new URL(`../${dir}/`, import.meta.url), { recursive: true }).filter((f) => ext.test(f)).map((f) => `${dir}/${f}`);

console.log("## A. The files are the family");
let said = "", same = true;
try { said = execFileSync(process.execPath, [new URL("./gen-icons.mjs", import.meta.url).pathname, "--check"], { encoding: "utf8" }); } catch (e) { same = false; said = e.stdout || String(e); }
chk(same, "the icon files and the scripts' paths are what gen-icons writes", said.trim());

console.log("## B. The table of meanings");
const all = Object.entries(family);
const bare = all.filter(([, f]) => !f.name || !f.idea || !(f.words || "").length || ICON_SIZES.some((s) => !f.d[s]));
chk(all.length > 200 && !bare.length, `each of the ${all.length} icons has a name, an idea, words to find it by, and a drawing at ${ICON_SIZES.join(", ")} px`, bare.map(([id]) => id).join(", "));
const byDrawing = new Map(), twins = [];
for (const [id, f] of all) { const d = f.d[20]; if (byDrawing.has(d)) twins.push(`${id} and ${byDrawing.get(d)}`); byDrawing.set(d, id); }
chk(!twins.length, "no two icons are the same drawing", twins.join("; "));
const lost = Object.entries(ALIAS).filter(([, id]) => !family[id]).map(([a, id]) => `${a} to ${id}`), taken = Object.keys(ALIAS).filter((a) => family[a] && ALIAS[a] !== a);
chk(!lost.length && !taken.length, "every old name leads to an icon, and none is also a new icon's name", [...lost, ...taken].join(", "));

console.log("## C. A link shows the icon of its address");
const wrong = [], links = { n: 0 }, borrowed = new Set();
const look = (v, where, seen = new Set()) => {
  if (!v || typeof v !== "object" || seen.has(v)) return; seen.add(v);
  const href = (v.page && v.page.href) || v.href || v.url || v.list;
  if (!Array.isArray(v) && typeof v.icon === "string") {
    if (!familyId(v.icon)) wrong.push(`${where}: no icon named ${v.icon}`);
    const want = placeIcon(href), label = String(v.label || v.title || v.name || "");
    if (want) { links.n++; if (v.icon !== want && !(v.icon === "today" && /^Today.s mission$/.test(label))) wrong.push(`${where}: ${href} shows ${v.icon}, and its icon is ${want}`); }
    else if (href && family[familyId(v.icon)]?.kind === "place") borrowed.add(`${where}: ${href} (${label}) borrows ${v.icon}`);
  }
  for (const x of Object.values(v)) look(x, where, seen);
};
for (const f of ["navigation", "settingsGroups", "modeGroups", "games", "gameBoards", "everything"]) { const m = (await import(`../src/_data/${f}.js`)).default; look(typeof m === "function" ? await m({}) : m, f); }
look((await import("../src/assets/js/today/set.js")).KINDS, "today/set.js");
chk(links.n > 100 && !wrong.length, `${links.n} links in the menus and lists show their own page's icon`, [...new Set(wrong)].slice(0, 12).join("; "));
chk(!borrowed.size, "no place without an icon of its own borrows another's: draw it one in art/icons/places.mjs", [...borrowed].join("; "));

console.log("## D. Every icon asked for by name is there");
const templates = [...walk("src", /\.(njk|md|html)$/)].filter((f) => !/src\/(content|data)\//.test(f)), scripts = walk("src/assets/js", /\.js$/), missing = [];
for (const f of templates) for (const m of read(f).matchAll(/(?:inlineSvg|svgSymbol) "([^"]+)"/g)) if (!familyId(m[1])) missing.push(`${f}: ${m[1]}`);
const kept = new Set([...read("src/assets/js/util/icons.js").matchAll(/^ {2}"([^"]+)": "/gm)].map((m) => m[1]));
for (const f of scripts) {
  const src = read(f);
  if (!/from "[^"]*util\/icons\.js"/.test(src)) continue;
  for (const m of src.matchAll(/\bicon(?:Node|Path)?\(([^()]*)\)/g)) for (const [, name] of m[1].matchAll(/(?:^|[?:,(]\s*)"([a-z][a-z0-9-]*)"/g)) if (!kept.has(name)) missing.push(`${f}: ${name}`);
  for (const m of src.matchAll(/\bicon(?:Name)?: "([a-z0-9-]+)"/g)) if (!kept.has(m[1])) missing.push(`${f}: ${m[1]}`);
}
const stats = new Set([...(/for n in \[([^\]]+)\]/.exec(read("src/stats.njk")) || ["", ""])[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
for (const m of read("src/assets/js/engine/achievement-family-list.js").matchAll(/icon: "([^"]+)"/g)) if (!stats.has(m[1])) missing.push(`stats.njk lacks ${m[1]}`);
for (const f of scripts) for (const m of read(f).matchAll(/statsIcon\(([^)]*)\)/g)) for (const [, name] of m[1].matchAll(/(?:^|[?:|]\s*)"([a-z][a-z0-9-]*)"/g)) if (!stats.has(name)) missing.push(`stats.njk lacks ${name}`);
for (const f of ["games/boss-rules.js", "social/shared-boss.js"]) for (const m of read(`src/assets/js/${f}`).matchAll(/icon: "([^"]+)"/g)) if (!kept.has(m[1])) missing.push(`${f}: ${m[1]}`);
chk(!missing.length, "every name a template or a script asks for is in the family, and in util/icons.js where a script draws it", [...new Set(missing)].join("; "));

console.log("## E. Nothing is left of another set");
const OLD = /viewBox=\\?["']0 0 24 24\\?["'][^>]*fill=\\?["']none\\?["'][^>]*stroke=\\?["']currentColor|\blucide\b/i, left = [];
for (const f of [...templates, ...scripts, ...walk("src/assets/css", /\.css$/), ...walk("src/_data", /\.js(on)?$/), ...walk("lib", /\.js$/), ...walk("functions", /\.js$/)]) if (OLD.test(read(f))) left.push(f);
chk(!left.length, "no template, script, or stylesheet draws or names an icon from another set", left.join(", "));

console.log("## F. The built pages");
if (existsSync(new URL("../_site/index.html", import.meta.url))) {
  const pages = ["index.html", "library/index.html", "settings/index.html", "stats/index.html", "practice/index.html", "guide/index.html"].filter((p) => existsSync(new URL(`../_site/${p}`, import.meta.url)));
  const odd = pages.filter((p) => { const s = [...read(`_site/${p}`).matchAll(/<svg[^>]*class="icon[^>]*>/g)].map((m) => m[0]); return !s.length || s.some((x) => !/viewBox="0 0 (16|20|24|48) \1"/.test(x) && !/icon-use/.test(x) && !/width="?2[04]"?/.test(x) || /stroke=/.test(x)); });
  chk(pages.length === 6 && !odd.length, "the built pages carry the family's drawings", odd.join(", "));
} else console.log("SKIP  there is no built site in _site");

if (!process.env.GT_ICONS_OTHER) {
  const on = process.env.GT_ACCOUNTS === "1", other = on ? "without accounts" : "with accounts";
  console.log(`## G. The same ${other}`);
  let told = "", right = true;
  try { execFileSync(process.execPath, [fileURLToPath(import.meta.url)], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, GT_ACCOUNTS: on ? "" : "1", GT_ICONS_OTHER: "1" } }); } catch (e) { right = false; told = String(e.stdout || e).split("\n").filter((l, n, all) => /^FAIL|^Error/.test(l) || /^FAIL/.test(all[n - 1] || "")).join("\n      "); }
  chk(right, `every check passes ${other}`, told);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
