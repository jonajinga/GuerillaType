/* The family in the real pages: a link takes the drawing of its address, a sign the drawing of its
   meaning. Changes nothing in the site. BASE_URL=... node art/icons/family-screens.mjs <outdir> */
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright"), sharp = require("sharp");
const F = JSON.parse(readFileSync(new URL("./family.json", import.meta.url))), CSS = readFileSync(new URL("./bar.css", import.meta.url), "utf8");
const B = process.env.BASE_URL || "http://127.0.0.1:8765", OUT = process.argv[2]; mkdirSync(OUT, { recursive: true });
/* Today's sign names, and the family's. */
export const SIGN = { check: "check", x: "close", "chevron-right": "chevron-right", "chevron-left": "chevron-left", "chevron-down": "chevron-down", "chevron-up": "chevron-up", search: "search", play: "play", pause: "pause", square: "stop", "rotate-ccw": "restart", "undo-2": "undo", shuffle: "shuffle", plus: "plus", minus: "minus", ellipsis: "more", info: "info", "circle-help": "question", copy: "copy", download: "download", "share-2": "share", link: "link", "trash-2": "trash", eraser: "eraser", eye: "eye", "eye-off": "eye-off", maximize: "maximize", "sliders-horizontal": "options", heart: "heart", star: "star", flame: "flame", pin: "pinned", "volume-2": "sound", "volume-x": "mute", "log-in": "signin", compass: "guide", timer: "timer", clock: "clock", settings: "settings", keyboard: "practice", "arrow-up": "arrow-up", "arrow-down": "arrow-down", "file-plus": "texts", "list-plus": "collect" };
const AT = Object.fromEntries(Object.entries(F).flatMap(([id, v]) => v.at.map((h) => [h, id])));
const LABEL = { "Next test": "arrow-right", Share: "share", Settings: "settings", Sound: "sound", You: "you", "Today's mission": "today", "Today\u2019s mission": "today", Missions: "missions", Shop: "shop", Keyboards: "keyboards" };
const D = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, v.d]));
function swap([D, AT, LABEL, SIGN, css]) {
  const e0 = document.documentElement; if (!document.getElementById("fam")) { const s = document.createElement("style"); s.id = "fam"; const u = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill-rule="evenodd" d="${D["chevron-right"][16]}"/></svg>`)}")`; s.textContent = css + `.mc-row::after{border:0!important;transform:none!important;width:16px!important;height:16px!important;background:currentColor!important;mask:${u} center/16px no-repeat!important}`; document.head.append(s); e0.dataset.keys = "caps"; }
  const miss = [];
  for (const e of document.querySelectorAll("svg.icon,svg.results__icon")) {
    const w = e.getBoundingClientRect().width; if (!w || e.dataset.fam) continue;
    const name = ((e.getAttribute("class") || "").match(/icon--([\w-]+)/) || [])[1] || "", host = e.closest("a,button,summary"), text = (host ? host.textContent : "").replace(/\s+/g, " ").trim(), href = host && host.getAttribute("href");
    const sign = /^chevron-|^x$|^search$/.test(name); let id = sign ? SIGN[name] : LABEL[Object.keys(LABEL).find((l) => text === l || (/^(Next test|Today.s mission)$/.test(l) && text.startsWith(l)) || (/^(Settings|Sound|Share|You)$/.test(l) && text.startsWith(l) && host.tagName === "BUTTON"))] || (href && AT[href]) || SIGN[name];
    if (!id && e.classList.contains("results__icon")) id = "chevron-down";
    if (!id || !D[id]) { miss.push(name + "|" + text.slice(0, 24) + "|" + href); continue; }
    const px = w >= 24 ? 24 : w < 17 || (sign && w < 20) ? 16 : 20, on = host && host.hasAttribute("aria-current") && D[id][px + "on"];
    e.setAttribute("viewBox", `0 0 ${px} ${px}`); e.setAttribute("fill", "currentColor"); e.setAttribute("stroke", "none"); e.innerHTML = `<path d="${D[id][px + (on ? "on" : "")]}" fill="currentColor" stroke="none" fill-rule="evenodd"/>`;
    e.style.width = e.style.height = px + "px"; e.style.flex = "none"; e.dataset.fam = id; if (!sign && host && /row|tab|item|link/.test(host.className)) e.style.color = "var(--fg-0)";
  }
  return miss;
}
const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined });
const SHOTS = [["practice", "/menu/practice/"], ["compete", "/menu/compete/"], ["library", "/menu/library/"], ["learn", "/menu/learn/"], ["you", "/menu/compete/"], ["settings", "/settings/"], ["all", "/menu/practice/all/"]];
const allHref = JSON.parse(process.env.ALL || "null");
await Promise.all(["light", "dark"].flatMap((t) => [390, 1440].map(async (w) => {
  const c = await b.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, deviceScaleFactor: 2, colorScheme: t, reducedMotion: "reduce" });
  await c.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, body: "" })));
  const p = await c.newPage(), dress = async () => { await p.evaluate((x) => { document.documentElement.setAttribute("data-theme", x); document.documentElement.setAttribute("data-signed-in", ""); }, t); const m = await p.evaluate(swap, [D, AT, LABEL, SIGN, CSS]); if (m.length && t === "light") console.log(w, p.url().replace(B, ""), "no drawing:", [...new Set(m)].join("; ")); };
  const shot = async (n, clip) => { await p.waitForTimeout(350); return sharp(await p.screenshot(clip ? { clip } : {})).webp({ quality: 84 }).toFile(`${OUT}/fam-${n}-${t}-${w}.webp`); };
  for (const [n, u] of SHOTS) {
    if (w > 500 && n !== "library" && n !== "you" && n !== "all") continue;
    const r = await p.goto(B + u); if (!r || r.status() >= 400) { console.log("no page", u); continue; } await p.waitForTimeout(400); await dress();
    if (n === "you") { await p.click(w < 500 ? "#you-tab" : "#section-button-you"); await p.waitForTimeout(450); await dress(); }
    await shot(n, w > 500 ? (n === "you" ? { x: 900, y: 56, width: 380, height: 600 } : { x: 170, y: 0, width: 1100, height: 860 }) : undefined);
  }
  await c.close();
})));
await b.close();
