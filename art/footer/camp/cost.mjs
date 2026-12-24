/* What the camp costs in bytes against today's footer. Build first with
   GT_ACCOUNTS=1, then: node art/footer/camp/cost.mjs */
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { transformSync } from "esbuild";
import C from "clean-css";
import { parts } from "./board.mjs";
const here = new URL("./", import.meta.url), root = new URL("../../../", import.meta.url), rd = (f, b = here) => readFileSync(new URL(f, b), "utf8"), gz = (s) => gzipSync(s, { level: 9 }).length;
const d = JSON.parse(/^const D=(.*);$/m.exec(rd("board.html"))[1]), q = (s) => (/[?&=\s]/.test(s) ? `"${s}"` : s), say = (t, s) => console.log(`${t}: ${s.length} bytes, ${gz(s)} gzip`);
const rows = `<script>(function(){var f=document.currentScript.previousElementSibling;f.setAttribute("data-rows","");f.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".cs__name button");b&&b.setAttribute("aria-expanded",b.getAttribute("aria-expanded")==="true"?"false":"true")})})()</script>`;
const one = (at) => `<link rel=stylesheet href=/assets/css/foot.css><footer class=cs role=contentinfo><div class=cs__scene><div class=cs__art></div><nav class=cs__nav aria-label="Site directory"><div class=cs__camp></div>${d.dirs.on.map((g) => `<section class=cs__post aria-labelledby=cs-${g.id}><h2 class=cs__name id=cs-${g.id}><button type=button aria-expanded=false aria-controls=cl-${g.id}>${g.label}</button><span>${g.label}</span></h2><ul id=cl-${g.id}>${g.items.map(([l, h]) => `<li><a href=${q(h)}${h === at ? " aria-current=page" : ""}>${l}</a>`).join("")}</ul></section>`).join("")}</nav></div><div class=cs__near-by><div class=gf__bar data-foot-line></div><div class=cs__words><p>GuerillaType is a free maximalist typing website that offers the tyranny of choice to all Comrades. Power to the typists!<p class=cs__stake><a class=plate href=/changelog/#release-${d.rel}><span>Release</span> <b>${d.rel}</b></a></div></div></footer>${rows}`;
for (const p of ["about/index.html", "library/index.html"]) { const h = rd("_site/" + p, root), i = h.indexOf("<footer class=site-footer"), j = h.indexOf("</script>", h.indexOf("</footer>", i)) + 9, n = one("/" + p.replace("index.html", "")); console.log(`${p}: footer ${j - i} -> ${n.length} bytes; page gzip ${gz(h)} -> ${gz(h.slice(0, i) + n + h.slice(j))}`); }
const foot = rd("../foot.js"), line = foot.slice(foot.indexOf("/* A line to type")), min = (s) => transformSync(s, { minify: true, target: "es2020" }).code;
say("stylesheet", new C({ level: 1 }).minify(rd("camp.css")).styles);
const { heads, beret, ...him } = parts, base = min(rd("light.js") + rd("scene.js") + line) + JSON.stringify(him);
say("script and drawing", base); say("friends and the beret, only where they show", JSON.stringify({ heads, beret }));
