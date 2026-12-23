/* Renders every crew sound offline and checks it as the site's gate does:
   each peak over 0.05 and under 0.9 (the raw render, before the volume),
   silent after its stated length, and 400 ms at most unless marked long.
   It also writes sounds-demo.html.

   Usage, from anywhere: node notes/boards/crew-game/sounds-check.mjs */
import { chromium } from "playwright";
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const here = new URL("./", import.meta.url);
const read = (name) => readFile(new URL(name, here), "utf8");
const specs = await read("crew-sounds.js");
const audio = await read("audio.js");

/* The demo is one file with both modules inside, so it opens from disk. */
const inline = (source) => source.replace(/^import .*$/gm, "").replace(/^export default .*$/gm, "").replace(/^export /gm, "");
await writeFile(new URL("sounds-demo.html", here), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Crew game sounds</title>
<style>
  :root { color-scheme: light dark; }
  body { font: 1rem/1.5 system-ui, sans-serif; max-width: 34rem; margin: 2rem auto; padding: 0 1rem; }
  .buttons { display: flex; flex-wrap: wrap; gap: .5rem; }
  button { font: inherit; min-width: 44px; min-height: 44px; padding: .25rem .9rem; }
  label { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem; margin: 1rem 0; min-height: 44px; }
</style>
</head>
<body>
<h1>Crew game sounds</h1>
<p>Press a button to hear a sound. Built by sounds-check.mjs.</p>
<div class="buttons" id="buttons"></div>
<label>Combo <input type="range" id="combo" min="0" max="12" value="0"> <output id="combo-out">0</output></label>
<label>Volume <input type="range" id="volume" min="0" max="100" value="30"> <output id="volume-out">30%</output></label>
<label><input type="checkbox" id="loop"> Loop the engine putter (optional, off unless chosen)</label>
<script type="module">
${inline(specs)}
${inline(audio)}
const sounds = player({ volume: 0.3 });
const $ = (id) => document.getElementById(id);
const button = (name, press) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = name;
  b.addEventListener("click", press);
  $("buttons").append(b);
};
/* A press counts as the first key; it makes no tick of its own here. */
let unlocked = false;
const unlock = () => { if (unlocked) return; unlocked = true; sounds.set({ on: false }); sounds.key(); sounds.set({ on: true }); };
for (const id of Object.keys(CREW_SOUNDS)) button(id, () => { unlock(); sounds.play(id, { combo: Number($("combo").value) }); });
button("key tick", () => { unlocked = true; sounds.key(); });
button("wrong tick", () => { unlocked = true; sounds.wrong(); });
$("combo").addEventListener("input", (e) => { $("combo-out").value = e.target.value; });
$("volume").addEventListener("input", (e) => { $("volume-out").value = e.target.value + "%"; sounds.set({ volume: e.target.value / 100 }); });
let timer = 0;
$("loop").addEventListener("change", (e) => {
  clearInterval(timer);
  if (!e.target.checked) return;
  unlock();
  sounds.play("putter");
  timer = setInterval(() => sounds.play("putter"), 2000);
});
</script>
</body>
</html>
`);

/* The installed browser, where Playwright's own build is not the one here. */
const installed = process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium";
const browser = await chromium.launch(existsSync(installed) ? { executablePath: installed } : {});
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.route("http://trial.test/**", (route) => {
  const name = new URL(route.request().url()).pathname.slice(1);
  if (name === "audio.js") return route.fulfill({ contentType: "text/javascript", body: audio });
  if (name === "crew-sounds.js") return route.fulfill({ contentType: "text/javascript", body: specs });
  return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>check</title>" });
});
await page.goto("http://trial.test/");

const rows = await page.evaluate(async () => {
  const A = await import("/audio.js");
  const { CREW_SOUNDS } = await import("/crew-sounds.js");
  const rate = 44100;
  const one = async (spec, how) => {
    const c = new OfflineAudioContext(1, Math.ceil(rate * (spec.ms / 1000 + 0.3)), rate);
    A.render(c, c.destination, spec, { at: 0, ...how });
    const d = (await c.startRendering()).getChannelData(0);
    const end = Math.ceil((rate * spec.ms) / 1000);
    let peak = 0, late = 0, sum = 0;
    for (let i = 0; i < d.length; i++) {
      const a = Math.abs(d[i]);
      if (a > peak) peak = a;
      if (i < end) sum += a * a; else if (i > end && a > late) late = a;
    }
    return { peak, late, rms: Math.sqrt(sum / end) };
  };
  const out = [];
  for (const [id, spec] of Object.entries({ ...CREW_SOUNDS, ...A.TICKS })) {
    /* Noise and pitch vary, so render many times over the whole range. */
    let low = 1, high = 0, late = 0, rms = 0, n = 0;
    for (const combo of [0, 6, 12]) for (const shift of [-0.33, 0, 0.33]) for (let k = 0; k < 3; k++) {
      const r = await one(spec, { combo, shift });
      low = Math.min(low, r.peak); high = Math.max(high, r.peak); late = Math.max(late, r.late);
      if (!combo && !shift) { rms += r.rms; n++; }
    }
    out.push({ id, ms: spec.ms, long: !!spec.long, low, high, late, rms: rms / n });
  }
  return out;
});

/* The demo, pressed through: no errors, and no context before a press. */
const demo = await browser.newPage();
demo.on("pageerror", (e) => errors.push(String(e)));
await demo.addInitScript(() => {
  window.__contexts = 0;
  const C = window.AudioContext;
  window.AudioContext = class extends C { constructor(...a) { super(...a); window.__contexts++; } };
});
await demo.goto(new URL("sounds-demo.html", here).href);
const before = await demo.evaluate(() => window.__contexts);
for (const b of await demo.locator("button").all()) await b.click();
const after = await demo.evaluate(() => window.__contexts);
const early = await page.evaluate(async () => (await import("/audio.js")).player().play("call"));
await browser.close();

const bad = [];
console.log("sound      ms    long  peak (min to max)  rms");
for (const r of rows) {
  console.log(`${r.id.padEnd(9)} ${String(r.ms).padStart(5)}  ${r.long ? "yes " : "    "}  ${r.low.toFixed(3)} to ${r.high.toFixed(3)}     ${r.rms.toFixed(4)}`);
  if (!(r.low > 0.05 && r.high < 0.9)) bad.push(`${r.id}: peak out of range`);
  if (r.late > 0.002) bad.push(`${r.id}: sounds after its length (${r.late.toFixed(4)})`);
  if (!r.long && r.ms > 400) bad.push(`${r.id}: over 400 ms and not marked long`);
}
const by = Object.fromEntries(rows.map((r) => [r.id, r]));
if (!(by.gap.high < by.wrong.high)) bad.push("gap is not softer than the wrong tick");
if (early !== false) bad.push("a sound played before the first key");
if (before !== 0 || after !== 1) bad.push(`demo contexts: ${before} before a press, ${after} after`);
bad.push(...errors);
console.log(bad.length ? `FAIL\n${bad.join("\n")}` : `PASS  ${rows.length} sounds`);
process.exit(bad.length ? 1 : 0);
