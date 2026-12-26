/* The page that plays a picture story (src/picture-story.njk;
   plans/stories-and-courses.md, P1). ?s= names the story, whose words,
   beats and drawing are one file, /data/picture-stories/<id>.json.

   The parts: story/player.js types the words, story/scene.js moves the
   picture, story/tell.js says what happened, under the picture and to a
   screen reader. This page joins them, keeps the person's choices (the
   sounds, and Picture, Captions or Words only), and draws the last page
   (story/last-page.js). A finished story is a run in Stats
   (story/save-run.js), and its best is kept by itself:
   profile.storiesDone, { <id>: { at, wpm, acc, ms } }. In a child's place
   that is the day alone, so no best is ever shown there. A story told by
   the verse is a picture book, which belongs to the computer and to no
   profile: it has an ending of its own, with no figures, and is no run
   (story/book.js; pages/story-book.js).

   A unit of a subject is played here too (src/course-unit.njk): its
   sentences are a story, and pages/unit-boot.js takes over when the last
   is typed, with the terms and the check. */

import { getActive, updateActive, testConfig, physicalKeyboardOn } from "../profiles.js";
import { countWords, linesOf, stateAt } from "../story/shape.js";
import { mountScene } from "../story/scene.js";
import { createPlayer } from "../story/player.js";
import { heard, lineAt, mendsOf, paintMend } from "../story/mend.js";
import { createTeller } from "../story/tell.js";
import { attachTestReader, readAloudLevel } from "../a11y/test-reader.js";
import { gamePlayer } from "../games/sounds.js";
import { applyCursorLook, cursorLook, rendererCursor, watchCursorInks } from "../util/cursor-look.js";
import { showDepotCursor } from "../util/depot-cursor.js";
import { createEmulator } from "../engine/layout-emulation.js";
import { unmountVirtualKeyboard, virtualKeyboardOn, highlightNextKey } from "../engine/virtual-keyboard.js";
import { tapKeys, siteKeyboard } from "../keyboards/touch-choice.js";
import { writePreference } from "../util/pref-write.js";
import { icon } from "../util/icons.js";
import { lastPage } from "../story/last-page.js";
import { against, readRun } from "../story/last-run.js";
import { FLAG_WPM } from "../engine/limits.js";
import { inChildRoom } from "../room.js";

const $ = (id) => document.getElementById(id);
const root = $("story"), picture = $("story-picture"), caption = $("story-caption"), input = $("story-input");
const VIEWS = ["picture", "captions", "words"];
const prefs = () => (getActive() || {}).preferences || {};

let unit = null;                             // a unit of a subject: pages/unit-boot.js
let story = null, scene = null, player = null, tell = null, reader = null, sounds = null, book = null, reached = 0;
let last = null, presses = [], saving = null, tune = null, hear = null;      // the last page; each press of this run; story/save-run.js; the button of story/hear-round.js

/* ---- the person's choices ---- */
function paintView() {
  const view = VIEWS.includes(prefs().storyView) ? prefs().storyView : "picture";
  root.dataset.view = view;
  for (const b of root.querySelectorAll("[data-story-view]")) b.setAttribute("aria-pressed", String(b.dataset.storyView === view));
}
for (const b of root.querySelectorAll("[data-story-view]")) b.addEventListener("click", () => { writePreference("storyView", b.dataset.storyView); paintView(); });

/* A unit of Music, whose words sound the notes of a tune (story/tune.js).
   It loads, and works out its notes, only where sounds are on. */
function readyTune() {
  if (!story || !story.tune || tune || !sounds.on) return;
  tune = import("../story/tune.js").then((m) => m.createTune(story, sounds)).catch((err) => { console.warn("[story] the tune did not load", err); return null; });
  tune.then((t) => { tune = t; if (hear) hear(); });
}

/* The games' player and volume, with a switch of the stories' own. Mute
   all sounds silences these too. */
const soundPrefs = () => ({ ...prefs(), gameSounds: prefs().storySounds !== false });
function paintSound() {
  const on = !!sounds && sounds.on;
  $("story-sound").setAttribute("aria-pressed", String(on));
  $("story-sound-icon").innerHTML = icon(on ? "volume-2" : "volume-x");
  if (hear) hear();
}
$("story-sound").addEventListener("click", () => {
  if (!sounds) return;
  const on = !sounds.on;
  writePreference("storySounds", on);
  if (on && prefs().soundMuted === true) writePreference("soundMuted", false);
  if (on && prefs().gameSoundVolume === 0) writePreference("gameSoundVolume", 0.3);
  sounds.set(soundPrefs());
  paintSound();
  readyTune();
  if (root.dataset.state === "run") player.focus();
});

