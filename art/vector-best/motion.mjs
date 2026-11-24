// Runs every motion of the vector sample with anime.js, for real.
//
// node art/vector-best/motion.mjs
//
// A standalone page loads anime.js from the site's own vendored copy
// (src/assets/vendor/animejs-4.5.0/anime.js) and the drawings of
// scenes2.mjs and chars2.mjs, and starts each motion as the site would.
// Chromium (Playwright) records every animated element's attributes on
// every animation frame while it runs; those recordings are then played
// back onto the page one frame at a time and shot, so each frame of a
// strip and a GIF is a frame anime.js drew. The recordings are checked:
// every morph keeps one count of numbers, a loop ends where it began,
// and no frame jumps further than its neighbors (jitter). A second run
// with reduced motion asked for shows the stills.
//
// Writes art/vector-best/motion/<motion>-<theme>.png (strips) and .gif,
// <motion>-still-<theme>.png and report.json.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { dirname, join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { TOKENS_CSS } from "./tokens.mjs";
import * as C2 from "./chars2.mjs";
import { motions } from "./scenes2.mjs";
import * as T from "./threeq.mjs";
import { mark } from "./mark.mjs";
import { bodyMotions } from "./rig.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const OUT = join(HERE, "motion");
const TMP = process.env.VB_TMP || join(OUT, ".frames");
const require = createRequire(import.meta.url);
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });

const head = { blink: C2.gorilla({ cut: "head", size: 220, expr: "grin" }), tails: C2.gorilla({ cut: "head", size: 220, expr: "grin", band: "teal" }) };
const ONLY = process.env.VB_ONLY ? process.env.VB_ONLY.split(",") : null;
const M = [...motions(head),
  { id: "blink2", name: "A blink, both eyes", time: "0.18 seconds, every 1.6 to 4 seconds", svg: T.gorilla({ cut: "head", size: 220 }), size: 220, still: "The eyes open.", loopDelay: 1600,
    anims: [{ sel: "[data-move=lid]", props: { d: "lid" }, duration: 180, ease: "inOutQuad" }, { sel: "[data-move=lid-shade]", props: { d: "lid-shade" }, duration: 180, ease: "inOutQuad" }] },
  ...bodyMotions(mark({ size: 240, hands: "rest", set: "teal" }))].filter((m) => !ONLY || ONLY.includes(m.id));

const PAGE = (theme) => `<!doctype html><html><head><meta charset="utf-8"><style>${TOKENS_CSS}
body{margin:0;background:${theme === "dark" ? "#111" : "#fff"}}
.m{display:inline-block;padding:10px;vertical-align:top}.m svg{display:block;width:240px;height:auto}
.still{display:none}@media (prefers-reduced-motion:reduce){.still{display:block}.moving.has-still{display:none}}
</style></head><body class="vb ${theme === "dark" ? "vb--dark" : ""}">
${M.map((m) => `<div class="m" id="m-${m.id}"><div class="moving${m.stillSvg ? " has-still" : ""}">${m.svg}</div>${m.stillSvg ? `<div class="still">${m.stillSvg}</div>` : ""}</div>`).join("")}
<script type="module">
import { animate } from "/src/assets/vendor/animejs-4.5.0/anime.js";
const SPEC = ${JSON.stringify(M.map((m) => ({ id: m.id, once: !!m.once, loopDelay: m.loopDelay || 0, anims: m.anims })))};
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const running = {};
const PROPS = ["d", "transform", "opacity", "fillOpacity", "fill", "stopOpacity"];
function targets(id) { const root = document.querySelector("#m-" + id + " .moving"); const s = SPEC.find((x) => x.id === id); return s.anims.map((a) => [...root.querySelectorAll(a.sel)]); }
window.start = (id) => {
  if (reduce) return false;
  const s = SPEC.find((x) => x.id === id), root = document.querySelector("#m-" + id + " .moving");
  running[id] = [];
  for (const a of s.anims) for (const el of root.querySelectorAll(a.sel)) {
    const props = {};
    for (const [k, v] of Object.entries(a.props)) {
      // the lid's keyframes are on the element: open, shut, open
      props[k] = v === "lid" || v === "lid-shade" ? [el.dataset.open, el.dataset.shut, el.dataset.open] : v;
    }
    if (a.origin) { el.style.transformBox = "view-box"; el.style.transformOrigin = a.origin; }
    running[id].push(animate(el, { ...props, duration: a.duration, ease: a.ease || "linear", loop: s.once ? false : (a.loop || s.loopDelay ? true : false), loopDelay: s.loopDelay || 0, delay: a.delay || 0 }));
  }
  return true;
};
window.stop = (id) => { for (const a of running[id] || []) a.pause(); };
const snap = (el) => ({ d: el.getAttribute("d"), transform: el.style.transform, opacity: el.style.opacity, fillOpacity: el.style.fillOpacity, fill: el.style.fill, stopOpacity: el.style.stopOpacity });
window.record = (id, ms, t0 = performance.now()) => new Promise((res) => {
  const els = targets(id).flat(), frames = [];
  const tick = (t) => { frames.push({ t: t - t0, v: els.map(snap) }); if (t - t0 < ms) requestAnimationFrame(tick); else res(frames); };
  requestAnimationFrame(tick);
});
window.run = (id, ms) => { const t0 = performance.now(); if (!window.start(id)) return null; return window.record(id, ms, t0); };
window.apply = (id, v) => { targets(id).flat().forEach((el, i) => { const s = v[i]; if (s.d) el.setAttribute("d", s.d); for (const k of PROPS.slice(1)) el.style[k] = s[k] || ""; }); };
window.ready = true;
</script></body></html>`;

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  if (u.startsWith("/page/")) { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return res.end(PAGE(u.slice(6))); }
  const f = join(ROOT, u);
  if (!f.startsWith(ROOT) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": { ".js": "text/javascript", ".mjs": "text/javascript" }[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
});

