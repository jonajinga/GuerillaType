/* The page the owner plays on a phone: the site's own test, one game, and one
   book page out of a served build, each whole in one file, with the site's
   keyboard up (plans/touch-keyboard.md).
   BASE_URL=http://127.0.0.1:9701 node art/touch-keyboard/make-trial.mjs <folder> */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { build } from "esbuild";
import { chromium } from "playwright";
import { BUILDS, wear } from "./builds.mjs";
const root = new URL("../../", import.meta.url).pathname, site = root + "_site", base = process.env.BASE_URL || "http://127.0.0.1:9701", out = process.argv[2];
mkdirSync(out, { recursive: true });
const PAGES = [
  { id: "test", path: "/practice/", search: "?mode=time&duration=60&vkbd=1" },
  { id: "game", path: "/practice/game/", search: "?vkbd=1", play: true },
  { id: "book", path: "/practice/", search: "?mode=book&book=meditations&vkbd=1" },
];
const TYPE = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg", json: "application/json", js: "text/javascript", css: "text/css" };
const uri = (p) => `data:${TYPE[p.split(".").pop()]};base64,${readFileSync(site + p).toString("base64")}`;
/* The built scripts, whose addresses carry a version. A part that loads later
   is left out unless the page asked for it, or the keyboard may. */