function describe() {
  if (!tell || $("story-describe").hidden) return;     // hidden in a check, whose answers it would give
  tell.describe();
  root.dataset.described = "";
  if (root.dataset.state === "run") player.focus();
}
$("story-describe").addEventListener("click", describe);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || !e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || !tell) return;
  if (e.target !== input && e.target !== document.body) return;
  e.preventDefault();
  e.stopPropagation();
  describe();
}, true);

/* ---- the three states ---- */
function go(state) {
  root.dataset.state = state;
  $("story-start").hidden = state !== "start";
  $("story-run").hidden = state !== "run";
  $("story-end").hidden = state !== "end";
  document.documentElement.toggleAttribute("data-story-run", state === "run");
}
const place = () => {
  $("story-place").textContent = root.dataset.state !== "run" ? "" : book ? book.place(player.done) : `${lineAt(story, player.done) + 1} of ${linesOf(story).length}`;
};

/* The sentence to be mended, over the line that mends it. Each has its
   room from the start, laid over the others, so nothing moves as they
   change. It is said once, after what the last line did and before the
   first word of its own. */
let mends = [], mendSaid = -1;
function laySentences() {
  mends = mendsOf(story);
  const host = $("story-mend");
  if (!host || !mends.some(Boolean)) return;
  host.hidden = false;
  host.replaceChildren(...mends.map((m) => { const p = document.createElement("p"); if (m) paintMend(p, m); return p; }));
}
function mendNow() {
  if (!mends.some(Boolean)) return;
  const at = lineAt(story, player.done), m = mends[at];
  [...$("story-mend").children].forEach((p, i) => p.classList.toggle("is-now", i === at && !!m));
  $("story-mend-heard").textContent = m ? heard(m) : "";
  if (at <= mendSaid) return;
  const again = m && at > 0 && mends[at - 1] && mends[at - 1].text === m.text;      // two lines of one page: said once
  mendSaid = at;
  if (m && !again && reader && readAloudLevel(prefs()) !== "results" && player.done > 0) reader.describe(heard(m));
}

const beatAt = new Map();
function onWord(done, before) {
  const forward = done > before;
  delete root.dataset.described;
  scene.show(stateAt(story, done).set, { live: forward });
  tell.word(done, before);
  mendNow();
  if (book) book.word(done);
  if (forward) {
    const beat = beatAt.get(done);
    /* A word typed again after Backspace makes its sound once. */
    if (beat && done > reached) sounds.play(beat.sound, { combo: beat.step || 0 });
    if (done > reached && tune && tune.word) tune.word(done - 1);
    reached = Math.max(reached, done);
  }
  place();
}

/* The cursor worn from the Shop, drawn again when the theme changes. */
const worn = () => (Array.isArray(prefs().outfit) ? prefs().outfit : []).find((id) => typeof id === "string" && id.startsWith("cursor-")) || "";
function paintCursor() {
  const look = cursorLook(prefs(), (getActive() || {}).settings);
  applyCursorLook($("story-type"), look);
  showDepotCursor($("story-type"), worn());
  return look;
}
addEventListener("gt:outfit", paintCursor);

function engineOptions() {
  const p = getActive() || {}, c = testConfig(p), pr = prefs(), out = {};
  /* Another layout than the computer's own, when Settings translates it. */
  if (pr.layoutEmulate) out.emulateKey = createEmulator({ getLayoutId: () => (getActive() || {}).settings?.layout || "qwerty", isEnabled: () => true }).translate;
  return {
    ...out,
    ignoreCapitalization: pr.ignoreCapitalization === true,
    skipPunctuation: pr.skipPunctuation === true,
    indicateTypos: c.indicateTypos,
    caret: (p.settings || {}).caret || "line",
    cursor: rendererCursor(cursorLook(pr, p.settings)),
    enterBreaks: TALK(),
    autoScroll: false,                          // the page is one screen, and never scrolls by itself
    physicalKeyboard: () => physicalKeyboardOn() || siteKeyboard("text"),
    adaptive: { onChar: (prev, ch, ok, ms, prev2) => { if (presses.length < 20000) presses.push([prev, ch, ok, ms, prev2]); } },
  };
}

