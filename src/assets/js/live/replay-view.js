/* The replay of a live race (release 507, L5; plans/duels-and-live-races.md,
   B4a): the watching view (live/watch-view.js) played from each racer's kept
   keystroke log, on one shared clock that starts with each racer's first
   key, as the result was judged. Every cursor moves, errs and corrects as
   it did; the place list reorders as it runs and ends on the result.

   createReplayView({ id, data, speed, say, onRound, onClose }) -> { el, ready, destroy, ... }
     data     the service's answer (GET /live/replay/<code>): board, seed,
              round, rounds and each racer's codename, picture, place,
              speed and log. A racer whose log is left out (they turned off
              Let others replay my races), or does not play to the end,
              has no cursor, and their row shows the result alone, at the
              end.
     speed    (wpm) -> "58 wpm", in the person's own unit
     say      (text) -> the page's polite region
     onRound  (round) when a round is chosen; onClose when the replay is shut

   Controls, one line under the text that wraps on a narrow screen and cuts
   nothing off: Play or Pause, a bar to move through the race (a range with
   an accessible name and a value in words, "9 seconds of 17"), the time
   written 0:09 / 0:17, and a pop-up button for the speed (0.5x, 1x, 2x).
   Space plays and pauses; the left and right arrow keys step five seconds.
   With reduced motion the cursors step and do not glide. The place list's
   changes are said at most once every 10 seconds (the watching view does
   that); the list itself is a real list and can be read at any time.

   The clock. `t` is milliseconds on the shared clock. A frame moves it by
   the real time passed times the speed, at most a quarter second at a time
   (a tab that was hidden does not leap), and everything drawn is worked out
   from `t` alone, so moving the bar is the same as playing to that point.
   Nothing here touches the network. */

import { createWatchRace } from "./watch-view.js";
import { timelineOf, positionAt, standings, totalOf, clockLine, clockWords } from "./replay-plan.js";
import { rankedText } from "../engine/ranked.js";
import { popupButton } from "../util/popup-button.js";
import { icon } from "../util/icons.js";
import { ordinal } from "../social/place-list.js";

const SPEEDS = [{ value: "0.5", label: "0.5x" }, { value: "1", label: "1x" }, { value: "2", label: "2x" }];
const STEP_MS = 5000;
const MAX_FRAME_MS = 250;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

