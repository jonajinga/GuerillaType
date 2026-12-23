/* Photographs controls-demo.html into shots/controls-*.png and reports text
   that is clipped, under 12 px, or under 4.5 to 1. Run: node controls-shoot.mjs */
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";

const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const root = resolve(import.meta.dirname, "../../..");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  try {
    const path = join(root, decodeURIComponent(req.url.split("?")[0]));
    const body = await readFile(path);
    res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${server.address().port}/notes/boards/crew-game/controls-demo.html`;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const problems = [];

function audit() {
  const rgb = (s) => {
    const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    x.fillStyle = s; x.fillRect(0, 0, 1, 1);
    return [...x.getImageData(0, 0, 1, 1).data];
  };
  const lum = ([r, g, b]) => [r, g, b].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ground = (n) => {
    for (; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3]) return c; }
    return [255, 255, 255];
  };
  const out = [];
  for (const tile of document.querySelectorAll(".ctl")) {
    const box = tile.getBoundingClientRect(), name = tile.getAttribute("aria-label");
    const texts = [tile.querySelector(".ctl-name"), ...tile.querySelectorAll(".ctl-set")];
    const rects = texts.map((n) => {
      const r = document.createRange(); r.selectNodeContents(n);
      return r.getBoundingClientRect();
    });
    texts.forEach((n, i) => {
      const r = rects[i], st = getComputedStyle(n), size = parseFloat(st.fontSize);
      const a = lum(rgb(st.color)), b = lum(ground(n));
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (r.left < box.left - 0.5 || r.right > box.right + 0.5 || r.top < box.top - 0.5 || r.bottom > box.bottom + 0.5 || n.scrollWidth > n.clientWidth + 1 && n.clientWidth) out.push(`clipped: ${name}: ${n.textContent}`);
      if (size < 12) out.push(`small ${size}: ${name}: ${n.textContent}`);
      if (ratio < 4.5) out.push(`contrast ${ratio.toFixed(2)}: ${name}: ${n.textContent}`);
      for (let j = i + 1; j < texts.length; j++) {
        const s = rects[j];
        if (r.left < s.right - 1 && s.left < r.right - 1 && r.top < s.bottom - 1 && s.top < r.bottom - 1) out.push(`overlap: ${name}: ${n.textContent} / ${texts[j].textContent}`);
      }
    });
  }
  return out;
}

for (const width of [390, 1440]) {
  for (const theme of ["light", "dark"]) {
    for (const short of width === 390 ? [0, 1] : [0]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`${url}?show=1&theme=${theme}${short ? "&short=1" : ""}`);
      await page.waitForFunction(() => window.ready, null, { timeout: 10000 }).catch(() => {});
      if (errors.length) throw new Error(errors.join("\n"));
      await page.evaluate(() => document.fonts.ready);
      const tag = `${width}-${theme}${short ? "-short" : ""}`;
      await page.screenshot({ path: join(import.meta.dirname, `shots/controls-${tag}.png`), fullPage: true });
      const found = await page.evaluate(audit);
      const sizes = await page.evaluate(() => {
        const r = [...document.querySelectorAll(".ctl")].map((t) => t.getBoundingClientRect());
        return `${Math.round(r[0].width)} wide, ${Math.round(Math.min(...r.map((x) => x.height)))} to ${Math.round(Math.max(...r.map((x) => x.height)))} tall`;
      });
      console.log(`${tag}: ${sizes}; ${found.length} problems`);
      problems.push(...found.map((f) => `${tag} ${f}`));
      await page.close();
    }
  }
}
await browser.close();
server.close();
console.log(problems.slice(0, 40).join("\n") || "no clipped, small, faint, or overlapping text");
process.exitCode = problems.length ? 1 : 0;
