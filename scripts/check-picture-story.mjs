#!/usr/bin/env node
/* check-picture-story: a story to type whose picture answers each word
   (art/stories/, src/assets/js/story/player.js, story/scene.js,
   story/tell.js, story/shape.js, pages/story-boot.js,
   src/picture-stories.njk, src/picture-story.njk;
   plans/stories-and-courses.md, Part 1).

   Always (node):
     A. The story files: each beat waits for a word that is there, each
        line (or verse, in a story by the verse) has a sentence, every sentence is plain, the words can be
        typed on a plain keyboard and pass the word filter.
     B. The drawings: every state a story uses is one its style sheet
        knows; every selector and color is under the drawing's own root;
        no fixed id; only place and see-through change, and nothing runs
        by itself; the file stays under its weight.
     C. The engine: the picture is a function of the words done; the
        player writes nothing and asks nothing.
   Browser (BASE_URL):
     D. A story from Start to The end, with keys alone: a word moves the
        picture, a wrong key does not, Backspace takes it back.
     E. In words: the reader hears each sentence once and in order;
        Captions, Words only, and Describe the picture.
     F. Nothing moves while nobody types; with motion reduced nothing
        slides; the sounds have a switch and wait for a key.
     G. A story taken up at any word, and stopped after any.
     H. The picture and one whole page of the words are in view together
        on a computer, on a phone with its keyboard up and on its side,
        at 360 px, and with text at 200 percent, with the cursor; an
        address with no story says so.
     I. In a child's place (a build with accounts): it is found, it plays,
        its last page starts with the gentler form, and nothing is sent.
     K. The last page: the figures in both forms, the words that slipped
        with their moments, the run it keeps in Stats, and its own best.

   Usage: node scripts/check-picture-story.mjs     (npm run picture-story)
          BASE_URL=http://127.0.0.1:8765 node scripts/check-picture-story.mjs */
