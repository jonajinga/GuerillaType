/* node notes/boards/stories/shoot.mjs <out folder> [board ...]: pictures of each board at 390 and
   1440 px in both themes, and faults measured: sideways scroll, a control whose words wrap or are
   cut, text under 12 px, a target under 24 px, weak contrast. */
import { readdirSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
process.env.GT_CHROMIUM_PATH ||= "/opt/pw-browsers/chromium";
const { chromium } = (await import("node:module")).createRequire(import.meta.url)("playwright");
const dir = fileURLToPath(new URL("./", import.meta.url)), [out, ...want] = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.endsWith(".html") && (!want.length || want.some((w) => f.startsWith(w))));
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const f of files) for (const w of [390, 1440]) for (const t of ["light", "dark"]) {
  const c = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: w < 600 ? 2 : 1 });
  const p = await c.newPage(); p.on("pageerror", (e) => console.log(f, "ERROR", String(e)));
  await p.goto(`file://${dir}${f}?theme=${t}`); await p.waitForTimeout(150);
  const faults = await p.evaluate(() => {
    const r = [], d = document.documentElement; if (d.scrollWidth > innerWidth) r.push("sideways " + d.scrollWidth);
    const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); return [m, m.slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0)]; };
    for (const e of document.querySelectorAll("body *")) {
      const s = getComputedStyle(e), own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()); if (!own.length || e.closest(".sr,script,style,svg")) continue;
      const q = e.getBoundingClientRect(); if (!q.width) continue; const words = e.textContent.trim().slice(0, 40);
      if (parseFloat(s.fontSize) < 12) r.push("small " + s.fontSize + " " + words);
      if (e.scrollWidth > e.clientWidth + 1 && s.display !== "inline" && s.overflow !== "visible") r.push("cut " + words);
      if (e.matches("button,.btn,.seg *,.nav a,.bar a")) { const g = document.createRange(); g.selectNodeContents(own[0]); const n = new Set([...g.getClientRects()].map((x) => Math.round(x.top))).size; if (n > 1) r.push("wraps " + words); }
      let bg = e, m; while (bg && ((m = getComputedStyle(bg)), m.backgroundColor === "rgba(0, 0, 0, 0)" && m.backgroundImage === "none")) bg = bg.parentElement;
      if (bg && m.backgroundImage === "none" && !e.closest("[data-art]")) { const [ca, a] = lum(s.color), [cb, z] = lum(m.backgroundColor); if ((cb[3] ?? 1) === 1 && (ca[3] ?? 1) === 1) { const k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); if (k < 4.5) r.push("contrast " + k.toFixed(1) + " " + words); } }
    }
    for (const e of document.querySelectorAll("a,button")) { const q = e.getBoundingClientRect(); if (q.width && (q.height < 24 || q.width < 24)) r.push("target " + e.textContent.trim().slice(0, 30)); }
    return [...new Set(r)];
  });
  await p.addStyleTag({ content: ".bar{position:absolute!important}.top{position:relative!important}body{position:relative}" });
  await p.screenshot({ path: `${out}/${f.replace(".html", "")}-${w}-${t}.png`, fullPage: true });
  if (faults.length) console.log(f, w, t, faults.slice(0, 8).join(" | "));
  await c.close();
}
await b.close();
