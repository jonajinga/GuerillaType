/* What each direction costs in bytes, against today's footer, measured on
   built pages. Build first (GT_ACCOUNTS=1), then: node art/footer/cost.mjs */
import { readFileSync, readdirSync } from "node:fs";
import { gzipSync, brotliCompressSync } from "node:zlib";
const root = new URL("../../", import.meta.url), here = new URL("./", import.meta.url);
const rd = (f, b = here) => readFileSync(new URL(f, b), "utf8"), gz = (s) => gzipSync(s, { level: 9 }).length, br = (s) => brotliCompressSync(s).length;
let min = null, css = null;
try { min = (await import("esbuild")).transformSync; } catch { /* sizes unminified then */ }
try { css = (await import("clean-css")).default; } catch { /* the same */ }
const js = async (s) => (min ? min(s, { minify: true, target: "es2020" }).code : s), st = (s) => (css ? new css({ level: 1 }).minify(s).styles || s : s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " "));
const pages = ["about/index.html", "library/index.html", "index.html"], cut = (h) => { const i = h.indexOf("<footer class=site-footer"), j = h.indexOf("</script>", h.indexOf("</footer>", i)) + 9; return [h.slice(0, i), h.slice(i, j), h.slice(j)]; };
const d = JSON.parse(/^const D=(.*);$/m.exec(rd("board.html"))[1]), q = (s) => (/[?&=\s]/.test(s) ? `"${s}"` : s), ret = d.ret.replace(/ aria-hidden="true"/, " aria-hidden=true");
const words = "GuerillaType is a free maximalist typing website that offers the tyranny of choice to all Comrades. Power to the typists!";
const rows = `<script>(function(){var f=document.currentScript.previousElementSibling;f.setAttribute("data-rows","");f.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".gf__group");b&&b.setAttribute("aria-expanded",b.getAttribute("aria-expanded")==="true"?"false":"true")})})()</script>`;
const stamp = `<a class=plate href=/changelog/#release-${d.rel}><span>Release</span> <b>${d.rel}</b></a>`;
const one = (here) => `<footer class=gf role=contentinfo><div class=gf__body><div class=gf__art></div><div class=gf__board><nav aria-label="Site directory">${d.dirs.on.map((g) => `<section class=gf__row aria-labelledby=gf-${g.id}><h2 class=gf__title id=gf-${g.id}><button class=gf__group type=button aria-expanded=false aria-controls=gl-${g.id}><span>${g.label}</span></button><span class=gf__name>${g.label}</span></h2><ul class=gf__links id=gl-${g.id}>${g.items.map(([l, h]) => `<li><a href=${q(h)}${h === here ? " aria-current=page" : ""}>${l}</a>`).join("")}</ul></section>`).join("")}</nav><div class=gf__last><div class=gf__bar data-foot-line></div><a class=gf__next href=/ ><span><small>Next</small>Start typing</span>${ret}</a></div></div><p class=gf__feet>${stamp}</div><div class=gf__end><p>${words}</div></footer>${rows}`;
const css1 = st(rd("foot.css")), cssO = st(rd("others.css")), m = d.m, art = { body: m.body, ear: m.ear, band: m.band, faces: { original: m.faces.original } };
const js1 = await js(rd("foot.js")), partsStill = JSON.stringify(art), partsMove = JSON.stringify({ ...art, faces: { original: m.faces.original, wink: m.faces.wink } });
const camp = await js(rd("camp.js")), partsCamp = JSON.stringify({ body: m.body, ear: m.ear, band: m.band, faces: { calm: m.faces.calm }, boardMark: m.boardMark, keys: m.keys });
const n = readdirSync(new URL("_site/", root), { recursive: true }).filter((f) => f.endsWith(".html")).length;
console.log(`minified: script ${!!min}, style ${!!css}; ${n} pages`);
for (const p of pages) { const h = rd("_site/" + p, root), [a, f, b] = cut(h), now = one("/" + p.replace("index.html", "")); console.log(`${p}: footer ${f.length} -> ${now.length} bytes; page gzip ${gz(h)} -> ${gz(a + now + b)}, brotli ${br(h)} -> ${br(a + now + b)}`); }
const say = (t, s) => console.log(`${t}: ${s.length} bytes, ${gz(s)} gzip`);
const g = rd("_site/assets/css/global.css", root), i = g.indexOf(".site-footer{"); console.log(`global.css today ${g.length}, ${gz(g)} gzip; with direction 1 added ${gz(g + css1) - gz(g)} more, before today's footer rules go`);
say("1 style", css1); say("1 script and drawing, still", js1 + partsStill); say("1 script and drawing, moving", js1 + partsMove); say("2 and 3 style, both", cssO); say("2 script and drawing", camp + partsCamp);
/* A year of lines, one file a month: thirty-one of the site's own short quotes. */
const quotes = JSON.parse(rd("src/data/quotes.json", root)).filter((x) => x.text.length >= 28 && x.text.length <= 58 && !x.text.includes("\n")).slice(0, 31).map((x) => [x.text, x.author]);
say("a month of lines", JSON.stringify(quotes));
