/* check-race-first-frame: a live race opens on the race, never on the
   ordinary typing test (the owner, December 19, 2026: "When I first start a
   race it shows a standard test then flashes to the race screen"; release
   563).

   A race, Race now, the daily race and a live duel all open the practice
   page at /practice/?live=<code>. In the build with accounts, the head marks
   <html> is-live-boot before the first paint (partials/practice/
   early-data.njk), practice.css keeps the page from painting while it is
   marked, and pages/live-run.js takes the mark off once its own panel or
   race is drawn, after it has marked <body> is-live-room (which takes the
   test's Options, pins and restart away).

   The browser half samples every animation frame from the first one, at 390
   and 1440 px, on a cold load and a warm one, and fails if the ordinary
   test (its text or its Options) is ever visible while neither mark is on.
   The account service is not running, so the race says it cannot be
   reached: that is a race screen too, and the test must not show before it.
   In the build without accounts there are no races, and the page is never
   marked.

     node scripts/check-race-first-frame.mjs                (the source)
     BASE_URL=http://127.0.0.1:PORT node scripts/check-race-first-frame.mjs */

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
function chk(ok, label, detail) {
  if (ok) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail !== undefined ? `  -- ${typeof detail === "string" ? detail : JSON.stringify(detail)}` : ""}`); }
}

console.log("## The source");
{
  const early = read("src/_includes/partials/practice/early-data.njk");
  const boot = read("src/assets/js/pages/practice-boot.js");
  const css = read("src/assets/css/partials/pages/practice.css");
  const run = read("src/assets/js/pages/live-run.js");
  const at = early.indexOf('classList.add("is-live-boot")');
  const open = at > 0 ? early.lastIndexOf("<script>", at) : -1;
  const script = open > 0 ? early.slice(open, early.indexOf("</script>", at)) : "";
  chk(open > 0 && /\{% if site\.accounts\.enabled -%\}\s*$/.test(early.slice(0, open)) && /q\.get\("live"\)/.test(script) && /setTimeout\(function\(\)\{h\.classList\.remove\("is-live-boot"\);\},\d{4}\)/.test(script),
    "the head marks <html> is-live-boot on a live race's address, in the build with accounts only, and unmarks it after a few seconds whatever happens");
  const others = ["duel", "grouprace", "bracket", "relay", "open", "dailyduel"];
  chk(others.every((o) => script.includes(`"${o}"`) && boot.includes(`params.get("${o}")`)) && /const liveParam = duelParam \|\| groupRaceParam \|\| bracketParam \|\| relayParam \|\| openParam \|\| dailyDuelParam \? null : params\.get\("live"\)/.test(boot),
    "it leaves out the same addresses practice-boot.js gives to other runs");
  chk(/html\.is-live-boot \.practice-page\{visibility:hidden\}/.test(css) && /html\.is-live-boot \.live-panel\{visibility:visible\}/.test(css), "while marked, the page does not paint and the race's panel does");
  chk(/html\.is-live-boot #tt-mode-summary,body\.is-live-room #tt-mode-summary,html\.is-live-boot #tt-mode-slot,body\.is-live-room #tt-mode-slot\{display:none !important\}/.test(css), "the options button beside the logo and the modes behind it are never on a race's page");
  chk(run.indexOf('document.body.classList.add("is-live-room")') > 0 && run.indexOf('document.body.classList.add("is-live-room")') < run.indexOf('root.classList.remove("is-live-boot")'), "live-run.js marks the body is-live-room before it unmarks the page");
}

const BASE = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!BASE) {
  console.log("  SKIP  no BASE_URL: the browser half needs a built site");
} else {
  console.log("\n## The first frames");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const site = existsSync(join(ROOT, "_site", "practice", "index.html")) ? read("_site/practice/index.html") : "";
  const ACC = /<meta\b[^>]*name=["']?gt-api/i.test(site) || /is-live-boot/.test(site);
  /* Recorded from before the first paint: every frame, what showed. */
  const probe = () => {
    window.__frames = [];
    const shown = (el) => {
      if (!el || el.hidden) return false;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const tick = () => {
      const h = document.documentElement, b = document.body;
      if (b) {
        const stage = document.getElementById("tt-stage"), opts = document.getElementById("tt-options"), sum = document.getElementById("tt-mode-summary");
        const text = stage && stage.querySelector(".tt-char, .char, [data-i]");
        window.__frames.push({
          boot: h.classList.contains("is-live-boot"), room: b.classList.contains("is-live-room"),
          test: shown(stage) && !!text && shown(text), options: shown(opts), summary: shown(sum) || shown(document.getElementById("tt-mode-slot")),
          panel: shown(document.getElementById("tt-lr")),
        });
      }
      if (window.__frames.length < 400) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 } });
    await ctx.addInitScript(probe);
    for (const load of ["cold", "warm"]) {
      const p = await ctx.newPage();
      await p.goto(`${BASE}/practice/?live=ABCD-EFG2`, { waitUntil: "load" });
      await p.waitForTimeout(2500);
      const f = await p.evaluate(() => window.__frames.slice());
      const where = `${width} px, ${load}`;
      if (ACC) {
        const flash = f.filter((x) => (x.test || x.options) && !x.boot && !x.room);
        const hiddenWhileMarked = f.every((x) => !x.boot || (!x.test && !x.options));
        chk(f.length > 5 && f[0].boot, `a race's address is marked from the first frame (${where})`, JSON.stringify(f.slice(0, 3)));
        chk(flash.length === 0 && hiddenWhileMarked, `the ordinary test or its Options never shows before the race takes over (${where})`, JSON.stringify(flash.slice(0, 3)));
        chk(!f[f.length - 1].boot && f[f.length - 1].room && !f[f.length - 1].options, `then the race's page shows, without Options (${where})`, JSON.stringify(f[f.length - 1]));
        chk(f.every((x) => !x.summary), `the options button beside the logo, and the modes behind it, are on no frame (${where})`, JSON.stringify(f.find((x) => x.summary)));
      } else {
        chk(f.length > 5 && f.every((x) => !x.boot), `the build without accounts never marks the page (${where})`, JSON.stringify(f.find((x) => x.boot)));
      }
      await p.close();
    }
    await ctx.close();
  }
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