let asked = new Set();
const KEYS = /\/(keyboards|engine\/sounds|util|games|og|quarters\/art)\//;
const plain = { name: "plain", setup(x) {
  x.onResolve({ filter: /./ }, (a) => { if (a.kind !== "dynamic-import" || a.namespace === "none") return; const f = new URL(a.path.replace(/\?.*/, ""), "http://x" + (a.importer.startsWith(site) ? a.importer.slice(site.length) : "/")).pathname; return asked.has(f) || KEYS.test(f) ? undefined : { path: f, namespace: "none" }; });
  /* An address made of a name and the version is the name. */
  x.onLoad({ filter: /assets\/js\/.*\.js$/, namespace: "file" }, (a) => ({ contents: readFileSync(a.path, "utf8").replace(/import\(("\.[^"]+")\s*\+\s*[\w$]+\)/g, "import($1)").replace(/import\(`(\.[^`$]+)\$\{[^}]*\}`\)/g, 'import("$1")'), resolveDir: a.path.replace(/[^/]*$/, "") }));
  x.onLoad({ filter: /./, namespace: "none" }, (a) => ({ contents: `throw new Error('not in this trial: ${a.path}')` })); x.onResolve({ filter: /\?v=/ }, (a) => x.resolve(a.path.replace(/\?v=.*/, ""), { importer: a.importer, resolveDir: a.resolveDir, kind: a.kind })); x.onResolve({ filter: /^\/assets\// }, (a) => ({ path: site + a.path.replace(/\?.*/, "") })); } };
const b = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});
/* What a browser holds for each of the builds, to be put in the trial's own. */
const seeds = {};
for (const x of BUILDS) {
  const c = await b.newContext({ serviceWorkers: "block" }), p = await c.newPage(); await p.goto(base + "/privacy/");
  const mod = await p.evaluate(() => "/assets/js/profiles.js" + new URL([...document.scripts].find((s) => /\?v=/.test(s.src)).src).search);
  await p.evaluate(wear, { b: x, mod, more: { mobileKeyboard: "on" } });
  seeds[x.id] = await p.evaluate(() => Object.fromEntries(["tt:profiles", "tt:active-profile", "tt:meta"].concat(Object.keys(localStorage).filter((k) => /profile/.test(k))).map((k) => [k, localStorage.getItem(k)]).filter(([, v]) => v !== null)));
  await c.close();
}
for (const s of PAGES) {
  /* What the page asks for while it is used. */
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" }), p = await c.newPage();
  asked = new Set();
  p.on("response", (r) => { const u = new URL(r.url()); if (u.origin === base && r.status() === 200) asked.add(u.pathname); });
  await p.goto(base + s.path + s.search, { waitUntil: "load" }); await p.waitForTimeout(2500);
  if (s.play) { await p.tap("#game-start"); await p.waitForTimeout(9000); await p.tap("#game-pause"); await p.tap("#gx-quit"); await p.waitForTimeout(2500); }
  await c.close();
  let html = readFileSync(site + s.path + "index.html", "utf8");
  /* One bundle of the page's own modules, in the page's order. */
  const mods = [...new Set([...html.matchAll(/<script type=module(?: src="\/assets\/js\/([^"?]+)[^>]*>|>import ?"\/assets\/js\/([^"?]+))/g)].map((m) => m[1] || m[2]))];
  const js = ((await build({ stdin: { contents: mods.map((m) => `import "./${m}";`).join("\n"), resolveDir: site + "/assets/js" }, bundle: true, minify: true, loader: { ".json": "json" }, format: "esm", plugins: [plain], write: false, target: "safari16", define: { "location.search": "__SEARCH", "import.meta.url": "__HERE" }, logLevel: "error" })).outputFiles[0].text).replace(/\/assets\/img\/menu-icons\.svg(\?[^#"'`$]*)?#/g, "#mi-");
  const files = {}; for (const f of asked) if (/^\/(data|assets\/(img|foot|vendor|css\/themes))\//.test(f)) files[f] = uri(f);
  const sheet = (f) => readFileSync(site + f, "utf8").replace(/url\("?(\/assets\/[^")?]+)[^")]*"?\)/g, (m, f) => (asked.has(f) ? `url("${uri(f)}")` : 'url("data:,")'));
  html = html.replace(/<link href="(\/assets\/css\/[^"?]+)[^>]*rel=stylesheet>/g, (m, f) => `<style>${sheet(f)}</style>`).replace(/<link[^>]*rel="?(?:manifest|preload|modulepreload|canonical|alternate|icon|apple-touch-icon|preconnect|dns-prefetch)[^>]*>/g, "")
    .replace(/<script type=module src="[^>]*><\/script>/g, "").replace(/<meta[^>]*http-equiv="?content-security[^>]*>/gi, "").replace(/\blocation\.search\b/g, "__SEARCH");
  /* The site's addresses answered from this file, and nothing sent out. */
  for (const f of ["/assets/img/brand-mark-96.png", "/assets/img/brand-mark-96-light.png"]) files[f] ||= uri(f);
  html = html.replace(/"\/assets\/img\/brand-mark-96-light\.png"/g, `"${uri("/assets/img/brand-mark-96-light.png")}"`);
  const shim = `<script>window.__SEARCH=${JSON.stringify(s.search)};window.__HERE=location.href;window.__FILES=${JSON.stringify(files).replace(/<\//g, "<\\/")};(function(){try{var B=${JSON.stringify(seeds).replace(/<\//g, "<\\/")},w=window.name;if(B[w]&&localStorage.getItem("trial-build")!==w){localStorage.clear();for(var k in B[w])localStorage.setItem(k,B[w][k]);localStorage.setItem("trial-build",w)}}catch(e){}})();(function(){var F=window.__FILES,at=function(u){try{return new URL(u,location.href).pathname}catch(e){return ""}},real=window.fetch.bind(window);
window.fetch=function(u,o){var k=at(u&&u.url||u);return F[k]?real(F[k],{signal:o&&o.signal}):Promise.resolve(new Response("",{status:404}))};navigator.sendBeacon=function(){return true};
["replaceState","pushState"].forEach(function(n){var f=history[n].bind(history);history[n]=function(a,b){try{f(a,b)}catch(e){}}});
var d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:d.get,set:function(v){d.set.call(this,F[at(v)]||v)},configurable:true});
var sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){sa.call(this,n,this.tagName==="IMG"&&n==="src"?F[at(v)]||v:v)};
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(a&&a.getAttribute("href")[0]!=="#")e.preventDefault()},true)})();</script>`;
  html = html.replace(/<script data-late-modules>[\s\S]*?<\/script>/, "");
  const faces = (sheet("/assets/css/fonts.css").match(/@font-face\{[^}]*\}/g) || []).filter((x) => x.includes("data:font")).join("");
  const sprite = readFileSync(site + "/assets/img/menu-icons.svg", "utf8").replace(/<\?xml[^>]*>/, "").replace(/<svg/, '<svg style="display:none"').replace(/ id="/g, ' id="mi-');
  html = html.replace(/\/assets\/img\/menu-icons\.svg(\?[^#"]*)?#/g, "#mi-").replace(/<body[^>]*>/, (m) => m + sprite + `<style>${faces}</style>`);
  html = html.replace(/"\/assets\/css\/fonts\.css[^"]*"/g, '"data:text/css,"');
  html = html.replace(/<head[^>]*>/, (m) => m + shim).replace(/(<img[^>]*?src=)"?(\/assets\/[^"?\s>]+)[^"\s>]*"?/g, (m, a, f) => (files[f] ? `${a}"${files[f]}"` : m)).replace(/\ssrcset="[^"]*"/g, "");
  html = html.replace("</body>", () => `<script type="module">${js.replace(/<\/script/g, "<\\/script")}</script></body>`);
  if (!/<\/body>/.test(html)) html += `<script type="module">${js.replace(/<\/script/g, "<\\/script")}</script>`;
  writeFileSync(`${out}/${s.id}.html`, html);
  console.log(s.id, mods.join(" "), Object.keys(files).length + " files", Math.round(html.length / 1024) + " KB");
}
await b.close();
