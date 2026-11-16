/* A crowd of ghosts on the practice page (release 59; the rules are in
   engine/crowd.js, which says where the runs come from).

   Loaded by practice-boot.js only on the daily text, with Ghosts on
   the daily text on, so no other run downloads any of this.

   Each ghost is an earlier run played through the real engine, headless
   (share/replay.js, the same options and delivery the replay player and
   the ghost on /r/ use), once, before it is drawn: what is kept is when
   its typist first reached each place in the text. While the run goes,
   a frame reads the time the run has been going (the engine's own
   clock, pauses held, as the pace cursor reads it) and puts each faint
   cursor at the furthest place its typist had reached by then: one
   transform on one element each, from the renderer's position cache,
   never forcing a layout (engine/pace-caret.js says why). With reduced
   motion a ghost steps a word at a time (59.5).

   A ghost is never an input: the engine never reads it, the recorder
   never sees it, and nothing about it is saved. Its element is hidden
   from screen readers and holds no text; the line under the text says
   what the faint cursors are, until this browser has finished one run
   with them (59.4). */

import {
  CROWD_NOTE, SEEN_KEY, DEVICE_MAX, dayOfText, dailyLang, pickCrowd, ghost, sameRun,
  boardRuns, boardGhost, placeAt, wordStep,
} from "../engine/crowd.js";
import { recentAverage } from "../engine/pace-caret.js";
import { list as listReplays, get as getReplay, textHash } from "../engine/replay-store.js";
import { decodeLog, fromBase64Url, prefsFromMask } from "../share/codec.js";
import { HeadlessRun, deliverEvent } from "../share/replay.js";

const decode = (log) => decodeLog(fromBase64Url(log)).entries;
const pause = () => new Promise((r) => setTimeout(r, 0));

/* One run, played once: when its typist first reached each place, its
   speed as the engine measures it, and whether it reached the end. */
export function track(g, text, model) {
  const run = new HeadlessRun({ entries: g.entries, text, prefs: g.prefs, model });
  const n = run.text.length;
  const reach = new Array(n + 1).fill(Infinity);
  reach[0] = 0;
  let best = 0;
  try {
    for (let k = 0; k < run.events.length && !run.finished; k++) {
      run.clock = run.times[k];
      deliverEvent(run, k);
      const c = Math.min(n, run.cursor);
      while (best < c) { best++; reach[best] = run.times[k]; }
    }
    const res = run.runToEnd();
    return { reach, wpm: res ? Number(res.wpm) || 0 : 0, whole: !!res && !run.stoppedEarly && best >= n };
  } finally {
    run.destroy();
  }
}

/* What has been played already, for Restart and Next on the same text:
   a run of this browser by its id, a run of the board by its replay's
   address. */
const played = new Map();
/* The board's list, asked once a day for each visit. */
const boards = new Map();

/* This browser's own earlier runs of the text, newest first, each with
   its speed: only runs that reached the end. */
async function deviceGhosts(text, model) {
  const hash = textHash(text);
  const rows = (await listReplays()).filter((r) => r && r.textHash === hash).slice(0, DEVICE_MAX);
  const out = [];
  for (const row of rows) {
    const key = `device:${row.id}:${hash}`;
    if (!played.has(key)) {
      const rec = await getReplay(row.id);
      let t = null;
      if (rec && Array.isArray(rec.keylog) && rec.keylog.length && rec.textHash === hash) {
        const g = ghost({ from: "device", wpm: 0, entries: rec.keylog, prefs: prefsFromMask(rec.prefs) });
        const tr = track(g, text, model);
        t = tr.whole && tr.wpm > 0 ? { ghost: { ...g, wpm: Math.round(tr.wpm * 100) / 100 }, reach: tr.reach } : null;
        await pause();
      }
      played.set(key, t);
    }
    const t = played.get(key);
    if (t) out.push(t);
  }
  return out;
}

/* startCrowd({ engine, board, text, profile, current })
   -> the crowd on screen, or null: not the daily text, no run near the
      typist's speed, or the run already over. `current()` says the run
      it was asked for is still the one on the page. */
