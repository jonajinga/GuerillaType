/* The endless runs in the typing test (release 182; art/more-modes/
   plan.md, decisions 1, 7 to 9, 12 and 13): /practice/?mode=pi and the
   rest (sequences/seq-modes.js). pages/practice-boot.js hands the
   typing area to this file while such a mode is chosen, and takes it
   back for any other; the engine's keystroke path never sees these
   runs. What each run is and its rules are sequences/sequences.js's,
   the same copy the account service replays.

   THE AREA  The text in the typing area's lines (shell/endless.njk),
             three at most: the line above the cursor's, typed; the
             cursor's, second; the line below it, to come. From memory
             shows only what was typed and the cursor. Digits are drawn
             in groups of ten; the gaps are drawn, not typed. Only these
             lines are in the page, so 100,000 digits never weigh on it.
   THE TEXT  Built as the cursor goes: a digit run loads its next
             10,000 places from /data/digits/ when the cursor is within
             LOAD_AHEAD of the end of what is loaded; a counting run
             builds its numbers as it goes.
   THE RULES Stop on error (a wrong key shows in the cursor's place and
             holds it until the right key or Backspace) or Sudden death
             (the first wrong key ends the run), from the test's rules.
             No length: Esc or End ends a run, as does a minute with no
             key, a wrong key under sudden death, and a sprint's finish.
             Tab starts it again.
   THE CARD  The test's results card, with the run's own headline:
             digits (or numbers, or a sprint's seconds), then the time,
             the speed and the corrections. The card's figures are the
             log played again on the rules (replaySeq), the very count
             the account service makes, so the card and the board agree.
   BEST      profile.sequenceBests, by seqBestKey, as before: more items,
             then the faster. A best keeps its ghost (paceOf).
   GHOST     Ghost of your best (preferences.seqGhost, on unless turned
             off in Options): the pace cursor of the test (engine/
             pace-caret.js), told where each character sits in these
             lines and where the best was at this moment of its run.
   BOARD     Accounts builds, signed in: the run's board (lb/seq-post.js),
             unchanged. */

