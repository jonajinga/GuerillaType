/* The quiz modes' pages (release quizzes): /modes/capitals/,
   /modes/elements/, /modes/spelling-bee/ and /modes/word-chain/, made by
   src/modes-quiz.njk. What each quiz is lives in puzzles/quizzes.js and
   puzzles/chain.js; this file runs one on the page.

   SETUP   The choices (what to ask, and how long) and Start. The
           address can carry them (?pick=country&length=t60), as the
           rows on /modes/ do. The line under them is your best for the
           choices.
   RUN     A prompt, an answer box and the line that says how the last
           answer went. Enter answers; Pass (Ctrl+Enter) gives a
           question up; End (Esc) stops. The prompt is hidden from a
           screen reader and said in words instead (#quiz-said), which
           the box is described by, and each new question is said once.
           Spelling bee speaks each word with the device's own voice
           (a11y/speech.js, as Dictation and Spoken words do); Say it
           again (Shift+Enter) says it once more. A browser with no
           English voice says so on the page, and Start is off.
   CHAIN   Word chain: the letter to start with, the chain so far, and
           a minute with no key ending it. Every key is logged as the
           game boards' rounds are (games/game-check.js), from the box's
           value, so any keyboard on any device logs the same way. With
           accounts and signed in, the run takes a ticket as it starts
           (its seed draws the letter) and posts itself when it ends
           (lb/game-post.js), as a game's round does.
   RESULTS Answers right, the time and the accuracy (or the chain's
           words), the best, what was missed, Again and Change.

   A quiz is not a typing test: its runs are not saved to stats. */

import {
  quizOf, pickOf, lengthOf, accepts, answerKey, capitalQuestion, elementQuestion, spellingQuestion,
  spellingPool, drawQuestions, quizFigures, quizScore, quizBestKey, clockText, timeWords,
} from "../puzzles/quizzes.js";
import { CHAIN_IDLE_MS, wordSet, valueKeys, firstLetter, lastLetter, judgeWord, refusedText, anyStartsWith, chainScore } from "../puzzles/chain.js";
import { GAME_MIN_KEYS } from "../games/game-boards.js";
import { getActive, updateActive } from "../profiles.js";
import { synth, loadVoices, pickVoice, speechPrefs, createSpeaker } from "../a11y/speech.js";

const $ = (id) => document.getElementById(id);
const page = $("quiz");
const DATA = (() => { try { return JSON.parse(($("quiz-data") || {}).textContent || "{}"); } catch { return {}; } })();
const quiz = quizOf(DATA.id);
const CHAIN = quiz && quiz.id === "chain";
const VOICE = !!(quiz && quiz.voice);
const API = !!document.querySelector('meta[name="gt-api"]');

const el = {
  setup: $("quiz-setup"), start: $("quiz-start"), pick: $("quiz-pick"), length: $("quiz-length"), best: $("quiz-best"),
  sample: $("quiz-sample"), voice: $("quiz-voice"), missing: $("quiz-missing"),
  run: $("quiz-run"), where: $("quiz-where"), clock: $("quiz-clock"), label: $("quiz-ask-label"), prompt: $("quiz-prompt"),
  said: $("quiz-said"), line: $("quiz-line"), form: $("quiz-form"), input: $("quiz-input"), status: $("quiz-status"),
  chain: $("quiz-chain"), again: $("quiz-again"), pass: $("quiz-pass"), end: $("quiz-end"),
  results: $("quiz-results"), title: $("quiz-results-title"), t1: $("quiz-t1"), t1s: $("quiz-t1-sub"), t2: $("quiz-t2"), t2s: $("quiz-t2-sub"),
  t3: $("quiz-t3"), t3s: $("quiz-t3-sub"), bestLine: $("quiz-best-line"), boardLine: $("quiz-board-line"),
  review: $("quiz-review"), reviewTitle: $("quiz-review-title"), reviewRows: $("quiz-review-rows"), replay: $("quiz-replay"), change: $("quiz-change"),
};

