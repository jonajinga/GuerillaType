/* The quizzes and Word chain in the typing test (release 183; art/
   more-modes/plan.md, decisions 1, 9 to 11 and 13): /practice/?mode=
   capitals, elements, spelling and chain (puzzles/quiz-modes.js). What
   each quiz is lives in puzzles/quizzes.js and puzzles/chain.js, as
   before; pages/practice-boot.js hands the typing area to this file
   while such a mode is chosen, as it does an endless run's.

   THE PROMPT Above the area (shell/prompt.njk): a question with its
             label and the last answer under it (Capitals, Element
             symbols); Say it again (Spelling bee, the device's own
             voice, a11y/speech.js); the letter with the chain so far
             (Word chain, its last four words on a phone). Each new
             prompt is said to a screen reader once, politely.
   THE AREA  The answers given stay in the area as typed words; the one
             being typed shows as it is typed, not marked right or
             wrong, and is judged when Space is pressed, against every
             spelling the quiz accepts (quizzes.js accepts). A Space in
             the middle of a longer answer (Buenos Aires) is typed as a
             space. Enter judges too; Ctrl+Enter passes; Shift+Enter
             says the word again; Esc ends the run; Tab starts again.
   THE CHAIN Space or Enter sends a word. Every key is logged as the
             game boards' rounds are (games/game-check.js), and with
             accounts, signed in, the run takes a ticket as it starts
             (its seed draws the letter) and posts itself when it ends
             (lb/game-post.js), as on the old page.
   THE LADDER Word ladder (release 263; puzzles/ladder.js): the word the
             ladder is on, large, with where it goes and the ladder so
             far; Space or Enter takes a step, judged as Word chain's
             words are, and the end word ends the run solved. Today's
             ladder takes a ticket and posts itself as a chain does, to
             the Word ladder board; any other ladder has no board.
   THE CARD  The test's results card: answers right (of how many) or
             the words in the chain as the headline; the time, the
             speed and the corrections under it; then the missed
             questions, each with its answer, or the chain. A ladder's
             card gives its steps against the shortest, the ladder
             climbed and a shortest one. The best is kept under the key
             it had (quizBestKey), so none is lost.

   A quiz is not a typing test: its runs are not saved to stats. */

import { tapKeys } from "../keyboards/touch-choice.js";
import { unmountVirtualKeyboard } from "../engine/virtual-keyboard.js";
import { shareModeTest } from "./test-link.js";
import { RESULT_ICONS } from "../util/results-card-view.js";
import {
  quizOf, pickOf, lengthOf, accepts, answerKey, capitalQuestion, elementQuestion, spellingQuestion,
  spellingPool, drawQuestions, quizFigures, quizScore, quizBestKey, clockText, timeWords,
} from "../puzzles/quizzes.js";
import { CHAIN_IDLE_MS, wordSet, cleanWord, firstLetter, lastLetter, judgeWord, refusedText, anyStartsWith, chainScore } from "../puzzles/chain.js";
import { laddersOf, ladderInfo, ladderOfDay, ladderDay, cleanStep, judgeStep, stepRefusedText, ladderScore, ladderBest, overText, LADDER_MAX_WORD } from "../puzzles/ladder.js";
import { GAME_MIN_KEYS } from "../games/game-boards.js";
import { getActive, updateActive } from "../profiles.js";
import { synth, loadVoices, pickVoice, speechPrefs, createSpeaker } from "../a11y/speech.js";
import { speedUnit, speedValue } from "../util/speed-unit.js";
import { htmlEscape as esc } from "../util/dom.js";
import { wholeAccuracy } from "../util/number-look.js";

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const API = () => !!document.querySelector('meta[name="gt-api"]');
const prefs = () => ((getActive() || {}).preferences) || {};
const NOUNS = { capitals: "countries", elements: "elements", spelling: "words", chain: "words", ladder: "words" };
/* A typed answer, at most this long. */
const MAX = 60;

const files = new Map();
function load(url) {
  if (!files.has(url)) {
    const p = fetch(url, { cache: "default" }).then((r) => { if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.json(); });
    p.catch(() => files.delete(url));
    files.set(url, p);
  }
  return files.get(url);
}

