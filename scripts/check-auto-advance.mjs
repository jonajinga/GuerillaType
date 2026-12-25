/* Auto-advance: the opt-in switch that skips the results card and loads
   the next run in place.

   What must hold, in the order a user meets it:

     A. The test's Options (the sheet on a phone) has Auto-advance (a
        switch, since release 80; the More menu held it before), off by
        default, hidden in zen.
     B. Clicking it writes preferences.autoAdvance.<mode> = true on the
        active profile, and the Settings page shows the same switch on.
     C. With it on, finishing part 0 of a custom text (a paragraph) does
        NOT show the results card: part 1 is on the surface, the URL says
        p=p1, the line under the text says "Part 2/4", the last-run strip
        names the run that just ended, and the place moved (the part is
        marked typed) -- the stats were saved too.
     D. A keystroke inside the 400 ms swap window is dropped, so the
        trailing key from the old run is not the first error of the new.
     E. Esc still ends the run with the card, even with the switch on.
     F. The last part still ends with the card, and Continue goes back to
        Your texts.
     G. With the switch off, the card shows as before (#tt-next-page).
     H. Words mode: the same switch restarts with fresh text in place.
     ...
     L. Phones and tablets have auto-advance too (the owner's decision of
        1 November 2026): a live Auto button, a run that flows into the
        next one, the phone's keyboard kept, and a tap that flips the
        stored switch.
     O. Desktops that used to be mistaken for phones (a window under
        768 px, a touch monitor with a mouse) get the live switch, the
        header agrees with Settings, and the next run takes focus.
     P. A touch device whose owner has said it has a physical keyboard
        (an iPad with a Magic Keyboard, an Android tablet in a keyboard
        case) gets everything a desktop gets: a live Auto button, a run
        that flows into the next one, and a surface that takes focus by
        itself. The hardware signals are identical to a phone's, so
        nothing but the preference can tell them apart. Since auto-
        advance works on any device, what the preference still decides
        is whether the surface takes focus by itself.

   Section D is the one a lazy implementation fails: a swap with no
   guard would mark a wrong first character before the user even looks.

   Usage:
     npm run build          # not optional: this reads _site, not src
     node scripts/check-auto-advance.mjs
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";
import { ownKeyboard } from "./lib/own-keyboard.mjs";
import { seedTexts } from "./lib/texts-pages.mjs";
import { storeDefault } from "./lib/stored-profile.mjs";
import { openOptions } from "./lib/test-bar.mjs";
import LESSON_LIST from "../src/_data/lessons.js";
import { courseOrder, nextInCourse, courseNumber } from "../src/assets/js/engine/course.js";
/* Lesson id 1 in the course (release 247: its place and what follows it
   are the course's, not the next id). */
const ORDER = courseOrder(LESSON_LIST.map((l) => l.id));
const AFTER1 = nextInCourse(1, ORDER), NUM1 = courseNumber(1, ORDER);

/* Port from the task id, not from habit. 8080 is never ours, and 8765
   is the shared default every other gate in this repo uses. */
const TASK = "auto-advance";
const PORT = Number(process.env.PORT)
  || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve("_site");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED — the counts below are partial.");
  process.exit(1);
});

// ---------------------------------------------------------------- server
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon", ".xml": "application/xml; charset=utf-8",
};
try {
  await stat(join(ROOT, "practice", "index.html"));
} catch {
  console.log("  FAIL  _site is not built — run `npm run build` first");
  process.exit(1);
}
const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = join(ROOT, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    } catch {
      if (!extname(file)) file += ".html";
    }
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
});
await new Promise((ok, no) => {
  server.on("error", no);
  server.listen(PORT, "127.0.0.1", ok);
}).catch((e) => {
  console.log(`  FAIL  could not bind 127.0.0.1:${PORT} — ${e.code || e.message}`);
  console.log("\nRUN ABORTED — refusing to share a port with something else.");
  process.exit(1);
});
const B = `http://127.0.0.1:${PORT}`;

/* Prove what is answering before believing anything it says. */
const probe = await fetch(B + "/practice/").then((r) => r.text()).catch(() => "");
const isThisProject = /<title>[^<]*GuerillaType[^<]*<\/title>/.test(probe)
  && /id=["']?tt-stage["'\s>]/.test(probe);
chk(isThisProject, `server on ${PORT} is this project's /practice/`);
if (!isThisProject) {
  console.log("\nRUN ABORTED — refusing to test something that is not this build.");
  server.close();
  process.exit(1);
}

// ---------------------------------------------------------------- browser
const browser = await chromium.launch();
/* Desktop viewport and no touch: auto-advance is deliberately off on
   touch devices, so a coarse-pointer context would pass section G and
   fail everything else for the wrong reason. Service workers blocked:
   pwa.js reloads on controllerchange, mid-run. */
const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block", hasTouch: false });
page.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 160)));

const SEGS = ["Alpha one text.", "Bravo two text.", "Charlie three text.", "Delta four text."];
await page.goto(B + "/license/", { waitUntil: "domcontentloaded" });
await page.evaluate(() => { localStorage.clear(); });
/* A text of four parts: one chapter of four paragraphs. */
await seedTexts(page, [{ id: "c_auto", title: "Auto PDF", chapters: [{ title: "Full text", paragraphs: SEGS }] }]);

const surfaceText = () => page.$$eval(".tt-char", (els) =>
  els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
const openSeg = async (seg) => {
  await page.goto(`${B}/practice/?mode=custom&custom=c_auto&seg=${seg}`, { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 8000 });
  await page.click(".tt-stage").catch(() => {});
};
/* Human pace on purpose. The engine flags anything over 285 wpm as
   suspect, and auto-advance refuses a suspect result by design; a
   4 ms-per-key robot is ~3000 wpm and would get the card every time. */
const typeAll = async (delay = 70) => {
  const target = await surfaceText();
  for (const ch of target) await page.keyboard.type(ch, { delay });
  return target;
};
const autoMap = () => page.evaluate(() => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
  const p = ps.find((x) => x.id === id) || ps[0];
  return (p && p.preferences && p.preferences.autoAdvance) || {};
});