export async function startCrowd({ engine, board, text, profile, current = () => true, win = window } = {}) {
  const t = Array.isArray(text) ? text.join(" ") : String(text || "");
  const day = dayOfText(board, t);
  if (!day || !engine || !engine.renderer) return null;
  const model = { mode: "words", lang: `${dailyLang(board)}-1k` };
  const avg = recentAverage(profile, "words", 10);
  const you = avg ? avg.wpm : null;

  const mine = await deviceGhosts(t, model);
  const bkey = `${board}|${day}`;
  if (!boards.has(bkey)) boards.set(bkey, boardRuns(board, day, { win }));
  const theirs = await boards.get(bkey);
  const chosen = pickCrowd([...mine.map((m) => ({ ...m, wpm: m.ghost.wpm })), ...theirs], you);

  const tracks = [];
  for (const c of chosen) {
    if (c.ghost) { tracks.push(c); continue; }
    const key = `board:${c.proof}`;
    if (!played.has(key)) {
      const g = await boardGhost(c, { board, day, text: t, decode }, { win });
      let tr = null;
      if (g && !mine.some((m) => sameRun(m.ghost, g))) {
        const x = track(g, t, model);
        tr = x.whole ? { ghost: g, reach: x.reach } : null;
        await pause();
      }
      played.set(key, tr);
    }
    if (played.get(key)) tracks.push(played.get(key));
  }
  if (!tracks.length || !current() || engine.finished) return null;
  return new CrowdCursors(engine, tracks, { text: t, win });
}

function reducedMotion(win) {
  try { return !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch { return false; }
}
function seen(win) {
  try { return win.localStorage.getItem(SEEN_KEY) === "1"; } catch { return false; }
}

export class CrowdCursors {
  constructor(engine, tracks, { text, win = window } = {}) {
    this.engine = engine;
    this.renderer = engine.renderer;
    this.text = text;
    this.win = win;
    this.stepped = reducedMotion(win);
    this.doc = this.renderer.container.ownerDocument || document;
    this.shown = false;
    this.note = this.doc.getElementById("tt-crowd-note");
    this.noteOn = !!this.note && !seen(win);
    this.items = tracks.map((tr) => {
      const el = this.doc.createElement("span");
      el.className = "tt-crowd-ghost";
      el.setAttribute("aria-hidden", "true");
      el.dataset.from = tr.ghost.from;
      this.renderer.container.appendChild(el);
      return { el, reach: tr.reach, wpm: tr.ghost.wpm, from: tr.ghost.from, at: 0, on: false };
    });
    this._loop = this._loop.bind(this);
    this._handle = requestAnimationFrame(this._loop);
  }

  /* For the gate: each ghost's source, speed and place. */
  state() {
    return this.items.map((g) => ({ from: g.from, wpm: g.wpm, index: g.at, on: g.on }));
  }

  _hideAll() {
    for (const g of this.items) if (g.on) { g.on = false; g.el.removeAttribute("data-on"); }
  }

  _loop() {
    const e = this.engine, r = this.renderer;
    if (!e || !r || e.finished) {
      this._handle = null;
      this._hideAll();
      /* A run finished with ghosts: the line has been read. */
      if (e && e.finished && this.shown) {
        try { this.win.localStorage.setItem(SEEN_KEY, "1"); } catch {}
      }
      return;
    }
    this._handle = requestAnimationFrame(this._loop);
    if (e.fpsLimit) {
      const now = e.now();
      if (this._drawnAt && now - this._drawnAt < 1000 / e.fpsLimit - 1) return;
      this._drawnAt = now;
    }
    if (!r._pos || !e.running || !e.startTs) { this._hideAll(); return; }
    const n = r.chars.length;
    if (!n || r._dirty) return;
    const t = (e._pauseAt || e.now()) - e.startTs;
    for (const g of this.items) {
      let p = Math.min(placeAt(g.reach, t), n);
      if (this.stepped) p = wordStep(this.text, p);
      const i = Math.min(p, n - 1);
      if (i >= r._posCount) continue;
      const k = i * 4;
      const x = r._pos[k] + (p >= n ? r._pos[k + 2] : 0);
      const y = r._pos[k + 1];
      let left = (r._innerOffX || 0) + x;
      let top = (r._innerOffY || 0) + y;
      if (r.container.classList.contains("tt-text--tape")) left -= (r._tapeShift || 0);
      else top -= (r.scrollPx || 0);
      g.el.style.transform = `translate(${left}px, ${top}px)`;
      g.at = p;
      if (!g.on) { g.on = true; g.el.setAttribute("data-on", "true"); }
    }
    if (!this.shown) {
      this.shown = true;
      if (this.noteOn) { this.note.textContent = CROWD_NOTE; this.note.hidden = false; }
    }
  }

  destroy() {
    if (this._handle) cancelAnimationFrame(this._handle);
    this._handle = null;
    for (const g of this.items) if (g.el.parentNode) g.el.parentNode.removeChild(g.el);
    this.items = [];
    if (this.note) this.note.hidden = true;
    this.engine = null;
    this.renderer = null;
  }
}

export default { startCrowd, CrowdCursors };