/* ── the data, fetched once ───────────────────────────────────────── */
const files = new Map();
function load(url) {
  if (!files.has(url)) {
    const p = fetch(url, { cache: "default" }).then((r) => { if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.json(); });
    p.catch(() => files.delete(url));
    files.set(url, p);
  }
  return files.get(url);
}
const NOUNS = { capitals: "countries", elements: "elements", spelling: "words", chain: "words" };
function missing() {
  el.missing.textContent = `The ${NOUNS[quiz.id]} did not load. Check your connection and reload the page.`;
  el.missing.hidden = false;
  show("setup");
}

/* Every question the choice can ask. */
async function questionsFor(pick) {
  if (quiz.id === "capitals") return ((await load(quiz.data)).countries || []).map((r) => capitalQuestion(r, pick.id));
  if (quiz.id === "elements") return ((await load(quiz.data)).elements || []).map((r) => elementQuestion(r, pick.id));
  if (quiz.id === "spelling") return spellingPool(pick.id, await load(pick.list));
  return [];
}

/* ── the choices ──────────────────────────────────────────────────── */
const choice = () => ({ pick: pickOf(quiz.id, el.pick ? el.pick.value : ""), length: lengthOf(el.length ? el.length.value : "") });
const keyOf = (c) => quizBestKey(quiz.id, c.pick.id, c.length.id);
const bestOf = (key) => { const p = getActive() || {}; const b = (p.puzzleBests || {})[key]; return b && typeof b === "object" ? b : null; };

/* "9 of 10 right in 41 seconds", "14 right in 1 minute", "14 words". */
function bestText(b, length) {
  if (!b) return "";
  if (CHAIN) return `${b.words} ${b.words === 1 ? "word" : "words"}`;
  return length.n ? `${b.right} of ${b.of} right in ${timeWords(b.ms)}` : `${b.right} right in ${timeWords(length.ms)}, ${Math.round(b.acc)}% accuracy`;
}
function paintBest() {
  if (!el.best) return;
  const c = CHAIN ? { pick: quiz.picks[0], length: { id: "" } } : choice();
  const b = bestOf(CHAIN ? quizBestKey("chain") : keyOf(c));
  el.best.textContent = b ? `Your best: ${bestText(b, c.length)}.` : CHAIN ? "Your longest chain shows here." : "Your best for these choices shows here.";
}
function readAddress() {
  const q = new URLSearchParams(location.search);
  if (el.pick && q.get("pick") && [...el.pick.options].some((o) => o.value === q.get("pick"))) el.pick.value = q.get("pick");
  if (el.length && q.get("length") && [...el.length.options].some((o) => o.value === q.get("length"))) el.length.value = q.get("length");
}
function writeAddress() {
  if (CHAIN) return;
  const q = new URLSearchParams();
  if (el.pick) q.set("pick", el.pick.value);
  if (el.length) q.set("length", el.length.value);
  try { history.replaceState(history.state, "", `${location.pathname}?${q}`); } catch {}
}

/* ── the voice (Spelling bee) ─────────────────────────────────────── */
const prefs = () => ((getActive() || {}).preferences) || {};
let speaker = null, voiceOk = false;
function checkVoice() {
  if (!VOICE) return;
  const no = (t) => { el.voice.textContent = t; el.start.disabled = true; if (el.sample) el.sample.disabled = true; voiceOk = false; };
  if (!synth()) { no("This browser cannot speak, so there is no spelling bee here."); return; }
  const sp = speechPrefs(prefs());
  loadVoices().then((all) => {
    const v = pickVoice(all, "en", sp.voices.en);
    if (!v) { no("Your browser has no English voice on this device, so it cannot say the words."); return; }
    voiceOk = true;
    el.voice.textContent = `The English voice on this device is ${v.name}.`;
    el.start.disabled = false;
    if (el.sample) el.sample.disabled = false;
  });
}
function newSpeaker() {
  if (speaker) speaker.stop();
  speaker = createSpeaker({ ...speechPrefs(prefs()), level: "sentences", lang: "en",
    onNoVoice: () => { say("This device has no English voice, so the words cannot be said. Press End."); } });
  return speaker;
}
function sayWord(w) { if (VOICE && w) (speaker || newSpeaker()).say(w); }

/* ── views ────────────────────────────────────────────────────────── */
function show(view) {
  el.setup.hidden = view !== "setup";
  el.run.hidden = view !== "run";
  el.results.hidden = view !== "results";
  page.dataset.view = view;
}
const say = (t) => { el.status.textContent = t || ""; };
const sayPrompt = (t) => { el.said.textContent = t || ""; };

