/* The replay of a live race (release 483, L5; plans/duels-and-live-races.md,
   B4a): the watching view (live/watch-view.js) played from each racer's kept
   keystroke log, on one shared clock that starts with each racer's first
   key, as the result was judged. Every cursor moves, errs and corrects as
   it did; the place list reorders as it runs and ends on the result.

   createReplayView({ id, data, speed, say, onRound, onClose, onRace, onAgain }) -> { el, ready, destroy, ... }
     data     the service's answer (GET /live/replay/<code>, or a duel's own,
              GET /duels/:id/replay and GET /duels/open/:code/replay, release
              583, which may carry the duel's `text`): board, seed,
              round, rounds and each racer's codename, picture, place,
              speed and log. A racer whose log is left out (they turned off
              Let others replay my races), or does not play to the end,
              has no cursor, and their row shows the result alone, at the
              end.
     speed    (wpm) -> "58 wpm", in the person's own unit
     say      (text) -> the page's polite region
     onRound  (round) when a round is chosen; onClose when the replay is shut
     marks    (racer) -> the mark that racer wears on the page already
              (util/racer-mark.js), or undefined
     inline   true on a results page, which has the list and the buttons
     onTime   (t, total) at each drawing, so the chart's rule follows it
     onRace   (round, button, note) for Race this (release 546): given only
              to a person signed in; the button goes beside Play's line
     onAgain  (round, button, note) for Race again with these people
              (release 547): shown only to a racer of this round when
              another racer was signed in

   Controls, one line under the text that wraps on a narrow screen and cuts
   nothing off: Play or Pause, a bar to move through the race (a range with
   an accessible name and a value in words, "9 seconds of 17"), the time
   written 0:09.4 / 0:17.214 while it plays and 0:09.412 / 0:17.214 when it
   rests (replay-plan.js, replayClock), and a pop-up button for the speed (0.5x, 1x, 2x).
   Space plays and pauses; the left and right arrow keys step five seconds.
   With reduced motion the cursors step and do not glide. The place list's
   changes are said at most once every 10 seconds (the watching view does
   that); the list itself is a real list and can be read at any time.

   The clock. `t` is milliseconds on the shared clock. A frame moves it by
   the real time passed times the speed, at most a quarter second at a time
   (a tab that was hidden does not leap), and everything drawn is worked out
   from `t` alone, so moving the bar is the same as playing to that point.
   Nothing here touches the network.

   Make a video (release 484): under the controls, the replay can be drawn as
   a video in this browser (live/race-video.js), in the share sheet's three
   sizes, by the recorder the run's video uses. It draws what this view was
   given and nothing else, so a racer the replay leaves out is left out of
   it. It shows progress, which a polite status says at the start, at each
   quarter and at the end; Cancel stops it and returns focus to Make a video;
   a browser that cannot record is told in the run's own sentence. */

import { createWatchRace } from "./watch-view.js";
import { prepareRace } from "./race-data.js";
import { positionAt, standings, totalOf, replayClock, endOf, clockWords } from "./replay-plan.js";
import { popupButton } from "../util/popup-button.js";
import { icon } from "../util/icons.js";
import { ordinal } from "../social/place-list.js";
import { markTies } from "../engine/places.js";
import { videoTiming } from "../share/video-common.js";

const SPEEDS = [{ value: "0.5", label: "0.5x" }, { value: "1", label: "1x" }, { value: "2", label: "2x" }];
const STEP_MS = 5000;
const MAX_FRAME_MS = 250;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

