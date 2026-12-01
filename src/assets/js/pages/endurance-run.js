/* Endurance mode (plans/endurance.md, phase 1; release 25, 13 November
   2026): long runs, with splits like a runner's, saved as they go so a
   closed tab or a reload goes on where it stopped.

   A run is a timed test or zen with ?endurance=1 in the address, opened
   from /endurance/: 5 minutes to 24 hours, or until you stop (zen). This
   file does the rest; pages/practice-boot.js calls it at the run's start
   and end.

   BREAKS  The owner's decision of 13 November 2026: people typing for
           many hours must be able to stop for food, sleep and a wash, as
           long as they need. So a pause of any length is fine, paused
           time never counts in any number, a run saved in this browser
           waits seven days to be resumed, and no break keeps a run from
           setting a record. The card says how many breaks there were and
           how long they lasted, and every hour of typing a quiet line
           says a break is welcome.

   SPLITS  Every minute of typing (paused time left out), the minute's
           speed and accuracy, from the engine's own counters. A quiet
           line under the text gives the last one and whether it was
           faster or slower than the one before.
   SAVING  Every five seconds the run's numbers so far, its splits, its
           longest pause and the next 2,000 characters of its text go to
           this browser (localStorage, tt:endurance). Opening the same
           run again within a day offers Resume: the run goes on with the
           time it had left, from the same character, and its card and
           record count the whole run.
   AWAKE   The screen is kept on while the run goes (Screen Wake Lock,
           where the browser has it), and a hidden tab pauses the run.
   RECORDS The best speed of each length (profile.enduranceBests, "t:1800"
           for 30 minutes), set by a run typed to its end, breaks and all.
   READING Release 33 (plans/boards.md, E1 to E6): the card shows the
           fatigue and the minutes as bars, and opens the run in full on
           a page of its own (/long-run/, pages/long-run.js). The
           keys that tired are read here as the run goes, from the
           keystroke log, and kept with the run with its breaks
           (engine/endurance-analysis.js).
   TRAINING Release 40 (plans/boards.md, P1 and P3): a timed run with
           ?train=intervals or ?train=tempo is an interval or tempo run
           (engine/endurance-training.js). Its target speed is the
           average of the recent timed runs, as the pace cursor's
           "average" reads it, taken when the page opens. The pace
           cursor moves at each block's speed (api.pace, which
           pages/practice-boot.js gives the PaceCaret, shown whatever
           the pace cursor's setting), and the line under the text
           names the block, its time left and its pace in place of the
           minute's split. The run is an endurance run of its length in
           every other way: saved, resumed and recorded the same. */

import { negativeSplit, keyClock, feedKeys, tiredKeys, fatigueOf, fatigueWords, barsOf } from "../engine/endurance-analysis.js";
export { negativeSplit };
import { icon } from "../util/icons.js";
import { trainKind, blocksOf, phaseAt, phaseLine, paceCharsAt } from "../engine/endurance-training.js";
import { paceTargetWpm } from "../engine/pace-caret.js";
import { runWpm, resultWpm, keepChars } from "../util/run-speed.js";

/* The lengths a run may have, in seconds. 15 minutes is the stamina
   plan's third step (release 40, P2; engine/endurance-training.js); the
   page lists the rest. */
export const LENGTHS = [300, 600, 900, 1200, 1800, 2700, 3600, 7200, 14400, 28800, 43200, 86400];
export const SPLIT_MS = 60 * 1000;
/* A gate may shorten the minute (scripts/check-endurance.mjs), so a split
   is seen in seconds; nothing on the site sets it. */
const splitMs = () => (typeof window !== "undefined" && Number(window.__gtSplitMs) > 0 ? Number(window.__gtSplitMs) : SPLIT_MS);
const KEY = "tt:endurance";
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const SAVE_EVERY_MS = 5000;
const REST_CHARS = 2000;