/* ── a quiz run ───────────────────────────────────────────────────── */
let run = null;
let ticker = 0;
const now = () => performance.now();

async function startQuiz() {
  const c = choice();
  el.missing.hidden = true;
  el.start.disabled = true;
  let all;
  try { all = await questionsFor(c.pick); } catch { all = null; }
  el.start.disabled = false;
  if (!all || !all.length) { missing(); return; }
  const count = c.length.n || 400;
  const seed = Math.floor(Math.random() * 4294967295) + 1;
  let qs = drawQuestions(all, count, seed);
  if (quiz.id === "spelling") qs = qs.map((w, i) => spellingQuestion(w, i));
  run = { kind: "quiz", c, qs, i: 0, answers: [], t0: now(), ended: false };
  if (VOICE) newSpeaker();
  show("run");
  el.line.textContent = c.pick.line;
  if (el.pass) el.pass.disabled = false;
  say("");
  ask();
  el.input.value = "";
  el.input.focus();
  clearInterval(ticker);
  ticker = setInterval(tick, 250);
  tick();
}

function ask() {
  const q = run.qs[run.i];
  const n = run.c.length.n;
  el.where.textContent = n ? `${run.i + 1} of ${n}` : `Question ${run.i + 1}`;
  if (quiz.id === "spelling") {
    el.label.textContent = `Word ${run.i + 1}`;
    el.prompt.replaceChildren();
    const icon = el.again && el.again.querySelector("svg");
    if (icon) el.prompt.append(icon.cloneNode(true));
    el.prompt.classList.add("quiz-ask__prompt--ear");
  } else {
    el.label.textContent = run.c.pick.ask;
    el.prompt.textContent = q.prompt;
    el.prompt.classList.remove("quiz-ask__prompt--ear");
  }
  el.prompt.classList.toggle("quiz-ask__prompt--long", String(q.prompt || "").length > 18);
  sayPrompt(`${n ? `Question ${run.i + 1} of ${n}` : `Question ${run.i + 1}`}. ${quiz.id === "spelling" ? "Listen, and type the word." : `${q.said}.`}`);
  if (quiz.id === "spelling") sayWord(q.spoken);
}

function tick() {
  if (!run || run.ended) return;
  const t = now() - (run.t0 || now());
  if (run.kind === "chain") { chainTick(t); return; }
  const lim = run.c.length.ms;
  el.clock.textContent = lim ? `${clockText(Math.max(0, lim - t))} left` : clockText(t);
  if (lim && t >= lim) finishQuiz("time");
}

function feedback(q, typed, right, passed) {
  if (right) {
    const main = q.accept[0];
    return q.note && answerKey(typed) !== main ? `Right. ${q.note}` : "Right.";
  }
  const what = `${q.prompt ? `${q.prompt}, ` : ""}${q.answer}`;
  return passed ? `Passed: ${what}.` : `Not quite: ${what}.`;
}

function answer(passed = false) {
  if (!run || run.ended || run.kind !== "quiz") return;
  const q = run.qs[run.i];
  const typed = passed ? "" : el.input.value;
  if (!passed && !answerKey(typed)) { say("Type an answer, or press Pass."); return; }
  const right = !passed && accepts(q, typed);
  run.answers.push({ q, typed: typed.trim(), right, passed });
  say(feedback(q, typed, right, passed));
  el.input.value = "";
  run.i++;
  if (run.c.length.n && run.i >= run.c.length.n) { finishQuiz("done"); return; }
  if (run.i >= run.qs.length) { finishQuiz("done"); return; }
  ask();
}