export function createQuizRun({ resultsEl, stage }) {
  const root = document.documentElement;
  const el = {
    area: $("tt-quiz"), n1: $("tt-quiz-n1"), u1: $("tt-quiz-u1"), n2: $("tt-quiz-n2"), u2: $("tt-quiz-u2"), time: $("tt-quiz-time"),
    label: $("tt-quiz-label"), prompt: $("tt-quiz-prompt"), last: $("tt-quiz-last"), said: $("tt-quiz-said"),
    again: $("tt-quiz-again"), box: $("tt-quiz-box"), input: $("tt-quiz-input"), inputLabel: $("tt-quiz-input-label"),
    answers: $("tt-quiz-area"), status: $("tt-quiz-status"), keys: $("tt-quiz-keys"), pass: $("tt-quiz-pass"), end: $("tt-quiz-end"),
  };
  let quiz = null, choice = null, run = null, active = false, ticker = 0, token = 0, speaker = null, posting = null, tapped = false;
  const now = () => performance.now();
  const say = (t) => { if (el.status.textContent !== (t || "")) el.status.textContent = t || ""; };
  const sayPrompt = (t) => { el.said.textContent = t || ""; };

  /* ── the voice (Spelling bee) ── */
  function newSpeaker() {
    if (speaker) speaker.stop();
    speaker = createSpeaker({ ...speechPrefs(prefs()), level: "sentences", lang: "en",
      onNoVoice: () => { say("This device has no English voice, so the words cannot be said. Press Esc to end the run."); } });
    return speaker;
  }
  const sayWord = (w) => { if (quiz && quiz.voice && w) (speaker || newSpeaker()).say(w); };
  async function voiceReady() {
    if (!synth()) return "This browser cannot speak, so there is no spelling bee here.";
    const v = pickVoice(await loadVoices(), "en", speechPrefs(prefs()).voices.en);
    return v ? "" : "Your browser has no English voice on this device, so it cannot say the words.";
  }

  /* ── the area ── */
  function paintArea() {
    if (!run) return;
    const given = run.kind !== "quiz" ? run.given : run.answers.map((a) => ({ text: a.passed ? "passed" : a.typed, right: a.right }));
    const recent = given.slice(-12);
    const words = recent.map((g) => `<span class="tt-quiz__word${g.right ? "" : " is-wrong"}">${esc(g.text)}</span>`).join(" ");
    el.answers.innerHTML = `${words}${words ? " " : ""}<span class="tt-quiz__now">${esc(run.cur)}</span><span class="tt-endless__cur is-empty" id="tt-quiz-cursor"></span>`;
  }
  function paintLive() {
    if (!run) return;
    if (run.kind === "ladder") {
      const n = run.path.length - 1;
      el.n1.textContent = num(n); el.u1.textContent = n === 1 ? "step" : "steps";
      el.n2.textContent = num(run.ladder.shortest); el.u2.textContent = "at the fewest";
      el.n2.hidden = el.u2.hidden = false;
      return;
    }
    if (run.kind === "chain") {
      el.n1.textContent = num(run.chain.length); el.u1.textContent = run.chain.length === 1 ? "word" : "words";
      el.n2.hidden = el.u2.hidden = true;
    } else {
      const right = run.answers.filter((a) => a.right).length;
      el.n1.textContent = num(right); el.u1.textContent = "right";
      el.n2.textContent = num(run.answers.length - right); el.u2.textContent = "missed";
      el.n2.hidden = el.u2.hidden = false;
    }
  }

  /* ── a quiz ── */
  async function questionsFor(pick) {
    if (quiz.id === "capitals") return ((await load(quiz.data)).countries || []).map((r) => capitalQuestion(r, pick.id));
    if (quiz.id === "elements") return ((await load(quiz.data)).elements || []).map((r) => elementQuestion(r, pick.id));
    if (quiz.id === "spelling") return spellingPool(pick.id, await load(pick.list));
    return [];
  }
  function ask() {
    const q = run.qs[run.i];
    const n = run.length.n;
    const where = n ? `${run.i + 1} of ${n}` : `${run.i + 1}`;
    if (quiz.id === "spelling") {
      el.label.textContent = `Word ${where}`;
      el.prompt.textContent = "";
      el.prompt.classList.add("is-ear");
    } else {
      el.label.textContent = `${run.pick.ask} · ${where}`;
      el.prompt.textContent = q.prompt;
      el.prompt.classList.remove("is-ear");
    }
    el.prompt.classList.toggle("is-long", String(q.prompt || "").length > 18);
    sayPrompt(`${n ? `Question ${run.i + 1} of ${n}` : `Question ${run.i + 1}`}. ${quiz.id === "spelling" ? "Listen, and type the word." : `${q.said}.`}`);
    if (quiz.id === "spelling") sayWord(q.spoken);
  }
  function lastLine(q, typed, right, passed) {
    const what = `${q.prompt ? `${q.prompt}, ` : ""}${q.answer}`;
    if (right) return q.note && answerKey(typed) !== q.accept[0] ? `Right: ${what}. ${q.note}` : `Right: ${what}.`;
    return passed ? `Passed: ${what}.` : `Not quite: ${what}.`;
  }
  /* Whether a Space here is a space inside a longer accepted answer. */
  const midAnswer = (q, typed) => { const k = answerKey(typed); return !!k && q.accept.some((a) => a.length > k.length && a.startsWith(k)) && !q.accept.includes(k); };
  function answer(passed) {
    if (!run || run.ended || run.kind !== "quiz") return;
    const q = run.qs[run.i];
    const typed = passed ? "" : run.cur;
    if (!passed && !answerKey(typed)) { say("Type an answer, or press Pass."); return; }
    const right = !passed && accepts(q, typed);
    if (right) run.chars += typed.trim().length + 1;
    run.answers.push({ q, typed: typed.trim(), right, passed });
    el.last.textContent = lastLine(q, typed, right, passed);
    el.last.classList.toggle("is-wrong", !right);
    say(lastLine(q, typed, right, passed));
    run.cur = "";
    run.i++;
    paintLive();
    paintArea();
    if ((run.length.n && run.i >= run.length.n) || run.i >= run.qs.length) { finish("done"); return; }
    ask();
  }

  /* ── Word chain ── */
  const at = () => Math.max(0, Math.round(now() - run.t0));
  function logKey(k) {
    run.log.push({ t: at(), k, r: "-" });
    if (/^[a-z-]$/.test(k)) run.pend.push(run.log.length - 1);
    run.lastKey = now() - run.t0;
    run.warned = false;
  }
  function askLetter() {
    const n = run.chain.length;
    el.label.textContent = n ? "Next word starts with" : "First word starts with";
    el.prompt.textContent = run.letter.toUpperCase();
    el.prompt.classList.remove("is-long", "is-ear");
    el.last.textContent = n ? run.chain.slice(-8).join(" · ") : "Any word in the word list counts.";
    el.last.classList.remove("is-wrong");
    el.last.dataset.last4 = n ? run.chain.slice(-4).join(" · ") : "";
    sayPrompt(`${n ? `${n} ${n === 1 ? "word" : "words"} so far. The next word` : "The first word"} starts with ${run.letter}.`);
  }
  /* A word the list does not know can be suggested (release 210, the
     owner, November 29, 2026): a link after the line that says so, to
     the Dead Drop with an idea filled in. It opens in a new tab, so the
     chain goes on. The next line said replaces it. */
  function suggestLink(w, mode = "Word chain") {
    const idea = `Add "${w}" to ${mode}'s words.`;
    const a = document.createElement("a");
    a.id = "tt-quiz-suggest";
    a.href = `/contact/?about=idea&idea=${encodeURIComponent(idea)}`;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Suggest it";
    el.status.append(" ", a);
  }
  function sendWord() {
    if (run && run.kind === "ladder") { sendStep(); return; }
    if (!run || run.ended || run.kind !== "chain") return;
    const w = run.cur;
    if (!w) { say("Type a word first."); return; }
    logKey("\n");
    const v = judgeWord(w, { letter: run.letter, used: run.used, words: run.words });
    for (const i of run.pend) run.log[i].r = v.ok ? "r" : "x";
    run.pend = [];
    run.cur = "";
    if (!v.ok) {
      run.refused.push({ word: w, reason: v.reason, letter: run.letter });
      run.given.push({ text: w, right: false });
      say(`Not counted: ${refusedText(v.reason, w, run.letter)}`);
      if (v.reason === "not_word") suggestLink(w);
      paintArea();
      return;
    }
    run.chain.push(w);
    run.used.add(w);
    run.given.push({ text: w, right: true });
    run.chars += w.length + 1;
    run.letter = lastLetter(w);
    paintLive();
    paintArea();
    if (!anyStartsWith(run.letter, run.words)) {
      say(`${w} counts. No word in the word list starts with ${run.letter}, so the chain ends here.`);
      finish("dead");
      return;
    }
    say(`${w} counts.`);
    askLetter();
  }

  /* ── Word ladder ── */
  const UP = (w) => String(w || "").toUpperCase();
  /* The ladder's day as the site writes a date: "December 1, 2026". */
  const dayWords = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" });
  function askStep() {
    const at = run.path[run.path.length - 1];
    const n = run.path.length - 1;
    el.label.textContent = `To ${UP(run.ladder.to)} · ${run.ladder.shortest} steps at the fewest`;
    el.prompt.textContent = UP(at);
    el.prompt.classList.remove("is-long", "is-ear");
    el.last.textContent = n ? run.path.map(UP).join(" · ") : "Change one letter. Each step must be a word.";
    el.last.classList.remove("is-wrong");
    el.last.dataset.last4 = n ? run.path.slice(-4).map(UP).join(" · ") : "";
    sayPrompt(n ? `${n} ${n === 1 ? "step" : "steps"} so far. You are on ${at}. The ladder ends at ${run.ladder.to}.` : `From ${at} to ${run.ladder.to}, one letter at a time. The fewest steps is ${run.ladder.shortest}.`);
  }
  function sendStep() {
    if (!run || run.ended || run.kind !== "ladder") return;
    const w = run.cur;
    if (!w) { say("Type a word first."); return; }
    logKey("\n");
    const from = run.path[run.path.length - 1];
    const v = judgeStep(w, { from, words: run.words });
    for (const i of run.pend) run.log[i].r = v.ok ? "r" : "x";
    run.pend = [];
    run.cur = "";
    if (!v.ok) {
      run.refused.push({ word: w, reason: v.reason });
      run.given.push({ text: w, right: false });
      say(`Not counted: ${stepRefusedText(v.reason, w, from)}`);
      if (v.reason === "not_word") suggestLink(w, "Word ladder");
      paintArea();
      return;
    }
    run.path.push(w);
    run.given.push({ text: w, right: true });
    run.chars += w.length + 1;
    paintLive();
    paintArea();
    if (w === run.ladder.to) { say(`${w}. The ladder is climbed.`); finish("solved"); return; }
    say(`${w} counts.`);
    askStep();
  }

  /* ── a run ── */
  function tick() {
    if (!run || run.ended) return;
    const t = now() - run.t0;
    if (run.kind === "ladder") { el.time.textContent = clockText(t); return; }
    if (run.kind === "chain") {
      const left = CHAIN_IDLE_MS - (t - run.lastKey);
      const secs = Math.max(0, Math.ceil(left / 1000));
      el.time.textContent = left <= 15000 ? `${secs} s left` : clockText(t);
      el.time.classList.toggle("is-low", left <= 15000);
      if (left <= 15000 && !run.warned) { run.warned = true; sayPrompt("15 seconds left to type, or the chain ends."); }
      if (left <= 0) finish("idle");
      return;
    }
    const lim = run.length.ms;
    el.time.textContent = lim ? clockText(Math.max(0, lim - t)) : clockText(t);
    if (lim && t >= lim) finish("time");
  }
  /* The keys to tap, on a phone or a tablet (keyboards/touch-choice.js). None is
     ever marked: that would give an answer away. */
  const putAway = () => { if (tapped) unmountVirtualKeyboard(); tapped = false; };
  async function arm() {
    const mine = ++token;
    tapped = tapKeys(el.input, "abcdefghijklmnopqrstuvwxyz0123456789 '-", { lights: "static", locked: () => !!(run && run.log && run.log.length) });
    clearInterval(ticker);
    if (speaker) speaker.stop();
    run = null;
    resultsEl.hidden = true;
    stage.dataset.state = "idle";
    el.area.hidden = false;
    el.answers.innerHTML = "";
    el.label.textContent = ""; el.prompt.textContent = ""; el.last.textContent = ""; say(""); sayPrompt("");
    el.time.textContent = "0:00";
    el.time.classList.remove("is-low");
    const chainOn = quiz.id === "chain", ladderOn = quiz.id === "ladder";
    el.pass.hidden = chainOn || ladderOn;
    el.again.hidden = !quiz.voice;
    el.inputLabel.textContent = chainOn || ladderOn ? "Your next word" : "Your answer";
    el.keys.innerHTML = ladderOn ? "<kbd>Space</kbd> takes a step. <kbd>Esc</kbd> gives up the ladder." : chainOn ? "<kbd>Space</kbd> sends a word. <kbd>Esc</kbd> ends the chain." : `<kbd>Space</kbd> answers. <kbd>Ctrl</kbd> <kbd>Enter</kbd> passes. <kbd>Esc</kbd> ends the run.`;
    if (quiz.voice) {
      const no = await voiceReady();
      if (mine !== token) return;
      if (no) { say(no); el.prompt.textContent = ""; el.label.textContent = ""; return; }
    }
    try {
      if (ladderOn) await armLadder(mine); else if (chainOn) await armChain(mine); else await armQuiz(mine);
    } catch {
      if (mine !== token) return;
      say("This did not load. Check your connection and reload the page.");
      return;
    }
    if (mine !== token || !run) return;
    paintLive();
    paintArea();
    clearInterval(ticker);
    ticker = setInterval(tick, 250);
    tick();
    focus();
  }
  async function armQuiz(mine) {
    const pick = pickOf(quiz.id, choice.pick);
    const length = lengthOf(choice.length);
    const all = await questionsFor(pick);
    if (mine !== token) return;
    if (!all || !all.length) throw new Error("none");
    const seed = Math.floor(Math.random() * 4294967295) + 1;
    let qs = drawQuestions(all, length.n || 400, seed);
    if (quiz.id === "spelling") qs = qs.map((w, i) => spellingQuestion(w, i));
    if (quiz.voice) newSpeaker();
    run = { kind: "quiz", pick, length, qs, i: 0, answers: [], cur: "", chars: 0, back: 0, t0: now(), ended: false };
    ask();
  }
  async function armChain(mine) {
    /* With accounts and signed in: a ticket, whose seed draws the letter.
       Three seconds at most; a ticket later than that is not used, and
       the run says it was not posted. */
    let start = null, seed = Math.floor(Math.random() * 4294967295) + 1;
    if (API()) {
      try {
        const gp = await import("../lb/game-post.js");
        const asked = gp.startRound("chain");
        const late = new Promise((r) => setTimeout(() => r("late"), 3000));
        const got = await Promise.race([asked, late]);
        if (got === "late") start = Promise.resolve({ error: "no_ticket", me: null });
        else { start = Promise.resolve(got); if (got && got.ticket) seed = got.seed >>> 0; }
      } catch { start = null; }
    }
    const words = wordSet(await load(quiz.data));
    if (mine !== token) return;
    if (!words || !words.size) throw new Error("none");
    posting = start;
    const letter = firstLetter(seed);
    run = { kind: "chain", words, seed, letter, first: letter, chain: [], given: [], used: new Set(), refused: [], log: [], pend: [], cur: "", chars: 0, back: 0, t0: now(), lastKey: 0, warned: false, ended: false };
    askLetter();
  }
  async function armLadder(mine) {
    /* Today's ladder, with accounts and signed in: a ticket, as a
       chain's (three seconds at most). Its day names the ladder, so the
       page and the service climb the same one. */
    const daily = choice.pick !== "any";
    let start = null, day = ladderDay();
    if (daily && API()) {
      try {
        const gp = await import("../lb/game-post.js");
        const asked = gp.startRound("ladder");
        const late = new Promise((r) => setTimeout(() => r("late"), 3000));
        const got = await Promise.race([asked, late]);
        if (got === "late") start = Promise.resolve({ error: "no_ticket", me: null });
        else { start = Promise.resolve(got); if (got && got.ticket && /^\d{4}-\d{2}-\d{2}$/.test(got.day || "")) day = got.day; }
      } catch { start = null; }
    }
    const [wordsFile, laddersFile] = await Promise.all([load(quiz.data), load(quiz.ladders)]);
    if (mine !== token) return;
    const words = wordSet(wordsFile);
    const all = laddersOf(laddersFile);
    if (!words.size || !all.length) throw new Error("none");
    const ladder = daily ? ladderOfDay(all, day) : ladderInfo(all[Math.floor(Math.random() * all.length)]);
    if (!ladder) throw new Error("none");
    posting = start;
    run = { kind: "ladder", daily, day, words, ladder, path: [ladder.from], given: [], refused: [], log: [], pend: [], cur: "", chars: 0, back: 0, t0: now(), lastKey: 0, warned: false, ended: false };
    askStep();
  }
  /* With reduced motion the site gives every property a 0.01 ms transition,
     visibility too, so the area just unhidden is still hidden for one frame
     and the browser refuses the focus. Ask again on the next frames, only
     while nothing else has taken the focus. */
  function focus(tries) {
    if (typeof tries !== "number") tries = 3;
    if (!active || el.area.hidden) return;
    el.input.focus({ preventScroll: true });
    if (document.activeElement === el.input || document.activeElement !== document.body || tries < 1) return;
    requestAnimationFrame(() => focus(tries - 1));
  }

  function key(k) {
    if (!run || run.ended) return;
    if (run.kind === "chain" || run.kind === "ladder") {
      if (k === "\b") { if (run.cur) { logKey("\b"); run.cur = run.cur.slice(0, -1); run.back++; } paintArea(); return; }
      if (k === " " || k === "\n") { sendWord(); return; }
      const c = run.kind === "ladder" ? cleanStep(k) : cleanWord(k);
      if (!c || run.cur.length >= (run.kind === "ladder" ? LADDER_MAX_WORD : MAX)) return;
      logKey(c);
      run.cur += c;
      paintArea();
      return;
    }
    if (k === "\b") { if (run.cur) { run.cur = run.cur.slice(0, -1); run.back++; } paintArea(); return; }
    if (k === "\n") { answer(false); return; }
    if (k === " ") {
      const q = run.qs[run.i];
      if (!run.cur) return;
      if (midAnswer(q, run.cur) && !run.cur.endsWith(" ")) { run.cur += " "; paintArea(); return; }
      answer(false);
      return;
    }
    if (run.cur.length >= MAX) return;
    run.cur += k;
    paintArea();
  }

  function finish(how) {
    if (!run || run.ended) return;
    run.ended = true;
    putAway();
    clearInterval(ticker);
    if (speaker) speaker.stop();
    el.time.classList.remove("is-low");
    if (run.kind === "ladder") ladderCard(how); else if (run.kind === "chain") chainCard(how); else quizCard(how);
  }

  /* ── the card ── */
  function keepBest(key, rec, counts) {
    let best = null, prev = null;
    if (counts) {
      updateActive((p) => {
        p.puzzleBests = p.puzzleBests && typeof p.puzzleBests === "object" ? p.puzzleBests : {};
        prev = p.puzzleBests[key] || null;
        if (!prev || rec.score > (Number(prev.score) || 0)) { best = rec; p.puzzleBests[key] = rec; }
        return p;
      });
    } else { const b = ((getActive() || {}).puzzleBests || {})[key]; prev = b && typeof b === "object" ? b : null; }
    return { best, prev };
  }
  const metric = (id, value, label) => `<div class="results__metric" data-measure="${id}"><span class="results__value">${esc(value)}</span><span class="results__label">${esc(label)}</span></div>`;
  function show(html) {
    resultsEl.innerHTML = html;
    el.area.hidden = true;
    resultsEl.hidden = false;
    stage.dataset.state = "done";
    const next = resultsEl.querySelector("#tt-quiz-next");
    if (next) next.addEventListener("click", () => arm());
    const share = resultsEl.querySelector("#tt-quiz-share"), line = resultsEl.querySelector("#tt-setup-line");
    if (share) share.addEventListener("click", () => shareModeTest(line ? line.textContent : "", share));
    const h = resultsEl.querySelector("#tt-quiz-title");
    if (h) h.focus({ preventScroll: true });
  }
  const nextBtn = `<div class="results__parts"><div class="results__actions" data-part="actions"><button type="button" class="btn results__btn btn--primary" id="tt-quiz-next" data-start-key aria-label="Next test" aria-keyshortcuts="Enter"><span class="results__btn-label">Next test</span><kbd class="results__key" aria-hidden="true">Enter</kbd></button><button type="button" class="btn results__btn" id="tt-quiz-share" data-main aria-label="Share this test">${RESULT_ICONS.share}<span class="results__btn-label">Share this test</span></button></div></div>`;
  function speedOf(ms) {
    const unit = speedUnit();
    const min = ms / 60000;
    return { value: min > 0 ? speedValue((run.chars / 5) / min, unit) : "0", unit };
  }
  function quizCard(how) {
    const lim = run.length.ms;
    const ms = lim ? Math.min(now() - run.t0, lim) : now() - run.t0;
    const right = run.answers.filter((a) => a.right).length;
    const f = quizFigures({ right, answered: run.answers.length, ms });
    const asked = run.length.n || run.answers.length;
    const counts = how === "done" || how === "time";
    const key = quizBestKey(quiz.id, run.pick.id, run.length.id);
    const rec = { right: f.right, of: asked, ms: f.ms, acc: f.acc, at: new Date().toISOString() };
    rec.score = quizScore(rec, !!lim);
    const { best, prev } = keepBest(key, rec, counts);
    const bt = (b) => (run.length.n ? `${b.right} of ${b.of} right in ${timeWords(b.ms)}` : `${b.right} right in ${timeWords(run.length.ms)}, ${wholeAccuracy(b.acc)}% accuracy`);
    const bestLine = !counts ? (how === "end" ? "Ended early, so this run sets no best." : "")
      : best ? (prev ? `A new best: ${bt(best)}, past ${bt(prev)}.` : `Your first best: ${bt(best)}.`) : prev ? `Your best: ${bt(prev)}.` : "";
    const sp = speedOf(f.ms);
    const missed = run.answers.filter((a) => !a.right);
    const rows = missed.map((a) => `<li><div class="glist__row tt-quiz__miss"><span class="glist__label">${esc(a.q.prompt || a.q.answer)}</span><span class="glist__value">${esc(a.q.prompt ? a.q.answer : a.passed ? "Passed" : `You typed ${a.typed}`)}</span></div></li>`).join("");
    const setup = [quiz.name, run.pick.label !== quiz.name ? run.pick.label : "", run.length.label].filter(Boolean).join(" · ");
    show(`
      <header class="results__intro"><h2 class="results__heading sr-only" id="tt-quiz-title" tabindex="-1">${esc(run.length.n ? `${f.right} of ${asked} right` : `${f.right} right in ${timeWords(f.ms)}`)}</h2></header>
      <div class="results__head results__head--quiz" id="tt-quiz-card" data-quiz="${esc(quiz.id)}">
        <div class="results__lead"><p class="results__meta" id="tt-setup-line">${esc(setup)}</p></div>
        <p class="results__title" data-measure="right"><span class="results__title-num" id="tt-quiz-right">${num(f.right)}</span> <small class="results__title-unit">${esc(run.length.n ? `of ${asked} right` : "right")}</small></p>
        <div class="results__side">${metric("time", clockText(f.ms), "time")}${metric("speed", sp.value, sp.unit)}${metric("errors", num(run.back), run.back === 1 ? "correction" : "corrections")}</div>
      </div>
      ${missed.length ? `<div class="glist tt-quiz__review" id="tt-quiz-missed"><section class="glist__group" aria-labelledby="tt-quiz-missed-title"><h3 class="glist__title" id="tt-quiz-missed-title">Missed: ${num(missed.length)}</h3><ul class="glist__rows">${rows}</ul></section></div>` : run.answers.length ? `<p class="results__note" id="tt-quiz-all">Every answer right.</p>` : ""}
      ${bestLine ? `<p class="results__note" id="tt-quiz-best">${esc(bestLine)}</p>` : ""}
      ${nextBtn}`);
  }
  function chainCard(how) {
    const n = run.chain.length;
    const last = run.log.length ? run.log[run.log.length - 1].t : 0;
    const letters = run.chain.reduce((s, w) => s + w.length, 0);
    const rec = { words: n, ms: last, at: new Date().toISOString(), score: chainScore(n, last) };
    const { best, prev } = keepBest(quizBestKey("chain"), rec, n > 0);
    const bt = (b) => `${b.words} ${b.words === 1 ? "word" : "words"}`;
    const why = how === "idle" ? "The chain ended after a minute with no key." : how === "dead" ? `No word in the word list starts with ${run.letter}, so the chain ended there.` : "";
    const bestLine = n ? (best ? (prev ? `A new best: ${bt(best)}, past ${bt(prev)}.` : `Your first best: ${bt(best)}.`) : prev ? `Your best: ${bt(prev)}.` : "") : "";
    const sp = speedOf(last);
    show(`
      <header class="results__intro"><h2 class="results__heading sr-only" id="tt-quiz-title" tabindex="-1">${esc(n ? `A chain of ${n} ${n === 1 ? "word" : "words"}` : "No words in this chain")}</h2>
        ${why ? `<p class="results__sub" id="tt-quiz-ended">${esc(why)}</p>` : ""}</header>
      <div class="results__head results__head--quiz" id="tt-quiz-card" data-quiz="chain">
        <div class="results__lead"><p class="results__meta" id="tt-setup-line">${esc(`Word chain · from ${run.first.toUpperCase()}`)}</p></div>
        <p class="results__title" data-measure="words"><span class="results__title-num" id="tt-quiz-right">${num(n)}</span> <small class="results__title-unit">${n === 1 ? "word in the chain" : "words in the chain"}</small></p>
        <div class="results__side">${metric("time", clockText(last), "time")}${metric("speed", sp.value, sp.unit)}${metric("refused", num(run.refused.length), "not counted")}</div>
      </div>
      ${n ? `<p class="results__note tt-quiz__chain" id="tt-quiz-chain">${run.chain.map(esc).join(" · ")}</p>` : ""}
      ${bestLine ? `<p class="results__note" id="tt-quiz-best">${esc(bestLine)}</p>` : ""}
      ${API() ? `<p class="results__note" id="tt-quiz-board" role="status" hidden></p>` : ""}
      ${chainCredit()}
      ${nextBtn}`);
    postChain(n, letters, last);
  }
  function ladderCard(how) {
    const L = run.ladder;
    const solved = how === "solved";
    const steps = run.path.length - 1;
    const over = Math.max(0, steps - L.shortest);
    const last = run.log.length ? run.log[run.log.length - 1].t : 0;
    const rec = { steps, shortest: L.shortest, over, ms: last, at: new Date().toISOString(), score: ladderBest(over, last) };
    const key = quizBestKey("ladder", run.daily ? "daily" : "any");
    const { best, prev } = keepBest(key, rec, solved);
    const bt = (b) => `${overText(b.over)}, in ${timeWords(b.ms)}`;
    const bestLine = solved ? (best ? (prev ? `A new best: ${bt(best)}, past ${bt(prev)}.` : `Your first best: ${bt(best)}.`) : prev ? `Your best: ${bt(prev)}.` : "") : "";
    const head = solved ? (over ? `Climbed in ${steps} steps, ${overText(over)}` : `Climbed in ${steps} steps, the fewest`) : "Not climbed";
    const why = solved ? (over ? `The fewest is ${L.shortest}.` : `${L.shortest} is the fewest it can be done in.`) : `You gave up on ${UP(run.path[run.path.length - 1])}, ${steps} ${steps === 1 ? "step" : "steps"} in.`;
    const sp = speedOf(last);
    const UPs = (p) => p.map((w) => esc(UP(w))).join(" · ");
    show(`
      <header class="results__intro"><h2 class="results__heading sr-only" id="tt-quiz-title" tabindex="-1">${esc(head)}</h2>
        <p class="results__sub" id="tt-quiz-ended">${esc(why)}</p></header>
      <div class="results__head results__head--quiz" id="tt-quiz-card" data-quiz="ladder">
        <div class="results__lead"><p class="results__meta" id="tt-setup-line">${esc(`Word ladder · ${run.daily ? dayWords(run.day) : "any ladder"} · ${UP(L.from)} to ${UP(L.to)}`)}</p></div>
        <p class="results__title" data-measure="steps"><span class="results__title-num" id="tt-quiz-right">${num(steps)}</span> <small class="results__title-unit">${esc(`${steps === 1 ? "step" : "steps"} of ${L.shortest} at the fewest`)}</small></p>
        <div class="results__side">${metric("time", clockText(last), "time")}${metric("speed", sp.value, sp.unit)}${metric("refused", num(run.refused.length), "not counted")}</div>
      </div>
      <p class="results__note tt-quiz__chain" id="tt-quiz-chain">${UPs(run.path)}</p>
      ${run.path.join() === L.path.join() ? "" : `<p class="results__note" id="tt-quiz-shortest">${esc(solved && !over ? "Another of the fewest steps: " : "One of the fewest steps: ")}${UPs(L.path)}</p>`}
      ${bestLine ? `<p class="results__note" id="tt-quiz-best">${esc(bestLine)}</p>` : ""}
      ${API() && run.daily ? `<p class="results__note" id="tt-quiz-board" role="status" hidden></p>` : ""}
      ${chainCredit()}
      ${nextBtn}`);
    postLadder(solved, steps, last);
  }
  /* Today's ladder on its board (accounts only), as a chain posts itself.
     An account service older than the board refuses the ticket with
     bad_board: the line says the board is not open yet. */
  async function postLadder(solved, steps, ms) {
    const line = resultsEl.querySelector("#tt-quiz-board");
    if (!API() || !line || !posting) return;
    const start = posting;
    posting = null;
    const s = await start;
    if (s && s.error === "bad_board") { line.textContent = "Not posted: the Word ladder board is not open yet."; line.hidden = false; return; }
    if (s && s.error === "played_today") { line.textContent = "Not posted: this account has had today’s ladder, and it counts once a day."; line.hidden = false; return; }
    let prev = 0;
    const log = { t: [], k: "", r: "" };
    for (const e of run.log) { log.t.push(e.t - prev); prev = e.t; log.k += e.k; log.r += e.r; }
    const letters = run.path.slice(1).reduce((n, w) => n + w.length, 0);
    const counts = solved && letters >= GAME_MIN_KEYS;
    try {
      const gp = await import("../lb/game-post.js");
      await gp.postRound(line, Promise.resolve(s), {
        board: "ladder", name: "Word ladder", log, claimed: { score: ladderScore(steps, run.ladder.shortest), ms },
        counts, notCounted: solved ? `Not posted: a ladder needs ${GAME_MIN_KEYS} letters or more to go on the board.` : "Not posted: only a ladder climbed to its end goes on the board.",
      });
    } catch {}
  }
  /* The words' credit (release 210): the list holds words from wordfreq
     (CC BY-SA 4.0) and Tatoeba (CC BY 2.0 FR), so the card credits them
     as a word list's card does (notes/credit-placement.md), with the
     sentence of English, every word, whose sources are the same. */
  function chainCredit() {
    const tpl = document.getElementById("tt-list-credits");
    const words = tpl && tpl.content.querySelector('[data-credit-kind="every"]');
    return words ? `<p class="results__credit" id="tt-quiz-source">${words.innerHTML} <a href="/license/#word-chain" data-credit-more>About these words</a></p>` : "";
  }
  /* The board (accounts only): the run posts itself, as a game's round does. */
  async function postChain(n, letters, ms) {
    const line = resultsEl.querySelector("#tt-quiz-board");
    if (!API() || !line || !posting) return;
    const start = posting;
    posting = null;
    let prev = 0;
    const log = { t: [], k: "", r: "" };
    for (const e of run.log) { log.t.push(e.t - prev); prev = e.t; log.k += e.k; log.r += e.r; }
    const counts = n > 0 && letters >= GAME_MIN_KEYS;
    try {
      const gp = await import("../lb/game-post.js");
      await gp.postRound(line, start, {
        board: "chain", name: "Word chain", log, claimed: { score: n, ms },
        counts, notCounted: `Not posted: a chain needs ${GAME_MIN_KEYS} letters or more to go on the board.`,
      });
    } catch {}
  }

  /* ── keys ── */
  el.input.addEventListener("keydown", (e) => {
    if (!active) return;
    if (e.key === "Escape" || (e.key === "End" && !(run && run.cur))) { e.preventDefault(); e.stopPropagation(); finish("end"); return; }
    if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); arm(); return; }
    if (e.key === "Enter") {
      e.preventDefault();
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && run && run.kind === "quiz") { answer(true); return; }
      if (e.shiftKey && run && run.kind === "quiz" && quiz.voice) { sayWord(run.qs[run.i].spoken); return; }
      key("\n");
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === "Backspace") { e.preventDefault(); key("\b"); return; }
    if (Array.from(e.key).length === 1) { e.preventDefault(); key(e.key); }
  });
  /* A phone's keyboard sends its keys here. */
  el.input.addEventListener("beforeinput", (e) => {
    if (!active) return;
    if (e.inputType === "deleteContentBackward") key("\b");
    else if (e.inputType === "insertLineBreak" || e.inputType === "insertParagraph") key("\n");
    else if (typeof e.data === "string") for (const c of Array.from(e.data)) key(c);
    e.preventDefault();
  });
  el.box.addEventListener("pointerdown", () => setTimeout(focus, 0));
  for (const b of [el.pass, el.again, el.end]) b.addEventListener("pointerdown", (e) => e.preventDefault());
  el.pass.addEventListener("click", () => { answer(true); focus(); });
  el.again.addEventListener("click", () => { if (run && !run.ended && run.kind === "quiz") sayWord(run.qs[run.i].spoken); focus(); });
  el.end.addEventListener("click", () => { if (run && !run.ended) finish("end"); });
  document.addEventListener("keydown", (e) => {
    if (!active || !run || run.ended || el.area.hidden || e.defaultPrevented) return;
    const a = document.activeElement;
    if (a && a !== document.body) return;
    if (e.ctrlKey || e.metaKey || e.altKey || Array.from(e.key).length !== 1) return;
    e.preventDefault();
    focus();
    key(e.key);
  });
  /* Leaving the page: the voice stops, as everywhere. */
  window.addEventListener("pagehide", () => { if (speaker) speaker.stop(); });

  return {
    get active() { return active; },
    get running() { return !!(active && run && !run.ended && (run.answers ? run.answers.length || run.cur : run.log.length)); },
    /* Start a run: { mode, pick, length }. */
    start(c) {
      const q = quizOf(c && c.mode);
      if (!q) return false;
      quiz = q;
      choice = c;
      active = true;
      root.setAttribute("data-quiz", q.id);
      arm();
      return true;
    },
    restart() { if (active) arm(); },
    end() { if (active && run && !run.ended) finish("end"); },
    focus,
    stop() {
      if (!active) return;
      active = false;
      putAway();
      token++;
      clearInterval(ticker);
      if (speaker) speaker.stop();
      if (run) run.ended = true;
      run = null;
      el.area.hidden = true;
      el.answers.innerHTML = "";
      root.removeAttribute("data-quiz");
    },
    /* For the gate: the run as it stands. */
    get _run() { return run; },
  };
}
