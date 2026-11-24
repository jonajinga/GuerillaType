/* /endless/: the endless runs (src/endless.njk; plans/boards.md,
   "Endless runs"; sequences/sequences.js holds what each run is and its
   rules).

   PICK   /endless/ lists every run; each row shows your best on this
          device, under stop on error.
   RUN    /endless/?seq=pi (and &rule=death for sudden death). The text
          is typed in one line that moves under a fixed cursor. Keys come
          through one text box, so a phone's keyboard opens for it. Each
          key goes to the rules (createRun) and into the run's log; a
          wrong one shows in the cursor's place until the right key or
          Backspace clears it. The digits load in chunks from
          /data/digits/, the next as the cursor nears the end of what is
          loaded.
   END    End, Escape or End the run; a minute with no key; or the last
          item of a sprint. The card's figures are the log played again
          on the rules (replaySeq), the very count the account service
          makes, so the card and the board agree.
   BEST   profile.sequenceBests, by seqBestKey: more items, then the
          faster; a sprint that must finish counts once finished. A best
          keeps its ghost: when it had typed each stretch of characters
          (paceOf).
   GHOST  Ghost of your best, on unless turned off here (preferences.
          seqGhost): the pace cursor (engine/pace-caret.js), fed where
          your best was at this moment of its run (paceCharsAt).
   BOARD  Accounts builds, signed in: the run's board (lb/seq-post.js). */

import {
  SEQUENCES, sequenceOf, createStream, createRun, replaySeq, readSeqLog, IDLE_MS, LOAD_AHEAD,
  ruleOf, boardOf, seqBestKey, bestRank, speedOf, paceOf, paceCharsAt,
} from "../sequences/sequences.js";
import { LAYOUTS } from "../engine/layouts.js";
import { PaceCaret } from "../engine/pace-caret.js";
import { getActive, updateActive } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { timeText, bestText, nounOf } from "../sequences/seq-text.js";

const $ = (id) => document.getElementById(id);
const root = $("endless");
const params = new URLSearchParams(location.search);
const seq = sequenceOf(params.get("seq"));
const profile = () => getActive() || {};
const bests = () => { const b = profile().sequenceBests; return b && typeof b === "object" ? b : {}; };
const layoutId = () => { const l = profile().layout; return LAYOUTS[l] ? l : "qwerty"; };
const num = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");

/* ------------------------------------------------------------ PICK */
function pick() {
  root.dataset.view = "pick";
  for (const el of document.querySelectorAll("[data-endless-best]")) {
    const s = sequenceOf(el.dataset.endlessBest);
    if (s) el.textContent = bestText(s, bests()[seqBestKey(s.id, "stop", layoutId())]);
  }
}

/* ------------------------------------------------------------- RUN */
const el = {
  title: $("endless-run-title"), rule: $("endless-rule"), ghost: $("endless-ghost"), input: $("endless-input"),
  tape: $("endless-tape"), done: $("endless-done"), cursor: $("endless-cursor"), ahead: $("endless-ahead"),
  status: $("endless-status"), noun: $("endless-live-noun"), items: $("endless-live-items"), time: $("endless-live-time"),
  errors: $("endless-live-errors"), end: $("endless-end"), card: $("endless-card"), cardTitle: $("endless-card-title"),
  figs: $("endless-figs"), best: $("endless-best"), board: $("endless-board"), again: $("endless-again"),
  box: $("endless-box"), actions: $("endless-actions"), live: $("endless-live"), setup: $("endless-setup"),
};
const SHOW = 32;
const accounts = () => !!document.querySelector('meta[name="gt-api"]');

let rule = ruleOf(params.get("rule"));
let stream = null, run = null, log = null, first = null, prevT = 0, times = [];
let idle = null, tick = null, ghost = null, ticket = null, loading = null, ended = false;
const chunks = new Map();