/* Auto-advance is a switch in the test's Options, and in the sheet on a
   phone (release 80, H.2; the More menu above the text held it before):
   open Options, then press it, then close what opened. Options steps
   aside while a run goes, as the mode controls do, so a run on the page
   starts again first. */
async function pressAuto(pg, { tap = false } = {}) {
  if (await pg.evaluate(() => document.body.hasAttribute("data-running"))) {
    await pg.evaluate(() => window.ttRestart && window.ttRestart());
    await pg.waitForTimeout(300);
  }
  await openOptions(pg);
  /* A sheet slides in (M2 to M9), and a forced press does not wait for it:
     let what moves come to rest, as a person's finger would. */
  await pg.evaluate(() => {
    const s = document.querySelector("dialog[open]");
    return s ? Promise.all(s.getAnimations({ subtree: true }).filter((x) => x.effect && x.effect.getTiming().iterations !== Infinity).map((x) => x.finished.catch(() => {}))).then(() => {}) : null;
  });
  if (tap) await pg.tap("#tt-autoadvance", { force: true });
  else await pg.click("#tt-autoadvance", { force: true, timeout: 5000 });
  await pg.waitForTimeout(50);
  await pg.evaluate(() => {
    const s = document.getElementById("tt-mode-sheet");
    if (s && s.open) s.close();
    const o = document.getElementById("tt-options-panel");
    if (o && !o.hidden) { o.hidden = true; const b = document.getElementById("tt-options"); if (b) b.setAttribute("aria-expanded", "false"); }
  });
  await pg.waitForTimeout(100);
}
const autoShown = (pg) => pg.$eval("#tt-autoadvance", (el) => !el.hidden && !el.closest("[hidden]:not(#tt-options-panel)")).catch(() => false);

// A. Item present, off, and hidden in zen.
await openSeg(0);
const btnVisible = await autoShown(page);
chk(btnVisible, "A. Options has Auto-advance on a custom text");
if (!btnVisible) {
  /* Nothing below can run without the button; report the counts
     instead of dying on the first click with a Playwright stack. */
  console.log("\nRUN ABORTED — no Auto button, the rest of the gate cannot run.");
  await browser.close();
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}
chk((await page.getAttribute("#tt-autoadvance", "aria-checked")) === "false", "A. it starts off");
await page.goto(`${B}/practice/?mode=zen`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
chk(!(await autoShown(page)), "A. hidden in zen (nothing to advance to)");

// B. Clicking it persists per mode; Settings agrees.
await openSeg(0);
await pressAuto(page);
chk((await page.getAttribute("#tt-autoadvance", "aria-checked")) === "true", "B. click turns it on");
let map = await autoMap();
chk(map.custom === true, "B. saved as preferences.autoAdvance.custom", JSON.stringify(map));
chk(map.time !== true, "B. other modes untouched");
await page.goto(B + "/settings/", { waitUntil: "networkidle" });
/* Until Settings has set itself up (its changed count is written), as the
   other Settings readers wait: under load the switches were read, and
   clicked, before they were filled in and wired (sixth release check). */
await page.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
chk(await page.isChecked("#pref-autoAdvance-custom"), "B. Settings row for custom text shows on");
chk(!(await page.isChecked("#pref-autoAdvance-lesson")), "B. Settings row for lessons shows off");
/* The input sits under its styled track, so click the label the way
   a person does; settings-boot listens on the label too. */
await page.$eval("#pref-autoAdvance-words", (el) => el.closest("label").click());
await page.waitForTimeout(150);
map = await autoMap();
chk(map.words === true && map.custom === true, "B. Settings switch writes the same map", JSON.stringify(map));

// C. Finish segment 0 -> segment 1 in place, no card.
await openSeg(0);
chk((await page.getAttribute("#tt-autoadvance", "aria-checked")) === "true", "C. switch is remembered on reload");
const t0 = await typeAll();
chk(t0.startsWith("Alpha"), "C. part 0 rendered", JSON.stringify(t0));
// D. Trailing keystroke inside the swap window must be dropped.
await page.keyboard.type("x");
await page.waitForTimeout(900);
chk(await page.$eval("#tt-results", (el) => el.hidden), "C. results card NOT shown");
const t1 = await surfaceText();
chk(t1.startsWith("Bravo"), "C. part 1 is on the surface", JSON.stringify(t1));
chk(/[?&]p=p1\b/.test(page.url()), "C. URL rewritten to p=p1", page.url());
const seg = (await page.textContent("#tt-caption .tt-book-page").catch(() => "")) || "";
chk(/^Part 2\/4$/i.test(seg.trim()), "C. the line under the text reads Part 2/4", JSON.stringify(seg.trim()));
const strip = (await page.textContent("#tt-last-run").catch(() => "")) || "";
chk(await page.isVisible("#tt-last-run"), "C. last-run strip visible");
chk(/Part 1 of 4 done/i.test(strip) && /wpm/.test(strip) && /accuracy/.test(strip), "C. strip names the run and its numbers", JSON.stringify(strip.trim()));
const saved = await page.evaluate(() => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  const list = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]");
  const bp = (ps[0] && ps[0].bookProgress && ps[0].bookProgress["custom:c_auto"]) || {};
  return { sessions: (ps[0] && ps[0].sessions || []).length, marked: Object.keys(bp.typed || {}).sort().join(), typedAt: !!(list[0] && list[0].typedAt) };
});
chk(saved.sessions >= 1, "C. session was recorded even though no card showed", `sessions=${saved.sessions}`);
chk(saved.marked === "0:p0" && saved.typedAt, "C. the place moved: part 0 is marked typed, and the text says when", JSON.stringify(saved));
const state1 = await page.getAttribute("#tt-stage", "data-state");
const wrong1 = await page.$$eval(".tt-char--incorrect", (els) => els.length);
chk(state1 === "ready", "D. new run is waiting, not started by the trailing key", `state=${state1}`);
chk(wrong1 === 0, "D. trailing 'x' was dropped, no error on the new run", `incorrect=${wrong1}`);
await page.keyboard.type("B");
await page.waitForTimeout(100);
chk(await page.$eval("#tt-last-run", (el) => el.hidden), "C. strip clears on the first real keystroke");
chk((await page.getAttribute("#tt-stage", "data-state")) === "running", "D. a key after the window starts the run");