/* The checks on one recording. */
const nums = (s) => (s || "").match(/-?\d*\.?\d+(?:e[-+]?\d+)?/g)?.map(Number) || [];
function check(m, frames, period = 0) {
  const out = { frames: frames.length, ms: Math.round(frames.at(-1).t), morphCounts: true, worstJump: 0, loopSeam: null, notes: [] };
  const n = frames[0].v.length;
  let worst = 0;
  for (let e = 0; e < n; e++) {
    const series = frames.map((f) => { const s = f.v[e]; return [...nums(s.d), ...nums(s.transform), ...nums(s.opacity), ...nums(s.fillOpacity), ...nums(s.stopOpacity)]; });
    const counts = new Set(series.map((x) => x.length));
    if (counts.size > 1) { out.morphCounts = false; out.notes.push(`element ${e}: number count changes ${[...counts].join("/")}`); continue; }
    // the step from one frame to the next, against the frames around it
    const steps = series.slice(1).map((x, i) => Math.max(0, ...x.map((v, j) => Math.abs(v - series[i][j]) / Math.max(1, frames[i + 1].t - frames[i].t))));
    const sorted = steps.filter((x) => x > 1e-6).sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)] || 0;
    for (let i = 1; i < steps.length - 1; i++) {
      // a loop starting again is not a jump: its seam is checked apart
      // (anime.js starts its clock on its own last tick, up to a frame or two
      // before ours, so a restart is anything within 60 ms of a period)
      if (period && Math.floor((frames[i].t - 60) / period) !== Math.floor((frames[i + 1].t + 60) / period)) continue;
      const local = Math.max(steps[i - 1], steps[i + 1], med);
      if (local > 1e-6 && steps[i] / local > worst) { worst = steps[i] / local; out.worstAt = `element ${e} between ${Math.round(frames[i].t)} and ${Math.round(frames[i + 1].t)} ms`; }
    }
  }
  out.worstJump = Math.round(worst * 100) / 100;
  return out;
}