/* "1 h 5 min", "12 min": a span of time, for the breaks. */
export function spanName(ms) {
  const m = Math.round(ms / 60000);
  if (m < 1) return "under a minute";
  const h = Math.floor(m / 60);
  return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`;
}
/* "Typed for 30 min, with 1 break of 4 min, which does not count." */
export function typedLine(o) {
  const n = Number(o && o.breaks) || 0;
  return `Typed for ${spanName(Number(o && o.typedMs) || 0)}${n ? `, with ${n} ${n === 1 ? "break" : "breaks"} of ${spanName(Number(o.breakMs) || 0)}${n === 1 ? ", which does not count" : " in all, which do not count"}` : ""}.`;
}
/* "30 minutes", "2 hours". */
export function lengthName(secs) {
  if (!secs) return "until you stop";
  if (secs >= 3600 && secs % 3600 === 0) return `${secs / 3600} ${secs === 3600 ? "hour" : "hours"}`;
  return `${Math.round(secs / 60)} minutes`;
}
export const bestKey = (secs) => `t:${secs}`;

/* Splits from a list of counter snapshots, each { ms, correct, ok, keys }
   at the end of a minute: [{ wpm, acc }]. Pure, for the gate. `correct`
   is the characters that stand credited (speed's count, release 241),
   `ok` the correct keystrokes (accuracy's); a snapshot from before
   release 241 has no `ok`, and its `correct` serves for both. */
const okOf = (c) => (Number.isFinite(c.ok) ? c.ok : c.correct || 0);
export function splitOf(prev, cur) {
  const ms = cur.ms - prev.ms;
  const correct = Math.max(0, cur.correct - prev.correct);
  const ok = okOf(cur) - okOf(prev);
  const keys = cur.keys - prev.keys;
  return { wpm: ms > 0 ? Math.round(((correct / 5) / (ms / 60000)) * 10) / 10 : 0, acc: keys > 0 ? Math.round((ok / keys) * 1000) / 10 : 100 };
}
/* A finished part and what came before it, as one run. */
export function combine(base, part) {
  const ms = (base.ms || 0) + (part.ms || 0);
  const correct = (base.correct || 0) + (part.correct || 0);
  const ok = okOf(base) + okOf(part);
  const keys = (base.keys || 0) + (part.keys || 0);
  return {
    ms, correct, ok, keys, errors: (base.errors || 0) + (part.errors || 0),
    wpm: ms > 0 ? (correct / 5) / (ms / 60000) : 0,
    raw: ms > 0 ? (keys / 5) / (ms / 60000) : 0,
    accuracy: keys > 0 ? (ok / keys) * 100 : 0,
  };
}

const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && v.v === 1 ? v : null; } catch { return null; } };
const write = (v) => { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch {} };

export function createEndurance({ params, state, restart, updateActive, getActive, speedText, speedValue, esc }) {
  const on = params.get("endurance") === "1" && (state.mode === "time" || state.mode === "zen");
  const api = { active: on };
  if (!on) {
    api.takeResumeText = () => null;
    api.begin = () => {};
    api.finish = () => null;
    api.cardHtml = () => "";
    api.train = "";
    api.pace = () => null;
    return api;
  }
  if (state.mode === "time") state.duration = LENGTHS.includes(state.duration) ? state.duration : 1800;
  const total = state.mode === "time" ? state.duration : 0;
  document.documentElement.setAttribute("data-endurance", "");
  /* An interval or tempo run (P3): its kind, its blocks, from the target
     speed of the recent timed runs. */
  const train = state.mode === "time" ? trainKind(params.get("train")) : "";
  const blocks = train ? blocksOf(train, total * 1000, paceTargetWpm(getActive() || {}, { paceCaret: "average" }, "time")) : [];

  let base = null;            // what a resumed run had typed before
  let resumeText = null;
  let engine = null;
  let tick = null;
  let lock = null;
  let marks = [];             // counter snapshots at each minute
  let splits = [];
  let breaks = 0;             // pauses and closed tabs, all told
  let breakMs = 0;            // their time, which never counts
  let pausedAt = 0;           // the pause going on now, by the engine's clock
  let hoursSaid = 0;          // the hourly notes given
  let lastSave = 0;
  let clock = keyClock();     // the keys' times, first and last minutes
  let kIdx = 0;               // how far into the keystroke log it has read
  let kBase = 0;              // the typing time before this part

  const note = () => document.getElementById("tt-endurance-note");
  const say = (t) => { const el = note(); if (el) el.textContent = t; };

  /* The saved run, when it is this one (the same length and mode) and
     less than a day old. */
  const saved = read();
  if (saved && saved.mode === state.mode && saved.total === total && (saved.train || "") === train && Date.now() - saved.at < KEEP_MS && saved.ms > 0) {
    const bar = document.createElement("div");
    bar.className = "endurance-resume";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "A run to resume");
    const mins = Math.floor(saved.ms / 60000);
    bar.innerHTML = `<p>Your ${esc(lengthName(total))} run stopped after ${mins} ${mins === 1 ? "minute" : "minutes"} of typing.</p><button type="button" class="btn btn--primary btn--small" data-end="resume">Resume</button> <button type="button" class="btn btn--small" data-end="over">Start over</button>`;
    document.body.appendChild(bar);
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("[data-end]");
      if (!b) return;
      bar.remove();
      if (b.dataset.end === "resume") {
        base = { ms: saved.ms, correct: saved.correct, ...(Number.isFinite(saved.ok) ? { ok: saved.ok } : {}), keys: saved.keys, errors: saved.errors };
        splits = Array.isArray(saved.splits) ? saved.splits.slice() : [];
        /* The time away, from the last save to now, is a break too. */
        breaks = (saved.breaks || 0) + 1;
        breakMs = (saved.breakMs || 0) + Math.max(0, Date.now() - saved.at);
        hoursSaid = Math.floor(saved.ms / HOUR_MS);
        clock = keyClock(saved.kc);
        kBase = clock.pos;
        resumeText = typeof saved.rest === "string" && saved.rest ? saved.rest : null;
        if (state.mode === "time") state.duration = Math.max(5, Math.round((total * 1000 - saved.ms) / 1000));
        say(`Resumed at minute ${Math.floor(saved.ms / 60000) + 1}.`);
      } else {
        write(null);
      }
      restart();
    });
  }

  function counters(eng) {
    const now = eng.now();
    const at = eng._pauseAt || now;
    const ms = eng.running && eng.startTs ? Math.max(0, at - eng.startTs) : 0;
    return { ms, correct: eng.correctChars || 0, ok: Math.max(0, (eng.correctKeys || 0) - (eng.autoCorrect || 0)), keys: eng.totalKeystrokes || 0, errors: eng.errors || 0 };
  }
  function save(c) {
    const b = base || { ms: 0, correct: 0, keys: 0, errors: 0 };
    const t = Array.isArray(engine.targetArr) ? engine.targetArr.slice(engine.cursor, engine.cursor + REST_CHARS).join("") : "";
    write({ v: 1, mode: state.mode, total, ...(train ? { train } : {}), lang: state.language, at: Date.now(), ms: b.ms + c.ms, correct: b.correct + c.correct, ok: okOf(b) + okOf(c), keys: b.keys + c.keys, errors: b.errors + c.errors, splits, breaks, breakMs: breakMs + (pausedAt ? engine.now() - pausedAt : 0), rest: t.replace(/^\s+/, ""), kc: clock });
  }
  const readKeys = () => { if (engine) kIdx = feedKeys(clock, engine.keylog, kIdx, splitMs()); };
  function step() {
    if (!engine || !engine.running) return;
    readKeys();
    /* A pause begun, or ended: count it, and its time. */
    if (engine._pauseAt && !pausedAt) { pausedAt = engine._pauseAt; breaks++; }
    if (!engine._pauseAt && pausedAt) { breakMs += Math.max(0, engine.now() - pausedAt); pausedAt = 0; }
    const c = counters(engine);
    const prev = marks[marks.length - 1] || { ms: 0, correct: 0, keys: 0 };
    if (c.ms - prev.ms >= splitMs()) {
      const s = splitOf(prev, c);
      splits.push(s);
      marks.push(c);
      const before = splits[splits.length - 2];
      const n = splits.length;
      lastSave = Date.now();
      save(c);
      if (!train) say(`Minute ${n}: ${speedText(s.wpm)} at ${s.acc}%${before ? (s.wpm > before.wpm ? ", faster than the minute before" : s.wpm < before.wpm ? ", slower than the minute before" : ", the same as the minute before") : ""}.`);
    }
    /* Every hour of typing, a quiet word that a break is welcome. */
    if (Math.floor(c.ms / HOUR_MS) > hoursSaid) {
      hoursSaid = Math.floor(c.ms / HOUR_MS);
      say(`${hoursSaid} ${hoursSaid === 1 ? "hour" : "hours"} of typing. Take a break whenever you like: Pause, or close the page, and the run waits.`);
    }
    /* A training run: the block, its time left and its pace, each
       second, counted over the whole run (a resumed part goes on). */
    if (train) say(phaseLine(phaseAt(blocks, (base ? base.ms : 0) + c.ms), speedText));
    if (Date.now() - lastSave >= SAVE_EVERY_MS) { lastSave = Date.now(); save(c); }
  }
  const awake = async () => { try { if (navigator.wakeLock && !lock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } } catch { lock = null; } };
  const sleep = () => { try { if (lock) lock.release(); } catch {} lock = null; };
  document.addEventListener("visibilitychange", () => {
    if (!engine || !engine.running) return;
    if (document.hidden) {
      if (!engine._pauseAt && typeof window.ttPause === "function") window.ttPause();
      save(counters(engine));
    } else awake();
  });

  api.train = train;
  /* The pace cursor of a training run, or null: its first speed, and
     where it is after so many ms of this part of the run, counted from
     where a resumed run stood. */
  api.pace = () => {
    if (!train || !blocks.length) return null;
    const from = base ? base.ms : 0;
    const at = phaseAt(blocks, from);
    const start = paceCharsAt(blocks, from);
    return { wpm: (at || blocks[0]).wpm, charsAt: (ms) => paceCharsAt(blocks, from + ms) - start };
  };
  /* Before the first key, the line says the first block. */
  if (train) say(phaseLine(phaseAt(blocks, 0), speedText));

  api.takeResumeText = () => { const t = resumeText; resumeText = null; return t; };
  api.begin = (eng) => {
    engine = eng;
    marks = [{ ms: 0, correct: 0, keys: 0 }];
    kIdx = 0;
    if (base) clock.pos = kBase; else clock = keyClock();
    lastSave = Date.now();
    clearInterval(tick);
    tick = setInterval(step, 1000);
    awake();
  };
  /* The run's end: the whole run's numbers into `result`, the record,
     and what the card shows. */
  api.finish = (result, stopped) => {
    clearInterval(tick);
    sleep();
    readKeys();
    const part = { ms: Number(result.ms) || 0, correct: Number(result.correctChars) || 0, ok: Math.max(0, (Number(result.correctKeys) || 0) - (Number(engine && engine.autoCorrect) || 0)), keys: Number(result.chars) || 0, errors: Number(result.errors) || 0 };
    /* The last minute, when at least half of one was typed. */
    const last = marks[marks.length - 1] || { ms: 0, correct: 0, keys: 0 };
    let partial = false;
    if (part.ms - last.ms >= splitMs() / 2) {
      splits.push(splitOf(last, { ms: part.ms, correct: part.correct, ok: part.ok, keys: part.keys }));
      partial = part.ms - last.ms < splitMs();
    }
    if (base) {
      const all = combine(base, part);
      Object.assign(result, { ms: all.ms, correctChars: all.correct, chars: all.keys, errors: all.errors, wpm: all.wpm, raw: all.raw, accuracy: all.accuracy });
      if (state.mode === "time") result.duration = total;
    }
    /* Every minute, so the recorder packs a run of more than four hours
       five or fifteen to a split rather than losing its later minutes
       (engine/endurance-analysis.js, packSplits); and whether the last
       is a part minute, which the best stretches leave out. */
    result.splits = splits.slice();
    if (partial) result.splitsPartial = true;
    const done = state.mode === "time" ? !stopped : true;
    if (pausedAt) { breakMs += Math.max(0, (engine ? engine.now() : 0) - pausedAt); pausedAt = 0; }
    /* What is kept with the run (E6): the keys that tired, and the
       breaks, for its page. */
    const tired = tiredKeys(clock, splits.length);
    result.enduranceRun = { tk: tired ? tired.keys : [], tw: tired ? tired.w : 0, b: breaks, bm: Math.round(breakMs) };
    const counts = state.mode === "time" && done && !result.suspect;
    let best = null, prevBest = null;
    if (counts) {
      const k = bestKey(total);
      updateActive((p) => {
        p.enduranceBests = p.enduranceBests && typeof p.enduranceBests === "object" ? p.enduranceBests : {};
        prevBest = p.enduranceBests[k] || null;
        /* Decided on the exact speeds, with the run's characters kept
           beside the tenth, so the endurance marks judge the exact
           speed (release 277; util/run-speed.js). */
        if (!prevBest || resultWpm(result) > runWpm(prevBest)) {
          best = keepChars({ wpm: Math.round(result.wpm * 10) / 10, acc: Math.round(result.accuracy * 10) / 10, at: new Date().toISOString() }, { wpm: resultWpm(result), ms: result.ms });
          p.enduranceBests[k] = best;
        }
        return p;
      });
    }
    write(null);
    base = null;
    const out = { splits: splits.slice(), negative: negativeSplit(splits), counts, best, prevBest, total, typedMs: Number(result.ms) || 0, breaks, breakMs, stopped: state.mode === "time" && stopped };
    splits = [];
    breaks = 0; breakMs = 0; hoursSaid = 0;
    clock = keyClock(); kBase = 0; kIdx = 0;
    return out;
  };
  /* The card (E1, E2, E5): fatigue as one figure, the minutes as bars,
     the record, and a row that opens the run in full. A run that was
     not kept (no room in the browser) keeps its minutes on the card. */
  api.cardHtml = (o, id) => {
    if (!o) return "";
    const f = fatigueWords(fatigueOf(o.splits, o.typedMs, splitMs()), speedValue, speedText);
    const hero = f ? `<p class="endurance-hero"><span class="endurance-hero__label">${esc(f.label)}</span><span class="endurance-hero__value">${esc(f.value)}</span><span class="endurance-hero__line">${esc(f.line)}</span></p>` : "";
    const b = barsOf(o.splits);
    const top = Math.max(1, ...b.bars.map((x) => x.wpm));
    const bars = b.bars.map((x) => `<span class="endurance-bars__bar" style="--h:${(x.wpm / top).toFixed(3)}"></span>`).join("");
    let rec = "";
    if (o.best) rec = `New endurance best for ${lengthName(o.total)}: ${speedText(o.best.wpm)}.`;
    else if (o.counts && o.prevBest) rec = `Your endurance best for ${lengthName(o.total)} is ${speedText(o.prevBest.wpm)}.`;
    else if (o.stopped) rec = "Ended before its time, so it sets no endurance record.";
    const note = (t) => (t ? `<p class="results__note">${esc(t)}</p>` : "");
    let rest;
    if (id) {
      rest = `<div class="glist results__endurance-open"><div class="glist__rows"><a class="glist__row" id="tt-endurance-open" href="/long-run/?id=${encodeURIComponent(id)}"><span class="glist__label">This run in full</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></a></div></div>`;
    } else {
      const rows = o.splits.map((s, i) => `<tr><th scope="row">${i + 1}</th><td class="r">${esc(speedText(s.wpm))}</td><td class="r">${s.acc}%</td></tr>`).join("");
      rest = note(typedLine(o)) + (o.splits.length ? `<details class="results__letters-more"><summary>Each minute</summary><table class="letters-table"><caption class="sr-only">Speed and accuracy of each minute</caption><thead><tr><th scope="col">Minute</th><th scope="col" class="r">Speed</th><th scope="col" class="r">Accuracy</th></tr></thead><tbody>${rows}</tbody></table></details>` : "");
    }
    return `<section class="results__endurance" id="tt-endurance-card" aria-labelledby="tt-endurance-title">
      <h3 class="results__letters-title" id="tt-endurance-title">Endurance, ${esc(lengthName(o.total))}</h3>
      ${hero}
      ${b.width > 1 ? note(`Each bar is ${b.width} minutes.`) : ""}
      ${b.bars.length ? `<div class="endurance-bars" aria-hidden="true">${bars}</div>` : ""}
      ${note(rec)}
      ${rest}
    </section>`;
  };
  return api;
}
