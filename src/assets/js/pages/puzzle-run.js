/* The modes on /modes/ (release 114 on; puzzles/kinds.js), on the
   practice page: /practice/?mode=proverb and the rest. pages/
   practice-boot.js calls this file for the run's text, as a run starts,
   after each key, and at the end, as it calls the dictation's.

   TEXT    A mode's text is one round (puzzles/kinds.js): a proverb, a
           riddle's answer, a few numbers written out. ?pz=<id> opens one
           by its id; otherwise one is drawn, never the one just typed.
   PROMPT  A mode that hides its text shows a prompt over it (the riddle,
           the numbers in digits), in a box the input is described by,
           so a screen reader reads it. The text stays hidden as a
           dictation's does (practice.css, html[data-puzzle-hide]): a
           right letter shows as it is typed, a wrong one as a mark with
           no letter, and no key hint shows the next key.
   SHOW    Ctrl+Enter (or the button) shows the word the cursor is in.
           The card counts the words shown, and a run with one shown
           sets no best.
   BEST    profile.puzzleBests, by kinds.js bestKey: the fastest run of
           a mode typed to its end with nothing shown, under the same
           rules. The card says when a run sets one.
   CARD    What the mode reveals (a riddle in full, the word a proverb is
           filed under), and where the text is from.
   MATH    Mental math (puzzles/math.js) shows one problem at a time and
           may run against the clock (timeLimit, which the page hands the
           engine). Its card counts the problems right, and its best is
           the most right a minute, not a speed.
   NUMPAD  Number pad (puzzles/numpad.js) shows its figures one a line,
           in columns, and Enter ends each. Its card gives keystrokes per
           hour beside the speed, and its best is the most KPH. */

import { KINDS, kindOf, isPuzzleMode, bestKey, pickOne, PUZZLE_ID, proverbRound, riddleRound, pdRound, recipeRound, recipeChapter } from "../puzzles/kinds.js";
import { PD_TEXTS, textShard } from "../puzzles/pd-texts.js";
import { getActive, updateActive } from "../profiles.js";
import { bestChipHtml } from "../util/best-chip.js";
import { numbersRound, NUMBER_CHOICES, seeded } from "../puzzles/numbers.js";
import { blankSaid } from "../puzzles/blank.js";
import { morseRound, MORSE_CHOICES, SPEEDS, HOW, saidCode, schedule, scheduleMs } from "../puzzles/morse.js";
import { mathRound, choicesFromParams, maxAnswerLength, scoreRun, perMinute, timeWords, choicesSaid } from "../puzzles/math.js";
import { numpadRound, choicesFromParams as padChoicesFromParams, kph, choicesSaid as padSaid } from "../puzzles/numpad.js";

/* Kinds whose results card adds nothing but a shown-words note. */
const QUIET_CARD = new Set(["proverb", "riddle", "recipe"]);