import { tapKeys } from "../keyboards/touch-choice.js";
import { unmountVirtualKeyboard, highlightNextKey, syncVirtualKeyboard } from "../engine/virtual-keyboard.js";
import { shareModeTest } from "./test-link.js";
import { RESULT_ICONS } from "../util/results-card-view.js";
import { bestChipHtml } from "../util/best-chip.js";
import {
  sequenceOf, createStream, createRun, replaySeq, readSeqLog, IDLE_MS, LOAD_AHEAD,
  boardOf, seqBestKey, bestRank, speedOf, paceOf, paceCharsAt,
} from "../sequences/sequences.js";
import { pillText, modeOfSeq, baseSeqOf } from "../sequences/seq-modes.js";
import { LAYOUTS } from "../engine/layouts.js";
import { PaceCaret } from "../engine/pace-caret.js";
import { getActive, updateActive } from "../profiles.js";
import { speedUnit, speedValue } from "../util/speed-unit.js";
import { timeText, bestText, nounOf } from "../sequences/seq-text.js";
import { htmlEscape as esc } from "../util/dom.js";

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const profile = () => getActive() || {};
const bests = () => { const b = profile().sequenceBests; return b && typeof b === "object" ? b : {}; };
const layoutId = () => { const l = (profile().settings || {}).layout || profile().layout; return LAYOUTS[l] ? l : "qwerty"; };
const accounts = () => !!document.querySelector('meta[name="gt-api"]');
/* "2:41", "0:07": the live clock. */
const clockOf = (ms) => { const s = Math.floor(Math.max(0, ms) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const GROUP = 10;

export function createEndless({ resultsEl, stage, onCardShown }) {
  const root = document.documentElement;
  const el = {
    area: $("tt-endless"), items: $("tt-endless-items"), noun: $("tt-endless-noun"), time: $("tt-endless-time"),
    box: $("tt-endless-box"), input: $("tt-endless-input"), label: $("tt-endless-input-label"),
    lines: $("tt-endless-lines"), status: $("tt-endless-status"),
  };
  let seq = null, rule = "stop", ghostOn = true;
  let stream = null, run = null, log = null, first = null, prevT = 0, times = [];
  let idle = null, tick = null, ghost = null, ticket = null, loading = null, ended = false, active = false, tapped = false;
  let token = 0;
  const chunks = new Map();
  /* The layout of the lines: the character's width and the line's
     height, the characters (or groups of ten) a line holds, and for a
     run of items, where each line starts. */
  let ch = 10, lineH = 24, per = 40, starts = [0], wrapped = 0;

  function loadChunk(constant, n) {
    const name = `${constant}-${String(n).padStart(2, "0")}`;
    if (!chunks.has(name)) {
      const p = fetch(`/data/digits/${name}.json`, { cache: "default" }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
      p.catch(() => chunks.delete(name));
      chunks.set(name, p);
    }
    return chunks.get(name);
  }
  function more() {
    if (!seq.digits || loading || stream.complete) return;
    if (stream.loaded - run.state.pos > LOAD_AHEAD) return;
    const n = Math.round(stream.loaded / 10000);
    const mine = token;
    loading = loadChunk(seq.digits, n).then((c) => { if (mine === token && c && c.from === stream.loaded) stream.more(c.digits); })
      .catch(() => { say("The next digits did not load. Check your connection; the run waits for them."); })
      .finally(() => { loading = null; if (mine === token) paint(); });
  }
  function say(t) { if (el.status.textContent !== t) el.status.textContent = t; }

  /* ── the layout ── */
  function measure() {
    const probe = document.createElement("span");
    probe.textContent = "0000000000";
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
    el.lines.append(probe);
    const r = probe.getBoundingClientRect();
    probe.remove();
    ch = r.width > 0 ? r.width / 10 : 10;
    lineH = parseFloat(getComputedStyle(el.lines).lineHeight) || r.height * 1.5 || 24;
    const w = el.lines.clientWidth || 600;
    if (seq && seq.digits) per = GROUP * Math.max(1, Math.floor((w - seq.lead.length * ch + ch) / ((GROUP + 1) * ch)));
    else per = Math.max(8, Math.floor(w / ch));
    starts = [0]; wrapped = 0;
  }
  /* Lines of a run of items, wrapped at the items as far as is built:
     an item longer than a line is broken where the line ends. */
  function wrapTo(n) {
    if (!stream || seq.digits) return;
    stream.ensure(n);
    const ends = stream.ends, sep = seq.sep.length;
    for (; wrapped < ends.length; wrapped++) {
      const b = wrapped ? ends[wrapped - 1] + sep : 0, e = ends[wrapped];
      let s = starts[starts.length - 1];
      while (e - s > per) { s = b > s ? b : s + per; starts.push(s); }
    }
  }
  function lineOf(i) {
    if (seq.digits) { const lead = seq.lead.length; return i < lead + per ? 0 : Math.floor((i - lead) / per); }
    wrapTo(i + per * 2);
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (starts[m] <= i) lo = m; else hi = m - 1; }
    return lo;
  }
  function lineStart(k) {
    if (seq.digits) return k === 0 ? 0 : seq.lead.length + k * per;
    wrapTo((k + 2) * per);
    return starts[k] != null ? starts[k] : stream.text.length;
  }
  /* The gaps drawn before a character on its line (digits only). */
  function gapsBefore(i, k) {
    if (!seq.digits) return 0;
    const from = k === 0 ? seq.lead.length : lineStart(k);
    return i < from + GROUP ? 0 : Math.floor((i - from) / GROUP);
  }
  let shownFrom = 0;
  function xyOf(i) {
    const k = lineOf(i);
    return { x: (i - lineStart(k) + gapsBefore(i, k)) * ch, y: (k - shownFrom) * lineH, k };
  }

  /* ── the lines ── */
  function lineHtml(k, pos, cursorLine, held) {
    const a = lineStart(k), b = lineStart(k + 1);
    const text = stream.text;
    const shown = seq.shown || ended;
    const end = shown ? Math.min(b, text.length) : Math.min(b, pos);
    /* The pieces of the line: groups of ten for digits, the whole line
       otherwise. */
    const cuts = [a];
    if (seq.digits) { const from = k === 0 ? seq.lead.length + GROUP : a + GROUP; for (let c = from; c < b; c += GROUP) cuts.push(c); }
    cuts.push(b);
    let out = "";
    for (let g = 0; g + 1 < cuts.length; g++) {
      const s = cuts[g], e = Math.min(cuts[g + 1], end);
      const hasCursor = cursorLine && pos >= cuts[g] && pos < cuts[g + 1];
      if (s >= e && !hasCursor) continue;
      let inner = "";
      if (hasCursor) {
        const next = text[pos] || "";
        const c = held !== null ? (held === " " ? "␣" : held) : shown ? next : "";
        inner = `<span class="tt-endless__done">${esc(text.slice(s, pos))}</span><span class="tt-endless__cur${held !== null ? " is-wrong" : ""}${c ? "" : " is-empty"}" id="tt-endless-cursor">${esc(c === " " ? " " : c)}</span>${shown ? `<span class="tt-endless__ahead">${esc(text.slice(pos + 1, e))}</span>` : ""}`;
      } else if (e <= pos) inner = `<span class="tt-endless__done">${esc(text.slice(s, e))}</span>`;
      else if (s >= pos) inner = `<span class="tt-endless__ahead">${esc(text.slice(s, e))}</span>`;
      else inner = `<span class="tt-endless__done">${esc(text.slice(s, pos))}</span><span class="tt-endless__ahead">${esc(text.slice(pos, e))}</span>`;
      out += `<span class="tt-endless__group">${inner}</span>`;
    }
    return `<div class="tt-endless__line${k < lineOf(pos) ? " is-typed" : ""}">${out}</div>`;
  }
  function paint() {
    if (!run) return;
    const st = run.state;
    const pos = st.pos;
    const cur = lineOf(pos);
    shownFrom = Math.max(0, cur - 1);
    const last = seq.shown || ended ? shownFrom + 2 : cur;
    let html = "";
    for (let k = shownFrom; k <= last; k++) {
      if (k > cur && lineStart(k) >= stream.text.length) break;
      html += lineHtml(k, pos, k === cur, st.held);
    }
    const keep = ghost && ghost.el && ghost.el.parentNode === el.lines ? ghost.el : null;
    el.lines.innerHTML = html;
    if (keep) el.lines.append(keep);
    const r = run.result();
    el.items.textContent = seq.sprint ? `${num(r.items)} of ${num(stream.itemCount())}` : num(r.items);
    el.noun.textContent = seq.sprint ? "" : nounOf(seq, r.items);
  }
  function clock() {
    if (first === null || ended) return;
    el.time.textContent = clockOf(performance.now() - first);
  }

  /* The ghost: the test's pace cursor, told where each character sits
     in these lines (it reads a renderer's cache of positions). */
  function ghostFor(best) {
    if (!best || !best.pace || !ghostOn) return null;
    const engine = { running: false, startTs: 0, finished: false, fpsLimit: 0, _pauseAt: 0, now: () => performance.now(), renderer: null };
    const pos = new Proxy({}, {
      get(_, key) {
        const n = Number(key);
        if (!Number.isInteger(n)) return undefined;
        const i = Math.floor(n / 4), part = n % 4;
        if (part === 2) return ch;
        if (part === 3) return lineH;
        const p = xyOf(Math.min(i, Math.max(0, stream.text.length - 1)));
        const off = p.k < shownFrom || p.k > shownFrom + 2;
        if (part === 0) return off ? -9999 : p.x;
        return off ? -9999 : p.y;
      },
    });
    engine.renderer = { container: el.lines, chars: { length: 1e9 }, _pos: pos, _posCount: 1e9, _dirty: false, scrollPx: 0 };
    const g = new PaceCaret(engine, 40, "line", (ms) => paceCharsAt(best.pace, ms));
    g.begin = (t) => { engine.startTs = t; engine.running = true; };
    g.stop = () => { engine.finished = true; };
    return g;
  }

  function arm() {
    token++;
    ended = false;
    const rows = LAYOUTS[layoutId()] || LAYOUTS.qwerty;
    stream = createStream(seq, { rows, total: Infinity });
    run = createRun(stream, { death: rule === "death" });
    log = { t: [], k: "" };
    first = null; prevT = 0; times = [];
    clearTimeout(idle); clearInterval(tick);
    if (ghost) ghost.destroy();
    ghost = null;
    resultsEl.hidden = true;
    stage.dataset.state = "idle";
    el.area.hidden = false;
    measure();
    ghost = ghostFor(bests()[seqBestKey(seq.id, rule, layoutId())]);
    el.time.textContent = "0:00";
    el.input.value = "";
    el.label.textContent = `Type ${seq.name.replace(/^The /, "the ")}`;
    el.input.setAttribute("inputmode", seq.digits ? "decimal" : "text");
    say(seq.shown ? "" : "Nothing ahead of the cursor is shown.");
    if (seq.digits) {
      const mine = token;
      loading = loadChunk(seq.digits, 0).then((c) => {
        if (mine !== token) return;
        stream = createStream(seq, { digits: c.digits, total: c.total, rows });
        run = createRun(stream, { death: rule === "death" });
      }).catch(() => say("This did not load. Check your connection and reload the page.")).finally(() => { loading = null; if (mine === token) paint(); });
    }
    const board = boardOf(seq.id, rule, layoutId());
    ticket = accounts() && board ? import("../lb/seq-post.js").then((m) => m.startSeqRun(board)).catch(() => null) : null;
    paint();
    tapped = tapKeys(el.input, seq.digits ? "0123456789." : rows.join("") + " " + stream.text.slice(0, 400), { locked: () => first !== null });
    if (tapped) nextKey();
    focus();
  }
  /* The next key is marked where the run shows what comes next. */
  const nextKey = () => highlightNextKey(seq.shown && run ? stream.charAt(run.state.pos) || null : null);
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
    if (ended || !run || (seq.digits && !stream.loaded)) return;
    const now = performance.now();
    if (first === null) {
      first = now;
      if (tapped) syncVirtualKeyboard();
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
    else if (res.right && el.status.textContent) say("");
    paint();
    if (tapped) nextKey();
    more();
    if (res.done) finish(run.state.endedBy);
  }

  function finish(why) {
    if (ended || !run) return;
    if (first === null) return;
    run.end(why);
    ended = true;
    clearTimeout(idle); clearInterval(tick);
    if (ghost) ghost.stop();
    const digits = seq.digits ? stream.text.slice(seq.lead.length) : "";
    const r = replaySeq({ seq: seq.id, rule, events: readSeqLog(log), digits, rows: LAYOUTS[layoutId()] || LAYOUTS.qwerty });
    card(r, run.state);
  }

  /* ── the card ── */
  function metric(id, value, label) {
    return `<div class="results__metric" data-measure="${id}"><span class="results__value">${esc(value)}</span><span class="results__label">${esc(label)}</span></div>`;
  }
  function card(r, st) {
    const sp = speedOf(r);
    const unit = speedUnit();
    const must = seq.sprint && !seq.partial;
    const key = seqBestKey(seq.id, rule, layoutId());
    const counts = r.chars > 0 && (!must || r.finished);
    let best = null;
    const prev = bests()[key] || null;
    if (counts && (!prev || bestRank(r.items, r.ms) > (Number(prev.rank) || -Infinity))) {
      best = { items: r.items, ms: r.ms, chars: r.chars, errors: r.errors, finished: r.finished, rank: bestRank(r.items, r.ms), pace: paceOf(times), at: new Date().toISOString() };
      updateActive((p) => { p.sequenceBests = p.sequenceBests && typeof p.sequenceBests === "object" ? p.sequenceBests : {}; p.sequenceBests[key] = best; return p; });
    }
    const name = rule === "death" ? `${seq.name}, sudden death` : seq.name;
    const bestLine = best ? (prev ? `A new best for ${name}: ${bestText(seq, best)}, past ${bestText(seq, prev)}.` : `Your first best for ${name}: ${bestText(seq, best)}.`)
      : must && !r.finished ? "Finish it to set a best." : prev ? `Your best is ${bestText(seq, prev)}.` : "";
    const why = r.endedBy === "wrong"
      ? `Sudden death: ${st.wrongKey === " " ? "a space" : `"${st.wrongKey}"`} where ${stream.charAt(st.pos) === " " ? "a space" : `"${stream.charAt(st.pos)}"`} was next.`
      : r.endedBy === "idle" ? "A minute with no key ended the run." : "";
    /* The headline: a finished sprint by its seconds; any other run by
       how far it reached. */
    const head = must && r.finished
      ? { value: (r.ms / 1000).toFixed(1), unit: "seconds" }
      : { value: num(r.items), unit: seq.sprint ? `of ${num(stream.itemCount())} ${seq.noun[1]}` : nounOf(seq, r.items) };
    const side = [metric("time", timeText(r.ms).replace(" seconds", " s"), "time"), metric("speed", r.ms > 0 ? speedValue(sp.wpm, unit) : "0", unit), metric("errors", num(rule === "death" ? 0 : r.errors), r.errors === 1 && rule !== "death" ? "correction" : "corrections")];
    if (must && r.finished) side.unshift(metric("items", num(r.items), seq.noun[1]));
    const setup = [pillText(seq.id, sequenceOf(baseSeqOf(modeOfSeq(seq.id).mode)).name), rule === "death" ? "Sudden death" : "Stop on error"].join(" · ");
    resultsEl.innerHTML = `
      <header class="results__intro">
        <h2 class="results__heading sr-only" id="tt-seq-title" tabindex="-1">Here's how you did</h2>
        ${why ? `<p class="results__sub" id="tt-seq-ended">${esc(why)}</p>` : ""}
      </header>
      <div class="results__head results__head--seq" id="tt-seq-card" data-seq="${esc(seq.id)}" data-rule="${esc(rule)}">
        <div class="results__lead"><p class="results__meta" id="tt-setup-line">${esc(setup)}</p></div>
        <p class="results__title" data-measure="items"><span class="results__title-num" id="tt-seq-items">${esc(head.value)}</span> <small class="results__title-unit">${esc(head.unit)}</small></p>
        <div class="results__side">${side.join("")}</div>
      </div>
      ${bestLine ? `<p class="results__note" id="tt-seq-best">${bestChipHtml(bestLine)}</p>` : ""}
      <p class="results__note" id="tt-seq-board" role="status" hidden></p>
      <div class="results__parts">
        <div class="results__actions" data-part="actions">
          <button type="button" class="btn results__btn btn--primary" id="tt-seq-next" data-start-key aria-label="Try again" aria-keyshortcuts="Enter"><span class="results__btn-label">Try again</span><kbd class="results__key" aria-hidden="true">Enter</kbd></button>
          <button type="button" class="btn results__btn" id="tt-seq-share" data-main aria-label="Share this test">${RESULT_ICONS.share}<span class="results__btn-label">Share this test</span></button>
        </div>
      </div>`;
    if (tapped) unmountVirtualKeyboard();
    tapped = false;
    el.area.hidden = true;
    resultsEl.hidden = false;
    stage.dataset.state = "done";
    resultsEl.querySelector("#tt-seq-next").addEventListener("click", () => arm());
    /* The next run types the same thing, so the button says Try again. */
    resultsEl.querySelector("#tt-seq-share").addEventListener("click", (e) => shareModeTest(setup, e.currentTarget));
    const h = resultsEl.querySelector("#tt-seq-title");
    if (h) h.focus({ preventScroll: true });
    if (best && prev) import("../fx/best-fireworks.js").then((fx) => fx.celebrateBest({ prefs: profile().preferences || null, host: resultsEl, deed: must ? { now: 1 / best.ms, prev: 1 / prev.ms, unit: "" } : { now: best.items, prev: prev.items, unit: "" } })).catch(() => {});
    const board = boardOf(seq.id, rule, layoutId());
    const line = resultsEl.querySelector("#tt-seq-board");
    if (ticket && board && line) {
      import("../lb/seq-post.js").then((m) => m.postSeqRun(line, ticket, {
        board, log, claimed: { items: r.items, ms: r.ms }, counts: counts && r.chars >= 10,
        notCounted: must && !r.finished ? "Not posted: only a finished run goes on this board." : "Not posted: a run needs 10 right keys or more.",
      }, profile().preferences || null)).catch(() => {});
    }
    if (onCardShown) onCardShown({ seq: seq.id, rule, result: r, best });
  }

  /* ── keys ── */
  el.input.addEventListener("keydown", (e) => {
    if (!active) return;
    if (e.key === "End" || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish("end"); return; }
    if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); arm(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === "Backspace") { e.preventDefault(); key("\b"); return; }
    if (Array.from(e.key).length === 1) { e.preventDefault(); key(e.key); }
  });
  /* A phone's keyboard sends its keys here. */
  el.input.addEventListener("beforeinput", (e) => {
    if (!active) return;
    if (e.inputType === "deleteContentBackward") key("\b");
    else if (typeof e.data === "string") for (const c of Array.from(e.data)) key(c);
    e.preventDefault();
  });
  el.box.addEventListener("pointerdown", () => setTimeout(focus, 0));
  /* End the run, for a phone, which has no Esc key. */
  const endBtn = $("tt-endless-end");
  if (endBtn) {
    endBtn.addEventListener("pointerdown", (e) => e.preventDefault());
    endBtn.addEventListener("click", () => { if (active && !ended && first !== null) finish("end"); else focus(); });
  }
  /* A key pressed while nothing on the page has the keyboard types into
     the run, as it does in a test. */
  document.addEventListener("keydown", (e) => {
    if (!active || ended || el.area.hidden || e.defaultPrevented) return;
    const a = document.activeElement;
    if (a && a !== document.body) return;
    if (e.ctrlKey || e.metaKey || e.altKey || Array.from(e.key).length !== 1) return;
    e.preventDefault();
    focus();
    key(e.key);
  });
  let resizeT = null;
  window.addEventListener("resize", () => {
    if (!active || !run) return;
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { measure(); paint(); }, 100);
  });

  return {
    get active() { return active; },
    get seq() { return seq; },
    get rule() { return rule; },
    /* Start a run: { seq, rule, ghost }. */
    start(opts) {
      const s = sequenceOf(opts && opts.seq);
      if (!s) return false;
      seq = s;
      rule = opts.rule === "death" ? "death" : "stop";
      ghostOn = opts.ghost !== false;
      active = true;
      root.setAttribute("data-endless", "");
      arm();
      return true;
    },
    /* Start again with the same choices (Restart, Tab, Try again). */
    restart() { if (active) arm(); },
    /* End the run where it stands (End test). */
    end() { if (active && !ended) finish("end"); },
    get running() { return active && !ended && first !== null; },
    focus,
    /* The typing area goes back to the test. */
    stop() {
      if (!active) return;
      active = false;
      if (tapped) unmountVirtualKeyboard();
      tapped = false;
      token++;
      clearTimeout(idle); clearInterval(tick);
      if (ghost) ghost.destroy();
      ghost = null; run = null; ended = true;
      el.area.hidden = true;
      el.lines.innerHTML = "";
      root.removeAttribute("data-endless");
    },
  };
}