// E. Esc with the switch on -> card.
await page.keyboard.press("Escape");
await page.waitForTimeout(500);
chk(!(await page.$eval("#tt-results", (el) => el.hidden)), "E. Esc still shows the results card");
chk(/[?&]p=p1\b/.test(page.url()), "E. and stays on the same part", page.url());

// F. Last part -> the card, and Continue goes back to Your texts.
await openSeg(3);
await typeAll();
await page.waitForTimeout(900);
chk(!(await page.$eval("#tt-results", (el) => el.hidden)), "F. the final part shows the card");
const endHref = await page.getAttribute("#tt-next-page", "href").catch(() => null);
chk(!!endHref && /^\/texts\//.test(endHref), "F. …and its Continue goes back to Your texts, with nothing left to go on to", endHref || "(missing)");

// G. Switch off -> old behaviour.
await openSeg(0);
await pressAuto(page);
chk((await page.getAttribute("#tt-autoadvance", "aria-checked")) === "false", "G. click turns it off");
await page.click(".tt-stage").catch(() => {});
await typeAll();
await page.waitForTimeout(900);
chk(!(await page.$eval("#tt-results", (el) => el.hidden)), "G. results card shows with the switch off");
const nextHref = await page.getAttribute("#tt-next-page", "href").catch(() => null);
chk(!!nextHref && /[?&]p=p1\b/.test(nextHref), "G. the Continue link is back, to the next part", nextHref || "(missing)");

// H. Words mode restarts in place with fresh text.
await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
chk((await page.getAttribute("#tt-autoadvance", "aria-checked")) === "true", "H. words switch (set on Settings) is on");
await page.click(".tt-stage").catch(() => {});
const w0 = await typeAll();
await page.waitForTimeout(900);
chk(await page.$eval("#tt-results", (el) => el.hidden), "H. no card after a words test");
const w1 = await surfaceText();
chk(w1.length > 0 && w1 !== w0 && (await page.getAttribute("#tt-stage", "data-state")) === "ready", "H. fresh text is waiting", JSON.stringify(w1.slice(0, 30)));
const strip2 = (await page.textContent("#tt-last-run").catch(() => "")) || "";
chk(/Last run/i.test(strip2), "H. strip reads Last run", JSON.stringify(strip2.trim()));

// I. The Stop button's own handler must end at the card. A bare
//    click() reaches only window.ttFinish -- no pointerup/touchend
//    first -- which is what assistive tech and scripts produce.
await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
await page.click(".tt-stage").catch(() => {});
await page.keyboard.type("a", { delay: 70 });
await page.evaluate(() => document.querySelector("[data-tt-stop]").click());
await page.waitForTimeout(700);
chk(!(await page.$eval("#tt-results", (el) => el.hidden)), "I. a bare click on Stop shows the card, no auto-advance");
chk(await page.$eval("#tt-last-run", (el) => el.hidden), "I. and no last-run strip");

// J. Lessons advance only on a pass.
const setAuto = (o) => page.evaluate((o) => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
  const p = ps.find((x) => x.id === id) || ps[0];
  p.preferences = p.preferences || {};
  p.preferences.autoAdvance = Object.assign({}, p.preferences.autoAdvance, o);
  localStorage.setItem("tt:profiles", JSON.stringify(ps));
}, o);
const typeWithErrors = async (every) => {
  const target = await surfaceText();
  let i = 0;
  for (const ch of target) {
    i++;
    const wrong = every && i % every === 0 && ch !== " ";
    await page.keyboard.type(wrong ? (ch === "z" ? "q" : "z") : ch, { delay: 70 });
  }
  return target;
};
await setAuto({ lesson: true, challenge: true });
await page.goto(`${B}/practice/?lesson=1`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
await page.click(".tt-stage").catch(() => {});
await typeWithErrors(0);
await page.waitForTimeout(1200);
chk(await page.$eval("#tt-results", (el) => el.hidden) && new RegExp(`lesson=${AFTER1}\\b`).test(page.url()), "J. lesson passed -> the next lesson of the course in place", page.url());
chk(new RegExp(`Lesson ${NUM1} passed`).test((await page.textContent("#tt-last-run").catch(() => "")) || ""), "J. strip says the lesson passed");
await page.goto(`${B}/practice/?lesson=1`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
await page.click(".tt-stage").catch(() => {});
await typeWithErrors(3);
await page.waitForTimeout(1200);
chk(await page.$eval("#tt-results", (el) => el.hidden) && new RegExp(`lesson=${AFTER1}\\b`).test(page.url()), "J. lesson NOT passed -> still advances to the next lesson", page.url());
chk(new RegExp(`Lesson ${NUM1} not passed`).test((await page.textContent("#tt-last-run").catch(() => "")) || ""), "J. strip says the lesson was not passed");

// K. Challenges advance to the next tier of their ladder (word-50 is the
// 60 wpm tier of Distance, 50 words; engine/catalog.js), cleared or not.
await page.goto(`${B}/practice/?mode=words&words=50&challenge=word-50`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
await page.click(".tt-stage").catch(() => {});
await typeWithErrors(0);
await page.waitForTimeout(1500);
chk(await page.$eval("#tt-results", (el) => el.hidden) && /challenge=ds-50-70/.test(page.url()), "K. challenge cleared -> the next tier in place", page.url());
await page.goto(`${B}/practice/?mode=words&words=50&challenge=word-50`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
await page.click(".tt-stage").catch(() => {});
await typeWithErrors(4);
await page.waitForTimeout(1500);
chk(await page.$eval("#tt-results", (el) => el.hidden) && /challenge=ds-50-70/.test(page.url()), "K. challenge missed -> still advances to the next tier", page.url());
chk(/50 words, 60 wpm missed/.test((await page.textContent("#tt-last-run").catch(() => "")) || ""), "K. strip says missed and why", JSON.stringify(((await page.textContent("#tt-last-run").catch(() => "")) || "").trim()));
// The 100-word challenge the owner reported: missed goal still advances.
await page.goto(`${B}/practice/?mode=words&words=100&challenge=word-100`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
await page.click(".tt-stage").catch(() => {});
await typeWithErrors(5);
await page.waitForTimeout(1500);
chk(await page.$eval("#tt-results", (el) => el.hidden) && /challenge=ds-100-80/.test(page.url()), "K. 100 words missed -> advances to its next tier, 80 wpm", page.url());
// Manual Next challenge on the card still exists when the switch is off.
await setAuto({ challenge: false });
await page.goto(`${B}/practice/?mode=words&words=50&challenge=word-50`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
await page.click(".tt-stage").catch(() => {});
await typeWithErrors(4);
await page.waitForTimeout(1200);
chk(!(await page.$eval("#tt-results", (el) => el.hidden)) && (await page.isVisible("#tt-next-challenge")), "K. switch off: card with Next challenge button");
// Literal-source challenges type what they declare, not a pangram.
await page.goto(`${B}/practice/?mode=words&words=5&challenge=alphabet-sprint`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 8000 });
const lit = await surfaceText();
chk(lit.startsWith("abcdefghijklmnopqrstuvwxyz abcdefghijklmnopqrstuvwxyz"), "K. alphabet-sprint types the alphabet, not the pangram", JSON.stringify(lit.slice(0, 30)));
// Every challenge source type must produce its own text. The fallback
// pangram is what an unimplemented type renders, so it is the tell.
{
  const PANGRAM = "the quick brown fox jumps over the lazy dog";
  const all = await page.evaluate(async () => (await (await fetch("/data/challenges.json")).json()).map((c) => ({ id: c.id, type: c.source && c.source.type, mode: c.mode, dur: c.durationSec, words: c.words })));
  const seen = new Map();
  for (const c of all) if (!seen.has(c.type)) seen.set(c.type, c);
  for (const [type, c] of seen) {
    const q = new URLSearchParams({ mode: c.mode || "words" });
    if (c.dur) q.set("duration", String(c.dur));
    if (c.words) q.set("words", String(c.words));
    q.set("challenge", c.id);
    await page.goto(`${B}/practice/?${q}`, { waitUntil: "networkidle" });
    await page.waitForSelector(".tt-char", { timeout: 8000 });
    const txt = await surfaceText();
    // The pangrams type legitimately serves the fox sentence 1 time in 10
    // (it is in /data/pangrams.json), so for that type only length counts.
    chk(txt.length > 20 && (type === "pangrams" || txt !== PANGRAM), `K. source type "${type}" (${c.id}) renders its own text`, JSON.stringify(txt.slice(0, 40)));
    if (type === "poetry") chk((await page.$$eval(".tt-paragraph", (els) => els.length)) > 1, "K. poetry-run keeps its line breaks");
    if (type === "speech") {
      const isSpeech = await page.evaluate(async (t) => (await (await fetch("/data/lessons.json")).json()).some((l) => l.text && l.text.trim() === t), txt);
      chk(isSpeech, "K. speech-run is one of the curriculum's speech excerpts");
    }
  }
}

// N. A quote saved through the custom pipeline (meta.kind quote) advances
//    to another quote instead of retyping itself.
{
  const q = await page.evaluate(async () => { const all = await (await fetch("/data/quotes.json")).json(); return all.slice(0, 2).map((x) => ({ id: x.id, text: x.text, author: x.author })); });
  await page.evaluate(({ q }) => {
    const list = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]");
    list.unshift({ id: "c_quote", title: q[0].author || "Quote", createdAt: new Date().toISOString(), bytes: q[0].text.length, lastSeg: 0, segments: [q[0].text], meta: { kind: "quote", sourceId: q[0].id, author: q[0].author } });
    localStorage.setItem("tt:custom-texts", JSON.stringify(list));
    const ps = JSON.parse(localStorage.getItem("tt:profiles")); ps[0].preferences.autoAdvance = { quote: true }; localStorage.setItem("tt:profiles", JSON.stringify(ps));
  }, { q });
  await page.goto(`${B}/practice/?mode=custom&custom=c_quote&seg=0&from=quote`, { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 8000 });
  chk((await page.getAttribute("#tt-autoadvance", "aria-checked")) === "true", "N. quote switch is on for a custom-pipeline quote");
  await page.click(".tt-stage").catch(() => {});
  const before = await typeWithErrors(0);
  await page.waitForTimeout(1500);
  const after = await surfaceText();
  chk(await page.$eval("#tt-results", (el) => el.hidden) && after !== before && !/custom=c_quote/.test(page.url()), "N. custom-pipeline quote advances to a different quote", page.url());
  chk(/Quote done/.test((await page.textContent("#tt-last-run").catch(() => "")) || ""), "N. strip reads Quote done");
}

// M. Library paragraph mode (the reader's click-one-paragraph link)
//    advances paragraph by paragraph and rolls into the next chapter.
{
  await setAuto({ book: true });
  /* The site ships a book as its outline and parts, not one file
     (notes/standard-ebooks.md, phase 2), so the book is read here. */
  const howards = JSON.parse(readFileSync("src/data/books/howards-end.json", "utf8"));
  const book = await page.evaluate(async (b) => {
    /* Howards End: a one-line first paragraph, and a first chapter that
       ends on a short one. The Good Soldier was used until it was held
       back on 2 November 2026 (src/_data/bookDrafts.js). */
    const chs = b.chapters.map((c) => c.paragraphs.map((p) => ({ id: p.id, len: p.text.length })));
    // A chapter whose last paragraph is short and that has a successor,
    // so the chapter roll-over can be typed at human pace.
    let roll = null;
    for (let i = 0; i + 1 < chs.length; i++) {
      const last = chs[i][chs[i].length - 1];
      if (last && last.len < 220 && chs[i + 1].length) { roll = { ch: i, para: last.id, nextPara: chs[i + 1][0].id }; break; }
    }
    return { slug: b.slug || "howards-end", first: chs[0][0].id, second: chs[0][1] && chs[0][1].id, total: chs[0].length, roll };
  }, howards);
  await page.goto(`${B}/practice/?book=${book.slug}&ch=0&p=${encodeURIComponent(book.first)}`, { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 8000 });
  chk(await autoShown(page) && (await page.getAttribute("#tt-autoadvance", "aria-disabled")) === null, "M. Auto-advance available in paragraph mode");
  const hdr0 = (await page.textContent(".tt-book-page").catch(() => "")) || "";
  chk(new RegExp(`Paragraph 1 of ${book.total}`).test(hdr0), "M. header counts paragraphs, not pages", JSON.stringify(hdr0.trim()));
  await page.click(".tt-stage").catch(() => {});
  await typeWithErrors(0);
  await page.waitForTimeout(1200);
  chk(await page.$eval("#tt-results", (el) => el.hidden), "M. no card after a paragraph");
  chk(page.url().includes(`p=${encodeURIComponent(book.second)}`), "M. URL moved to the second paragraph", page.url());
  const hdr1 = (await page.textContent(".tt-book-page").catch(() => "")) || "";
  chk(/Paragraph 2 of/.test(hdr1), "M. header reads Paragraph 2", JSON.stringify(hdr1.trim()));
  chk(/Paragraph 1 of \d+ done/.test((await page.textContent("#tt-last-run").catch(() => "")) || ""), "M. strip names the paragraph");
  if (book.roll) {
    await page.goto(`${B}/practice/?book=${book.slug}&ch=${book.roll.ch}&p=${encodeURIComponent(book.roll.para)}`, { waitUntil: "networkidle" });
    await page.waitForSelector(".tt-char", { timeout: 8000 });
    await page.click(".tt-stage").catch(() => {});
    await typeWithErrors(0);
    await page.waitForTimeout(1200);
    chk(page.url().includes(`ch=${book.roll.ch + 1}&p=${encodeURIComponent(book.roll.nextPara)}`), "M. last paragraph rolls into the next chapter", page.url());
  } else {
    chk(false, "M. no short chapter-ending paragraph found to test the roll-over");
  }
  // Switch off: the card offers Next paragraph.
  await setAuto({ book: false });
  await page.goto(`${B}/practice/?book=${book.slug}&ch=0&p=${encodeURIComponent(book.first)}`, { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 8000 });
  await page.click(".tt-stage").catch(() => {});
  await typeWithErrors(0);
  await page.waitForTimeout(1200);
  const nextHref = await page.getAttribute("#tt-next-page", "href").catch(() => null);
  chk(!!nextHref && nextHref.includes(`p=${encodeURIComponent(book.second)}`), "M. card's next link points at the next paragraph", nextHref || "(missing)");
}

// L. Touch devices auto-advance too. With the text holding the phone's
//    keyboard, the next run keeps it, so the next key types.
{
  const mobile = await browser.newPage({ viewport: { width: 375, height: 700 }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
  await mobile.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
  await storeDefault(mobile);   // a visit stores no profile until the first save
  await mobile.evaluate((segs) => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    ps[0].preferences.autoAdvance = { words: true };
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
  });
  await mobile.reload({ waitUntil: "networkidle" });
  await mobile.waitForSelector(".tt-char", { timeout: 8000 });
  await mobile.tap(".tt-stage").catch(() => {});
  await mobile.focus("#tt-input").catch(() => {});
  const mt = await mobile.$$eval(".tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  for (const ch of mt) await mobile.keyboard.type(ch, { delay: 60 });
  await mobile.waitForTimeout(1500);
  chk(await mobile.$eval("#tt-results", (el) => el.hidden), "L. a touch device flows into the next run with the switch on, with no card");
  chk(await mobile.evaluate((old) => !!window.__tt && window.__tt.target !== old && document.getElementById("tt-stage").dataset.state === "ready", mt), "L. the next run is loaded and waiting");
  chk(await mobile.evaluate(() => document.activeElement && document.activeElement.id === "tt-input"), "L. and the text keeps the phone's keyboard, so the next key types");
  chk((await mobile.getAttribute("#tt-autoadvance", "aria-disabled")) !== "true", "L. the Auto button is a live switch there");
  chk((await mobile.getAttribute("html", "data-touch")) === "true", "L. the page is stamped data-touch, so the surface says tap");
  // A tap on the button flips the stored switch, as a click does.
  await mobile.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    ps[0].preferences.autoAdvance = {};
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
  });
  await mobile.reload({ waitUntil: "networkidle" });
  await mobile.waitForSelector("#tt-autoadvance", { state: "attached", timeout: 8000 });
  await pressAuto(mobile, { tap: true });
  await mobile.waitForTimeout(300);
  const tapped = await mobile.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.autoAdvance);
  chk(tapped && tapped.words === true, "L. a tap on it turns the switch on for word tests", JSON.stringify(tapped));
  chk((await mobile.getAttribute("#tt-autoadvance", "aria-checked")) === "true", "L. and lights it");
  await mobile.close();
}

// O. Desktops that used to be mistaken for phones. The old rule called
//    any window under 768 px, and any machine reporting a touch point,
//    a touch device: a zoomed-in desktop browser and a Windows desktop
//    with a touch monitor then showed a disabled Auto button, ignored
//    the Settings switch, and toasted "needs a keyboard" (a user
//    report, 2026-09-16). Both have keyboards. Playwright's hasTouch
//    also flips the hover/pointer media queries, so the touch monitor
//    is faked through navigator alone, exactly what Windows reports
//    when a mouse is present.
{
  const cases = [
    { name: "narrow desktop window", viewport: { width: 700, height: 900 }, touchHw: false },
    /* A Windows user agent on purpose: Macs have no touch screens, so
       "Macintosh" plus touch points is an iPad in desktop mode, which
       must keep the card. Touch monitors live on Windows machines. */
    { name: "desktop with a touch monitor", viewport: { width: 1366, height: 900 }, touchHw: true,
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36" },
  ];
  for (const c of cases) {
    const ctx = await browser.newContext({ viewport: c.viewport, hasTouch: false, serviceWorkers: "block", ...(c.userAgent ? { userAgent: c.userAgent } : {}) });
    if (c.touchHw) {
      await ctx.addInitScript(() => {
        Object.defineProperty(navigator, "maxTouchPoints", { get: () => 10, configurable: true });
        window.ontouchstart = null;
      });
    }
    const d = await ctx.newPage();
    d.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 160)));
    const dText = () => d.$$eval(".tt-char", (els) =>
      els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    const dMap = () => d.evaluate(() => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
      const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
      const q = ps.find((x) => x.id === id) || ps[0];
      return (q && q.preferences && q.preferences.autoAdvance) || {};
    });
    // The practice page first, so the profile exists before Settings
    // writes to it (a fresh context has no profile yet).
    await d.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
    await d.waitForSelector(".tt-char", { timeout: 8000 });
    if (c.touchHw) {
      const hw = await d.evaluate(() => ({ tp: navigator.maxTouchPoints, ts: "ontouchstart" in window, hover: matchMedia("(hover: hover)").matches }));
      chk(hw.tp > 0 && hw.ts && hw.hover, `O. ${c.name}: reports touch points and a hovering pointer, like Windows with a mouse`, JSON.stringify(hw));
    }
    chk((await d.getAttribute("#tt-autoadvance", "aria-disabled")) !== "true", `O. ${c.name}: Auto button is a live switch`);
    // typing-shell.njk stamps <html data-touch> with a hand-copied
    // version of isMobileLike(); the two must agree, or the surface
    // tells a desktop to "Tap here to start typing" while the engine
    // treats it as a desktop (verifier finding, 2026-09-16).
    chk((await d.getAttribute("html", "data-touch")) !== "true", `O. ${c.name}: page is not stamped data-touch`);
    await d.evaluate(() => document.activeElement && document.activeElement.blur());
    await d.waitForTimeout(100);
    /* The prompt is a real element now (a11y phase 2), not ::after
       content: read the words it shows, and require the desktop ones. */
    const overlay = await d.$eval(".tt-stage .tt-focus-prompt", (el) => (getComputedStyle(el).display === "none" ? "" : el.innerText.trim()));
    chk(!/tap here/i.test(overlay) && /click or press a key/i.test(overlay), `O. ${c.name}: blurred surface asks for a click or a key, not a tap`, JSON.stringify(overlay));
    await d.click(".tt-stage").catch(() => {});
    // Bug 1: on in Settings, but the header showed it disabled and off.
    await d.goto(`${B}/settings/`, { waitUntil: "networkidle" });
    await d.$eval("#pref-autoAdvance-words", (el) => el.closest("label").click());
    await d.waitForTimeout(150);
    chk((await dMap()).words === true, `O. ${c.name}: Settings switch written`);
    await d.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
    await d.waitForSelector(".tt-char", { timeout: 8000 });
    chk((await d.getAttribute("#tt-autoadvance", "aria-checked")) === "true", `O. ${c.name}: header shows the Settings switch on`);
    chk(await d.evaluate(() => document.activeElement && document.activeElement.id === "tt-input"), `O. ${c.name}: the surface took focus by itself`);
    // Bug 2: a click on the header button toasted "needs a keyboard".
    // force: an aria-disabled button would stall Playwright's click for
    // 30 s and crash the run; a forced click lets the toast check speak.
    await pressAuto(d);
    await d.waitForTimeout(200);
    const said = (await d.textContent("#toast").catch(() => "")) || "";
    chk(!/needs a keyboard/i.test(said), `O. ${c.name}: no "needs a keyboard" refusal`, JSON.stringify(said.trim()));
    chk((await d.getAttribute("#tt-autoadvance", "aria-checked")) === "false" && (await dMap()).words !== true, `O. ${c.name}: header click turns it off`);
    await pressAuto(d);
    await d.waitForTimeout(200);
    chk((await d.getAttribute("#tt-autoadvance", "aria-checked")) === "true" && (await dMap()).words === true, `O. ${c.name}: and back on`);
    // The run must flow into the next one, which must be typable at once.
    await d.click(".tt-stage").catch(() => {});
    const before = await dText();
    for (const ch of before) await d.keyboard.type(ch, { delay: 70 });
    await d.waitForTimeout(1500);
    chk(await d.$eval("#tt-results", (el) => el.hidden), `O. ${c.name}: no card after the run`);
    chk(await d.isVisible("#tt-last-run"), `O. ${c.name}: last-run strip shows`);
    const after = await dText();
    chk(after.length > 0 && after !== before, `O. ${c.name}: fresh words on the surface`);
    chk(await d.evaluate(() => document.activeElement && document.activeElement.id === "tt-input"), `O. ${c.name}: the next run already has focus`);
    await d.keyboard.type(after[0], { delay: 70 });
    await d.waitForTimeout(150);
    const started = await d.getAttribute("#tt-stage", "data-state");
    const wrong = await d.$$eval(".tt-char--incorrect", (els) => els.length);
    chk(started === "running" && wrong === 0, `O. ${c.name}: first key starts the next run cleanly`, `state=${started} incorrect=${wrong}`);
    await ctx.close();
  }
}

// P. The same phone as section L, with "This device has a physical
//    keyboard" turned on. Every signal the browser offers still says
//    touch-first -- hasTouch flips the hover/pointer media queries and
//    isMobile sends a phone user agent -- so if any of this passes,
//    it passes because of the preference and nothing else. Real
//    devices behind it: iPads with a Magic Keyboard and Android
//    tablets in keyboard cases, which never auto-advanced.
{
  /* A real iPad user agent, not Playwright's default: the predicate
     has two halves (the touch-first media query AND a phone/tablet
     UA) and a tablet in a keyboard case trips both. Faking only the
     media query would leave half the rule untested. */
  const kb = await browser.newPage({
    viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, serviceWorkers: "block",
    userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  await ownKeyboard(kb, B);
  kb.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 160)));
  const kbText = () => kb.$$eval(".tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const kbPrefs = () => kb.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
    const q = ps.find((x) => x.id === id) || ps[0];
    return (q && q.preferences) || {};
  });

  // The profile has to exist before Settings can write to it.
  await kb.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
  await kb.waitForSelector(".tt-char", { timeout: 8000 });
  const hw = await kb.evaluate(() => ({
    coarse: matchMedia("(hover: none) and (pointer: coarse)").matches,
    ua: /android|iphone|ipad|mobile/i.test(navigator.userAgent),
  }));
  chk(hw.coarse && hw.ua, "P. the device still reports itself as touch-first in every way a browser can", JSON.stringify(hw));
  chk((await kbPrefs()).physicalKeyboard !== true, "P. and the preference starts off");
  chk((await kb.getAttribute("#tt-autoadvance", "aria-disabled")) !== "true", "P. the Auto button is live from the start, as in L");

  // The Settings row writes it.
  await kb.goto(`${B}/settings/`, { waitUntil: "networkidle" });
  const hasRow = await kb.isVisible("#pref-physicalKeyboard");
  chk(hasRow, "P. Settings has the physical-keyboard row (under Keyboard, This device, since 1 November 2026)");
  /* Everything below needs that row. Without the guard the first
     $eval throws a Playwright stack and the run dies with no counts
     at all, which is what a reverted-change check looks like and the
     last thing a verifier should have to decode. */
  if (!hasRow) {
    chk(false, "P. SKIPPED — every assertion below needs the physical-keyboard row");
  } else {
    const rowText = (await kb.$eval("#pref-physicalKeyboard", (el) => el.closest(".settings__row").textContent)) || "";
    /* Since the Settings shell (14 November 2026) a row shows its name
       and value, and its explanation is kept in util/settings-copy.js
       for the guide and the information button. */
    const copy = readFileSync(new URL("../src/assets/js/util/settings-copy.js", import.meta.url), "utf8");
    const entry = (copy.split('"pref-physicalKeyboard": {')[1] || "").split("},")[0];
    chk(/physical keyboard/i.test(rowText) && /Turn this on if you type on a physical/i.test(entry) && !/auto-advance will work/i.test(entry),
      "P. and its words explain what turning it on does", JSON.stringify(rowText.replace(/\s+/g, " ").trim().slice(0, 120)));
    chk(!(await kb.isChecked("#pref-physicalKeyboard")), "P. the row starts unchecked");
    await kb.$eval("#pref-physicalKeyboard", (el) => el.closest("label").click());
    await kb.waitForTimeout(200);
    chk((await kbPrefs()).physicalKeyboard === true, "P. clicking it writes preferences.physicalKeyboard", JSON.stringify((await kbPrefs()).physicalKeyboard));
    // Turn auto-advance on for words the same way a user would.
    await kb.$eval("#pref-autoAdvance-words", (el) => el.closest("label").click());
    await kb.waitForTimeout(200);

    // The header reflects it on reload.
    await kb.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
    await kb.waitForSelector(".tt-char", { timeout: 8000 });
    chk((await kb.getAttribute("#tt-autoadvance", "aria-disabled")) !== "true", "P. the Auto button is a live switch after reload");
    chk((await kb.getAttribute("#tt-autoadvance", "aria-checked")) === "true", "P. and shows the Settings switch on");
    chk(await kb.evaluate(() => document.activeElement && document.activeElement.id === "tt-input"),
      "P. the surface took focus by itself, with no tap");
    chk((await kb.getAttribute("#tt-stage", "data-mobile-waiting")) !== "true", "P. and is not waiting for one");
    /* The stamp, and the overlay it drives. typing-shell.njk decides
       this before any module loads, so it has its own hand-written
       copy of the predicate; until it learned about the preference,
       a tablet with a keyboard got a blurred surface reading "Tap here
       to start typing" painted over a run it could already type
       (verifier round 1). Checked blurred as well as focused, because
       the overlay has a rule for each. */
    chk((await kb.getAttribute("html", "data-touch")) !== "true",
      "P. the page is not stamped data-touch");
    const overlayOn = await kb.$eval(".tt-stage", (el) => getComputedStyle(el, "::after").content);
    chk(!/tap here/i.test(overlayOn), "P. and the surface does not say \"Tap here\"", overlayOn);
    await kb.evaluate(() => document.activeElement && document.activeElement.blur());
    await kb.waitForTimeout(100);
    const overlayBlurred = await kb.$eval(".tt-stage", (el) => getComputedStyle(el, "::after").content);
    chk(!/tap here/i.test(overlayBlurred), "P. not even once it is blurred", overlayBlurred);
    await kb.click(".tt-stage").catch(() => {});

    // A run flows into the next one, typable at once. 70 ms a key: the
    // engine calls anything over 285 wpm suspect and auto-advance
    // refuses a suspect result.
    const before = await kbText();
    for (const ch of before) await kb.keyboard.type(ch, { delay: 70 });
    await kb.waitForTimeout(1500);
    chk(await kb.$eval("#tt-results", (el) => el.hidden), "P. no results card after the run");
    chk(await kb.isVisible("#tt-last-run"), "P. the last-run strip shows instead");
    const after = await kbText();
    chk(after.length > 0 && after !== before, "P. fresh words are on the surface");
    /* Both halves: a fresh run armed AND the focus on it. Focus alone
       passes with the results card up, because ending a run does not
       blur the input -- that was a free pass in the first draft. */
    chk(await kb.evaluate(() => document.activeElement && document.activeElement.id === "tt-input")
      && (await kb.getAttribute("#tt-stage", "data-state")) === "ready",
      "P. the next run already has focus, so it can be typed without a tap",
      `state=${await kb.getAttribute("#tt-stage", "data-state")}`);
    await kb.keyboard.type(after[0], { delay: 70 });
    await kb.waitForTimeout(200);
    const started = await kb.getAttribute("#tt-stage", "data-state");
    const wrong = await kb.$$eval(".tt-char--incorrect", (els) => els.length);
    chk(started === "running" && wrong === 0, "P. the first key starts the next run cleanly", `state=${started} incorrect=${wrong}`);

    // The header button is a real switch here, not the refusal toast.
    await pressAuto(kb);
    await kb.waitForTimeout(250);
    const said = (await kb.textContent("#toast").catch(() => "")) || "";
    chk(!/needs a keyboard/i.test(said), "P. the header button does not refuse", JSON.stringify(said.trim().slice(0, 80)));
    /* The stored map as well as the button: the refusal path leaves
       aria-pressed at "false" too, so the attribute alone cannot tell
       "turned it off" from "would not touch it". */
    chk((await kb.getAttribute("#tt-autoadvance", "aria-checked")) === "false"
      && (await kbPrefs()).autoAdvance.words === false,
      "P. it turns auto-advance off, in the profile and on the button",
      JSON.stringify((await kbPrefs()).autoAdvance));

    /* Whose preference is it? A second profile, with the switch on for
       the active one only. Reading "a profile" rather than "the active
       profile" passed every check above (verifier round 1 rewrote the
       helper to read the last profile and still got 125/0), so the
       answer has to move when the active profile does and nothing
       else changes. */
    await kb.evaluate(() => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
      const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
      const mine = ps.find((x) => x.id === id) || ps[0];
      mine.preferences = mine.preferences || {};
      mine.preferences.physicalKeyboard = true;
      const other = JSON.parse(JSON.stringify(mine));
      other.id = "p_nokbd";
      other.name = "No keyboard";
      other.preferences.physicalKeyboard = false;
      ps.push(other);
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
      localStorage.setItem("tt:active-profile", JSON.stringify(mine.id));
    });
    await kb.reload({ waitUntil: "networkidle" });
    await kb.waitForSelector(".tt-char", { timeout: 8000 });
    chk((await kb.getAttribute("#tt-autoadvance", "aria-disabled")) !== "true",
      "P. two profiles, the switch on for the active one: the button is live");
    chk((await kb.getAttribute("html", "data-touch")) !== "true",
      "P. and the page is not stamped data-touch");
    /* Nothing changes but which profile is active. */
    await kb.evaluate(() => localStorage.setItem("tt:active-profile", JSON.stringify("p_nokbd")));
    await kb.reload({ waitUntil: "networkidle" });
    await kb.waitForSelector(".tt-char", { timeout: 8000 });
    chk((await kb.evaluate(() => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
      return ps.some((x) => x.preferences && x.preferences.physicalKeyboard === true);
    })), "P. the other profile still has the switch on, so only 'active' can decide");
    chk((await kb.getAttribute("#tt-autoadvance", "aria-disabled")) !== "true",
      "P. switching to the profile without it leaves the button live");
    chk((await kb.getAttribute("html", "data-touch")) === "true",
      "P. and the data-touch stamp comes back");
    chk(await kb.evaluate(() => document.activeElement && document.activeElement.id !== "tt-input"),
      "P. and the surface waits for a tap again");
    /* Back to the active profile for the teardown below. */
    await kb.evaluate(() => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
      const mine = ps.find((x) => x.id !== "p_nokbd") || ps[0];
      localStorage.setItem("tt:active-profile", JSON.stringify(mine.id));
    });

    // Turning the preference back off restores the phone behaviour on
    // the very same device: this is the half that proves the preference
    // is what section L is protected by.
    await kb.evaluate(() => {
      /* The active profile by id: there are two profiles by now, and
         ps[0] being the right one is a coincidence, not a rule. */
      const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
      const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
      const mine = ps.find((x) => x.id === id) || ps[0];
      mine.preferences.physicalKeyboard = false;
      mine.preferences.autoAdvance = { words: true };
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
    });
    await kb.reload({ waitUntil: "networkidle" });
    await kb.waitForSelector(".tt-char", { timeout: 8000 });
    chk((await kb.getAttribute("#tt-autoadvance", "aria-disabled")) !== "true", "P. off again: the Auto button is still live");
    chk(await kb.evaluate(() => document.activeElement && document.activeElement.id !== "tt-input"),
      "P. off again: the surface waits for a tap");
    await kb.tap(".tt-stage").catch(() => {});
    await kb.focus("#tt-input").catch(() => {});
    const t3 = await kbText();
    for (const ch of t3) await kb.keyboard.type(ch, { delay: 70 });
    await kb.waitForTimeout(1500);
    chk(await kb.$eval("#tt-results", (el) => el.hidden), "P. off again: after one tap, the run still flows into the next with no card");
  }
  await kb.close();
}

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
