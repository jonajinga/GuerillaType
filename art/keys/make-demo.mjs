/* Makes the boards of plans/keys.md to be pressed: the site's own pages out
   of a served build, before and after, at 390 and 1440 px.
   BASE_URL=http://127.0.0.1:8793 node art/keys/make-demo.mjs <folder> */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { seed, SCENES } from "./scenes.mjs";
const here = new URL(".", import.meta.url).pathname, site = here + "../../_site", base = process.env.BASE_URL || "http://127.0.0.1:8793", out = process.argv[2], only = process.argv[3]?.split(",");
mkdirSync(out, { recursive: true });
const type = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg" };
const data = (p) => { const f = p.split(/[?#]/)[0]; try { return `data:${type[f.split(".").pop()]};base64,${readFileSync(site + f).toString("base64")}`; } catch { return "data:,"; } };
const sprite = readFileSync(site + "/assets/img/menu-icons.svg", "utf8").replace(/<\?xml[^>]*>/, "").replace(/<svg/, '<svg style="display:none"').replace(/ id="/g, ' id="mi-');
const b = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {}), sheets = new Map();
for (const s of SCENES) for (const w of [390, 1440]) {
  if (only && !only.includes(s.id)) continue;
  const c = await b.newContext({ viewport: { width: w, height: s.h?.[w] || 800 }, serviceWorkers: "block", isMobile: w < 500, hasTouch: w < 500 }), p = await c.newPage(), fonts = new Set();
  p.on("response", (r) => { const u = new URL(r.url()); if (u.pathname.endsWith(".woff2")) fonts.add(u.pathname); });
  await p.goto(base + s.url, { waitUntil: "load" });
  if (s.seed) { await p.evaluate(seed); await p.reload({ waitUntil: "load" }); }
  await p.waitForTimeout(1500); await s.prep?.(p, w); await p.waitForTimeout(700);
  const got = await p.evaluate((starts) => {
    const y = Math.round(scrollY); document.querySelectorAll("script, noscript, template, .section-panel, .site-footer, #tippy, [data-tippy-root], .toast, #toast, .announce, .backdrop").forEach((e) => e.remove());
    document.querySelectorAll("dialog:not([open])").forEach((e) => e.remove()); document.querySelectorAll("dialog[open]").forEach((d) => { d.dataset.wasModal = d.matches(":modal") ? "1" : ""; d.removeAttribute("open"); });
    document.querySelectorAll("[data-tip]").forEach((e) => e.removeAttribute("data-tip")); document.querySelectorAll("video, audio, iframe").forEach((e) => e.remove());
    for (const q of starts) document.querySelectorAll(q).forEach((e) => { e.dataset.key = "start"; });
    document.querySelectorAll("[srcset]").forEach((e) => e.removeAttribute("srcset")); document.querySelectorAll("img").forEach((e) => { e.removeAttribute("loading"); if (e.currentSrc) e.setAttribute("src", new URL(e.currentSrc).pathname); });
    document.querySelectorAll("canvas").forEach((e) => { try { const i = new Image(); i.src = e.toDataURL("image/webp", .7); i.className = e.className; i.id = e.id; i.setAttribute("style", e.getAttribute("style") || ""); i.style.width = e.clientWidth + "px"; i.style.height = e.clientHeight + "px"; e.replaceWith(i); } catch {} });
    const at = (e, not) => [...e.attributes].filter((a) => !not.test(a.name)).map((a) => `${a.name}="${a.value.replace(/"/g, "&quot;")}"`).join(" ");
    return { y, html: at(document.documentElement, /pointer|theme/), body: at(document.body, /^$/), css: [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => new URL(l.href).pathname), inner: document.body.innerHTML };
  }, s.start || []);
  await c.close();
  const css = got.css.filter((f) => !/fonts\.css|themes\//.test(f)).map((f) => readFileSync(site + f, "utf8")).join("\n").replace(/@font-face\{[^}]*\}/g, "").replace(/url\("?(\/assets\/[^")]+)"?\)/g, (m, f) => `url("${data(f)}")`);
  const face = (readFileSync(site + "/assets/css/fonts.css", "utf8").match(/@font-face\{[^}]*\}/g) || []).filter((x) => [...fonts].some((f) => x.includes(f))).join("").replace(/url\((\/[^)]+)\)/g, (m, f) => `url("${data(f)}")`);
  const inner = got.inner.replace(/(?:https?:\/\/[^"']*)?\/assets\/img\/menu-icons\.svg(\?[^#"]*)?#/g, "#mi-").replace(/src="(\/[^"]+)"/g, (m, f) => `src="${data(f)}"`).replace(/url\((&quot;|'|")?(\/assets\/[^)&'"]+)(&quot;|'|")?\)/g, (m, a, f) => `url('${data(f)}')`);
  const page = `<!DOCTYPE html><html ${got.html} data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${s.name}</title><style>${face}${css}</style><style data-after media="not all">${readFileSync(here + "places.css", "utf8")}</style></head><body ${got.body}>${inner}${sprite}<script>const START=${got.y};${readFileSync(here + "press.js", "utf8").replace(/<\/script/g, "<\\/script")}</script></body></html>`.replace(/(<img [^>]*class="site-brand__mark")/, (m) => `${m} data-dark="${data("/assets/img/brand-mark-96-light.png")}"`);
  writeFileSync(`${out}/${s.id}-${w}.html`, page); console.log(s.id, w, Math.round(page.length / 1024) + " KB");
}
await b.close();