function start() {
  if (book && book.finished) { end(); return; }
  go("run");
  presses = [];
  if (!book && !saving && prefs().saveResults !== false) saving = import("../story/save-run.js").catch(() => (saving = null));
  play(book ? book.begin() : 0);
}
/* The words from `from` on: the whole story, or one person's turn. */
function play(from) {
  reached = from;
  scene.show(stateAt(story, from).set);
  sounds.set(soundPrefs());
  if (story.tune) sounds.ready();            // the way out is opened at the press, not under the first key
  player.start({ from });
  if (reader) reader.detach();
  const level = readAloudLevel(prefs());
  reader = attachTestReader(player.engine, { host: $("story-reader"), input, level, label: story.title, queue: true, extraDescribedBy: ["story-mend-heard"] });
  tell = createTeller({ caption, story, reader, aloud: level !== "results" });
  tell.from(from);
  place();
  mendSaid = -1;
  mendNow();
  if (tapKeys(input, linesOf(story).join(""), { onHeight: fit })) highlightNextKey(player.engine.targetArr[0]);
  scrollTo(0, 0);
  fit();
  player.focus();
}

/* The run is kept once the last page is drawn, so nothing waits for it. */
function keep(result, run) {
  if (prefs().saveResults === false) return;
  const pressed = presses, mode = unit ? "subject" : "story", id = unit ? unit.id : story.id;
  Promise.resolve(saving || import("../story/save-run.js")).then((m) => m && m.saveRun({ result, run, presses: pressed, mode, id })).catch((err) => console.warn("[story] the run was not kept", err));
}

/* The last page, over the whole story: a book's own, or the figures of
   the run that `what` holds. */
function end(what) {
  unmountVirtualKeyboard();
  go("end");
  place();
  if (book) book.end();
  else last.show(what);
  $("story-whole").replaceChildren(...linesOf(story).map((l) => { const p = document.createElement("p"); p.textContent = l; return p; }));
  $("story-end-title").focus({ preventScroll: true });
}
function finish({ result }) {
  if (book) { end(); return; }
  const run = readRun(story, result);
  if (unit) { unmountVirtualKeyboard(); go("study"); place(); unit.typed(run); keep(result, run); return; }
  const child = inChildRoom(), beat = against(child ? null : ((getActive() || {}).storiesDone || {})[story.id], run);
  if (prefs().saveResults !== false && !result.suspect && run.wpm <= FLAG_WPM && (beat.best || !beat.was)) {
    const best = { at: new Date().toISOString(), ...(child ? {} : { wpm: Math.round(run.wpm * 100) / 100, acc: Math.round(run.acc * 100) / 100, ms: Math.round(run.ms) }) };
    updateActive((p) => { p.storiesDone = { ...(p.storiesDone || {}), [story.id]: best }; return p; });
  }
  end({ run, against: beat, cards: run.missed.map((m) => ({ word: m.word, note: m.slips > 1 ? `${m.slips} slips` : "", done: m.done })) });
  keep(result, run);
}

$("story-go").addEventListener("click", start);
if ($("story-again")) $("story-again").addEventListener("click", start);
document.addEventListener("visibilitychange", () => { if (document.hidden && player) player.rest(); });
input.addEventListener("blur", () => { if (player) player.rest(); });
input.addEventListener("keydown", () => { if (sounds) sounds.key(); });
input.addEventListener("input", () => { if (sounds) sounds.key(); });
/* Where two speeches are two paragraphs, Enter makes the break, as Space
   does. Anywhere else in the text it does nothing, as on every story. */
const TALK = () => !!story && story.pages.some((p) => p.talk);
root.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.target !== input || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || !TALK() || player.breaks) return;
  e.preventDefault();
  e.stopPropagation();
}, true);

/* The picture and the words are in view together, above a phone's
   keyboard as well: the words take what they need, and the picture the
   rest of the height, never less than LEAST_PICTURE px. */
const LEAST_PICTURE = 110;
function fit() {
  const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  const room = height - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vkbd-h")) || 0);
  root.style.setProperty("--room", `${Math.round(room)}px`);
  if (root.dataset.state !== "run" || root.dataset.view === "words") return;
  const pic = picture.getBoundingClientRect(), all = $("story-run").getBoundingClientRect();
  const beside = all.top < pic.bottom - 1;           // a phone on its side: the words stand beside the picture
  const under = beside ? 0 : all.bottom - pic.bottom;
  root.style.setProperty("--pic", `${Math.max(LEAST_PICTURE, Math.floor(room - (pic.top + scrollY) - under - 12))}px`);
}
fit();
addEventListener("resize", fit);
if (window.visualViewport) window.visualViewport.addEventListener("resize", fit);
new ResizeObserver(fit).observe($("story-run"));