export function createReplayView({ id, data, speed, say, onRound, onClose, onRace, onAgain, back = "Result", title: titled = true, duelHref = "", link = "", marks = null, onTime = null, inline = false }) {
  const root = el("section", "live-replay");
  root.id = id;
  root.setAttribute("aria-label", "Replay of the race");
  root.tabIndex = -1;

  /* One heading (release 565; the duels and race board): on a finish, the
     way back, Result, where every page puts it, then "The replay". On the
     race's own link the page's heading is the one, and this draws none. */
  const head = el("div", "live-replay__head");
  if (onClose && back && !inline) {
    const closeBtn = el("button", "page-title__back live-replay__close");
    closeBtn.type = "button";
    closeBtn.id = `${id}-close`;
    closeBtn.innerHTML = `${icon("chevron-left")}<span>${back}</span>`;
    closeBtn.setAttribute("aria-label", `Back to the ${back.toLowerCase()}`);
    closeBtn.addEventListener("click", () => { if (onClose) onClose(); });
    head.append(closeBtn);
  }
  const title = el("h3", "live-replay__title", data.rounds && data.rounds.length > 1 ? `Round ${data.round} of ${data.rounds.length}` : "The replay");
  title.id = `${id}-title`;
  if ((titled && !inline) || (data.rounds && data.rounds.length > 1)) head.append(title);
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
  const time = el("span", "live-replay__time tabular", "0:00.000 / 0:00.000");
  time.id = `${id}-time`;
  time.replaceChildren(el("span", "", "0:00.000"), el("span", "live-replay__time-end", " / 0:00.000"));
  const pop = popupButton({ name: "Speed", options: SPEEDS, value: "1", onChange: (v) => { rate = Number(v) || 1; root.dataset.rate = String(rate); } });
  pop.button.id = `${id}-speed`;
  pop.el.classList.add("live-replay__speed");
  bar.append(play, scrub, time, pop.el);

  const note = el("p", "live-replay__note");
  note.id = `${id}-note`;
  note.setAttribute("role", "status");
  /* Said to a screen reader with Play; not shown, so the replay stays quiet
     (the owner, December 17, 2026: "too many chips"). */
  const hint = el("p", "live-replay__hint visually-hidden", "Space plays and pauses. The left and right arrow keys step five seconds.");
  hint.id = `${id}-hint`;
  play.setAttribute("aria-describedby", hint.id);
  /* Make a video. */
  const vbox = el("div", "live-replay__video");
  vbox.id = `${id}-video`;
  vbox.setAttribute("role", "group");
  vbox.setAttribute("aria-label", "Video of the race");
  vbox.hidden = true;
  vbox.dataset.video = "loading";
  const sizes = el("div", "seg seg--full live-replay__sizes");
  sizes.id = `${id}-video-sizes`;
  sizes.setAttribute("role", "group");
  sizes.setAttribute("aria-label", "Size of the video");
  const make = el("button", "btn live-replay__make");
  make.type = "button";
  make.id = `${id}-video-make`;
  make.innerHTML = `${icon("video")}<span>Record the video</span>`;
  /* Make a video opens the video's choices (December 17, 2026): until
     then the replay shows one button for it, beside Race this. */
  const vopen = el("button", "btn live-replay__race-this live-replay__video-open");
  vopen.type = "button";
  vopen.id = `${id}-video-open`;
  vopen.hidden = true;
  vopen.setAttribute("aria-expanded", "false");
  vopen.setAttribute("aria-controls", `${id}-video`);
  vopen.innerHTML = `${icon("video")}<span>Make a video</span>`;
  vopen.addEventListener("click", () => {
    const open = vbox.hidden;
    vbox.hidden = !open;
    vopen.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) make.focus({ preventScroll: true });
  });
  const cancel = el("button", "btn live-replay__cancel", "Cancel");
  cancel.type = "button";
  cancel.id = `${id}-video-cancel`;
  cancel.hidden = true;
  const vrow = el("div", "live-replay__video-row");
  vrow.append(make, cancel);
  const prog = el("progress", "live-replay__progress");
  prog.id = `${id}-video-progress`;
  prog.max = 1;
  prog.value = 0;
  prog.hidden = true;
  prog.setAttribute("aria-label", "Making the video");
  const vstatus = el("p", "live-replay__note");
  vstatus.id = `${id}-video-status`;
  vstatus.setAttribute("role", "status");
  const vnote = el("p", "live-replay__note");
  vnote.id = `${id}-video-note`;
  const unnamedBox = el("label", "live-replay__unnamed");
  unnamedBox.id = `${id}-video-unnamed-row`;
  unnamedBox.hidden = true;
  const unnamedIn = el("input");
  unnamedIn.type = "checkbox";
  unnamedIn.id = `${id}-video-unnamed`;
  unnamedBox.append(unnamedIn, el("span", "", "Share without my name"));
  const clip = el("video", "live-replay__clip");
  clip.id = `${id}-video-clip`;
  clip.muted = true;
  clip.loop = true;
  clip.controls = true;
  clip.setAttribute("playsinline", "");
  clip.setAttribute("aria-label", "The video of the race");
  clip.hidden = true;
  const vacts = el("div", "live-replay__video-row");
  vacts.hidden = true;
  const saveBtn = el("button", "btn");
  saveBtn.type = "button";
  saveBtn.id = `${id}-video-save`;
  saveBtn.innerHTML = `${icon("download")}<span>Save the video</span>`;
  const shareBtn = el("button", "btn");
  shareBtn.type = "button";
  shareBtn.id = `${id}-video-share`;
  shareBtn.innerHTML = `${icon("share-2")}<span>Share the video&hellip;</span>`;
  shareBtn.hidden = true;
  vacts.append(saveBtn, shareBtn);
  vbox.append(sizes, unnamedBox, vrow, prog, vstatus, vnote, clip, vacts);
  /* The actions (release 565): one primary, Race again with these people
     for a racer of this round (else Race this), then quiet buttons of one
     width: Race this, Share (the link, and the video that Make a video
     made) and The duel (the recorded duel, on the race's own link). */
  const raceRow = el("div", "live-replay__race");
  const quiet = el("div", "live-replay__quiet");
  const rnote = el("p", "live-replay__note");
  rnote.id = `${id}-race-note`;
  rnote.setAttribute("role", "status");
  const rows = Array.isArray(data.racers) ? data.racers : [];
  let primary = null;
  if (onAgain && rows.some((r) => r.you) && rows.some((r) => !r.you && !r.guest)) {
    const ab = el("button", "btn btn--primary live-replay__main");
    ab.type = "button";
    ab.id = `${id}-again`;
    ab.textContent = "Race again with these people";
    ab.addEventListener("click", () => { ab.disabled = true; onAgain(data.round, ab, rnote); });
    primary = ab;
  }
  if (onRace) {
    const rb = el("button", primary ? "btn live-replay__race-this" : "btn btn--primary live-replay__main");
    rb.type = "button";
    rb.id = `${id}-race-this`;
    rb.innerHTML = primary ? `${icon("rotate-ccw")}<span>Race this</span>` : "Race this";
    rb.addEventListener("click", () => { rb.disabled = true; onRace(data.round, rb, rnote); });
    if (primary) quiet.append(rb); else primary = rb;
  }
  vopen.innerHTML = `${icon("share-2")}<span>Share</span>`;
  vopen.hidden = !link;
  quiet.append(vopen);
  if (duelHref) {
    const dl = el("a", "btn live-replay__race-this");
    dl.id = `${id}-duel`;
    dl.href = duelHref;
    dl.innerHTML = `${icon("swords")}<span>The duel</span>`;
    quiet.append(dl);
  }
  if (primary) raceRow.append(primary);
  raceRow.append(quiet, rnote);
  /* Share's panel: the race's link first, then the video. */
  if (link) {
    const lrow = el("div", "live-replay__video-row");
    const copy = el("button", "btn live-replay__copy");
    copy.type = "button";
    copy.id = `${id}-copy`;
    copy.innerHTML = `${icon("link")}<span>Copy link</span>`;
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(link); vstatus.textContent = "Link copied."; } catch { vstatus.textContent = "The link could not be copied."; }
    });
    lrow.append(copy);
    vbox.prepend(lrow);
  }
  /* On a results page (`inline`, RR5a) the replay is one part of it: the
     text and the controls. The page has the list, so the standings here are
     kept for a screen reader alone, and it has the buttons. */
  if (inline) { root.classList.add("live-replay--inline"); const at = wv.el.querySelector(".live-watch__places"); if (at) at.classList.add("visually-hidden"); }
  if (head.childNodes.length) root.append(head);
  root.append(wv.el, bar, note, hint, ...(inline ? [vbox] : [raceRow, vbox]));

  /* While a replay is open the phone's tab bar steps aside (nav.js, the
     reason "replay") and the controls take its place (release 565). */
  if (!inline) document.body.classList.add("has-replay-dock");
  /* On a phone the controls sit between the text and the racers' rows, and
     stay at the foot of the screen while the text is longer than it, so
     they never cover a row; on a computer they go under the rows. */
  const dockQuery = window.matchMedia && !inline ? window.matchMedia("(max-width: 767.98px) and (min-height: 500px)") : null;
  const dockPlace = () => {
    if (inline || (!root.isConnected && !bar.isConnected)) return;
    if (dockQuery && dockQuery.matches) { if (bar.parentNode !== wv.el) wv.textEl.after(bar); }
    else if (bar.parentNode !== root) wv.el.after(bar);
  };
  if (dockQuery) dockQuery.addEventListener("change", dockPlace);

  let racers = [];
  let text = "";
  let total = 0;
  let end = 0;
  let t = 0;
  let rate = 1;
  let playing = false;
  let begun = false;
  let frame = 0;
  let last = 0;
  let alive = true;
  let lastPaint = 0;
  let spoke = false;
  root.dataset.state = "loading";
  root.dataset.rate = "1";

  const paintPlay = () => {
    /* A round button: the word is its name, and stays in the page unshown. */
    play.innerHTML = `${icon(playing ? "pause" : "play")}<span class="live-replay__play-word" hidden>${playing ? "Pause" : "Play"}</span>`;
    play.setAttribute("aria-label", playing ? "Pause" : "Play");
    play.setAttribute("aria-pressed", playing ? "true" : "false");
    root.dataset.state = !racers.length ? root.dataset.state : playing ? "playing" : t >= total ? "ended" : "paused";
  };

  function paintClock() {
    const [at, of] = replayClock(t, total, playing, end).split(" / ");
    time.firstChild.textContent = at;
    time.lastChild.textContent = ` / ${of}`;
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
      wv.setCursor({ n: r.n, handle: r.handle, mark: r.mark }, t >= total ? r.length : p.chars, p.wrong && !(t >= total));
    }
    if (force || now - lastPaint >= 250) {
      lastPaint = now;
      /* Before Play the race is over, so the places are the last ones; every
         racer wore place 1 until it began (plans/motion-2.md, M8). */
      wv.showRows(begun ? standings(racers, t, total) : standings(racers, total, total));
    }
    paintClock();
    if (onTime) onTime(t, total);
    if (t >= total && !spoke) {
      spoke = true;
      const first = [...racers].sort((a, b) => a.place - b.place)[0];
      if (first) say(`The replay is over. ${first.handle} ${first.tied ? "tied for" : "finished"} ${ordinal(first.place)}: ${speed(first.wpm)}.`);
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
    if (on) begun = true;
    paintPlay();
    cancelAnimationFrame(frame);
    frame = 0;
    if (on) { last = performance.now(); frame = requestAnimationFrame(tick); }
    else draw(true);
  }
  function seek(ms) {
    t = Math.max(0, Math.min(total, ms));
    begun = true;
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

  /* ---- Make a video (release 484) ---- */
  let sh = null;            // share/share.js, once loaded: sizes, support, words, file names
  let handle = null;        // share/share-handle.js
  let vsize = "wide";
  let made = null;          // { blob, type, ext, url }
  let vbusy = false;
  let abort = null;
  let lastQuarter = -1;
  const sizeBtns = new Map();
  const say2 = (text) => { vstatus.textContent = text; };
  const dropMade = () => {
    if (made) { try { URL.revokeObjectURL(made.url); } catch {} made = null; }
    clip.removeAttribute("src");
    clip.hidden = true;
    vacts.hidden = true;
  };
  function paintVideo() {
    vbox.dataset.video = vbusy ? "making" : made ? "made" : "ready";
    make.disabled = vbusy;
    make.querySelector("span").textContent = vbusy ? "Making the video\u2026" : "Record the video";
    cancel.hidden = !vbusy;
    prog.hidden = !vbusy;
    for (const [k, b] of sizeBtns) { b.setAttribute("aria-pressed", k === vsize ? "true" : "false"); b.disabled = vbusy; }
    unnamedIn.disabled = vbusy;
  }
  /* The picture changes with the size and with the name, so a video made
     before either is put away, and the person makes it again. */
  function stale() {
    if (!made) return;
    dropMade();
    say2("");
    paintVideo();
  }
  /* No video here: Share keeps the link where there is one. */
  function videoOff() {
    for (const n of [sizes, unnamedBox, vrow, prog, vnote, clip, vacts]) n.hidden = true;
    if (!link) { vbox.hidden = true; vopen.hidden = true; }
  }
  async function setupVideo() {
    const noCursors = !racers.some((r) => r.tl);
    if (noCursors) { videoOff(); vbox.dataset.video = "none"; return; }
    try {
      sh = await import("../share/share.js");
      handle = await import("../share/share-handle.js");
    } catch { videoOff(); return; }
    if (!alive) return;
    const support = sh.videoSupport();
    if (!support.ok) {
      /* The run's own sentence, for a race. */
      sizes.hidden = true; make.hidden = true; unnamedBox.hidden = true;
      vnote.textContent = sh.videoWhy(support.reason, "race");
      vbox.dataset.video = "unavailable";
      vopen.hidden = false;
      return;
    }
    vsize = sh.sizeNow();
    for (const [k, name] of sh.CARD_SIZES) {
      const b = el("button", "seg__opt", name);
      b.type = "button";
      b.dataset.size = k;
      b.addEventListener("click", () => { if (vbusy || k === vsize) return; vsize = k; sh.rememberSize(k); stale(); paintVideo(); });
      sizeBtns.set(k, b);
      sizes.append(b);
    }
    unnamedIn.checked = handle.shareUnnamed();
    unnamedBox.hidden = !racers.some((r) => r.you);
    const tm = videoTiming(total);
    vnote.textContent = tm.label ? `This race is longer than 20 seconds. The video plays it at ${tm.label} and says so on every frame.` : "";
    vopen.hidden = false;
    paintVideo();
  }
  unnamedIn.addEventListener("change", () => { if (handle) handle.setShareUnnamed(unnamedIn.checked); stale(); });
  cancel.addEventListener("click", () => { if (abort) abort.abort(); });
  make.addEventListener("click", async () => {
    if (vbusy || !sh) return;
    vbusy = true;
    abort = new AbortController();
    dropMade();
    lastQuarter = -1;
    prog.value = 0;
    paintVideo();
    cancel.focus({ preventScroll: true });
    say2("Making the video. It takes as long as the video lasts.");
    const myAbort = abort;
    try {
      const mod = await import("./race-video.js");
      const v = await mod.makeRaceVideo({
        racers, text, sizeId: vsize, unnamed: unnamedIn.checked && !unnamedBox.hidden, signal: myAbort.signal,
        onProgress: (f) => {
          prog.value = Math.max(0, Math.min(1, f));
          const q = Math.floor(Math.min(0.99, f) * 4);
          if (q > lastQuarter && q > 0) { lastQuarter = q; say2(`Making the video: ${q * 25} percent.`); }
        },
      });
      if (!alive) return;
      v.url = URL.createObjectURL(v.blob);
      made = v;
      vbusy = false;
      clip.src = v.url;
      clip.hidden = false;
      vacts.hidden = false;
      let canFile = false;
      try {
        canFile = typeof navigator.share === "function" && typeof navigator.canShare === "function"
          && navigator.canShare({ files: [new File([v.blob], sh.videoFileName(v, "race"), { type: v.type })] });
      } catch { canFile = false; }
      shareBtn.hidden = !canFile;
      paintVideo();
      say2("The video is ready.");
      saveBtn.focus({ preventScroll: true });
    } catch (err) {
      if (!alive) return;
      vbusy = false;
      paintVideo();
      if (err && err.name === "AbortError") say2("The video was cancelled.");
      else { console.warn("[replay] video", err); say2(sh.videoWhy("failed", "race")); }
      make.focus({ preventScroll: true });
    }
  });
  saveBtn.addEventListener("click", () => {
    if (!made) return;
    const a = document.createElement("a");
    a.href = made.url;
    a.download = sh.videoFileName(made, "race");
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
  shareBtn.addEventListener("click", async () => {
    if (!made || typeof navigator.share !== "function") return;
    try { await navigator.share({ files: [new File([made.blob], sh.videoFileName(made, "race"), { type: made.type })], title: "GuerillaType", url: location.href }); }
    catch (err) { if (!(err && err.name === "AbortError")) say2("Your browser would not share the video. Save it instead, then send the file."); }
  });

  /* The logs are played once, and the page is ready to play. */
  const ready = (async () => {
    /* The logs are played once for everything on the page (race-data.js). */
    await prepareRace(data, marks);
    text = data.text;
    const length = Array.from(text).length;
    const built = data.racers.map((r) => ({ n: r.n, handle: r.handle, pic: r.pic || null, rank: r.rank || null, you: !!r.you, rec: !!r.rec, place: r.place, wpm: r.wpm, acc: r.acc, ms: r.ms, mark: r.mark, length, tl: r.tl }));
    if (!alive) return;
    dockPlace();
    /* The list ends as the finish did, ties and all (engine/places.js). */
    racers = markTies(built.map((r) => ({ ...r, counted: true })));
    total = Math.max(totalOf(racers), 1);
    end = endOf(racers, total);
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
    if (!racers.some((r) => r.tl)) { total = 1; t = 1; end = 0; draw(true); play.disabled = true; range.disabled = true; }
    root.dataset.state = "paused";
    paintPlay();
    setupVideo();
  })();

  return {
    el: root,
    ready,
    play: setPlaying,
    /* The speed, as its button sets it: the finish at half speed. */
    setRate(v) { pop.set(String(v)); rate = v; root.dataset.rate = String(v); },
    /* Share the race's video, from the page's More. */
    openVideo() { vbox.hidden = false; vbox.scrollIntoView({ block: "nearest" }); if (!make.hidden) make.focus({ preventScroll: true }); },
    seek,
    focus() { play.focus({ preventScroll: false }); },
    destroy() {
      alive = false;
      playing = false;
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", relayout);
      if (abort) abort.abort();
      dropMade();
      wv.stop();
      if (dockQuery) dockQuery.removeEventListener("change", dockPlace);
      bar.remove();
      root.remove();
      if (!document.querySelector(".live-replay")) document.body.classList.remove("has-replay-dock");
    },
  };
}