function finishQuiz(how) {
  if (!run || run.ended) return;
  run.ended = true;
  clearInterval(ticker);
  if (speaker) speaker.stop();
  const lim = run.c.length.ms;
  const elapsed = now() - run.t0;
  const ms = lim ? Math.min(elapsed, lim) : elapsed;
  const right = run.answers.filter((a) => a.right).length;
  const f = quizFigures({ right, answered: run.answers.length, ms });
  const asked = run.c.length.n || run.answers.length;
  /* A run counts toward a best when it ran to its end: every question
     answered, or its time out. */
  const counts = how === "done" || how === "time";
  const key = keyOf(run.c);
  const rec = { right: f.right, of: asked, ms: f.ms, acc: f.acc, at: new Date().toISOString() };
  rec.score = quizScore(rec, !!lim);
  const { best, prev } = keepBest(key, rec, counts);

  el.title.textContent = run.c.length.n ? `${f.right} of ${asked} right` : `${f.right} right in ${timeWords(f.ms)}`;
  el.t1.textContent = String(f.right);
  el.t1s.textContent = run.c.length.n ? `of ${asked}` : `of ${f.answered} answered`;
  el.t2.textContent = clockText(f.ms);
  el.t2s.textContent = timeWords(f.ms);
  el.t3.textContent = f.answered ? `${Math.round(f.acc)}%` : "None";
  el.t3s.textContent = f.answered ? `of ${f.answered} ${f.answered === 1 ? "answer" : "answers"}` : "no answers";
  el.bestLine.textContent = bestLine(best, prev, counts, run.c.length, how);

  const missed = run.answers.filter((a) => !a.right);
  el.review.hidden = !run.answers.length;
  el.reviewTitle.textContent = missed.length ? `Missed: ${missed.length}` : "Every answer right";
  el.reviewRows.replaceChildren(...missed.map((a) => reviewRow(a)));
  show("results");
  el.title.focus();
}

/* A best kept: the record, if it beats the one kept for the key. */
function keepBest(key, rec, counts) {
  let best = null, prev = null;
  if (counts) {
    updateActive((p) => {
      p.puzzleBests = p.puzzleBests && typeof p.puzzleBests === "object" ? p.puzzleBests : {};
      prev = p.puzzleBests[key] || null;
      if (!prev || rec.score > (Number(prev.score) || 0)) { best = rec; p.puzzleBests[key] = rec; }
      return p;
    });
  } else prev = bestOf(key);
  return { best, prev };
}

function bestLine(best, prev, counts, length, how) {
  if (!counts) return CHAIN ? "" : how === "end" ? "Ended early, so this run sets no best." : "";
  if (best) return prev ? `A new best: ${bestText(best, length)}, past ${bestText(prev, length)}.` : `Your first best: ${bestText(best, length)}.`;
  return prev ? `Your best: ${bestText(prev, length)}.` : "";
}

function reviewRow(a) {
  const li = document.createElement("li");
  const row = document.createElement("div");
  row.className = "glist__row quiz-review__row";
  const lab = document.createElement("span");
  lab.className = "glist__label";
  lab.textContent = a.q.prompt ? `${a.q.prompt}: ${a.q.answer}` : a.q.answer;
  const val = document.createElement("span");
  val.className = "glist__value";
  val.textContent = a.passed ? "Passed" : `You typed ${a.typed}`;
  row.append(lab, val);
  li.append(row);
  return li;
}

/* ── Word chain ───────────────────────────────────────────────────── */
let posting = null;

async function startChain() {
  el.missing.hidden = true;
  el.start.disabled = true;
  /* With accounts and signed in: a ticket, whose seed draws the letter.
     Three seconds at most; a ticket later than that is not used, and
     the run says it was not posted. */
  let start = null, seed = Math.floor(Math.random() * 4294967295) + 1;
  if (API) {
    say("");
    try {
      const gp = await import("../lb/game-post.js");
      const asked = gp.startRound("chain");
      const late = new Promise((r) => setTimeout(() => r("late"), 3000));
      const got = await Promise.race([asked, late]);
      if (got === "late") start = Promise.resolve({ error: "no_ticket", me: null });
      else {
        start = Promise.resolve(got);
        if (got && got.ticket) seed = got.seed >>> 0;
      }
    } catch { start = null; }
  }
  let words;
  try { words = wordSet(await load(quiz.data)); } catch { words = null; }
  el.start.disabled = false;
  if (!words || !words.size) { missing(); return; }
  posting = start;
  const letter = firstLetter(seed);
  run = { kind: "chain", words, seed, letter, first: letter, chain: [], used: new Set(), refused: [], log: [], pend: [], value: "", t0: now(), lastKey: 0, warned: false, ended: false };
  show("run");
  el.chain.replaceChildren();
  el.input.value = "";
  say("");
  askLetter();
  el.input.focus();
  clearInterval(ticker);
  ticker = setInterval(tick, 250);
  tick();
}

