// Four small, slow animations with anime.js 4.5 (the copy the site serves),
// recorded as 4-second loops: webm (Playwright video, trimmed) and GIF (ffmpeg).
import { writeFileSync, readFileSync, mkdirSync, readdirSync, rmSync, renameSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import * as D from "./draw.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const DIR = join(OUT, "anim");
const TMP = join(OUT, "work", "video");
const require = createRequire(import.meta.url);
const ANIME = readFileSync("/home/user/GuerillaType/src/assets/vendor/animejs-4.5.0/anime.js", "utf8").replace(/export\{ar as animate\};?/, "const animate = ar;");

const FLAG_A = "M240,38 C262,30 282,46 306,38 V78 C282,86 262,70 240,78 Z";
const FLAG_B = "M240,38 C258,52 286,24 306,46 V86 C286,64 258,92 240,78 Z";
const STRIP_A = "M240,38 C262,30 282,46 306,38 L306,45 C282,52 262,37 240,45 Z";
const STRIP_B = "M240,38 C258,52 286,24 306,46 L306,53 C286,31 258,59 240,45 Z";
const PEN_A = "M229,58 Q245,60 260,66 Q246,70 232,76 Z";
const PEN_B = "M229,58 Q242,70 255,78 Q242,79 232,76 Z";

const DEMOS = [
  { id: "anim-01-flag", o: { frame: "woodland", band: "woodland", hat: "boonie", gear: ["flag-green"], rank: "scout" },
    js: `
      const flag = document.querySelector('path[fill="#3E8E4F"]'), strip = document.querySelector('path[fill="#2C6B3A"]');
      const halo = [...document.querySelectorAll('path.halo')].find((p) => p.getAttribute('d') === flag.getAttribute('d'));
      document.querySelectorAll('rect[x="259"], rect[x="263"]').forEach((r) => animate(r, { y: (el) => [+el.getAttribute("y"), +el.getAttribute("y") + 5], duration: 2000, ease: "inOutSine", alternate: true, loop: true }));
      for (const p of [flag, halo].filter((p) => p && p.getAttribute("d") === "${FLAG_A}")) animate(p, { d: ["${FLAG_A}", "${FLAG_B}"], duration: 2000, ease: "inOutSine", alternate: true, loop: true });
      animate(strip, { d: ["${STRIP_A}", "${STRIP_B}"], duration: 2000, ease: "inOutSine", alternate: true, loop: true });` },
  { id: "anim-02-pennant", o: { frame: "rope", band: "olive", hat: "headphones", gear: ["antenna-pennant"], rank: "courier" },
    js: `
      const pen = [...document.querySelectorAll('path[d="M229,58 L260,66 L232,76 Z"]')];
      pen.forEach((p) => { p.setAttribute("d", "${PEN_A}"); animate(p, { d: ["${PEN_A}", "${PEN_B}"], duration: 1000, ease: "inOutSine", alternate: true, loop: true }); });` },
  { id: "anim-03-brass-glint", o: { frame: "brass", band: "stars", gear: ["aviators"], rank: "marksman" },
    js: `
      const svg = document.querySelector("svg.pic"), NS = "http://www.w3.org/2000/svg";
      const C = 2 * Math.PI * 96;
      for (const [w, op, len] of [[14, .28, 80], [7, .6, 50], [3, 1, 28]]) {
        const c = document.createElementNS(NS, "circle");
        Object.entries({ cx: 338, cy: 158, r: 96, fill: "none", stroke: "#FFF7DC", "stroke-width": w, "stroke-linecap": "round", opacity: op, "stroke-dasharray": len + " " + (C - len), "stroke-dashoffset": (len - 26) / 2 }).forEach(([k, v]) => c.setAttribute(k, v));
        svg.insertBefore(c, svg.querySelector("svg[x]"));
        animate(c, { strokeDashoffset: [(len - 26) / 2, (len - 26) / 2 - C], duration: 4000, ease: "linear", loop: true });
      }` },
  { id: "anim-04-string-lights", o: { frame: "lights", band: "jade", hat: "beanie", gear: ["xmas-scarf"], rank: "lookout" },
    js: `
      document.querySelectorAll("[data-bulb]").forEach((b, k) => {
        const glow = b.cloneNode(); glow.removeAttribute("data-bulb"); glow.setAttribute("stroke", "none"); glow.setAttribute("rx", 9); glow.setAttribute("ry", 11);
        glow.setAttribute("opacity", 0); glow.style.filter = "blur(3px)"; b.parentNode.insertBefore(glow, b);
        const period = k % 3 === 0 ? 1000 : 2000;
        const from = k % 2 ? 1 : .4, to = k % 2 ? .4 : 1;
        animate(b, { opacity: [from, to], duration: period, ease: "inOutSine", alternate: true, loop: true });
        animate(glow, { opacity: [k % 2 ? .7 : 0, k % 2 ? 0 : .7], duration: period, ease: "inOutSine", alternate: true, loop: true });
      });` },
];

mkdirSync(DIR, { recursive: true });
rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
const { chromium } = require("playwright");
const browser = await chromium.launch();
const report = [];
for (const d of DEMOS) {
  const pic = D.picture({ ...d.o, size: 460, seed: d.id }).replace("<svg ", '<svg class="pic" ');
  const html = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;width:600px;height:600px;background:#fff;overflow:hidden}
    :root{--paper:#fff;--ink:#111;--panel:#F4F4F3} .wrap{width:600px;height:600px;display:flex;align-items:center;justify-content:center}</style>
    ${D.STYLE.replace("svg {", ":root svg {")}<div class="wrap">${pic}</div>
    <script type="module">${ANIME}\n${d.js}\nwindow.__ready = true;</script>`;
  writeFileSync(join(DIR, d.id + ".html"), html);
  const ctx = await browser.newContext({ viewport: { width: 600, height: 600 }, recordVideo: { dir: TMP, size: { width: 600, height: 600 } } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(d.id, "error:", e.message));
  const t0 = Date.now();
  await page.goto("file://" + join(DIR, d.id + ".html"));
  await page.waitForFunction(() => window.__ready === true);
  const lead = (Date.now() - t0) / 1000 + 0.6;
  await page.waitForTimeout(600 + 4000 + 400);
  const vpath = await page.video().path();
  await ctx.close();
  const webm = join(DIR, d.id + ".webm"), gif = join(DIR, d.id + ".gif");
  // trim to one 4-second loop, after the page has loaded and every animation is running
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", lead.toFixed(2), "-i", vpath, "-t", "4", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34", "-an", webm]);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", webm, "-vf", "fps=15,scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4", "-loop", "0", gif]);
  report.push(`${d.id}.webm ${(statSync(webm).size / 1024).toFixed(0)} KB, ${d.id}.gif ${(statSync(gif).size / 1024).toFixed(0)} KB`);
}
await browser.close();
console.log(report.join("\n"));
