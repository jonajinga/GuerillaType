/* Endurance mode (plans/endurance.md, phase 1; release 25, 13 November
   2026): long runs, with splits like a runner's, saved as they go so a
   closed tab or a reload goes on where it stopped.

   A run is a timed test or zen with ?endurance=1 in the address, opened
   from /endurance/: 5, 10, 20, 30, 45 or 60 minutes, 2 hours, or until
   you stop (zen). This file does the rest; pages/practice-boot.js calls
   it at the run's start and end.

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
           for 30 minutes), set only by a run typed to its end with no
           single pause over two minutes (the owner's choice, 13 November
           2026). Paused time never counts in any number. */

export const LENGTHS = [300, 600, 1200, 1800, 2700, 3600, 7200];
export const MAX_PAUSE_MS = 2 * 60 * 1000;
export const SPLIT_MS = 60 * 1000;
/* A gate may shorten the minute (scripts/check-endurance.mjs), so a split
   is seen in seconds; nothing on the site sets it. */
const splitMs = () => (typeof window !== "undefined" && Number(window.__gtSplitMs) > 0 ? Number(window.__gtSplitMs) : SPLIT_MS);
const KEY = "tt:endurance";
const KEEP_MS = 24 * 60 * 60 * 1000;
const SAVE_EVERY_MS = 5000;
const REST_CHARS = 2000;

/* "30 minutes", "2 hours". */
export function lengthName(secs) {
  if (!secs) return "until you stop";
  if (secs >= 3600 && secs % 3600 === 0) return `${secs / 3600} ${secs === 3600 ? "hour" : "hours"}`;
  return `${Math.round(secs / 60)} minutes`;
}
export const bestKey = (secs) => `t:${secs}`;

/* Splits from a list of counter snapshots, each { ms, correct, keys }
   at the end of a minute: [{ wpm, acc }]. Pure, for the gate. */
export function splitOf(prev, cur) {
  const ms = cur.ms - prev.ms;
  const correct = cur.correct - prev.correct;
  const keys = cur.keys - prev.keys;
  return { wpm: ms > 0 ? Math.round(((correct / 5) / (ms / 60000)) * 10) / 10 : 0, acc: keys > 0 ? Math.round((correct / keys) * 1000) / 10 : 100 };
}
/* Second half faster than the first: a negative split. */
export function negativeSplit(splits) {
  if (!Array.isArray(splits) || splits.length < 2) return false;
  const h = Math.floor(splits.length / 2);
  const avg = (a) => a.reduce((s, x) => s + x.wpm, 0) / a.length;
  return avg(splits.slice(splits.length - h)) > avg(splits.slice(0, h));
}
/* A finished part and what came before it, as one run. */
export function combine(base, part) {
  const ms = (base.ms || 0) + (part.ms || 0);
  const correct = (base.correct || 0) + (part.correct || 0);
  const keys = (base.keys || 0) + (part.keys || 0);
  return {
    ms, correct, keys, errors: (base.errors || 0) + (part.errors || 0),
    wpm: ms > 0 ? (correct / 5) / (ms / 60000) : 0,
    raw: ms > 0 ? (keys / 5) / (ms / 60000) : 0,
    accuracy: keys > 0 ? (correct / keys) * 100 : 0,
  };
}

const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && v.v === 1 ? v : null; } catch { return null; } };
const write = (v) => { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch {} };

