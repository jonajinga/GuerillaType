/* Makes the page the owner tries the boards on: the real header, menus, and
   typing page out of a served build, with the site's own styles.
   BASE_URL=http://127.0.0.1:8793 node art/header-keys/make-demo.mjs <folder> */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { chromium } from "playwright";
const here = new URL(".", import.meta.url).pathname, site = here + "../../_site", base = process.env.BASE_URL || "http://127.0.0.1:8793", out = process.argv[2];
mkdirSync(out + "/fonts", { recursive: true });
const b = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {}), c = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" }), p = await c.newPage();
const fonts = new Set(); p.on("response", (r) => { const u = new URL(r.url()); if (u.pathname.endsWith(".woff2")) fonts.add(u.pathname); });
await p.goto(base + "/practice/", { waitUntil: "load" }); await p.waitForTimeout(1500); await p.click(".header-pic"); await p.waitForTimeout(700); await p.keyboard.press("Escape"); await p.waitForTimeout(500);
const h = await p.evaluate(() => {
  document.querySelectorAll("script, noscript, .tippy-box, [data-tippy-root]").forEach((e) => e.remove()); document.querySelectorAll("[data-tip]").forEach((e) => e.removeAttribute("data-tip"));
  document.querySelectorAll(".tt-char").forEach((e) => { e.dataset.letter = ""; }); document.querySelector("#tt-hint")?.remove(); document.querySelector("#tt-input")?.remove();
  document.querySelector("#tt-stage").dataset.focused = "true"; const m = document.querySelector("#picture-menu"); m.removeAttribute("open");
  const html = document.documentElement, at = [...html.attributes].filter((a) => !/pointer|bar-away|theme|held/.test(a.name)).map((a) => `${a.name}="${a.value.replace(/"/g, "&quot;")}"`).join(" ");
  return { at, body: [...document.body.attributes].map((a) => `${a.name}="${a.value}"`).join(" "), html: document.querySelector("#site-header").outerHTML + document.querySelector("main").outerHTML + m.outerHTML }; });
await b.close();
const css = (f) => readFileSync(`${site}/assets/css/${f}.css`, "utf8"), board = (f) => readFileSync(here + f + ".css", "utf8");
const face = (css("fonts").match(/@font-face\{[^}]*\}/g) || []).filter((x) => [...fonts].some((f) => x.includes(f))).join("");
for (const f of fonts) copyFileSync(site + f, `${out}/fonts/${f.split("/").pop()}`);
copyFileSync(`${site}/assets/img/menu-icons.svg`, `${out}/menu-icons.svg`); for (const f of ["", "-light"]) copyFileSync(`${site}/assets/img/brand-mark-96${f}.png`, `${out}/brand${f}.png`);
const icons = new Set(); const coin = (s) => s.replace(/\/assets\/img\/(coin-\w+\.svg)/g, (_, f) => { copyFileSync(`${site}/assets/img/${f}`, `${out}/${f}`); return f; }), near = (s) => coin(s).replace(/\/assets\/img\/icons\/([\w-]+\.svg)(\?[^)"]*)?/g, (_, f) => { icons.add(f); return "icons/" + f; }).replace(/\/assets\/fonts\/[^")]*\//g, "fonts/").replace(/(?:https?:\/\/[^"']*)?\/assets\/img\/menu-icons\.svg(\?[^#"]*)?/g, "menu-icons.svg").replace(/\/assets\/img\/brand-mark-96\.png/g, "brand.png");
writeFileSync(out + "/header.css", near(face + css("global") + css("page-practice")));
writeFileSync(out + "/header.html", `<!DOCTYPE html><html ${h.at} data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>The header</title><link rel="stylesheet" href="header.css">
<style data-board="one two three" media="not all">${board("shared")}</style><style data-board="one three" media="not all">${board("names")}</style>${["one", "two", "three"].map((v) => `<style data-board="${v}" media="not all">${board(v)}</style>`).join("")}</head><body ${h.body}>${near(h.html)}<script type="module" src="demo.js"></script></body></html>`);
mkdirSync(out + "/icons", { recursive: true }); for (const f of icons) copyFileSync(`${site}/assets/img/icons/${f}`, `${out}/icons/${f}`);
for (const f of ["demo.js", "keys.js"]) copyFileSync(here + f, `${out}/${f}`);
console.log("fonts", [...fonts].map((f) => f.split("/").pop()).join(", "));
