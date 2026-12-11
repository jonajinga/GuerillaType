/* One page for each template the build writes, read from the build's own
   log ("Writing ./_site/x/index.html from ./src/y.njk"), plus the pages
   that take their content from the address. node pages.mjs build.log > pages.json */
import { readFileSync } from "node:fs";
const log = readFileSync(process.argv[2], "utf8");
const by = new Map();
for (const m of log.matchAll(/Writing \.\/_site\/(.*?)index\.html from \.\/src\/(\S+)/g)) {
  const path = "/" + m[1], tpl = m[2];
  if (!by.has(tpl)) by.set(tpl, []);
  by.get(tpl).push(path);
}
const out = [];
for (const [tpl, paths] of by) {
  paths.sort((a, b) => a.length - b.length || a.localeCompare(b));
  /* the shortest address, and for a template with many pages, one from the middle too */
  out.push({ tpl, path: paths[0], of: paths.length });
  if (paths.length > 20) out.push({ tpl, path: paths[Math.floor(paths.length / 2)], of: paths.length });
}
const EXTRA = [
  ["read: a book", "/read/?book=the-moon-pool"], ["read: a quote", "/read/?quote=q-austen-i-never-wish-to-offend-but-i-am-so-fooli"],
  ["read: an encyclopedia article", "/read/?eb=a"], ["read: a myth", "/read/?myth=prometheus-and-pandora"],
  ["practice: a quote", "/practice/?mode=quote"], ["practice: time 60", "/practice/?mode=time&duration=60"], ["practice: zen", "/practice/?mode=zen"],
];
for (const [tpl, path] of EXTRA) out.push({ tpl, path, of: 1 });
console.log(JSON.stringify(out, null, 1));