function loadChunk(constant, n) {
  const name = `${constant}-${String(n).padStart(2, "0")}`;
  if (!chunks.has(name)) {
    const p = fetch(`/data/digits/${name}.json`, { cache: "default" }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
    p.catch(() => chunks.delete(name));
    chunks.set(name, p);
  }
  return chunks.get(name);
}
/* The next chunk, once the cursor is near the end of what is loaded. */
function more() {
  if (!seq.digits || loading || stream.complete) return;
  if (stream.loaded - run.state.pos > LOAD_AHEAD) return;
  const n = Math.round(stream.loaded / 10000);
  loading = loadChunk(seq.digits, n).then((c) => { if (c && c.from === stream.loaded) stream.more(c.digits); })
    .catch(() => { say("The next digits did not load. Check your connection; the run waits for them."); })
    .finally(() => { loading = null; paint(); });
}

function say(t) { if (el.status.textContent !== t) el.status.textContent = t; }

function paint() {
  const st = run.state;
  const text = stream.text;
  el.done.textContent = text.slice(Math.max(0, st.pos - SHOW), st.pos);
  const next = stream.charAt(st.pos);
  el.cursor.classList.toggle("is-wrong", st.held !== null);
  el.cursor.textContent = st.held !== null ? (st.held === " " ? "␣" : st.held) : seq.shown || ended ? next : "";
  el.ahead.textContent = seq.shown ? text.slice(st.pos + 1, st.pos + 1 + SHOW) : "";
  const r = run.result();
  el.items.textContent = num(r.items);
  el.errors.textContent = num(st.errors);
}
function clock() {
  if (first === null || ended) return;
  el.time.textContent = timeText(performance.now() - first).replace(" seconds", " s");
}

/* The ghost: the pace cursor of the practice page, told where each
   character sits on this one line (it reads a renderer's cache of
   positions), and where the best was at this moment. */
function ghostFor(best) {
  if (!best || !best.pace || !el.ghost.checked) return null;
  const engine = { running: false, startTs: 0, finished: false, fpsLimit: 0, _pauseAt: 0, now: () => performance.now(), renderer: null };
  const cell = () => {
    const w = el.cursor.getBoundingClientRect().width || 10;
    return { x: el.cursor.offsetLeft, y: el.cursor.offsetTop, w };
  };
  let c = cell();
  const pos = new Proxy({}, {
    get(_, k) {
      const n = Number(k);
      if (!Number.isInteger(n)) return undefined;
      const i = Math.floor(n / 4), part = n % 4;
      return part === 0 ? c.x + (i - run.state.pos) * c.w : part === 1 ? c.y : part === 2 ? c.w : 0;
    },
  });
  engine.renderer = { container: el.tape, chars: { length: 1e9 }, _pos: pos, _posCount: 1e9, _dirty: false, scrollPx: 0 };
  const g = new PaceCaret(engine, 40, "line", (ms) => paceCharsAt(best.pace, ms));
  g.begin = (t) => { c = cell(); engine.startTs = t; engine.running = true; };
  g.measure = () => { c = cell(); };
  g.stop = () => { engine.finished = true; };
  return g;
}

function arm() {
  ended = false;
  const rows = LAYOUTS[layoutId()] || LAYOUTS.qwerty;
  stream = createStream(seq, { rows, total: Infinity });
  run = createRun(stream, { death: rule === "death" });
  log = { t: [], k: "" };
  first = null; prevT = 0; times = [];
  clearTimeout(idle); clearInterval(tick);
  if (ghost) ghost.destroy();
  ghost = ghostFor(bests()[seqBestKey(seq.id, rule, layoutId())]);
  el.card.hidden = true;
  el.box.hidden = el.actions.hidden = el.live.hidden = el.setup.hidden = false;
  el.time.textContent = "0.0 s";
  el.noun.textContent = seq.noun[1][0].toUpperCase() + seq.noun[1].slice(1);
  el.input.value = "";
  say(seq.shown ? "Start typing when you are ready." : "Start typing when you are ready. Nothing ahead is shown.");
  if (seq.digits) {
    stream.ensure();
    loading = loadChunk(seq.digits, 0).then((c) => {
      stream = createStream(seq, { digits: c.digits, total: c.total, rows });
      run = createRun(stream, { death: rule === "death" });
    }).catch(() => say("The digits did not load. Check your connection and reload the page.")).finally(() => { loading = null; paint(); });
  }
  const board = boardOf(seq.id, rule, layoutId());
  ticket = accounts() && board ? import("../lb/seq-post.js").then((m) => m.startSeqRun(board)).catch(() => null) : null;
  paint();
  el.input.focus({ preventScroll: true });
}

function key(k) {
  if (ended || !run || (seq.digits && !stream.loaded)) return;
  const now = performance.now();
  if (first === null) {
    first = now;
    if (ghost) ghost.begin(now);
    tick = setInterval(clock, 250);
  }
  const t = Math.round(now - first);
  const res = run.key(k, t);
  if (res.blocked) return;
  log.t.push(t - prevT); log.k += k; prevT = t;
  if (res.right) times.push(t);
  clearTimeout(idle);
  idle = setTimeout(() => finish("idle"), IDLE_MS);
  if (res.wrong && !res.done) say(seq.shown ? `Wrong key. Type ${stream.charAt(run.state.pos) === " " ? "a space" : stream.charAt(run.state.pos)}, or press Backspace.` : "Wrong key. Type the right one, or press Backspace.");
  else if (res.cleared) say("Cleared. Type the next one.");
  else if (res.right) say("");
  paint();
  more();
  if (res.done) finish(run.state.endedBy);
}

function finish(why) {
  if (ended || !run) return;
  if (first === null) { if (why !== "idle") arm(); return; }
  run.end(why);
  ended = true;
  clearTimeout(idle); clearInterval(tick);
  if (ghost) ghost.stop();
  paint();
  const digits = seq.digits ? stream.text.slice(seq.lead.length) : "";
  const r = replaySeq({ seq: seq.id, rule, events: readSeqLog(log), digits, rows: LAYOUTS[layoutId()] || LAYOUTS.qwerty });
  card(r, run.state);
}

function card(r, st) {
  const sp = speedOf(r);
  const unit = speedUnit();
  const must = seq.sprint && !seq.partial;
  const figs = [];
  if (must && r.finished) figs.push(["Finished", `all ${num(r.items)} ${nounOf(seq, r.items)}`]);
  else figs.push(["Reached", `${num(r.items)} ${nounOf(seq, r.items)}${seq.sprint ? ` of ${num(stream.itemCount())}` : ""}`]);
  figs.push(["Time", timeText(r.ms)]);
  figs.push(["Speed", r.ms > 0 ? speedText(sp.wpm, unit) : "None yet"]);
  if (seq.digits && r.ms > 0) figs.push(["Digits a minute", num(sp.ipm)]);
  figs.push(["Corrections", num(rule === "death" ? 0 : r.errors)]);
  el.figs.replaceChildren(...figs.map(([k, v]) => { const d = document.createElement("div"); const dt = document.createElement("dt"); dt.textContent = k; const dd = document.createElement("dd"); dd.textContent = v; d.append(dt, dd); return d; }));
  el.cardTitle.textContent = r.endedBy === "wrong"
    ? `Sudden death: ${st.wrongKey === " " ? "a space" : `"${st.wrongKey}"`} where ${stream.charAt(st.pos) === " " ? "a space" : `"${stream.charAt(st.pos)}"`} was next`
    : r.endedBy === "idle" ? "A minute with no key ended the run" : r.finished ? "Finished" : "The run";

  /* The best. */
  const key = seqBestKey(seq.id, rule, layoutId());
  const counts = r.chars > 0 && (!must || r.finished);
  let best = null, prev = bests()[key] || null;
  if (counts && (!prev || bestRank(r.items, r.ms) > (Number(prev.rank) || -Infinity))) {
    best = { items: r.items, ms: r.ms, chars: r.chars, errors: r.errors, finished: r.finished, rank: bestRank(r.items, r.ms), pace: paceOf(times), at: new Date().toISOString() };
    updateActive((p) => { p.sequenceBests = p.sequenceBests && typeof p.sequenceBests === "object" ? p.sequenceBests : {}; p.sequenceBests[key] = best; return p; });
  }
  const name = rule === "death" ? `${seq.name}, sudden death` : seq.name;
  el.best.textContent = best ? (prev ? `A new best for ${name}: ${bestText(seq, best)}, past ${bestText(seq, prev)}.` : `Your first best for ${name}: ${bestText(seq, best)}.`)
    : must && !r.finished ? `Finish it to set a best.` : prev ? `Your best for ${name}: ${bestText(seq, prev)}.` : "";
  if (best && prev) import("../fx/best-fireworks.js").then((fx) => fx.celebrateBest({ prefs: profile().preferences || null })).catch(() => {});

  el.box.hidden = el.actions.hidden = el.setup.hidden = el.live.hidden = true;
  el.card.hidden = false;
  el.cardTitle.focus({ preventScroll: true });
  const board = boardOf(seq.id, rule, layoutId());
  if (ticket && board) {
    import("../lb/seq-post.js").then((m) => m.postSeqRun(el.board, ticket, {
      board, log, claimed: { items: r.items, ms: r.ms }, counts: counts && r.chars >= 10,
      notCounted: must && !r.finished ? "Not posted: only a finished run goes on this board." : "Not posted: a run needs 10 right keys or more.",
    }, profile().preferences || null)).catch(() => {});
  } else el.board.hidden = true;
}

function boot() {
  if (!seq) { pick(); return; }
  root.dataset.view = "run";
  document.title = `${seq.name}: Endless runs | GuerillaType`;
  el.title.textContent = seq.name;
  el.rule.value = rule;
  el.ghost.checked = (profile().preferences || {}).seqGhost !== false;
  el.input.setAttribute("inputmode", seq.digits ? "decimal" : "text");
  el.rule.addEventListener("change", () => {
    rule = ruleOf(el.rule.value);
    const q = new URLSearchParams(location.search);
    if (rule === "death") q.set("rule", "death"); else q.delete("rule");
    try { history.replaceState(history.state, "", `${location.pathname}?${q}`); } catch {}
    arm();
  });
  el.ghost.addEventListener("change", () => {
    const on = el.ghost.checked;
    updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.seqGhost = on; return p; });
    if (first === null) arm();
  });
  el.input.addEventListener("keydown", (e) => {
    if (e.key === "End" || e.key === "Escape") { e.preventDefault(); finish("end"); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === "Backspace") { e.preventDefault(); key("\b"); return; }
    if (Array.from(e.key).length === 1) { e.preventDefault(); key(e.key); }
  });
  /* A phone's keyboard sends its keys here. */
  el.input.addEventListener("beforeinput", (e) => {
    if (e.inputType === "deleteContentBackward") key("\b");
    else if (typeof e.data === "string") for (const ch of Array.from(e.data)) key(ch);
    e.preventDefault();
  });
  el.box.addEventListener("pointerdown", () => setTimeout(() => el.input.focus({ preventScroll: true }), 0));
  el.end.addEventListener("click", () => finish("end"));
  el.again.addEventListener("click", () => arm());
  window.addEventListener("resize", () => { if (ghost) ghost.measure(); });
  arm();
}

boot();