function askLetter() {
  const n = run.chain.length;
  el.where.textContent = `${n} ${n === 1 ? "word" : "words"}`;
  el.label.textContent = n ? "Next word starts with" : "First word starts with";
  el.prompt.textContent = run.letter.toUpperCase();
  el.prompt.classList.remove("quiz-ask__prompt--long", "quiz-ask__prompt--ear");
  el.line.textContent = n ? "Type a word, then press Enter." : "Type a word, then press Enter. Any word in the dictionary counts.";
  sayPrompt(`${n ? `${n} ${n === 1 ? "word" : "words"} so far. The next word` : "The first word"} starts with ${run.letter}.`);
}

/* The run's time of a key, in whole ms, as the log keeps it. */
const at = () => Math.max(0, Math.round(now() - run.t0));
function logKey(k) {
  run.log.push({ t: at(), k, r: "-" });
  if (/^[a-z-]$/.test(k)) run.pend.push(run.log.length - 1);
  run.lastKey = now() - run.t0;
  run.warned = false;
}

/* The box's value, as keys: what was taken off its end as Backspaces,
   what was added as letters. A word ended by a space is sent. */
function chainInput() {
  if (!run || run.ended || run.kind !== "chain") return;
  const v = valueKeys(run.value, el.input.value);
  for (const k of v.keys) logKey(k);
  run.value = v.value;
  if (v.ends) { el.input.value = v.value; sendWord(); }
}

function sendWord() {
  if (!run || run.ended || run.kind !== "chain") return;
  const w = run.value;
  if (!w) { say("Type a word first."); el.input.value = ""; return; }
  logKey("\n");
  const v = judgeWord(w, { letter: run.letter, used: run.used, words: run.words });
  for (const i of run.pend) run.log[i].r = v.ok ? "r" : "x";
  run.pend = [];
  run.value = "";
  el.input.value = "";
  if (!v.ok) {
    run.refused.push({ word: w, reason: v.reason, letter: run.letter });
    say(`Not counted: ${refusedText(v.reason, w, run.letter)}`);
    return;
  }
  run.chain.push(w);
  run.used.add(w);
  run.letter = lastLetter(w);
  const li = document.createElement("li");
  li.textContent = w;
  el.chain.append(li);
  if (!anyStartsWith(run.letter, run.words)) {
    say(`${w} counts. No word in the dictionary starts with ${run.letter}, so the chain ends here.`);
    finishChain("dead");
    return;
  }
  say(`${w} counts.`);
  askLetter();
}

function chainTick(t) {
  const idle = t - run.lastKey;
  const left = CHAIN_IDLE_MS - idle;
  const secs = Math.max(0, Math.ceil(left / 1000));
  el.clock.textContent = left <= 15000 ? `${secs} ${secs === 1 ? "second" : "seconds"} left` : clockText(t);
  el.clock.classList.toggle("is-low", left <= 15000);
  if (left <= 15000 && !run.warned) { run.warned = true; sayPrompt("15 seconds left to type, or the chain ends."); }
  if (left <= 0) finishChain("idle");
}