export function createEndurance({ params, state, restart, updateActive, getActive, speedText, esc }) {
  const on = params.get("endurance") === "1" && (state.mode === "time" || state.mode === "zen");
  const api = { active: on };
  if (!on) {
    api.takeResumeText = () => null;
    api.begin = () => {};
    api.finish = () => null;
    api.cardHtml = () => "";
    return api;
  }
  if (state.mode === "time") state.duration = LENGTHS.includes(state.duration) ? state.duration : 1800;
  const total = state.mode === "time" ? state.duration : 0;
  document.documentElement.setAttribute("data-endurance", "");

  let base = null;            // what a resumed run had typed before
  let resumeText = null;
  let engine = null;
  let tick = null;
  let lock = null;
  let marks = [];             // counter snapshots at each minute
  let splits = [];
  let maxPause = 0;
  let lastSave = 0;

  const note = () => document.getElementById("tt-endurance-note");
  const say = (t) => { const el = note(); if (el) el.textContent = t; };

  /* The saved run, when it is this one (the same length and mode) and
     less than a day old. */
  const saved = read();
  if (saved && saved.mode === state.mode && saved.total === total && Date.now() - saved.at < KEEP_MS && saved.ms > 0) {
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
        base = { ms: saved.ms, correct: saved.correct, keys: saved.keys, errors: saved.errors };
        splits = Array.isArray(saved.splits) ? saved.splits.slice() : [];
        maxPause = saved.maxPause || 0;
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
    return { ms, correct: eng.correctChars || 0, keys: eng.totalKeystrokes || 0, errors: eng.errors || 0 };
  }
  function save(c) {
    const b = base || { ms: 0, correct: 0, keys: 0, errors: 0 };
    const t = Array.isArray(engine.targetArr) ? engine.targetArr.slice(engine.cursor, engine.cursor + REST_CHARS).join("") : "";
    write({ v: 1, mode: state.mode, total, lang: state.language, at: Date.now(), ms: b.ms + c.ms, correct: b.correct + c.correct, keys: b.keys + c.keys, errors: b.errors + c.errors, splits, maxPause, rest: t.replace(/^\s+/, "") });
  }
  function step() {
    if (!engine || !engine.running) return;
    if (engine._pauseAt) maxPause = Math.max(maxPause, engine.now() - engine._pauseAt);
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
      say(`Minute ${n}: ${speedText(s.wpm)} at ${s.acc}%${before ? (s.wpm > before.wpm ? ", faster than the minute before" : s.wpm < before.wpm ? ", slower than the minute before" : ", the same as the minute before") : ""}.`);
    }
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

  api.takeResumeText = () => { const t = resumeText; resumeText = null; return t; };
  api.begin = (eng) => {
    engine = eng;
    marks = [{ ms: 0, correct: 0, keys: 0 }];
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
    const part = { ms: Number(result.ms) || 0, correct: Number(result.correctChars) || 0, keys: Number(result.chars) || 0, errors: Number(result.errors) || 0 };
    /* The last minute, when at least half of one was typed. */
    const last = marks[marks.length - 1] || { ms: 0, correct: 0, keys: 0 };
    if (part.ms - last.ms >= splitMs() / 2) splits.push(splitOf(last, { ms: part.ms, correct: part.correct, keys: part.keys }));
    if (base) {
      const all = combine(base, part);
      Object.assign(result, { ms: all.ms, correctChars: all.correct, chars: all.keys, errors: all.errors, wpm: all.wpm, raw: all.raw, accuracy: all.accuracy });
      if (state.mode === "time") result.duration = total;
    }
    result.splits = splits.slice(0, 240);
    const done = state.mode === "time" ? !stopped : true;
    const counts = state.mode === "time" && done && maxPause <= MAX_PAUSE_MS && !result.suspect;
    let best = null, prevBest = null;
    if (counts) {
      const k = bestKey(total);
      updateActive((p) => {
        p.enduranceBests = p.enduranceBests && typeof p.enduranceBests === "object" ? p.enduranceBests : {};
        prevBest = p.enduranceBests[k] || null;
        if (!prevBest || result.wpm > (Number(prevBest.wpm) || 0)) {
          best = { wpm: Math.round(result.wpm * 10) / 10, acc: Math.round(result.accuracy * 10) / 10, at: new Date().toISOString() };
          p.enduranceBests[k] = best;
        }
        return p;
      });
    }
    write(null);
    base = null;
    const out = { splits: splits.slice(), negative: negativeSplit(splits), counts, best, prevBest, total, longPause: maxPause > MAX_PAUSE_MS, stopped: state.mode === "time" && stopped };
    splits = [];
    maxPause = 0;
    return out;
  };
  api.cardHtml = (o) => {
    if (!o) return "";
    const rows = o.splits.map((s, i) => `<tr><th scope="row">${i + 1}</th><td class="r">${esc(speedText(s.wpm))}</td><td class="r">${s.acc}%</td></tr>`).join("");
    const top = Math.max(1, ...o.splits.map((s) => s.wpm));
    const bars = o.splits.map((s) => `<span class="endurance-bars__bar" style="--h:${(s.wpm / top).toFixed(3)}"></span>`).join("");
    let rec = "";
    if (o.best) rec = `New endurance best for ${lengthName(o.total)}: ${speedText(o.best.wpm)}.`;
    else if (o.counts && o.prevBest) rec = `Your endurance best for ${lengthName(o.total)} is ${speedText(o.prevBest.wpm)}.`;
    else if (o.longPause) rec = "A pause in this run was over two minutes, so it sets no endurance record.";
    else if (o.stopped) rec = "Ended before its time, so it sets no endurance record.";
    const lines = [o.splits.length >= 2 ? (o.negative ? "Your second half was faster than your first: a negative split." : "Your second half was not faster than your first.") : "", rec].filter(Boolean).map((t) => `<p class="results__note">${esc(t)}</p>`).join("");
    return `<section class="results__endurance" id="tt-endurance-card" aria-labelledby="tt-endurance-title">
      <h3 class="results__letters-title" id="tt-endurance-title">Endurance, ${esc(lengthName(o.total))}</h3>
      ${lines}
      ${o.splits.length ? `<div class="endurance-bars" aria-hidden="true">${bars}</div><details class="results__letters-more"><summary>Each minute</summary><table class="letters-table"><caption class="sr-only">Speed and accuracy of each minute</caption><thead><tr><th scope="col">Minute</th><th scope="col" class="r">Speed</th><th scope="col" class="r">Accuracy</th></tr></thead><tbody>${rows}</tbody></table></details>` : ""}
    </section>`;
  };
  return api;
}