import { COVERS } from "../art/stories/covers.mjs";
import { isFresh, stuckMoves } from "../lib/drawings.js";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { STORIES } from "../art/stories/index.mjs";
import { beatsOf, countWords, draw, linesOf, stateAt, wordsOf } from "../src/assets/js/story/shape.js";
import { against, bare, clock, formOf, LOOK_MS, momentOf, readRun } from "../src/assets/js/story/last-run.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const J = JSON.stringify;
let pass = 0, fail = 0;
const chk = (ok, what, x = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !x ? "" : `  -- ${x}`}`); };

/* The most a story's file may weigh, compressed. */
const MOST_KB = 25;

for (const { story, scene } of STORIES) {
  console.log(`\n## A. ${story.title}: the words`);
  const beats = beatsOf(story), total = countWords(story), lines = linesOf(story);
  chk(story.pages.every((p) => p.beats.every((b) => p.lines[b.at[0]] && wordsOf(p.lines[b.at[0]])[b.at[1]] !== undefined)), "every beat waits for a word that is there");
  {
    /* A story by the verse changes only at the verse's last word, so it has
       one sentence for a page; any other has one for each line. */
    const parts = story.grain === "verse" ? story.pages.map((p) => p.lines.join(" ")) : lines;
    let n = 0;
    const bare = parts.filter((l) => { const from = n; n += wordsOf(l).length; return !beats.some((b) => b.say && b.after > from && b.after <= n); });
    chk(!bare.length, `every ${story.grain === "verse" ? "verse" : "line"} has a sentence that tells what happens`, bare.join(" | "));
  }
  const told = [story.start.look, ...beats.flatMap((b) => [b.say, b.look])].filter(Boolean);
  chk(story.start.look && beats[beats.length - 1].look, "the first picture and the last are told whole");
  chk(told.every((t) => /^[A-Z][^\n]*[.?!]$/.test(t) && !/[\u2013\u2014]/.test(t)), "each is a sentence", told.filter((t) => !/^[A-Z][^\n]*[.?!]$/.test(t)).join(" | "));
  const typed = lines.join(" ").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2014/g, story.poem ? "-" : "$&");
  chk(/^[\x20-\x7e]+$/.test(typed) && !/ {2}/.test(typed), "a plain keyboard types every character");
  {
    /* A poem's own words stay, in a story too (docs/rules.md): only ours are read. */
    const bad = `${story.poem ? "" : typed} ${told.join(" ")} ${story.about}`.split(/[^A-Za-z']+/).filter((w) => w && isBlocked(w));
    chk(!bad.length, story.poem ? "the word filter lets every word of ours by" : "the word filter lets every word by", bad.join(", "));
  }
  chk(Object.values(story.sounds || {}).every((s) => s.long || s.ms <= 400) && beats.every((b) => !b.sound || (story.sounds || {})[b.sound]), "its sounds are short, and each belongs to a beat");

  console.log(`\n## B. ${story.title}: the drawing`);
  const css = scene.css, root = (scene.svg.match(/class="([\w-]+)"/) || [])[1];
  {
    const unknown = [];
    for (const b of beats) for (const [k, v] of Object.entries(b.set)) {
      if (!(k in story.start.set)) unknown.push(`${k} is not in the first state`);
      else if (String(v) !== String(story.start.set[k]) && !css.includes(`[data-${k}="${v}"]`)) unknown.push(`${k}=${v}`);
    }
    chk(!unknown.length, "its style sheet knows every state the story asks for", [...new Set(unknown)].join(", "));
    chk(!stuckMoves(css).length, "each movement it writes is one a browser shows", stuckMoves(css).join(" | "));
  }
  {
    /* The parts' classes share the root's first letter and a hyphen. */
    const own = root.split("-")[0];
    const heads = css.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "").replace(/@supports[^{]*\{/g, "").match(/[^{}]+(?=\{)/g) || [];
    const loose = heads.map((h) => h.trim()).filter((h) => h && !h.startsWith("@") && !new RegExp(`\\.${own}-`).test(h));
    chk(!loose.length, "every rule is about the drawing's own parts", loose.slice(0, 3).join(" | "));
    chk(!/:root\b/.test(css), "its colors are on the drawing and not on the page");
  }
  const ids = [...scene.svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  chk(ids.every((i) => i.startsWith("~")) && !/url\(#[^~]/.test(scene.svg) && !draw(scene, {}, { uid: "x" }).includes("~"), "no id is fixed, so several can stand on one page", ids.join());
  chk(!/infinite/.test(css), "nothing in it runs by itself");
  {
    const moves = [...css.matchAll(/transition:([^;}]+)/g)].flatMap((m) => m[1].split(/,(?![^(]*\))/).map((t) => t.trim().split(" ")[0])).filter((p) => !["transform", "opacity", "none", "none!important"].includes(p));
    const frames = [...css.matchAll(/@keyframes[^{]+\{((?:[^{}]*\{[^{}]*\})*)/g)].flatMap((m) => [...m[1].matchAll(/[{;]([\w-]+):/g)].map((x) => x[1])).filter((p) => !["transform", "opacity", "animation-timing-function"].includes(p));
    chk(!moves.length && !frames.length, "only place and see-through change", [...moves, ...frames].join());
  }
  chk(!/NaN|undefined/.test(scene.svg + css), "no broken number");
  chk(["wide", "narrow", "cover"].every((b) => /^-?\d+ -?\d+ \d+ \d+$/.test(scene.boxes[b])), "it has its wide, its narrow, and its cover's place");
  chk(isFresh(`story-${story.id}`, COVERS.find((c) => c.key === `story-${story.id}`)), "its small picture is of this drawing: npm run drawings");
  const kb = gzipSync(J({ story, scene }), { level: 9 }).length / 1024;
  chk(kb <= MOST_KB, `it weighs ${kb.toFixed(1)} KB compressed, at most ${MOST_KB}`);

  console.log(`\n## C. ${story.title}: the state`);
  const all = Array.from({ length: total + 1 }, (_, n) => stateAt(story, n));
  chk(J(all[0].set) === J(story.start.set) && all.every((s, n) => J(s) === J(stateAt(story, n))), "the picture is a function of the words done");
  chk(J(stateAt(story, total + 9)) === J(all[total]) && all.every((s) => s.look), "every state can be told whole");
}
{
  const js = ["player", "scene", "tell", "shape"].map((f) => read(`src/assets/js/story/${f}.js`)).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
  chk(!/updateActive|localStorage|sessionStorage|profiles\.js|fetch\(|sendBeacon/.test(js), "the player keeps nothing and sends nothing");
  const page = read("src/assets/js/pages/story-boot.js").replace(/\/\*[\s\S]*?\*\//g, "");
  chk((page.match(/updateActive\(/g) || []).length === 1 && /storiesDone/.test(page) && (page.match(/fetch\(/g) || []).length === 1, "the page keeps that a story was finished, and asks only for the story");
  chk(/The picture stories you finished/.test(read("src/privacy.md")), "the privacy page says so");
}

{
  console.log("\n## K. The last page's figures");
  const { story } = STORIES[0], text = linesOf(story).join(" "), n = text.length, third = text.split(" ").slice(0, 2).join(" ").length + 1;
  const log = [...text].map((c, i) => [c, i === 10 ? 60000 : i ? 200 : 9000]);
  const run = readRun(story, { keylog: log, erroredCursors: [third, third, third + 1], correctChars: n, targetLen: n, ms: 1 });
  chk(run.ms === (n - 2) * 200 + LOOK_MS && LOOK_MS === 3000, "a long look at the picture counts three seconds, and the wait before the first key nothing", String(run.ms));
  chk(Math.abs(run.wpm - n / 5 / (run.ms / 60000)) < 0.01, "the speed is over the time at the keys", String(run.wpm));
  chk(run.slips === 2 && Math.abs(run.acc - ((n - 2) / n) * 100) < 1e-9 && run.clean === run.words - 1, "a letter is one slip, however often it was wrong", J(run));
  chk(J(run.missed) === J([{ word: bare(text.split(" ")[2]), slips: 2, done: 3 }]), "the word that slipped is named, with its moment", J(run.missed));
  const many = readRun(story, { keylog: log, erroredCursors: [...text].map((_, i) => i), correctChars: n, targetLen: n, ms: 1 });
  chk(many.missed.length === 3 && many.missed.every((m, i, a) => !i || a[i - 1].done < m.done), "at most three are shown, in the story's order", J(many.missed));
  chk(against(null, run).was === null && against({ wpm: 1 }, run).best && !against({ wpm: 999 }, run).best, "a first run beats nothing, and a faster one its best");
  chk(formOf({}, true) === "words" && formOf({}, false) === "speed" && formOf({ storyFigures: "speed" }, true) === "speed" && clock(66000) === "1:06", "a child's place starts with the gentler form, until somebody chooses");
  chk(momentOf(story, "pitcher") > 0 && momentOf(story, "nowhere") === countWords(story), "a term is found where the story first says it");
  chk(/storiesDone/.test(read("src/assets/js/sync/merge.js")) && /best speed, accuracy, and time in each/.test(read("src/privacy.md")), "the best syncs, and the privacy page says what is in it");
}

if (!B) {
  console.log("\n(BASE_URL not set: the browser half was skipped)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { readUntil } = await import("./lib/settled.mjs");
  const browser = await chromium.launch();
  const { story } = STORIES[0], LINES = linesOf(story), TEXT = LINES.join(" ");
  const wordEnd = (n) => TEXT.split(" ").slice(0, n).join(" ").length;
  const open = async ({ prefs = null, go = true, big = 0, ...ctx } = {}, s = story.id) => {
    const c = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: "block", ...ctx });
    const p = await c.newPage(), errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !(/ERR_CONNECTION_REFUSED/.test(m.text()) && /\/totals\/run$/.test(m.location().url || ""))) errors.push(m.text()); });
    if (prefs) {
      await p.goto(`${B}/picture-stories/`, { waitUntil: "load" });
      await p.evaluate(async (pr) => { const { updateActive } = await import("/assets/js/profiles.js"); updateActive((x) => { x.preferences = { ...(x.preferences || {}), ...pr }; return x; }); }, prefs);
    }
    await p.goto(`${B}/picture-stories/play/?s=${s}`, { waitUntil: "load" });
    if (big) await p.addStyleTag({ content: "html{font-size:200%!important}" });
    if (go) { await p.waitForSelector("#story[data-ready]"); await p.click("#story-go"); }
    return { p, errors, close: () => c.close() };
  };
  const at = (p) => p.evaluate(() => ({ ...document.querySelector("#story-picture svg").dataset }));
  const same = (d, n) => Object.entries(stateAt(story, n).set).every(([k, v]) => d[k] === String(v));
  const shows = async (p, n) => same(await readUntil(() => at(p), (d) => same(d, n)), n);
  const caption = (p) => p.evaluate(() => { const e = document.getElementById("story-caption"); return e.getClientRects().length ? e.textContent : ""; });
  const log = (p) => p.evaluate(() => (document.querySelector("#story-reader .tt-sr-live") || {}).textContent || "");

  await Promise.all([
    (async () => {
      const { p, errors, close } = await open({ go: false });
      await p.waitForSelector("#story[data-ready]");
      const out = [];
      out.push([await shows(p, 0) && await p.evaluate(() => document.activeElement === document.body), "D. the page opens on the first picture and takes no focus"]);
      for (let i = 0; i < 40 && !(await p.evaluate(() => document.activeElement.id === "story-go")); i++) await p.keyboard.press("Tab");
      await p.keyboard.press("Enter");
      out.push([await p.evaluate(() => document.activeElement.id === "story-input"), "D. Tab reaches Start, and Enter puts the keys on the line"]);
      const three = wordEnd(3);
      await p.keyboard.type(TEXT.slice(0, three - 1), { delay: 8 });
      out.push([await shows(p, 2), "D. a word not yet whole changes nothing"]);
      await p.keyboard.type("#", { delay: 8 });
      out.push([await shows(p, 2) && await p.evaluate(() => document.querySelectorAll("#story-text .tt-char--correct").length) === three - 1, "D. a wrong key waits, and the picture with it"]);
      await p.keyboard.type(TEXT.slice(three - 1, three), { delay: 8 });
      out.push([await shows(p, 3), "D. the last letter of a word moves the picture"]);
      const ten = wordEnd(10);
      await p.keyboard.type(TEXT.slice(three, ten), { delay: 8 });
      const ahead = await shows(p, 10);
      for (let i = ten; i > wordEnd(6); i--) await p.keyboard.press("Backspace");
      out.push([ahead && await shows(p, 6), "D. Backspace takes the picture back, past the start of a line as well"]);
      /* At a speed a person could type: a faster run is flagged, and counts toward nothing. */
      await p.keyboard.type(TEXT.slice(wordEnd(6)), { delay: 70 });
      await p.waitForSelector("#story[data-state=end]", { timeout: 8000 }).catch(() => {});
      const me = () => p.evaluate(() => { const x = JSON.parse(localStorage.getItem("tt:profiles"))[0]; return { done: x.storiesDone || {}, runs: x.sessions || [], prefs: x.preferences || {}, bests: Object.keys(x.testBests || {}).length }; });
      const last = () => p.evaluate(() => ({
        figs: [...document.querySelectorAll("#story-figs .story-fig")].map((e) => [e.querySelector("dt").textContent, e.querySelector("dd").textContent, (e.querySelector(".story-fig__was") || {}).textContent || ""]),
        cards: [...document.querySelectorAll("#story-cards .story-card")].map((e) => [e.querySelector("strong").textContent, (e.querySelector(".story-card__note") || {}).textContent || "", e.getAttribute("aria-pressed"), e.querySelectorAll("svg").length, e.querySelectorAll("text").length]),
        on: (document.querySelector("[data-story-figures][aria-pressed=true]") || {}).dataset?.storyFigures,
      }));
      const end = await p.evaluate(() => ({ state: document.getElementById("story").dataset.state, on: document.activeElement.id, whole: document.getElementById("story-whole").textContent, shut: !document.querySelector(".story-fold").open }));
      out.push([end.state === "end" && end.on === "story-end-title" && LINES.every((l) => end.whole.includes(l)) && end.shut && await shows(p, countWords(story)), "D. the last word ends it: The end has the focus, over the whole picture, with the whole story closed under it", J(end)]);
      const one = await last(), slipped = bare(TEXT.split(" ")[2]);
      out.push([J(one.figs.map((f) => f[0])) === J(["Speed", "Accuracy", "Time"]) && /^[\d.]+ wpm$/.test(one.figs[0][1]) && /^[\d.]+%$/.test(one.figs[1][1]) && /^\d+:\d\d$/.test(one.figs[2][1]) && one.figs.every((f) => !f[2]) && one.on === "speed", "K. the last page gives the speed, the accuracy, and the time, and claims no best the first time", J(one)]);
      out.push([J(one.cards) === J([[slipped, "", "false", 1, 0]]), "K. the word that slipped stands beside a small picture of its moment", J(one.cards)]);
      await p.click(".story-card");
      const back = await shows(p, 3), told = await p.locator("#story-moment").textContent();
      await p.click(".story-card");
      out.push([back && told === stateAt(story, 3).look && await shows(p, countWords(story)), "K. pressed, it takes the picture back to that moment and tells it, and pressed again it brings the end", told]);
      const kept = await readUntil(me, (v) => v.runs.length > 0), run = kept.runs[0] || {}, own = kept.done[story.id] || {};
      out.push([kept.runs.length === 1 && run.mode === "story" && run.st === story.id && run.errors === 1 && !run.suspect && !run.pb && !run.link && kept.bests === 0, "K. it is one run in the stats, by the story's name, and sets no best of a test", J(run)]);
      out.push([Object.keys(own).sort().join() === "acc,at,ms,wpm" && Math.abs(own.wpm - run.wpm) < 0.02 && own.ms === run.ms, "K. its own best keeps the day, the speed, the accuracy, and the time", J(own)]);
      await p.click('[data-story-figures="words"]');
      const two = await last();
      out.push([J(two.figs) === J([["Words typed", String(countWords(story)), ""], ["Without a slip", String(countWords(story) - 1), ""]]) && !two.cards[0][1] && (await me()).prefs.storyFigures === "words", "K. Words shows the words typed and how many without a slip, with no speed, and is kept", J(two)]);
      const mark = () => p.locator(`[data-story-done="${story.id}"]`).innerText().catch(() => "");
      await p.goto(`${B}/picture-stories/`, { waitUntil: "load" });
      const gentle = await readUntil(mark, (v) => v);
      await p.evaluate(async () => { const { updateActive } = await import("/assets/js/profiles.js"); updateActive((x) => { x.preferences.storyFigures = "speed"; return x; }); });
      await p.reload({ waitUntil: "load" });
      const fast = await readUntil(mark, (v) => /Best/.test(v));
      out.push([gentle.trim() === "Typed" && /^Best: [\d.]+ wpm$/.test(fast.trim()) && await p.locator("[data-story-done]:not([hidden])").count() === 1, "D. the shelf then says so under it, with its best, and nothing under the others", J([gentle, fast])]);
      await p.goto(`${B}/stats/`, { waitUntil: "load" });
      await p.evaluate(() => { for (const d of document.querySelectorAll("details")) d.open = true; });
      const row = await readUntil(() => p.evaluate(() => (document.querySelector("[data-history-id] .history__of") || { parentElement: null }).parentElement?.textContent || ""), (v) => v);
      out.push([row === `${story.title}Picture story`, "K. History names the story", row]);
      out.push([!errors.length, "D. no error in the console", errors.join(" | ")]);
      await close();
      return out;
    })(),
    (async () => {
      const { p, close } = await open({ prefs: { storyView: "captions", saveResults: false } });
      const out = [];
      await p.keyboard.type(TEXT.slice(0, wordEnd(2)), { delay: 8 });
      const say = stateAt(story, 2).say;
      out.push([await readUntil(() => caption(p), (t) => t === say) === say, "E. Captions writes what just happened under the picture"]);
      await p.keyboard.press("Shift+Enter");
      const look = stateAt(story, 2).look;
      out.push([await caption(p) === look && (await log(p)).includes(look) && await p.evaluate(() => document.activeElement.id === "story-input"), "E. Shift and Enter tell the whole picture, and the line keeps the keys"]);
      const mark = (await log(p)).length;
      let heard = "";
      /* Read as it grows: the log lets its oldest lines go. */
      const upto = linesOf(story).map((_, i) => LINES.slice(0, i + 1).join(" ").length);
      let was = wordEnd(2);
      for (const z of upto) { await p.keyboard.type(TEXT.slice(was, z), { delay: 8 }); was = z; const line = beatsOf(story).filter((b) => b.say && wordEnd(b.after) <= z).pop(); heard += ` ${await readUntil(() => log(p), (t) => t.includes(line.say))}`; }
      const says = beatsOf(story).filter((b) => b.say).map((b) => b.say);
      let from = 0;
      const missing = says.filter((s) => { const i = heard.indexOf(s, from); if (i < 0) return true; from = i; return false; });
      out.push([mark > 0 && !missing.length, "E. a screen reader is given every sentence, in order, at the end of its line", missing.join(" | ")]);
      out.push([await p.evaluate(() => { const l = document.querySelector("#story-reader .tt-sr-live"); return l.getAttribute("role") === "log" && l.getAttribute("aria-atomic") === "false"; }), "E. in a log, so that nothing said takes another's place"]);
      await p.waitForSelector("#story[data-state=end]", { timeout: 8000 }).catch(() => {});
      out.push([await p.evaluate(() => { const l = document.querySelector("#story-reader .tt-sr-live"); return l.getClientRects().length > 0 && !l.closest("[hidden]"); }), "E. and the last is still there to be said when the story has ended"]);
      await p.waitForTimeout(600);
      out.push([await p.evaluate(() => { const x = JSON.parse(localStorage.getItem("tt:profiles"))[0]; return !Object.keys(x.storiesDone || {}).length && !(x.sessions || []).length; }), "E. with Save results off, a finished story is not kept, and is no run"]);
      await close();
      const w = await open({ prefs: { storyView: "words", readAloud: "results" } });
      await w.p.keyboard.type(TEXT.slice(0, wordEnd(8)), { delay: 8 });
      const said = stateAt(story, 8).say;
      out.push([await readUntil(() => caption(w.p), (t) => t === said) === said && !await w.p.locator("#story-picture").isVisible(), "E. Words only leaves the picture out and keeps the sentences"]);
      out.push([!(await log(w.p)).includes(said), "E. a reader told to say nothing while you type hears no picture"]);
      await w.p.click("#story-describe");
      out.push([(await log(w.p)).includes(stateAt(story, 8).look), "E. but Describe the picture always speaks"]);
      await w.close();
      return out;
    })(),
    (async () => {
      const out = [], n = 28;
      const { p, close } = await open();
      const sound = () => p.evaluate(() => document.getElementById("story-sound").getAttribute("aria-pressed"));
      const before = await sound();
      await p.click("#story-sound");
      const off = await sound(), kept = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.storySounds);
      out.push([before === "true" && off === "false" && kept === false && await p.evaluate(() => document.activeElement.id === "story-input"), "F. the sounds start on, and the switch turns them off and gives the keys back", J([before, off, kept])]);
      await p.keyboard.type(TEXT.slice(0, wordEnd(n)), { delay: 8 });
      const live = await readUntil(() => p.evaluate(() => document.querySelector("#story-picture svg").getAnimations({ subtree: true }).length), (k) => k > 0, { every: 10 });
      const still = await readUntil(() => p.evaluate(() => document.querySelector("#story-picture svg").getAnimations({ subtree: true }).length), (k) => k === 0);
      out.push([live > 0 && still === 0, "F. a word moves the picture, which then rests until the next", J([live, still])]);
      await close();
      const r = await open({ reducedMotion: "reduce" });
      let most = 0;
      for (const ch of TEXT.slice(0, wordEnd(n))) { await r.p.keyboard.type(ch); most = Math.max(most, await r.p.evaluate(() => document.querySelector("#story-picture svg").getAnimations({ subtree: true }).length)); }
      out.push([most === 0 && await shows(r.p, n), "F. with motion reduced nothing slides, and the picture is the same", String(most)]);
      await r.close();
      return out;
    })(),
    (async () => {
      const { p, close } = await open({ go: false });
      await p.waitForSelector("#story[data-ready]");
      const got = await p.evaluate(async (id) => {
        const { createPlayer } = await import("/assets/js/story/player.js");
        const { story } = await (await fetch(`/data/picture-stories/${id}.json`)).json();
        const host = document.createElement("div"), input = document.createElement("input"), text = document.createElement("div");
        host.className = "tt-stage"; text.className = "tt-text"; host.append(input, text); document.querySelector("main").append(host);
        const told = [], type = (s, e) => { for (const ch of s) e.onChar(ch); }, frame = () => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
        const all = story.pages.flatMap((x) => x.lines).join(" ").split(" ");
        const pl = createPlayer({ host, inputEl: input, textEl: text, story, onWord: (d, b) => told.push(["word", d, b]), onPage: (i) => told.push(["page", i]), onEnd: (r) => told.push(["end", r.from, r.words]) });
        const e = pl.start({ from: 5 });
        const target = e.target;
        type(`${all.slice(5, 8).join(" ")} ${all[8]}`, e); await frame();
        for (let i = 0; i < 60; i++) e.onBackspace();
        await frame();
        const back = pl.done;
        type(all.slice(5, 7).join(" "), e); await frame();
        const stopped = pl.stop(), quiet = told.length;
        await frame();
        const last = pl.start({ from: all.length - 1 });
        type(all[all.length - 1], last); await frame(); await frame();
        return { target: target.startsWith(all.slice(5, 9).join(" ")), told, back, stopped, quiet, total: all.length };
      }, story.id);
      await close();
      return [
        [got.target && got.told.some((t) => J(t) === J(["page", 0])) && got.back === 5, "G. a story taken up at a word begins there, and Backspace goes no further back", J(got).slice(0, 400)],
        [got.stopped.done === 7 && !got.told.slice(0, got.quiet).some((t) => t[0] === "end"), "G. stopped after a word, it says which and ends nothing", J(got.stopped)],
        [J(got.told[got.told.length - 1]) === J(["end", got.total - 1, 1]), "G. its last word alone ends it", J(got.told.slice(-2))],
      ];
    })(),
    (async () => {
      const out = [];
      /* The height left above a phone's keyboard is about 480 px of 844. */
      for (const [name, width, height, big] of [["a computer", 1440, 900], ["a phone", 390, 844], ["a phone with its keyboard up", 390, 480], ["a small phone with its keyboard up", 360, 480], ["a phone on its side", 844, 390], ["a phone with text at 200 percent", 390, 844, 1], ["the same with its keyboard up", 390, 480, 1]]) {
        const { p, close } = await open({ viewport: { width, height }, big });
        const n = 26;
        await p.keyboard.type(TEXT.slice(0, wordEnd(n) - 3) + "#", { delay: 4 });
        await p.waitForTimeout(700);
        const r = await p.evaluate(() => {
          const box = (e) => (typeof e === "string" ? document.querySelector(e) : e).getBoundingClientRect(), f = box("#story-picture"), t = box("#story-text"), c = box("#story-type .tt-caret");
          const now = [...document.querySelectorAll("#story-text .tt-paragraph")].filter((e) => getComputedStyle(e).visibility !== "hidden");
          const crow = [...document.querySelectorAll("#story-picture .c-head > :is(path,circle):not(.c-smile)")].map(box), jug = document.querySelector("#story-picture .c-water").parentElement.parentElement.getBoundingClientRect();
          const inside = (b) => b.left >= f.left - 1 && b.right <= f.right + 1 && b.top >= f.top - 1;
          const chars = [...now[0].querySelectorAll(".tt-char")].map(box), next = chars.find((b, k) => !now[0].querySelectorAll(".tt-char")[k].classList.contains("tt-char--correct"));
          return { wide: document.documentElement.scrollWidth - innerWidth, bar: [...document.querySelectorAll(".story__bar > *")].every((e) => box(e).right <= innerWidth + 1), crow: crow.every(inside), jug: inside(jug), pic: Math.round(f.height), top: f.top >= 0,
            words: chars.every((b) => b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight + 1), now: now.map((e) => e.textContent.replace(/\s/g, " ").trim()), cursor: Math.abs(c.left - next.left) < 4 && c.height > 20 && c.top < next.bottom && c.bottom > next.top, size: parseFloat(getComputedStyle(document.getElementById("story-text")).fontSize) };
        });
        out.push([r.wide <= 0 && r.bar && r.top && r.pic >= 100 && r.crow && r.jug && r.words && r.cursor && r.size >= 28, `H. on ${name}, the picture, the whole of the words, and the cursor are in view together, the words large`, J(r)]);
        if (name === "a phone") out.push([r.now.length === 1 && r.now[0] === LINES[3], "H. the words are one page of the story, and nothing of another", J(r.now)]);
        await close();
      }
      {
        const { p, close } = await open({ prefs: { outfit: ["cursor-pencil"] } });
        const got = await readUntil(() => p.evaluate(() => document.getElementById("story-type").dataset.depotCursor || ""), (v) => v);
        out.push([got === "cursor-pencil", "H. a cursor worn from the Shop is the cursor here", got]);
        await close();
      }
      const none = await open({ go: false }, "no-such-story");
      const said = await readUntil(() => none.p.evaluate(() => { const e = document.getElementById("story-missing"); return e.hidden ? "" : e.textContent; }), (t) => t);
      out.push([/no story at this address/.test(said) && !await none.p.locator("#story-go").isVisible(), "H. an address with no story says so, and what to do"]);
      await none.close();
      return out;
    })(),
    ...STORIES.slice(1).map(({ story: s }) => (async () => {
      /* Every other story, typed to its end above a phone's keyboard: each page whole and in view. */
      const { p, errors, close } = await open({ viewport: { width: 360, height: 480 } }, s.id);
      const short = [], text = linesOf(s).join(" ").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2014/g, "-");
      let was = 0, n = 0;
      for (const page of s.pages) {
        await p.waitForTimeout(250);
        const r = await p.evaluate(() => {
          const now = [...document.querySelectorAll("#story-text .tt-paragraph")].filter((e) => getComputedStyle(e).visibility !== "hidden"), f = document.getElementById("story-picture").getBoundingClientRect();
          return { lines: now.length, pic: Math.round(f.height), top: f.top >= 0, wide: document.documentElement.scrollWidth <= innerWidth, words: now.flatMap((e) => [...e.querySelectorAll(".tt-char")]).every((c) => { const b = c.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= f.bottom - 1 && b.bottom <= innerHeight + 1; }) };
        });
        if (r.lines !== page.lines.length || r.pic < 100 || !r.top || !r.wide || !r.words) short.push(`${page.lines[0]} ${J(r)}`);
        n += page.lines.reduce((k, l) => k + wordsOf(l).length, 0);
        const end = text.split(" ").slice(0, n).join(" ").length;
        await p.keyboard.type(text.slice(was, end + 1), { delay: 4 });
        was = end + 1;
      }
      const ended = await readUntil(() => p.evaluate(() => document.getElementById("story").dataset.state), (v) => v === "end");
      const by = await p.evaluate(() => document.getElementById("story-by").textContent);
      const last = stateAt(s, countWords(s)).set, d = await readUntil(() => at(p), (v) => Object.entries(last).every(([k, x]) => v[k] === String(x)));
      await close();
      return [
        [!short.length, `J. ${s.title}: each page's lines are whole and in view under the picture, above a phone's keyboard`, short.join(" | ")],
        [ended === "end" && Object.entries(last).every(([k, v]) => d[k] === String(v)) && !errors.length, `J. ${s.title}: a plain keyboard types it to its end`, `${ended} ${errors.join()}`],
        [by === `${s.from ? `From ${s.from.work}, ${s.from.year}. ` : s.after ? `${s.poem ? "By" : "After"} ${s.after}. ` : ""}${countWords(s)} words.`, `J. ${s.title}: its first page says whose it is and how long`, by],
      ];
    })()),
    (async () => {
      /* A child's place (room.js) is only in a build with accounts. */
      const c = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      const p = await c.newPage(), sent = [];
      await p.goto(`${B}/menu/learn/`, { waitUntil: "load" });
      if (!await p.locator('meta[name="gt-api"]').count()) { await c.close(); return []; }
      await p.evaluate(() => { localStorage.setItem("gt:room", JSON.stringify({ at: "child", kids: [{ id: "k1", name: "Mia" }] })); sessionStorage.setItem("gt:room-tab", "child"); });
      p.on("request", (r) => { const u = new URL(r.url()); /* The picture of the day on the pages before it comes from the data host. */ if (/^http/.test(u.protocol) && !/^\/assets\/img\/(pictures|covers)\//.test(u.pathname) && (r.method() !== "GET" || u.origin !== new URL(B).origin)) sent.push(`${r.method()} ${r.url()}`); });
      await p.goto(`${B}/menu/learn/`, { waitUntil: "load" });
      const inside = await p.evaluate(() => document.documentElement.hasAttribute("data-child"));
      const link = p.locator('main a[href="/picture-stories/"]').first(), seen = await link.isVisible();
      await link.click();
      await p.click(".story-cover");
      await p.waitForSelector("#story[data-ready]", { timeout: 10000 });
      await p.click("#story-go");
      await p.keyboard.type(TEXT, { delay: 70 });      // as fast as a person: a faster run is flagged, and nothing is kept of it
      await p.waitForSelector("#story[data-state=end]", { timeout: 10000 });
      const end = await p.evaluate(() => ({ child: document.documentElement.hasAttribute("data-child"), at: location.pathname, best: !!document.querySelector(".story-fig__was"), kept: JSON.parse(localStorage.getItem("tt:profiles") || "[]").map((x) => x.storiesDone).find((x) => x && Object.keys(x).length), form: (document.querySelector("[data-story-figures][aria-pressed=true]") || {}).dataset?.storyFigures, share: [...document.querySelectorAll("main :is(a,button)")].filter((e) => e.getClientRects().length && /share/i.test(e.textContent + (e.getAttribute("aria-label") || ""))).length }));
      await p.waitForTimeout(1500);
      await c.close();
      return [
        [inside && seen && end.child && end.at === "/picture-stories/play/", "I. in a child's place Learn leads to the stories, and one plays to its end", J({ inside, seen, end })],
        [!end.best && end.kept && Object.values(end.kept).every((k) => J(Object.keys(k)) === J(["at"])), "I. there a story keeps the day it was finished, with no speed, no accuracy, and no best", J(end)],
        [end.form === "words", "I. there the last page starts with the gentler form", String(end.form)],
        [!sent.length && !end.share, "I. there nothing is sent, and there is no Share", J({ sent, share: end.share })],
      ];
    })(),
  ]).then((parts) => { console.log("\n## The page"); for (const row of parts.flat()) chk(...row); });
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