function finishChain(how) {
  if (!run || run.ended) return;
  run.ended = true;
  clearInterval(ticker);
  el.clock.classList.remove("is-low");
  const n = run.chain.length;
  const last = run.log.length ? run.log[run.log.length - 1].t : 0;
  /* The keys the board counts as right: every key of the words that counted. */
  const letters = run.chain.reduce((s, w) => s + w.length, 0);
  const rec = { words: n, ms: last, at: new Date().toISOString(), score: chainScore(n, last) };
  const { best, prev } = keepBest(quizBestKey("chain"), rec, n > 0);

  el.title.textContent = n ? `A chain of ${n} ${n === 1 ? "word" : "words"}` : "No words in this chain";
  el.t1.textContent = String(n);
  el.t1s.textContent = `from ${run.first.toUpperCase()}`;
  el.t2.textContent = clockText(last);
  el.t2s.textContent = timeWords(last);
  el.t3.textContent = String(run.refused.length);
  el.t3s.textContent = run.refused.length === 1 ? "word refused" : "words refused";
  const why = how === "idle" ? "The chain ended after a minute with no key." : how === "dead" ? `No word in the dictionary starts with ${run.letter}, so the chain ended there.` : "";
  el.bestLine.textContent = [why, n ? bestLine(best, prev, true, null, how) : ""].filter(Boolean).join(" ");
  el.review.hidden = !n;
  el.reviewTitle.textContent = "Your chain";
  el.reviewRows.replaceChildren(...run.chain.map((w, i) => {
    const li = document.createElement("li");
    const row = document.createElement("div");
    row.className = "glist__row quiz-review__row";
    const lab = document.createElement("span");
    lab.className = "glist__label";
    lab.textContent = w;
    const val = document.createElement("span");
    val.className = "glist__value";
    val.textContent = String(i + 1);
    row.append(lab, val);
    li.append(row);
    return li;
  }));
  show("results");
  el.title.focus();
  postChain(n, letters, last);
}

/* The board (accounts only): the run posts itself, as a game's round does. */
async function postChain(n, letters, ms) {
  if (!API || !el.boardLine || !posting) return;
  const start = posting;
  posting = null;
  let prev = 0;
  const log = { t: [], k: "", r: "" };
  for (const e of run.log) { log.t.push(e.t - prev); prev = e.t; log.k += e.k; log.r += e.r; }
  const counts = n > 0 && letters >= GAME_MIN_KEYS;
  try {
    const gp = await import("../lb/game-post.js");
    await gp.postRound(el.boardLine, start, {
      board: "chain", name: "Word chain", log, claimed: { score: n, ms },
      counts, notCounted: `Not posted: a chain needs ${GAME_MIN_KEYS} letters or more to go on the board.`,
    });
  } catch {}
}

/* ── wiring ───────────────────────────────────────────────────────── */
function begin() {
  writeAddress();
  if (VOICE && !voiceOk) return;
  if (CHAIN) startChain(); else startQuiz();
}
function stop() {
  if (!run || run.ended) return;
  if (run.kind === "chain") finishChain("end"); else finishQuiz("end");
}

function boot() {
  if (!quiz || !page) return;
  readAddress();
  paintBest();
  checkVoice();
  if (el.pick) el.pick.addEventListener("change", () => { paintBest(); writeAddress(); });
  if (el.length) el.length.addEventListener("change", () => { paintBest(); writeAddress(); });
  el.setup.addEventListener("submit", (e) => { e.preventDefault(); begin(); });
  if (el.sample) el.sample.addEventListener("click", () => newSpeaker().say("This is the voice that will say each word."));
  el.form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!run || run.ended) return;
    if (run.kind === "chain") { chainInput(); sendWord(); } else answer(false);
  });
  el.input.addEventListener("input", () => { if (run && run.kind === "chain") chainInput(); });
  for (const b of [el.pass, el.again, el.end]) if (b) b.addEventListener("pointerdown", (e) => e.preventDefault());
  if (el.pass) el.pass.addEventListener("click", () => { answer(true); el.input.focus(); });
  if (el.again) el.again.addEventListener("click", () => { if (run && !run.ended && run.kind === "quiz") sayWord(run.qs[run.i].spoken); el.input.focus(); });
  el.end.addEventListener("click", stop);
  el.replay.addEventListener("click", begin);
  el.change.addEventListener("click", () => { show("setup"); paintBest(); el.start.focus(); });
  document.addEventListener("keydown", (e) => {
    if (!run || run.ended || el.run.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); stop(); return; }
    if (e.key !== "Enter" || e.altKey) return;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && run.kind === "quiz") { e.preventDefault(); answer(true); return; }
    if (e.shiftKey && !e.ctrlKey && !e.metaKey && VOICE && run.kind === "quiz") { e.preventDefault(); sayWord(run.qs[run.i].spoken); }
  });
  /* Leaving the page: the voice stops, as everywhere. */
  window.addEventListener("pagehide", () => { if (speaker) speaker.stop(); });
  show("setup");
  page.dataset.ready = "1";
}

boot();

/* For the gate: the run as it stands. */
export const _quiz = { get run() { return run; }, stop };