const files = new Map();
function load(url) {
  if (!files.has(url)) {
    const p = fetch(url, { cache: "default" }).then((r) => {
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => files.delete(url));
    files.set(url, p);
  }
  return files.get(url);
}

/* A letter or a myth (release 262; puzzles/pd-texts.js): the one the
   address names, else one of every id at random, never the one just
   typed; its record from the one file that holds it. An address that
   names a part of a myth, as myths were cut until release 392, goes to
   the whole myth at that part's place (engine/myth-moved.js). */
async function pdText(kind, pinned, last) {
  const set = PD_TEXTS[kind];
  const meta = await load(`/data/${set.dir}/meta.json`);
  const ids = (meta && meta.ids) || [];
  if (kind === "myth") {
    const moves = await import("../engine/myth-moved.js");
    /* An old part's address (release 392, each myth whole): the whole
       myth, from where the part began. */
    if (pinned && !ids.includes(pinned)) {
      const w = await moves.wholeAt(pinned);
      if (w) {
        const q = new URLSearchParams(location.search);
        q.set("pz", w.id);
        if (w.at > 0) q.set("at", String(w.at)); else q.delete("at");
        location.replace(`/practice/?${q}`);
        return new Promise(() => {});
      }
    }
    /* What was kept against a part moves to the whole first, so a place
       saved in a part is the place this run starts from. */
    await moves.moveMythParts();
  }
  const id = pinned && ids.includes(pinned) ? pinned : (pickOne(ids.map((x) => ({ id: x })), last) || {}).id;
  if (!id) return null;
  const file = await load(`/data/${set.dir}/${textShard(kind, id)}.json`);
  const r = file && Object.prototype.hasOwnProperty.call(file, id) ? file[id] : null;
  const source = kind === "myth" ? meta.source : ((meta && meta.sources) || []).find((x) => r && x.id === r.source);
  return pdRound(kind, id, r, source);
}

/* Each mode's round: { id, text, reveal: [lines], source, items?,
   choice? }. `pinned` is the id the address names, or "". */
const ROUNDS = {
  correspondence: ({ pinned, last }) => pdText("correspondence", pinned, last),
  myth: ({ pinned, last }) => pdText("myth", pinned, last),
  async proverb({ pinned, last }) {
    const all = await load(KINDS.proverb.data);
    const list = (all && all.proverbs) || [];
    const item = (pinned && list.find((x) => x.id === pinned)) || pickOne(list, last);
    return proverbRound(item, all && all.source);
  },
  async riddle({ pinned, last }) {
    const all = await load(KINDS.riddle.data);
    const list = (all && all.riddles) || [];
    const item = (pinned && list.find((x) => x.id === pinned)) || pickOne(list, last);
    const src = item && ((all && all.sources) || []).find((x) => x.id === item.source);
    return riddleRound(item, src || null);
  },
  /* A recipe (release 263): the one ?pz= names, from its chapter's file;
     else one at random from the chapter ?chapter= names, or from the
     whole book, each chapter drawn as often as it has recipes. */
  async recipe({ pinned, last, params }) {
    const index = await load(KINDS.recipe.data);
    const chapters = (index && index.chapters) || [];
    if (!chapters.length) return null;
    const want = Number(params.get("chapter"));
    let ch = chapters.find((c) => c.n === recipeChapter(pinned)) || chapters.find((c) => c.n === want);
    if (!ch) {
      let k = Math.random() * chapters.reduce((n, c) => n + c.count, 0);
      ch = chapters.find((c) => (k -= c.count) < 0) || chapters[chapters.length - 1];
    }
    const file = await load(`${KINDS.recipe.dir}${ch.n}.json`);
    const list = (file && file.recipes) || [];
    const item = (pinned && list.find((x) => x.id === pinned)) || pickOne(list, last);
    const src = index.source || null;
    return recipeRound(item, ch, src ? { title: src.title, by: src.by, printed: src.printed, url: src.url, host: src.host, rights: src.rights } : null);
  },
  /* Five numbers, years or dates, drawn from a seed: ?pz=<seed> draws
     the same five again. */
  async numbers({ pinned, params }) {
    const choice = NUMBER_CHOICES.includes(params.get("numbers")) ? params.get("numbers") : "mixed";
    const seed = pinned && /^\d{1,10}$/.test(pinned) ? Number(pinned) >>> 0 : Math.floor(Math.random() * 4294967295) + 1;
    const r = numbersRound(choice, seed);
    return { ...r, title: "Numbers and dates", reveal: r.items.map((it) => `${it.shown}: ${it.words}.`) };
  },
  /* Mental math: problems from a seed, by the choices in the address
     (puzzles/math.js); ?pz=<seed> draws the same problems again. */
  async math({ pinned, params }) {
    const seed = pinned && /^\d{1,10}$/.test(pinned) ? Number(pinned) >>> 0 : Math.floor(Math.random() * 4294967295) + 1;
    const r = mathRound(choicesFromParams(params), seed);
    return { ...r, title: "Mental math", reveal: [] };
  },
  /* Number pad: figures from a seed, by the choices in the address
     (puzzles/numpad.js); ?pz=<seed> draws the same figures again. The
     text is a list of lines, typed as paragraphs. */
  async numpad({ pinned, params }) {
    const seed = pinned && /^\d{1,10}$/.test(pinned) ? Number(pinned) >>> 0 : Math.floor(Math.random() * 4294967295) + 1;
    const r = numpadRound(padChoicesFromParams(params), seed);
    return { ...r, title: "Number pad", reveal: [] };
  },
  /* A sentence from the quotes with one word blank (puzzles/blank.js). */
  async blank({ pinned, last }) {
    const list = await load(KINDS.blank.data);
    const row = (pinned && (list || []).find((x) => x.id === pinned)) || pickOne(list, last);
    if (!row) return null;
    const word = Array.from(row.text).slice(row.b[0], row.b[1]).join("");
    return {
      id: row.id, text: row.text, blank: row.b,
      promptText: blankSaid(row),
      reveal: [`The missing word: ${word}.`],
      source: { title: row.source || "", by: row.author || "", printed: row.year ? String(row.year) : "", rights: "Like every quote here, in the public domain." },
    };
  },
  /* Five common words (English 1k, which the word filter has passed) or
     eight letters, in Morse code, seen, heard or both, at a speed. */
  async morse({ pinned, params }) {
    const choice = MORSE_CHOICES.includes(params.get("morse")) ? params.get("morse") : "words";
    const speed = SPEEDS.includes(Number(params.get("speed"))) ? Number(params.get("speed")) : 10;
    const how = HOW.includes(params.get("how")) ? params.get("how") : "see";
    const seed = pinned && /^\d{1,10}$/.test(pinned) ? Number(pinned) >>> 0 : Math.floor(Math.random() * 4294967295) + 1;
    const words = choice === "words" ? await load("/data/words/en-1k.json") : [];
    const r = morseRound(choice, Array.isArray(words) ? words : [], seeded(seed), seed);
    const sym = (code) => Array.from(code).map((s) => `<span class="morse-${s === "." ? "dot" : "dash"}"></span>`).join("");
    const seen = how !== "hear";
    const items = r.items.map((it, i) => ({
      ...it,
      shown: it.code.join(" "),
      said: seen ? it.code.map(saidCode).join(", ") : `word ${i + 1} of ${r.items.length}`,
      html: seen ? it.code.map((c) => `<span class="morse-letter">${sym(c)}</span>`).join("") : `<span class="morse-ear">${i + 1}</span>`,
    }));
    return {
      ...r, items, speed, how, sound: how !== "see",
      choice: `${choice}-${speed}-${how}`,
      title: "Morse code",
      reveal: items.map((it) => `${it.word}: ${it.code.join(" ")}`),
    };
  },
};

/* The words of a text, as [start, end) spans. */
export function wordSpans(text) {
  const t = Array.from(String(text || ""));
  const out = [];
  let s = -1;
  for (let i = 0; i <= t.length; i++) {
    const gap = i === t.length || /\s/.test(t[i]);
    if (!gap && s < 0) s = i;
    if (gap && s >= 0) { out.push([s, i]); s = -1; }
  }
  return out;
}

/* The prompt item the cursor is in: its index, or the last past the end. */
export function itemAt(items, cursor) {
  if (!Array.isArray(items) || !items.length) return -1;
  for (let i = 0; i < items.length; i++) if (cursor < items[i].end) return i;
  return items.length - 1;
}

export function createPuzzle({ params, state, blocked, esc, speed, onMissing, onShown, refuse }) {
  const root = document.documentElement;
  const el = (id) => document.getElementById(id);
  let engine = null, round = null, kind = null, ended = false;
  let shown = new Set(), told = [], current = -1;
  /* Mental math's slot: the one place typed, drawn with a line (release 184). */
  let slot = null, refusal = "";
  const lastIds = {};

  /* The line that says how to type an answer: for mental math, only for
     a person's first three runs, counted from the runs the profile
     already holds (a session of the mode "math"). No profile, no runs. */
  function startLineNow() {
    if (kind.id !== "math") return kind.startLine || "";
    let runs = 0;
    try { runs = ((getActive() || {}).sessions || []).filter((x) => x && x.mode === "math").length; } catch { runs = 0; }
    return runs < 3 ? kind.startLine || "" : "";
  }
  /* Number pad on a phone: the keyboard of figures (inputmode
     "decimal"), as an endless run of digits has. Not on an iPhone or an
     iPad, whose keyboard of figures has no Return key, so a figure
     could not be ended there; nor while the site's own keyboard is up
     (inputmode "none"). */
  const appleTouch = () => /iP(hone|ad|od)/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function padKeyboard(yes) {
    const inp = el("tt-input");
    if (!inp) return;
    const want = yes && !appleTouch() ? "decimal" : "text";
    /* Kept for engine/virtual-keyboard.js, which puts it back when the
       site's own keyboard closes. */
    if (want === "text") delete inp.dataset.inputmode; else inp.dataset.inputmode = want;
    inp.setAttribute("enterkeyhint", yes ? "next" : "done");
    if (inp.getAttribute("inputmode") !== "none") inp.setAttribute("inputmode", want);
  }
  const on = () => isPuzzleMode(state.mode) && !!round && !(blocked && blocked());
  /* While the text is hidden, a screen reader is kept out of it too. */
  const hideText = (yes) => { const t = el("tt-text"); if (!t) return; if (yes) t.setAttribute("aria-hidden", "true"); else t.removeAttribute("aria-hidden"); };
  const status = (t) => { const s = el("tt-puzzle-status"); if (s) s.textContent = t; };
  /* Said to a screen reader and not shown: mental math's next problem,
     which the prompt above already shows (the status line announces). */
  const statusSaid = (t) => { const s = el("tt-puzzle-status"); if (s) s.innerHTML = `<span class="visually-hidden">${esc(t)}</span>`; };

  function paintMarks() {
    if (!engine || !engine.renderer || !engine.renderer.chars) return;
    const chars = engine.renderer.chars;
    for (const [s, e] of told) for (let i = s; i < e; i++) { const c = chars[i]; if (c && c.el) c.el.classList.add("tt-char--told"); }
    /* An answer in mental math is one slot, not a line under each of its
       letters, so its length shows nothing (CSS, html[data-puzzle="math"]). */
    if (kind && kind.one) {
      const at = chars[Number(engine.cursor) || 0];
      const next = !ended && at && at.el && !at.el.classList.contains("tt-char--space") ? at.el : null;
      if (slot !== next) {
        if (slot) slot.classList.remove("tt-char--slot");
        if (next) next.classList.add("tt-char--slot");
        slot = next;
      }
    }
    if (round && round.blank) for (let i = round.blank[0]; i < round.blank[1]; i++) { const c = chars[i]; if (c && c.el) c.el.classList.toggle("tt-char--blank", !ended); }
  }
  function drawPrompt() {
    const box = el("tt-puzzle");
    if (!box) return;
    const items = round && round.items;
    const hides = !!(kind && kind.hides);
    const sr = !!(kind && kind.srPrompt);
    box.hidden = !hides && !sr;
    /* A blank's prompt is for a screen reader; its button is for all. */
    for (const id of ["tt-puzzle-label", "tt-puzzle-prompt"]) { const n = el(id); if (n) n.classList.toggle("sr-only", sr); }
    if (!hides && !sr) return;
    const pr = el("tt-puzzle-prompt");
    if (pr && kind.one) pr.textContent = "";
    else if (pr && round.promptText) pr.textContent = round.promptText;
    else if (pr) {
      pr.innerHTML = round.promptHtml || (items || []).map((it, i) => `<span class="tt-puzzle__item" data-i="${i}"${it.said ? ` aria-label="${esc(it.said)}" role="img"` : ""}>${it.html || esc(it.shown)}</span>`).join(" ");
    }
    const lab = el("tt-puzzle-label");
    if (lab) lab.textContent = round.promptLabel || kind.promptLabel || "";
  }
  function markItem() {
    const items = round && round.items;
    if (!items || !items.length || !engine) return;
    const i = ended ? -1 : itemAt(items, Number(engine.cursor) || 0);
    if (i === current) return;
    current = i;
    const pr = el("tt-puzzle-prompt");
    if (!pr) return;
    /* One at a time: the problem the cursor is in, and its number. */
    if (kind.one && i >= 0) {
      const it = items[i];
      pr.innerHTML = `<span class="tt-puzzle__item tt-puzzle__item--one" data-i="${i}" role="img" aria-label="${esc(it.said)}">${esc(it.shown)}</span>`;
      const lab = el("tt-puzzle-label");
      if (lab) lab.textContent = round.count ? `${kind.promptLabel} ${i + 1} of ${round.count}` : `${kind.promptLabel} ${i + 1}`;
    }
    pr.querySelectorAll(".tt-puzzle__item").forEach((n) => {
      const here = Number(n.dataset.i) === i;
      n.classList.toggle("is-current", here);
      if (here) n.setAttribute("aria-current", "true"); else n.removeAttribute("aria-current");
    });
    if (i > 0 && items.length > 1 && !round.sound) (kind.one ? statusSaid : status)(`Next: ${items[i].said || items[i].shown}`);
    if (i >= 0 && round.sound) play(i);
  }

  /* Morse heard (release 117): Web Audio tones, a 600 Hz sine, each
     tone eased in and out over 5 ms so it does not click. Only once the
     page has had a key or a tap, as a browser asks. */
  let audio = null, waitingKey = false, playing = null;
  const activated = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  function stopSound() { if (playing) { try { playing.stop(); } catch {} playing = null; } }
  function play(i) {
    const it = round && round.items && round.items[i];
    if (!it || !round.sound) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { status("This browser cannot play sound, so read the code instead."); return; }
    if (!activated()) { waitingKey = true; status("Press any key, or tap the text, to hear the first word."); return; }
    waitingKey = false;
    if (!ended) status(round.items.length > 1 ? "Type the letters of the word you hear." : "Type the letters you hear.");
    stopSound();
    audio = audio || new AC();
    if (audio.state === "suspended" && audio.resume) audio.resume();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.value = 600;
    gain.gain.value = 0;
    osc.connect(gain);
    gain.connect(audio.destination);
    let t = audio.currentTime + 0.05;
    for (const [on, off] of schedule(it.word, round.speed)) {
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.25, t + 0.005);
      gain.gain.setValueAtTime(0.25, t + on / 1000 - 0.005);
      gain.gain.linearRampToValueAtTime(0, t + on / 1000);
      t += (on + off) / 1000;
    }
    osc.start();
    osc.stop(t);
    playing = osc;
    window.__ttMorsePlayed = (window.__ttMorsePlayed || 0) + 1;
    return scheduleMs(schedule(it.word, round.speed));
  }

  /* Mental math's end: the problems right, and a best by problems
     right a minute for these choices. A run counts toward a best when
     it ran its course (every problem answered, or the clock ran out)
     with no answer shown. */
  function finishMath(result) {
    const len = engine.targetArr.length;
    const cursor = Number(result.endCursor != null ? result.endCursor : engine.cursor) || 0;
    const score = scoreRun(round, { endCursor: cursor, errored: result.erroredCursors || [], told });
    const ms = Number(result.ms) || 0;
    const ppm = perMinute(score.right, ms);
    const done = cursor >= len || (round.secs > 0 && !result.stopped);
    const counts = done && !shown.size && !result.suspect && score.answered > 0;
    const key = bestKey("math", round.choice, state._runRule);
    let best = null, prevBest = null;
    if (counts) {
      updateActive((p) => {
        p.puzzleBests = p.puzzleBests && typeof p.puzzleBests === "object" ? p.puzzleBests : {};
        prevBest = p.puzzleBests[key] || null;
        if (!prevBest || ppm > (Number(prevBest.ppm) || 0)) {
          best = { ppm, right: score.right, answered: score.answered, ms: Math.round(ms), wpm: Math.round(result.wpm * 100) / 100, acc: Math.round(result.accuracy * 10) / 10, at: new Date().toISOString() };
          p.puzzleBests[key] = best;
        }
        return p;
      });
    } else {
      const p = getActive() || {};
      prevBest = (p.puzzleBests || {})[key] || null;
    }
    result.puzzle = "math";
    return { kind: "math", round, done, shown: shown.size, counts, best, prevBest, wpm: result.wpm, math: { ...score, ms, ppm } };
  }
  /* Its card: the choices, the problems right, those missed (each with
     its answer, said in words to a screen reader), and the best. */
  function mathCard(o) {
    const m = o.math, r = o.round, n = m.answered;
    const one = (x) => String(Math.round((Number(x) || 0) * 10) / 10);
    const sayNum = (x) => (x < 0 ? `negative ${-x}` : String(x));
    const sum = (it) => `<span aria-hidden="true">${esc(it.shown)} = ${esc(it.typed)}</span><span class="sr-only">${esc(it.said)} is ${esc(sayNum(it.answer))}</span>`;
    const lines = [esc(`${choicesSaid(r.choices)}.`)];
    lines.push(n ? `<b class="results__fig">${esc(`${m.right} of ${n}`)}</b> ${esc(`${n === 1 ? "problem" : "problems"} right in ${timeWords(m.ms)}.`)}` : esc(`No problem answered in ${timeWords(m.ms)}.`));
    if (m.missed.length) {
      const few = m.missed.slice(0, 8).map(sum).join("; ");
      const more = m.missed.length > 8 ? esc(`; and ${m.missed.length - 8} more`) : "";
      lines.push(`Missed: ${few}${more}.`);
    }
    if (o.shown) lines.push(esc(`${o.shown} ${o.shown === 1 ? "answer was" : "answers were"} shown to you, so this run sets no best.`));
    if (o.best) lines.push(bestChipHtml(o.prevBest ? `A new best for these choices: ${one(o.best.ppm)} problems a minute, past ${one(o.prevBest.ppm)}.` : `Your first best for these choices: ${one(o.best.ppm)} problems a minute.`));
    else if (o.counts && o.prevBest) lines.push(bestChipHtml(`Your best for these choices: ${one(o.prevBest.ppm)} problems a minute.`));
    else if (!o.done) lines.push(esc(r.secs ? "Let the clock run out to set a best." : "Answer every problem to set a best."));
    return `<section class="results__puzzle" id="tt-puzzle-card" aria-labelledby="tt-puzzle-title" data-kind="math">
      <h3 class="results__letters-title" id="tt-puzzle-title">Mental math</h3>
      ${lines.map((t, i) => `<p class="results__note"${i === 0 ? ' id="tt-puzzle-reveal"' : ""}>${t}</p>`).join("")}
    </section>`;
  }

  /* Number pad's end: the figures entered, those with no wrong key,
     and keystrokes per hour, the right keys (digits, points and Enters)
     for each hour of typing. A run counts toward a best when it ran its
     course (every figure typed, or the clock ran out). */
  function finishPad(result) {
    const lines = Array.isArray(round.text) ? round.text : [];
    const cursor = Number(result.endCursor != null ? result.endCursor : engine.cursor) || 0;
    const errored = new Set(result.erroredCursors || []);
    let at = 0, entered = 0, clean = 0;
    for (const line of lines) {
      const end = at + Array.from(line).length;
      /* A figure is entered once its Enter is typed (or, for the last,
         its last digit). */
      const stop = end < engine.targetArr.length ? end + 1 : end;
      if (cursor < stop) break;
      entered++;
      let ok = true;
      for (let i = at; i < stop; i++) if (errored.has(i)) { ok = false; break; }
      if (ok) clean++;
      at = end + 1;
    }
    const ms = Number(result.ms) || 0;
    /* The right keys that stand in the text at the end (release 241:
       correctChars is net of every key taken back), less any cleared
       for free. */
    const keys = Math.max(0, (Number(result.correctChars) || 0) - (Number(result.autoChars) || 0));
    const rate = kph(keys, ms);
    const done = cursor >= engine.targetArr.length || (round.secs > 0 && !result.stopped);
    const counts = done && !result.suspect && entered > 0;
    const key = bestKey("numpad", round.choice, state._runRule);
    let best = null, prevBest = null;
    if (counts) {
      updateActive((p) => {
        p.puzzleBests = p.puzzleBests && typeof p.puzzleBests === "object" ? p.puzzleBests : {};
        prevBest = p.puzzleBests[key] || null;
        if (!prevBest || rate > (Number(prevBest.kph) || 0)) {
          best = { kph: rate, wpm: Math.round(result.wpm * 100) / 100, acc: Math.round(result.accuracy * 10) / 10, figures: entered, ms: Math.round(ms), at: new Date().toISOString() };
          p.puzzleBests[key] = best;
        }
        return p;
      });
    } else {
      const p = getActive() || {};
      prevBest = (p.puzzleBests || {})[key] || null;
    }
    result.puzzle = "numpad";
    result.kph = rate;
    return { kind: "numpad", round, done, shown: 0, counts, best, prevBest, wpm: result.wpm, pad: { entered, clean, keys, ms, kph: rate } };
  }
  function padCard(o) {
    const m = o.pad, r = o.round;
    const n = (x) => Math.round(Number(x) || 0).toLocaleString("en-US");
    const lines = [esc(`${padSaid(r.choices)}.`)];
    lines.push(esc(m.entered ? `${n(m.entered)} ${m.entered === 1 ? "figure" : "figures"} entered in ${timeWords(m.ms)}, ${n(m.clean)} of them with no wrong key.` : `No figure entered in ${timeWords(m.ms)}.`));
    if (o.best) lines.push(bestChipHtml(o.prevBest ? `A new best for these choices: ${n(o.best.kph)} KPH, past ${n(o.prevBest.kph)}.` : `Your first best for these choices: ${n(o.best.kph)} KPH.`));
    else if (o.counts && o.prevBest) lines.push(bestChipHtml(`Your best for these choices: ${n(o.prevBest.kph)} KPH.`));
    else if (!o.done) lines.push(esc(r.secs ? "Let the clock run out to set a best." : "Enter every figure to set a best."));
    lines.push(esc("KPH is keystrokes per hour: the digits, points and Enters you typed right, for each hour of typing, the measure many data-entry tests use."));
    return `<section class="results__puzzle" id="tt-puzzle-card" aria-labelledby="tt-puzzle-title" data-kind="numpad">
      <h3 class="results__letters-title" id="tt-puzzle-title">Number pad</h3>
      ${lines.map((t, i) => `<p class="results__note"${i === 0 ? ' id="tt-puzzle-reveal"' : ""}>${t}</p>`).join("")}
    </section>`;
  }

  /* A blank not yet typed or shown. */
  const blankOpen = () => on() && !ended && !!round.blank && !told.some(([s0]) => s0 === round.blank[0]) && (Number(engine && engine.cursor) || 0) < round.blank[1];
  const api = {
    owns: (mode) => isPuzzleMode(mode),
    get active() { return on(); },
    get kind() { return kind; },
    get round() { return round; },
    /* The text is hidden now: the page turns its key hints off. */
    get hiding() {
      if (!on() || ended) return false;
      if (kind.hides) return true;
      /* A blank: while the cursor is in it. */
      const b = round.blank, c = engine ? Number(engine.cursor) || 0 : -1;
      return !!b && c >= b[0] && c < b[1];
    },
    /* The text is kept from a screen reader, and the prompt read instead. */
    get shieldsText() { return on() && !ended && !!(kind.hides || kind.srPrompt); },
    /* Capitals do not count and punctuation is passed over. */
    get assists() { return on() && !!kind.assists; },
    get label() { return (kindOf(state.mode) || {}).label || "Practice"; },
    /* Why the run was refused, as the last text() said (release 184:
       mental math with no operation chosen), or "". */
    get refusal() { return refusal; },
    /* The seconds a run against the clock lasts, or 0 (mental math). */
    get timeLimit() { return on() && round.secs > 0 ? round.secs : 0; },
    /* The run's text: one round of the mode, or null when it could not
       be had (onMissing says why). */
    async text() {
      kind = kindOf(state.mode);
      round = null;
      refusal = "";
      if (!kind) return null;
      const why = refuse ? refuse(state.mode) : "";
      if (why) { refusal = why; if (onMissing) onMissing(why); return null; }
      const want = params.get("pz");
      const pinned = want && PUZZLE_ID.test(want) && want.length <= 90 ? want : "";
      try { round = await ROUNDS[kind.id]({ pinned, last: lastIds[kind.id], params, state }); } catch { round = null; }
      if (!round || !round.text) {
        round = null;
        if (onMissing) onMissing(`The ${kind.nouns} did not load. Check your connection and reload the page.`);
        return null;
      }
      lastIds[kind.id] = round.id;
      return round.text;
    },
    /* The address of another round of this mode, as the card's Next
       needs when this one was opened by its id. */
    freshUrl() {
      const q = new URLSearchParams();
      q.set("mode", state.mode);
      for (const k of (kind && kind.keep) || []) for (const v of params.getAll(k)) if (v) q.append(k, v);
      return `/practice/?${q}`;
    },
    get pinned() { return !!(round && params.get("pz") === round.id); },
    start(eng) {
      engine = eng;
      ended = false; shown = new Set(); told = []; current = -1; waitingKey = false; slot = null;
      stopSound();
      padKeyboard(on() && !!kind.enter);
      if (!on()) {
        root.removeAttribute("data-puzzle");
        root.removeAttribute("data-puzzle-hide");
        const box = el("tt-puzzle");
        if (box) box.hidden = true;
        hideText(false);
        return;
      }
      root.setAttribute("data-puzzle", kind.id);
      if (kind.hides) root.setAttribute("data-puzzle-hide", ""); else root.removeAttribute("data-puzzle-hide");
      hideText(kind.hides || kind.srPrompt);
      drawPrompt();
      /* Mental math's room for an answer is one width, the longest the
         choices can give (practice.css). */
      if (kind.id === "math") root.style.setProperty("--math-w", `${maxAnswerLength(round.choices)}ch`); else root.style.removeProperty("--math-w");
      status(kind.hides ? startLineNow() : "");
      /* A mode typed with Enter says so where the page says how to
         start, on a computer (Number pad). */
      if (kind.enter && engine && engine.opts && engine.opts.hintEl && engine.opts.hintEl.textContent) engine.setHint(kind.startLine);
      for (const id of ["tt-puzzle-show"]) {
        const b = el(id);
        if (!b) continue;
        b.disabled = !kind.hides && !round.blank;
        b.textContent = kind.showLabel || "Show the word";
      }
      const again = el("tt-puzzle-again");
      if (again) { again.hidden = !round.sound; again.disabled = !round.sound; }
      markItem();
      paintMarks();
    },
    step() {
      if (!on() || ended) return;
      paintMarks();
      markItem();
    },
    show() {
      if (!engine || !(api.hiding || blankOpen())) return;
      const cur = Number(engine.cursor) || 0;
      /* A blank's word, wherever the cursor is; else the word it is in. */
      const w = round.blank && !kind.hides ? round.blank : wordSpans(engine.targetArr.join("")).find(([, e]) => cur < e);
      if (!w) return;
      shown.add(w[0]);
      told.push(w);
      paintMarks();
      status(kind.id === "math" ? "The answer is shown. The card will count it." : "The word is shown. The card will count it.");
      /* A screen reader is told what was asked for: its line about the
         test names no word of a text that is the answer. */
      if (onShown) onShown(kind.id === "math" ? "answer" : "word", engine.targetArr.slice(w[0], w[1]).join(""));
    },
    /* The word the cursor is on, played again. */
    again() {
      if (!api.hiding || !round.sound || current < 0) return;
      play(current);
    },
    key(e) {
      if (e.repeat) return false;
      if (!api.hiding) {
        if (blankOpen() && e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) { api.show(); return true; }
        return false;
      }
      if (round.sound && e.key === "Enter" && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) { api.again(); return true; }
      /* The first key of a page that may not play yet starts the sound,
         and is not typed. */
      if (waitingKey && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { setTimeout(() => play(current), 0); return true; }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) { api.show(); return true; }
      return false;
    },
    /* The run's end: the text shows, and the best is kept. */
    finish(result) {
      if (!on() || !engine) return null;
      ended = true;
      stopSound();
      root.removeAttribute("data-puzzle-hide");
      hideText(false);
      status("");
      const b = el("tt-puzzle-show");
      if (b) b.disabled = true;
      markItem();
      paintMarks();
      if (!result) return null;
      if (kind.id === "math") return finishMath(result);
      if (kind.id === "numpad") return finishPad(result);
      const len = engine.targetArr.length;
      const done = (Number(engine.cursor) || 0) >= len;
      const counts = done && !shown.size && !result.suspect;
      const key = bestKey(kind.id, round.choice, state._runRule);
      let best = null, prevBest = null;
      if (counts) {
        updateActive((p) => {
          p.puzzleBests = p.puzzleBests && typeof p.puzzleBests === "object" ? p.puzzleBests : {};
          prevBest = p.puzzleBests[key] || null;
          if (!prevBest || result.wpm > (Number(prevBest.wpm) || 0)) {
            best = { wpm: Math.round(result.wpm * 100) / 100, acc: Math.round(result.accuracy * 10) / 10, at: new Date().toISOString() };
            p.puzzleBests[key] = best;
          }
          return p;
        });
      } else {
        const p = getActive() || {};
        prevBest = (p.puzzleBests || {})[key] || null;
      }
      /* A proverb, a riddle or a recipe typed to its end at 80% accuracy
         or better is marked typed on its list (release 215; /proverbs/,
         /riddles/; /recipes/ since release 263), as a poem or an idiom is
         (profile.corpusProgress). */
      if (done && !result.suspect && Number(result.accuracy) >= 80 && (kind.id === "proverb" || kind.id === "riddle" || kind.id === "recipe") && round.id) {
        updateActive((p) => {
          p.corpusProgress = p.corpusProgress || {};
          const bucket = p.corpusProgress[kind.id] = p.corpusProgress[kind.id] || {};
          bucket[round.id] = { wpm: result.wpm, acc: result.accuracy, at: new Date().toISOString() };
          return p;
        });
      }
      result.puzzle = kind.id;
      return { kind: kind.id, round, done, shown: shown.size, counts, best, prevBest, wpm: result.wpm };
    },
    cardHtml(o) {
      if (!o) return "";
      if (o.math) return mathCard(o);
      if (o.pad) return padCard(o);
      const k = KINDS[o.kind];
      const r = o.round;
      /* A proverb's, a riddle's and a recipe's card carry nothing of
         their own (the owner, December 12, 2026: "this bunch of text here
         shouldn't be there", then "remove the bulk text from riddles and
         recipes too"): no heading, no answer or chapter line, no best
         line, no credit, which each kind's own list keeps. Only a run
         that showed words says so. */
      if (QUIET_CARD.has(o.kind)) {
        return o.shown ? `<section class="results__puzzle" id="tt-puzzle-card" data-kind="${esc(o.kind)}"><p class="results__note">${esc(`${o.shown} ${o.shown === 1 ? "word was" : "words were"} shown to you, so this run sets no best.`)}</p></section>` : "";
      }
      const lines = [];
      if (r.verse) lines.push(`<span class="results__puzzle-verse">${esc(r.verse)}</span>`);
      if (r.revealHtml) lines.push(r.revealHtml);
      /* Numbers and dates: each figure and its words in two columns,
         the figure in bold (the owner, December 12, 2026: "not a wall of
         text"). The line's words, colon and stop are unchanged. */
      const pairs = o.kind === "numbers";
      for (const t of r.reveal || []) {
        const m = pairs ? /^(.+?): (.+)$/.exec(t) : null;
        /* Fill in the blank: the missing word in bold, the line's words unchanged. */
        const blank = o.kind === "blank" ? /^(The missing word: )(.+)(\.)$/.exec(t) : null;
        lines.push(m ? `<span class="results__pair"><b class="results__pair-k">${esc(m[1])}:</b> <span class="results__pair-v">${esc(m[2])}</span></span>`
          : blank ? `${esc(blank[1])}<b class="results__fig">${esc(blank[2])}</b>${esc(blank[3])}` : esc(t));
      }
      if (o.shown) lines.push(esc(`${o.shown} ${o.shown === 1 ? "word was" : "words were"} shown to you, so this run sets no best.`));
      if (o.best) lines.push(bestChipHtml(o.prevBest ? `A new best for ${k.nouns}: ${speed(o.best.wpm)}, past ${speed(o.prevBest.wpm)}.` : `Your first best for ${k.nouns}: ${speed(o.best.wpm)}.`));
      else if (o.counts && o.prevBest) lines.push(bestChipHtml(`Your best for ${k.nouns}: ${speed(o.prevBest.wpm)}.`));
      else if (!o.done) lines.push(esc(`Type the ${k.noun} to its end to set a best.`));
      const src = r.source;
      const credit = src && !src.title && src.by ? `By ${esc(src.by)}${src.printed ? `, ${esc(src.printed)}` : ""}.${src.rights ? ` ${esc(src.rights)}` : ""}` : src ? `From <cite class="work">${esc(src.title)}</cite>${src.by ? `, by ${esc(src.by)}` : ""}${src.printed ? `, ${esc(src.printed)}` : ""}${src.url ? `, <a href="${esc(src.url)}" rel="noopener">${esc(src.host || "its source")}</a>` : ""}.${src.rights ? ` ${esc(src.rights)}` : ""}` : "";
      return `<section class="results__puzzle" id="tt-puzzle-card" aria-labelledby="tt-puzzle-title" data-kind="${esc(o.kind)}">
      <h3 class="results__letters-title" id="tt-puzzle-title">${esc(r.title || k.label)}</h3>
      ${lines.map((t, i) => `<p class="results__note"${i === 0 ? ' id="tt-puzzle-reveal"' : ""}>${t}</p>`).join("")}
      ${credit ? `<p class="results__note results__puzzle-credit" id="tt-puzzle-credit">${credit}</p>` : ""}
    </section>`;
    },
  };

  const againBtn = el("tt-puzzle-again");
  if (againBtn) {
    againBtn.addEventListener("pointerdown", (e) => e.preventDefault());
    againBtn.addEventListener("click", () => api.again());
  }
  /* A tap lets the browser play, as a key does. */
  window.addEventListener("pointerdown", () => { if (waitingKey && api.hiding) setTimeout(() => { if (waitingKey) play(current); }, 0); }, true);
  const showBtn = el("tt-puzzle-show");
  if (showBtn) {
    showBtn.addEventListener("pointerdown", (e) => e.preventDefault());
    showBtn.addEventListener("click", () => api.show());
  }
  window.addEventListener("keydown", (e) => {
    if (api.key(e)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  return api;
}