export function createReplayView({ id, data, speed, say, onRound, onClose }) {
  const root = el("section", "live-replay");
  root.id = id;
  root.setAttribute("aria-label", "Replay of the race");
  root.tabIndex = -1;

  const head = el("div", "live-replay__head");
  const title = el("h3", "live-replay__title", data.rounds && data.rounds.length > 1 ? `Round ${data.round} of ${data.rounds.length}` : "The replay");
  title.id = `${id}-title`;
  head.append(title);
  if (data.rounds && data.rounds.length > 1) {
    const g = el("div", "live-replay__rounds");
    g.setAttribute("role", "group");
    g.setAttribute("aria-label", "Round");
    for (const r of data.rounds) {
      const b = el("button", "btn btn--small", `Round ${r.round}`);
      b.type = "button";
      b.id = `${id}-round-${r.round}`;
      b.setAttribute("aria-pressed", r.round === data.round ? "true" : "false");
      b.addEventListener("click", () => { if (r.round !== data.round && onRound) onRound(r.round); });
      g.append(b);
    }
    head.append(g);
  }
  const closeBtn = el("button", "btn btn--small live-replay__close", "Close the replay");
  closeBtn.type = "button";
  closeBtn.id = `${id}-close`;
  closeBtn.addEventListener("click", () => { if (onClose) onClose(); });
  head.append(closeBtn);

  const wv = createWatchRace({ id: `${id}-race`, speed, racers: () => [], say, goAt: () => 0 });
  wv.el.setAttribute("aria-label", "The race, replayed");

  /* The controls. */
  const bar = el("div", "live-replay__controls");
  bar.id = `${id}-controls`;
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Replay controls");
  const play = el("button", "btn btn--primary live-replay__play");
  play.type = "button";
  play.id = `${id}-play`;
  const range = el("input", "live-replay__bar");
  range.type = "range";
  range.id = `${id}-bar`;
  range.min = "0";
  range.max = "1";
  range.step = "1";
  range.value = "0";
  range.setAttribute("aria-label", "Move through the race");
  const scrub = el("label", "live-replay__scrub");
  scrub.append(range);
  const time = el("span", "live-replay__time tabular", "0:00 / 0:00");
  time.id = `${id}-time`;
  const pop = popupButton({ name: "Speed", options: SPEEDS, value: "1", onChange: (v) => { rate = Number(v) || 1; root.dataset.rate = String(rate); } });
  pop.button.id = `${id}-speed`;
  pop.el.classList.add("live-replay__speed");
  bar.append(play, scrub, time, pop.el);

  const note = el("p", "live-replay__note");
  note.id = `${id}-note`;
  note.setAttribute("role", "status");
  const hint = el("p", "live-replay__hint", "Space plays and pauses. The left and right arrow keys step five seconds.");
  hint.id = `${id}-hint`;
  root.append(head, wv.el, bar, note, hint);

  let racers = [];
  let text = "";
  let total = 0;
  let t = 0;
  let rate = 1;
  let playing = false;
  let frame = 0;
  let last = 0;
  let alive = true;
  let lastPaint = 0;
  let spoke = false;
  root.dataset.state = "loading";
  root.dataset.rate = "1";

  const paintPlay = () => {
    play.innerHTML = `${icon(playing ? "pause" : "play")}<span>${playing ? "Pause" : "Play"}</span>`;
    play.setAttribute("aria-pressed", playing ? "true" : "false");
    root.dataset.state = !racers.length ? root.dataset.state : playing ? "playing" : t >= total ? "ended" : "paused";
  };

  function paintClock() {
    time.textContent = clockLine(t, total);
    range.value = String(Math.round(t));
    range.setAttribute("aria-valuetext", clockWords(t, total));
    root.dataset.t = String(Math.round(t));
  }

  /* Everything on screen, from `t` alone. */
  function draw(force) {
    const now = performance.now();
    for (const r of racers) {
      if (!r.tl) continue;
      const p = positionAt(r.tl, t);
      wv.setCursor({ n: r.n, handle: r.handle, pic: r.pic, rank: r.rank }, t >= total ? r.length : p.chars, p.wrong && !(t >= total));
    }
    if (force || now - lastPaint >= 250) {
      lastPaint = now;
      wv.showRows(standings(racers, t, total));
    }
    paintClock();
    if (t >= total && !spoke) {
      spoke = true;
      const first = [...racers].sort((a, b) => a.place - b.place)[0];
      if (first) say(`The replay is over. ${first.handle} finished ${ordinal(first.place)}: ${speed(first.wpm)}.`);
    }
  }

  function tick(ts) {
    frame = 0;
    if (!alive || !playing) return;
    const dt = Math.min(MAX_FRAME_MS, Math.max(0, ts - last));
    last = ts;
    t = Math.min(total, t + dt * rate);
    if (t >= total) { playing = false; paintPlay(); draw(true); return; }
    draw(false);
    frame = requestAnimationFrame(tick);
  }

  function setPlaying(on) {
    if (!racers.length) return;
    if (on && t >= total) { t = 0; spoke = false; draw(true); }
    playing = on;
    paintPlay();
    cancelAnimationFrame(frame);
    frame = 0;
    if (on) { last = performance.now(); frame = requestAnimationFrame(tick); }
    else draw(true);
  }
  function seek(ms) {
    t = Math.max(0, Math.min(total, ms));
    if (t < total) spoke = false;
    draw(true);
    paintPlay();
  }

  play.addEventListener("click", () => setPlaying(!playing));
  range.addEventListener("input", () => seek(Number(range.value) || 0));

  /* Space and the arrow keys, wherever focus is, except on a control that
     has its own use of them. */
  function onKey(e) {
    if (!alive || !root.isConnected || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const tg = e.target instanceof Element ? e.target : null;
    if (tg && (tg.closest(".pop-anchor") || tg.closest("textarea, select, [contenteditable='true']") || (tg.matches("input") && tg.type !== "range"))) return;
    if (e.key === " " || e.code === "Space") {
      if (tg && tg.closest("button, a")) return;
      e.preventDefault();
      setPlaying(!playing);
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      seek(t + (e.key === "ArrowRight" ? STEP_MS : -STEP_MS));
    }
  }
  document.addEventListener("keydown", onKey);

  function relayout() {
    if (!alive || !text) return;
    if (wv.layout()) draw(true);
  }
  window.addEventListener("resize", relayout);

  /* The logs are played once, and the page is ready to play. */
  const ready = (async () => {
    text = rankedText(data.board, data.seed);
    const list = Array.isArray(data.racers) ? data.racers : [];
    const built = await Promise.all(list.map(async (r, k) => ({
      n: k + 1, handle: r.handle, pic: r.pic || null, rank: r.rank || null, you: !!r.you,
      place: r.place, wpm: r.wpm, acc: r.acc, ms: r.ms,
      length: Array.from(text).length,
      tl: r.shown !== false && r.log ? await timelineOf({ log: r.log, text, board: data.board }).catch(() => null) : null,
    })));
    if (!alive) return;
    racers = built;
    total = Math.max(totalOf(racers), 1);
    wv.beginDriven(text);
    range.max = String(Math.round(total));
    range.setAttribute("aria-valuemin", "0");
    const hidden = racers.filter((r) => !r.tl).length;
    note.textContent = !racers.some((r) => r.tl)
      ? "No one in this race has a replay to show. The results are below."
      : hidden ? "Some racers show the result alone." : "";
    root.dataset.racers = String(racers.length);
    root.dataset.cursors = String(racers.filter((r) => r.tl).length);
    t = 0;
    paintPlay();
    paintClock();
    /* Measured once it is on the page. */
    const settle = (tries) => {
      if (!alive) return;
      if (wv.layout()) { draw(true); return; }
      if (tries > 0) requestAnimationFrame(() => settle(tries - 1));
    };
    requestAnimationFrame(() => settle(60));
    if (!racers.some((r) => r.tl)) { total = 1; t = 1; draw(true); play.disabled = true; range.disabled = true; }
    root.dataset.state = "paused";
    paintPlay();
  })();

  return {
    el: root,
    ready,
    play: setPlaying,
    seek,
    focus() { play.focus({ preventScroll: false }); },
    destroy() {
      alive = false;
      playing = false;
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", relayout);
      wv.stop();
      root.remove();
    },
  };
}