async function boot() {
  paintView();
  paintCursor();
  watchCursorInks($("story-type"), paintCursor);
  const ask = new URLSearchParams(location.search), learn = root.dataset.kind === "unit";
  const id = learn ? `${ask.get("c") || "biology"}-${ask.get("u") || 1}` : ask.get("s") || "crow";
  let data = null, gone = false;
  try {
    const r = /^[a-z0-9-]+$/.test(id) ? await fetch(`/data/${learn ? "courses" : "picture-stories"}/${id}.json`) : null;
    gone = !r || r.status === 404;
    if (r && r.ok) data = await r.json();
  } catch { data = null; }
  if (!data || !data.story) {
    $("story-missing").textContent = gone
      ? learn ? "There is no unit at this address. Choose one from Subjects." : "There is no story at this address. Choose one from all picture stories."
      : "This did not load. Check your connection and reload the page.";
    $("story-missing").hidden = false;
    $("story-go").hidden = true;
    root.dataset.state = "missing";
    return;
  }
  story = data.story;
  const recipe = (s) => ({ ms: s.ms, long: s.long, make: (v) => { for (const [voice, o] of s.parts) v[voice](o); } });
  sounds = gamePlayer(Object.fromEntries(Object.entries(story.sounds || {}).map(([k, s]) => [k, recipe(s)])), soundPrefs());
  $("story-sound").hidden = !story.sounds && !story.tune;
  paintSound();
  readyTune();
  let n = 0;
  for (const p of story.pages) for (let i = 0; i < p.lines.length; i++) {
    for (const b of p.beats) if (b.at[0] === i && b.sound) beatAt.set(n + b.at[1] + 1, b);
    n += p.lines[i].split(" ").length;
  }
  scene = mountScene(picture, data.scene, { set: story.start.set });
  document.title = document.title.replace(/^[^|·:]*(?=\s[|·:])/, story.title);
  $("story-title").textContent = story.title;
  /* A story taken from a book names the book, in italics, as a title is. */
  const work = document.createElement("cite");
  work.className = "work";
  if (story.from) work.textContent = story.from.work;
  $("story-by").replaceChildren(...(story.from ? ["From ", work, `, ${story.from.year}.`] : story.after ? [`${story.poem ? "By" : "After"} ${story.after}.`] : []), `${story.from || story.after ? " " : ""}${data.unit ? `${story.ages}. ` : ""}${countWords(story)} words.`);
  laySentences();
  player = createPlayer({ host: $("story-type"), inputEl: input, textEl: $("story-text"), story, engine: engineOptions(), onWord, onEnd: finish, onMove: (ch) => { if (virtualKeyboardOn()) highlightNextKey(ch); } });
  tell = createTeller({ caption, story });
  tell.from(0);
  const full = stateAt(story, countWords(story)).set;
  if (story.grain === "verse") {
    /* A turn that changes hands goes on from the last whole word. */
    const onTurn = (from) => { if (from !== null) { player.stop(); play(from); } else if (root.dataset.state === "run") player.focus(); };
    book = (await import("./story-book.js")).openBook({ root, data, onTurn });
    const show = () => { scene.show(book.set()); tell.from(book.at); };
    /* Deleted from its last page or its first, a book is back at the start. */
    root.addEventListener("book:gone", () => { go("start"); scrollTo(0, 0); show(); $("story-title").focus({ preventScroll: true }); });
    show();
  } else last = lastPage({ story, drawing: data.scene, scene, whole: learn ? { ...full, names: "on" } : full });
  if (data.unit) unit = (await import("./unit-boot.js")).openUnit({ root, unit: data.unit, story, scene, go, last, full, whole: story.cover });
  else if (data.next) { $("story-on").textContent = `Next: ${data.next.title}`; $("story-on").href = data.next.href; $("story-on").hidden = false; }
  else if (!book) $("story-all").classList.add("btn--primary");
  /* A story opened from a stop of First keys goes back to the path, at its end and by its X; opened any other way it is as it was. */
  if (!learn && ask.get("from") === "first-keys") {
    const home = `/first-keys/?hill=${/^[1-9]$/.test(ask.get("hill") || "") ? ask.get("hill") : 1}`, x = root.querySelector(".story__leave");
    if (x) { x.href = home; x.setAttribute("aria-label", "Leave"); x.dataset.tip = "Leave"; }
    $("story-on").textContent = "Next"; $("story-on").href = home; $("story-on").hidden = false;
    $("story-all").classList.remove("btn--primary");
  }
  if (unit && story.tune && story.tune.round) import("../story/hear-round.js").then((m) => { hear = m.mountHear({ button: $("unit-hear"), story, scene, whole: { ...full, names: "on" }, tune: () => (tune && tune.word ? tune : null), sounds }); }).catch((err) => console.warn("[story] the round has no button", err));
  $("story-go").disabled = false;
  root.dataset.ready = "";
}
boot();