async function main() {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const report = {};
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    const errors = []; page.on("pageerror", (e) => errors.push(String(e))); page.on("console", (c) => { if (c.type() === "error") errors.push(c.text()); });
    await page.goto(`${base}/page/${theme}`); await page.waitForFunction(() => window.ready === true);
    for (const m of M) {
      const cycle = Math.max(...m.anims.map((a) => a.duration + (m.once ? a.delay || 0 : 0))) + (m.loopDelay || 0);
      const frames = await page.evaluate(([id, ms]) => window.run(id, ms), [m.id, m.once ? cycle + 120 : (m.loopDelay ? m.anims[0].duration + 60 : cycle + 40)]);
      if (!frames) throw new Error("did not start " + m.id);
      await page.evaluate((id) => window.stop(id), m.id);
      const c = check(m, frames, m.once ? 0 : cycle);
      if (!m.once && !m.loopDelay) {
        // a loop: the last recorded frame should sit next to the first
        const a = frames[0].v, b = frames.at(-1).v;
        const gap = Math.max(...a.map((s, i) => { const x = [...nums(s.d), ...nums(s.transform), ...nums(s.stopOpacity)], y = [...nums(b[i].d), ...nums(b[i].transform), ...nums(b[i].stopOpacity)]; return Math.max(0, ...x.map((v, j) => Math.abs(v - (y[j] ?? v)))); }));
        c.loopSeam = Math.round(gap * 100) / 100;
      }
      report[`${m.id}-${theme}`] = c;
      // play the recording back, frame by frame, and shoot it
      const el = await page.$(`#m-${m.id}`);
      const pick = (k) => frames[Math.min(frames.length - 1, Math.round(k * (frames.length - 1)))];
      const stripFiles = [];
      for (let i = 0; i < 8; i++) { await page.evaluate(([id, v]) => window.apply(id, v), [m.id, pick(i / 7).v]); const f = join(TMP, `${m.id}-${theme}-s${i}.png`); await el.screenshot({ path: f }); stripFiles.push(f); }
      const gifFiles = []; const step = Math.max(1, Math.round(frames.length / Math.min(40, frames.length)));
      for (let i = 0; i < frames.length; i += step) { await page.evaluate(([id, v]) => window.apply(id, v), [m.id, frames[i].v]); const f = join(TMP, `${m.id}-${theme}-g${String(i).padStart(3, "0")}.png`); await el.screenshot({ path: f }); gifFiles.push([f, frames[Math.min(frames.length - 1, i + step)].t - frames[i].t]); }
      execFileSync("python3", ["-I", "-c", PY, JSON.stringify({ strip: stripFiles, gif: gifFiles, out: join(OUT, `${m.id}-${theme}`), times: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Math.round(pick(i / 7).t)) })]);
    }
    report[`errors-${theme}`] = errors;
    await ctx.close();
    // the stills, with reduced motion asked for
    const rctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const rp = await rctx.newPage();
    await rp.goto(`${base}/page/${theme}`); await rp.waitForFunction(() => window.ready === true);
    for (const m of M) {
      const started = await rp.evaluate((id) => window.start(id), m.id);
      report[`${m.id}-${theme}`].reducedMotionStarts = started;
      await (await rp.$(`#m-${m.id}`)).screenshot({ path: join(OUT, `${m.id}-still-${theme}.png`) });
    }
    await rctx.close();
  }
  await browser.close(); server.close();
  let old = {}; try { old = JSON.parse(readFileSync(join(OUT, "report.json"), "utf8")); } catch {}
  writeFileSync(join(OUT, "report.json"), JSON.stringify(ONLY ? { ...old, ...report } : report, null, 2) + "\n");
  rmSync(TMP, { recursive: true, force: true });
  for (const [k, v] of Object.entries(report)) console.log(k, JSON.stringify(v));
}

/* Python (Pillow) puts the frames together: a strip with the time of
   each frame under it, and a GIF at the recorded timing. */
const PY = `
import json, sys
from PIL import Image, ImageDraw, ImageFont
try:
    FONT = ImageFont.load_default(size=22)
except TypeError:
    FONT = ImageFont.load_default()
a = json.loads(sys.argv[1])
ims = [Image.open(f).convert("RGB") for f in a["strip"]]
w, h = ims[0].size
strip = Image.new("RGB", (w * len(ims), h + 34), ims[0].getpixel((2, 2)))
d = ImageDraw.Draw(strip)
for i, im in enumerate(ims):
    strip.paste(im, (i * w, 0))
    d.text((i * w + 14, h + 6), "%d ms" % a["times"][i], fill=(128, 128, 128), font=FONT)
strip.save(a["out"] + ".png")
frames = [Image.open(f).convert("RGB").resize((w // 2, h // 2)) for f, _ in a["gif"]]
durs = [max(20, int(t)) for _, t in a["gif"]]
pal = [f.quantize(colors=128, method=Image.Quantize.MEDIANCUT) for f in frames]
pal[0].save(a["out"] + ".gif", save_all=True, append_images=pal[1:], duration=durs, loop=0, disposal=2)
`;
main();
