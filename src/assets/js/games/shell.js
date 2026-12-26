/* The game shell: one start screen, one arena, one pause menu and one
   end screen for every game (notes/games-review.md, "The shared shell").

   A game is a module with an id, its HUD, and create(api, mode), which
   returns the round: start(), frame(dt), key(ch, buffer), and the rest
   below. The shell owns everything a game should not have to think
   about: the page (start, play, pause, end), the arena's size above a
   phone's keyboard, the keys, the clock, sound, the screen reader,
   saving the round and judging achievements.

   THE ARENA. While a round is up the arena is fixed to the part of the
   screen a person can see: the VisualViewport, less the site's typing
   keyboard when it is up. On a computer it starts under the site's
   header; where there is little room (a phone, a landscape phone, a
   short window) it covers the header too. The page cannot scroll or be
   pinched under it, so the round never moves while it is played.

   THE KEYS. engine/input-capture.js, the practice page's own key
   capture: one key is one character, counted once; a dead key or an
   input method composes before anything counts; paste types nothing;
   the site's typing keyboard sends its keys the same way. A curly quote
   or dash (a phone's smart punctuation) is its plain key. The game says
   whether a key is right; a wrong key is counted and not typed (Typing
   Golf and Fireworks show it in their own text).

   A SLIP is taken out the same way in every game (the owner, December 25,
   2026). The right key straight after a wrong one goes on. Backspace after
   a wrong key takes out the wrong key and no right letter, and as many
   presses as there were wrong keys take out nothing more. With no slip,
   Backspace takes back the last letter. The shell counts the slips; a round
   that keeps its own `bad` hears unslip() as the mark goes, and one that
   counts slips itself, by its own rules, says ownSlips.

   TIME. Game time runs only while the round is playing: not during the
   countdown, a pause, or a hidden tab. A frame longer than 50 ms counts
   as 50 ms, so a stall never moves anything by a jump.

   THE SPEED (release games-faults). One speed for every game: the
   round's right keys, five to a word, over the round's time; in a game of
   running text, the letters of its whole right words, as in a test. A word
   half typed counts, and so does the wait for the next one.

   THE ROUND'S END. A person still typing presses a key or two after the
   round is over, and Play again has focus on the end card, so a Space
   or an Enter would press it. Keys do nothing until the card has been
   up for CARD_QUIET_MS and the typing has stopped, and a key held down
   since the round never counts (the end card's keys, below).

   SOUND (games/sounds.js, whose top says how a game uses it). Each round
   gives its game api.sound(id). The switch on the start screen and in the
   pause menu is the Settings switch, Game sounds.

   MUSIC (games/score/music.js, whose top says how a game uses it). A game
   names a theme, and its round says how it stands. The start screen's one
   switch turns the sounds and the music off and on together; the pause menu
   and Settings have a switch for each.

   THE END OF A ROUND may be shown before its card (finale, in finish). It
   counts nothing, a key skips it, and with motion off it is left out.

   PACE (games/pace.js, whose top says how a game uses it). A mode marked
   `pace` in the data has a stepper on the start screen. The round reads
   api.pace and api.weight, and a win keeps topPace and offers the next.

   THE BOARDS (plans/boards.md, "Game boards"). In a build with accounts,
   a signed-in person's round asks for a ticket from the account service
   as it begins (lb/game-post.js), and the shell keeps a log of the
   round: every key the round was given, Backspace and Enter, and the
   marks a game makes as a dispatch or a hole begins, each with its game
   time and what the game said of it (games/game-check.js). Ciphers,
   Typing Golf, and Typing Race wait for the ticket, up to a few seconds,
   and draw the round from its seed (api.rand), so the service can play it again. The
   round posts itself when it ends, under Post my runs to the boards,
   and one line under the end card's buttons says where it went. */

import { lastedText, lastedSpoken } from "./lasted.js";
import { bestChipHtml } from "../util/best-chip.js";
import { reducedMotion } from "../util/motion.js";
import { attachInput } from "../engine/input-capture.js";
import { gameField, GAME_FIELDS } from "../engine/missions.js";
import { plainKey } from "../engine/plain-keys.js";
import { setSoundPrefs, soundPrefsOf, getSoundPrefs, playKey, playMistake, playFinish } from "../engine/sounds.js";
import { gamePlayer, GAME_VOLUME } from "./sounds.js";
import { keptOf } from "./kept.js";
import { gameMusic, MUSIC_VOLUME } from "./score/music.js";
import { PACE, HARD_PACE, clampPace, nextPace, paceOf, paceWeight, topPaceOf } from "./pace.js";
import { tipFor, strip } from "./end-lines.js";
import { writePreference } from "../util/pref-write.js";
import { mountVirtualKeyboard, unmountVirtualKeyboard, highlightNextKey, syncVirtualKeyboard } from "../engine/virtual-keyboard.js";
import { siteKeyboard, keysForRound, usePhones, useSites, onPhones, touchLook, keepLook } from "../keyboards/touch-choice.js";
import { writeSetting } from "../util/pref-write.js";
import { getActive, updateActive } from "../profiles.js";
import { activeClock } from "../engine/active-time.js";
import { FLAG_WPM } from "../engine/limits.js";
import { reportService, reportTime, preloadTotals } from "../service-report.js";
import { sentences } from "../util/service-line.js";
import { todayIso } from "../util/format.js";
import { setRunning, setPaused } from "../util/run-state.js";
import { speedUnit, speedText, ruleText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { countUp } from "../fx/count-up.js";
import { Analytics } from "../analytics.js";
import { loadWords, wordsGot, roundLetters } from "./words.js";
/* Recent (release 43): a round begun is something started. */
import { noteStarted } from "../pins.js";
import { pinHereTarget } from "../pins-ui.js";
import { baseLetter } from "../engine/plain-keys.js";
/* The game boards (plans/boards.md, "Game boards"): which mode has one. */
import { boardOfMode, gameBoard } from "./game-boards.js";
import { LOG_RULES } from "./log-rules.js";
import { caps } from "./letters.js";
import { seeded } from "./ciphers-rules.js";

/* A round with fewer right keys than this is not kept, as the practice
   page keeps no run that short. */
export const MIN_KEYS = 10;
const COUNT_MS = 700;          // each step of the 3, 2, 1 countdown
const MAX_DT = 50;
/* A frame later than that is played in pieces of MAX_DT, so the round's clock
   keeps real time on a slow phone (plans/motion-2.md, M8): Fireworks ran at
   0.87 of it, on rounds that go to the boards. Past a quarter of a second
   the page was held up, and the rest is not played. */
const MAX_LAG = 250;
/* How long a seeded game waits for its ticket before it plays unseeded. */
const TICKET_WAIT_MS = 3000;
const MARK = "\u0001";
/* The end card takes no key for this long after it appears, or after the
   last key typed at it, and never waits more than the most. */
/* The end of a round shown before the card takes no key for this long. */
const TAIL_MS = 500;
const CARD_QUIET_MS = 600;
const CARD_QUIET_MOST_MS = 2000;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const rate = () => Math.max(1, Math.min(20, Number(window.__ttGameRate) || 1));

/* The start screen's line about the words: null when they are English
   because the person's list is. `names` are the languages' names by
   list prefix (src/_data/gameLangs.js); a language not among them has
   no list the site offers, and its words are English with no line. */
export function wordsLine({ words, lang, wanted, why }, names) {
  if (why === "small" && names[wanted]) return `The words are in English: your word list's language, ${names[wanted]}, has too few words of the lengths this game needs.`;
  if (why === "rtl" && names[wanted]) return `The words are in English: ${names[wanted]} is written right to left, and the games run left to right.`;
  if (why === "unread" && names[wanted]) return `The words are in English this time: the ${names[wanted]} words could not be loaded. Check your connection, then reload the page.`;
  if (lang === "en" || !names[lang]) return null;
  let example = null;
  for (const w of words) {
    for (const c of w) { const b = baseLetter(c); if (b !== c && /^[a-z]$/.test(b)) { example = [b, c]; break; } }
    if (example) break;
  }
  return `The words are in ${names[lang]}, the language of your word list.` + (example ? ` A plain letter types its accented form: ${example[0]} types ${example[1]}.` : "");
}

export function runGame(game) {
  const data = JSON.parse(($("gx-data") || {}).textContent || "{}");
  const root = $("gx");
  if (!root || !data.modes) return;
  const el = {
    start: $("gx-start"), arena: $("gx-arena"), end: $("gx-end"),
    modes: root.querySelectorAll("[data-gx-mode]"), modeLine: $("gx-mode-line"),
    startBtn: $("game-start"), pauseBtn: $("game-pause"), stats: $("gx-stats"), hudBest: $("gx-hud-best"),
    stage: $("gx-stage"), line: $("gx-line"), typed: $("gx-typed"), input: $("game-input"),
    pauseMenu: $("gx-pause-menu"), resumeBtn: $("gx-resume"), restartBtn: $("gx-restart"), quitBtn: $("gx-quit"),
    count: $("gx-count"), live: $("gx-live"), hint: $("gx-hint"),
    endTitle: $("gx-end-title"), endScore: $("gx-end-score"), endStats: $("gx-end-stats"), endBest: $("gx-end-best"),
    endNote: $("gx-end-note"), endAch: $("gx-end-ach"), endQuiet: $("gx-end-quiet"), endCard: $("gx-end-card"), againBtn: $("gx-again"), changeBtn: $("gx-change"), nextBtn: $("gx-next"), endTip: $("gx-end-tip"), endStrip: $("gx-end-strip"),
  };
  const profile = getActive() || {};
  const prefs = profile.preferences || {};
  setSoundPrefs(soundPrefsOf(prefs));
  const UNIT = speedUnit();
  /* The game's sounds, and their switch on the start screen and in the
     pause menu: one preference, the one Settings, Sound shows. */
  const sounds = gamePlayer(game.sounds, prefs);
  const music = gameMusic(prefs);
  const scored = !!game.score;
  const soundBtns = root.querySelectorAll("[data-gx-sound]");
  const isOn = (b) => (b.dataset.gxSound === "music" ? music.on : b.dataset.gxSound === "both" && scored ? sounds.on || music.on : sounds.on);
  function paintSound() {
    soundBtns.forEach((b) => {
      const on = isOn(b);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.querySelector("[data-gx-sound-icon]").innerHTML = icon(on ? "volume-2" : "volume-x");
    });
  }
  /* What the one switch turned off, it turns on again, and no more. */
  let turnedOff = null;
  soundBtns.forEach((b) => b.addEventListener("click", () => {
    const on = !isOn(b), which = b.dataset.gxSound;
    const both = which === "both" && scored;
    if (both && !on) turnedOff = [sounds.on, music.on];
    const [s, m] = both ? (on && turnedOff) || [true, true] : [which !== "music", which === "music"];
    const now = (getActive() || {}).preferences || {};
    /* On with the volume at nothing would still be silence. */
    if (s) { writePreference("gameSounds", on); if (on && now.gameSoundVolume === 0) writePreference("gameSoundVolume", GAME_VOLUME); }
    if (m) { writePreference("gameMusic", on); if (on && now.gameMusicVolume === 0) writePreference("gameMusicVolume", MUSIC_VOLUME); }
    sounds.set((getActive() || {}).preferences);
    music.set((getActive() || {}).preferences);
    setSoundPrefs(soundPrefsOf((getActive() || {}).preferences));
    paintSound();
  }));
  paintSound();
  const params = new URLSearchParams(location.search);

  /* ---- modes ---- */
  const modeIds = data.modes.map((m) => m.id);
  const alias = (data.aliases || {})[params.get("mode")];
  /* A game may open on the mode last played (`keepsMode`; preferences.gameMode, by game). */
  const keptMode = data.keepsMode ? ((((getActive() || {}).preferences) || {}).gameMode || {})[game.id] : null;
  let mode = modeIds.includes(params.get("mode")) ? params.get("mode") : alias || (modeIds.includes(keptMode) ? keptMode : data.modes[0].id);
  const modeOf = (id) => data.modes.find((m) => m.id === id) || data.modes[0];
  /* A mode may have an endless form (`endlessOf`): the tabs name the
     modes, and one list under them says which form is played. */
  const tabOf = (id) => modeOf(id).endlessOf || id;
  const endlessOf = (id) => (data.modes.find((m) => m.endlessOf === tabOf(id)) || {}).id || null;
  const lengthBox = $("gx-length");
  /* Which form opens: the one the address names (an endless mode, or its
     length, `length=90`); else the one last chosen (preferences.gameLength,
     by game); else endless in a mode whose only best is endless, so that
     it is in view; else the timed one. */
  const keptLength = ((((getActive() || {}).preferences) || {}).gameLength || {})[game.id];
  let chosen = modeOf(mode).endlessOf ? true
    : modeOf(mode).length && params.get("length") === modeOf(mode).length ? false
    : typeof keptLength === "string" ? keptLength === "endless" : null;
  function isEndless(tab) {
    if (chosen !== null) return chosen;
    const by = ((getActive() || {}).gameStats || {}).byMode || {};
    const has = (m) => ((m && by[m.key]) || {}).highScore > 0;
    const timed = has(modeOf(tab)), long = has(modeOf(endlessOf(tab)));
    return long && !timed;
  }
  const formOf = (tab) => (endlessOf(tab) && isEndless(tab) ? endlessOf(tab) : tab);
  mode = formOf(tabOf(mode));
  /* A game may keep a best apart (Keep the Fire's watch on another language's words). */
  const keyOf = (id) => (game.keyOf && game.keyOf(id)) || modeOf(id).key;

  /* Save results (release 517): off, a round is shown and then
     forgotten, as a run on the typing test is. */
  const saving = () => { try { return ((getActive() || {}).preferences || {}).saveResults !== false; } catch { return true; } };
  { const so = document.getElementById("gx-save-off"); if (so) so.hidden = saving(); }
  function readBest(id) {
    const m = keptOf(getActive(), modeOf(id));
    return { score: Number(m.highScore) || 0, streak: Number(m.bestStreak) || 0, wins: Number(m.wins) || 0, count: Number(m.bestCount) || 0, seconds: Number(m.bestSeconds) || 0 };
  }
  /* Each mode's tab carries the mode and your personal best in it (the
     quiet sweep, plans/quiet.md, section 7): the best under the name,
     and nothing there before there is one. The line under the tabs is
     shown only to say why a mode cannot start yet. */
  /* A game's score is a speed, or it is points. One whose modes differ
     (Star by Star) says which are which (`speedMode`). */
  const isSpeed = (id = mode) => !!game.formatScore && (!game.speedMode || game.speedMode(id));
  /* A best as it is kept: a speed's is a whole number, so it is said as one. */
  const scoreText = (n, id = mode) => (isSpeed(id) ? ruleText(n, UNIT) : n.toLocaleString());
  /* Modes drawn as icons name the chosen one, and its bests, under the row. */
  const nowLine = $("gx-now");
  function paintModes() {
    el.modes.forEach((b) => {
      const id = formOf(b.dataset.gxMode);
      const on = id === mode;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      const block = game.modeBlocked && game.modeBlocked(id, { readBest });
      b.toggleAttribute("data-blocked", !!block);
      const slot = b.querySelector("[data-gx-best]");
      const { score, seconds } = readBest(id);
      const html = score ? `<span class="visually-hidden">, personal best </span>${esc(scoreText(score, id))}` : "";
      /* A mode with two bests shows the longest round over the score. */
      const long = seconds ? `<span class="gx-mode__long"><span class="visually-hidden">, longest show </span>${lastedText(seconds)}</span>` : "";
      if (slot && slot.innerHTML !== long + html) slot.innerHTML = long + html;
      /* A mode may put its own word in place of its best (Keep the Fire's Tonight: the date). */
      const own = on && game.nowOf ? game.nowOf(id) : "";
      if (on && nowLine && own) nowLine.innerHTML = `<b>${esc(modeOf(id).label)}</b> <span>${esc(own)}</span>`;
      else if (on && nowLine) nowLine.innerHTML = [`<b>${esc(modeOf(id).label)}</b>`, score ? `<span>Best ${esc(scoreText(score, id))}</span>` : "", seconds ? `<span>Longest ${lastedText(seconds)}</span>` : ""].filter(Boolean).join(" ");
    });
    const block = game.modeBlocked && game.modeBlocked(mode, { readBest });
    if (lengthBox) {
      lengthBox.hidden = !endlessOf(mode);
      const pick = $("gx-length-in"), secs = Number(modeOf(tabOf(mode)).length) || 90;
      pick.options[0].textContent = secs % 60 ? `${secs} seconds` : `${secs / 60} minutes`;
      pick.value = modeOf(mode).endlessOf ? "endless" : "timed";
    }
    paintPace();
    el.modeLine.textContent = block || "";
    el.modeLine.hidden = !block;
    el.startBtn.disabled = !!block;
  }
  /* ---- the pace ----
     A range input under the number, so it is one control for the keyboard
     and a screen reader; the two ends are larger places to press. */
  const paceBox = $("gx-pace"), paceIn = $("gx-pace-in"), paceOut = $("gx-pace-out"), paceTop = $("gx-pace-top");
  const hasPace = (id) => modeOf(id).pace === true;
  function setPace(n) {
    const v = clampPace(n), key = keyOf(mode);
    const kept = ((getActive() || {}).preferences || {}).gamePace;
    writePreference("gamePace", { ...(kept && typeof kept === "object" ? kept : {}), [key]: v }, { quiet: true });
    paintPace();
  }
  function paintPace() {
    if (!paceBox) return;
    paceBox.hidden = !hasPace(mode);
    if (paceBox.hidden) return;
    const p = getActive(), v = paceOf(p, modeOf(mode)), top = topPaceOf(p, modeOf(mode));
    paceIn.value = String(v);
    paceIn.setAttribute("aria-valuetext", ruleText(v, UNIT));
    paceOut.textContent = ruleText(v, UNIT);
    paceTop.textContent = top ? `Highest won: ${ruleText(top, UNIT)}` : "";
    paceTop.hidden = !top;
    paceBox.querySelectorAll("[data-gx-pace-step]").forEach((b) => b.toggleAttribute("data-end", Number(b.dataset.gxPaceStep) < 0 ? v <= PACE.min : v >= PACE.max));
  }
  if (paceBox) {
    paceIn.addEventListener("input", () => setPace(paceIn.value));
    paceBox.querySelectorAll("[data-gx-pace-step]").forEach((b) => b.addEventListener("click", () => setPace(Number(paceIn.value) + Number(b.dataset.gxPaceStep) * PACE.step)));
  }

  if (lengthBox) $("gx-length-in").addEventListener("change", (e) => {
    chosen = e.target.value === "endless";
    const kept = ((getActive() || {}).preferences || {}).gameLength;
    writePreference("gameLength", { ...(kept && typeof kept === "object" ? kept : {}), [game.id]: e.target.value }, { quiet: true });
    choose(tabOf(mode));
  });
  /* ---- the place ----
     In a game with places: the one the address names (?place=, or the old
     mode a place once was), else the one last chosen, else the first.
     "surprise" is another each round. */
  const placeIn = $("gx-place-in"), placeIds = (data.places || []).flatMap((s) => s.list.map((p) => p.id));
  let placeLast = null;
  if (placeIn) {
    const kept = ((((getActive() || {}).preferences) || {}).gamePlace || {})[game.id], asked = [params.get("place"), params.get("mode"), kept].find((v) => v === "surprise" || placeIds.includes(v));
    if (asked) placeIn.value = asked;
    placeIn.addEventListener("change", () => {
      const all = ((getActive() || {}).preferences || {}).gamePlace;
      writePreference("gamePlace", { ...(all && typeof all === "object" ? all : {}), [game.id]: placeIn.value }, { quiet: true });
      choose(tabOf(mode));
    });
  }
  function placeNow() {
    if (!placeIn) return null;
    const from = placeIds.filter((id) => id !== placeLast);
    placeLast = placeIn.value === "surprise" ? from[Math.floor(Math.random() * from.length)] : placeIn.value;
    return placeLast;
  }
  el.modes.forEach((b) => b.addEventListener("click", () => choose(b.dataset.gxMode)));
  function choose(tab) {
    mode = formOf(tab);
    paintModes();
    paintKeys();
    const u = new URL(location.href);
    if (mode === data.modes[0].id) u.searchParams.delete("mode"); else u.searchParams.set("mode", mode);
    /* So a pin or a bookmark opens the form it was made on. */
    if (endlessOf(mode) && !modeOf(mode).endlessOf) u.searchParams.set("length", modeOf(mode).length); else u.searchParams.delete("length");
    if (placeIn && placeIn.value !== placeIds[0]) u.searchParams.set("place", placeIn.value); else u.searchParams.delete("place");
    history.replaceState(history.state, "", u);
  }
  paintModes();

  /* ---- the words' language ----
     A game of words (`words` in src/_data/games.js) says on its start
     screen which language its words are in, when that is not English or
     the person's list cannot serve it (games/words.js). */
  if (data.words && $("gx-words")) {
    let names = {};
    try { names = JSON.parse(($("gx-langs") || {}).textContent || "{}") || {}; } catch {}
    loadWords(game.id).then((src) => {
      paintKeys();
      const line = wordsLine(src, names);
      const p = $("gx-words");
      if (!p || !line) return;
      p.textContent = line;
      p.hidden = false;
    });
  }

  /* ---- HUD ---- */
  function paintHud() {
    const items = typeof game.hud === "function" ? game.hud(mode) : game.hud || [];
    el.stats.innerHTML = items.map((h) => `<div class="gx-stat gx-stat--${h.id}" data-hud="${h.id}"><dt class="gx-stat__label">${esc(h.label)}</dt><dd class="gx-stat__value" data-hud-value>${h.hearts ? "" : "0"}</dd></div>`).join("");
  }
  const hudCache = {};
  function hud(id, value, max) {
    const key = max == null ? String(value) : value + "/" + max;
    if (hudCache[id] === key) return;
    hudCache[id] = key;
    const v = el.stats.querySelector(`[data-hud="${id}"] [data-hud-value]`);
    if (!v) return;
    if (max != null) {
      v.innerHTML = Array.from({ length: max }, (_, i) => `<span class="gx-heart${i < value ? " is-full" : ""}">${icon("heart")}</span>`).join("")
        + `<span class="visually-hidden">${value} of ${max}</span>`;
    } else {
      /* The figure's own text is changed in place where it has one
         (plans/motion-2.md, fault 15). Setting textContent swaps the text
         node for a new one, and each swap made the browser check the
         page's :has() rules again, and so every element under them: in
         Typing Race, whose speed changes on every frame, 415 elements a
         frame and over half of each second on a slow phone. */
      const t = v.firstChild;
      if (t && t.nodeType === 3 && !t.nextSibling) t.nodeValue = String(value);
      else v.textContent = String(value);
    }
  }

  /* ---- state ---- */
  let state = "start";            // start | count | play | pause | end
  let round = null;               // the game's round
  let buffer = "";
  let bad = false;
  let slips = 0;                  // wrong keys since the last right one
  let eased = false;              // a small letter was taken for a capital (letters.js)
  let tally = null;
  let gameMs = 0;
  let lastTs = 0;
  let raf = 0;
  let countLeft = 0;
  let countTimer = 0;
  let vkbd = false;
  let stageW = 0, stageH = 0;
  const reduced = reducedMotion();
  root.toggleAttribute("data-reduced", reduced);

  const api = {
    stage: el.stage,
    line: el.line,
    get width() { return stageW; },
    get height() { return stageH; },
    get reduced() { return reduced; },
    get gameMs() { return gameMs; },
    get buffer() { return buffer; },
    unit: UNIT,
    hud,
    /* The round's pace in wpm, or null, and what a point is worth at it. */
    pace: null,
    /* Where the round is set, in a game with places, or null. */
    place: null,
    weight: 1,
    /* A life, a heart or a word lost: the strip marks it, the tip counts it. */
    lost(text) { if (tally) tally.lost.push({ t: gameMs, text: text || "" }); },
    sound: (id, how) => sounds.play(id, how),
    soundBus: (ahead) => sounds.bus(ahead),
    score: music,
    say,
    setBuffer(s) { buffer = s; bad = false; slips = 0; paintLine(); },
    /* The round is over. It ends after the key or frame that ended it
       has been counted, never in the middle of it. */
    end(outcome) {
      if (state !== "play" && state !== "count") return;
      state = "ending";
      cancelAnimationFrame(raf); raf = 0;
      queueMicrotask(() => finish(outcome || {}));
    },
    bump(kind) { tally.events[kind] = (tally.events[kind] || 0) + 1; },
    /* Keys judged wrong that were right after all, once the line was read
       to its space (running-line.js). */
    amend(n) { tally.right += n; tally.wrong -= n; },
    streak(n) { if (n > tally.bestStreak) tally.bestStreak = n; },
    /* An accented Latin letter lights its plain letter, which types it
       (games/words.js): the typing keyboard may have no key for it. */
    nextKey(ch, near = null) { if (!vkbd) return; const c = caps.ignore && ch != null ? ch.toLowerCase() : ch; highlightNextKey(c == null ? null : /^[a-z]$/i.test(baseLetter(c)) ? baseLetter(c) : c, near); },
    hint(text) { el.hint.textContent = text || ""; },
    /* The round's draws: seeded by the board's ticket, or Math.random. */
    rand: null,
    ticketDay: "",
    /* No round in this mode just now: `id` is the mode to choose, `line`
       what the start screen says. create() then returns null. */
    instead(id, line) { instead = { id, line }; },
    /* A dispatch or a hole begun, for the board's log. */
    mark() { logEvent(MARK, "-"); keepRound(); },
    /* A match's round broken off, as this browser kept it. */
    kept: null,
  };

  /* ---- the board's log ---- */
  let log = null;
  function logEvent(k, r) {
    if (!log || log.t.length >= 20000) return;
    const t = Math.round(gameMs);
    log.t.push(Math.max(0, t - log.last));
    log.last = Math.max(log.last, t);
    log.k += k;
    log.r += r;
  }
  function keepRound() { if (game.match && log && log.t.length) game.match.keep({ log: { t: log.t, k: log.k, r: log.r, v: LOG_RULES }, ms: gameMs }); }

  /* ---- the screen reader ---- */
  /* Every line said is said. The region is emptied and written a moment
     later, so the same words twice are read twice; a line that comes in
     that moment joins the one waiting (a letter that finishes a dispatch,
     then the dispatch), where it used to take its place and the first was
     never read. Once written, words stay long enough for a screen reader
     to take them. `only`: the end of the round, which says it all and
     waits for nothing. */
  const SAY_WAIT = 30, SAY_STAYS = 150;
  let sayTimer = 0, sayLines = [], saidAt = -Infinity;
  function writeLines() {
    sayTimer = 0;
    saidAt = performance.now();
    sayLines.forEach((text, i) => {
      if (i) el.live.append(" ");
      const s = document.createElement("span");
      s.textContent = text;
      el.live.append(s);
    });
    sayLines = [];
  }
  function emptyThenWrite() {
    el.live.textContent = "";
    sayTimer = setTimeout(writeLines, SAY_WAIT);
  }
  function say(text, { only = false } = {}) {
    if (only) { clearTimeout(sayTimer); sayTimer = 0; sayLines = []; }
    sayLines.push(text);
    if (sayTimer) return;
    const stays = only ? 0 : saidAt + SAY_STAYS - performance.now();
    if (stays > 0) sayTimer = setTimeout(emptyThenWrite, stays);
    else emptyThenWrite();
  }

  /* ---- the arena's size ---- */
  const header = document.querySelector(".site-header");
  function layout() {
    if (el.arena.hidden) return;
    const vv = window.visualViewport;
    const vh = vv ? vv.height : window.innerHeight;
    const top0 = vv ? vv.offsetTop : 0;
    const vk = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vkbd-h")) || 0;
    const cover = window.innerWidth < 640 || vh - vk < 600;
    let top = top0;
    if (!cover && header) top = Math.max(top0, header.getBoundingClientRect().bottom);
    const bottom = top0 + vh - vk;
    const h = Math.max(120, Math.round(bottom - top));
    el.arena.style.top = Math.round(top) + "px";
    el.arena.style.height = h + "px";
    el.arena.toggleAttribute("data-cover", cover);
    el.arena.toggleAttribute("data-compact", h < 440);
    /* A phone with its keyboard up may be a little over that: a panel of
       several lines needs its smaller spaces there too. The site's keyboard
       leaves the tallest phones 590 to 690 px, which is still a phone's stage
       with its keyboard up. */
    el.arena.toggleAttribute("data-short", h < (vk && window.innerWidth < 640 ? 700 : 560));
    el.arena.toggleAttribute("data-tiny", h < 250);
  }
  const ro = window.ResizeObserver ? new ResizeObserver((entries) => {
    for (const e of entries) {
      const r = e.contentRect;
      if (Math.round(r.width) === stageW && Math.round(r.height) === stageH) continue;
      stageW = Math.round(r.width); stageH = Math.round(r.height);
      if (round && round.resize) round.resize(stageW, stageH);
    }
  }) : null;
  if (ro) ro.observe(el.stage);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", layout);
    window.visualViewport.addEventListener("scroll", layout);
  }
  window.addEventListener("resize", layout);
  window.addEventListener("orientationchange", () => setTimeout(layout, 120));

  /* No scrolling and no pinching while the arena is up. */
  const stopTouch = (e) => {
    if (el.arena.hidden) return;
    if (e.touches && e.touches.length > 1) { e.preventDefault(); return; }
    const t = e.target;
    if (t && t.closest && t.closest(".vkbd,.gx-pause")) return;
    e.preventDefault();
  };
  document.addEventListener("touchmove", stopTouch, { passive: false });
  document.addEventListener("gesturestart", (e) => { if (!el.arena.hidden) e.preventDefault(); });

  /* ---- the typed line ---- */
  function paintLine() {
    if (game.ownsLine) { if (round && round.paintLine) round.paintLine(buffer, bad); return; }
    el.typed.innerHTML = buffer
      ? `<span class="gx-typed__text">${esc(buffer)}</span><span class="gx-typed__cursor" aria-hidden="true"></span>`
      : `<span class="gx-typed__cursor" aria-hidden="true"></span><span class="gx-typed__hint">${esc(game.lineHint || "Type here")}</span>`;
    el.line.toggleAttribute("data-bad", bad);
  }

  /* ---- keys ---- */
  function onChar(raw) {
    if (state !== "play" || !round) return;
    /* A phone's smart punctuation: “ ” ‘ ’ and the dashes are their
       plain keys. An em dash from "--" stands for two hyphens. */
    let chars = [raw];
    if (raw === "—") chars = ["-", "-"];
    for (const c of chars) { if (state !== "play") break; key(plainKey(c)); }
  }
  function key(typed) {
    /* Every key pressed is typing (release 311), by the game's own clock,
       which stands still while the game is paused. */
    if (clock) clock.key(gameMs);
    sounds.key();
    music.key();
    /* The key the round wanted, where it can say, for the tip. */
    const want = round.want ? round.want(buffer) : null;
    caps.used = 0;
    /* A game that matches the whole line says which case it is shown in. */
    const ch = round.shown ? round.shown(typed, buffer) : typed;
    const res = round.key(ch, buffer);
    logEvent(ch, res === "bad" ? "x" : res === "ignore" || !res ? "-" : "r");
    if (res === "ignore" || !res) return;
    if (res === "bad") {
      tally.wrong++;
      if (want) tally.missed[want] = (tally.missed[want] || 0) + 1;
      bad = true;
      slips++;
      playMistake();
      /* The person's own error sound, where they chose one, is enough. */
      if (!errorHeard()) sounds.play("wrong");
      paintLine();
      return;
    }
    if (caps.used) eased = true;
    tally.right++;
    tally.rights.push(gameMs);
    if (!buffer) tally.burstAt = gameMs;
    playKey(ch);
    bad = false;
    slips = 0;
    if (res === "done") {
      music.word();
      /* The speed of the keys alone: a word's letters after its first,
         over the time from its first key to its last. No card shows it;
         it is held to the site's flag limit (finish, below). */
      tally.typedChars += buffer.length;
      tally.typingMs += Math.max(0, gameMs - tally.burstAt);
      buffer = "";
    } else buffer += ch;
    paintLine();
    if (round.afterKey) round.afterKey(buffer);
  }
  function errorHeard() {
    const s = getSoundPrefs();
    return s.volume > 0 && s.errorSound !== "off" && (s.theme !== "off" || s.errorAlone);
  }
  function onBackspace(word) {
    if (state !== "play" || !round) return;
    if (clock) clock.key(gameMs);
    logEvent(word ? "\u007f" : "\b", "-");
    /* Straight after a wrong key it takes out that key, and no right letter. */
    if (slips && !round.ownSlips) {
      slips--;
      if (bad) { bad = false; if (round.unslip) round.unslip(); paintLine(); }
      if (!word) return;
      slips = 0;
    }
    /* A game that counts Backspace itself (Typing Golf, where each is a
       stroke) is given it whatever the line holds. */
    if (round.backspace) { round.backspace(word); bad = false; paintLine(); return; }
    if (!buffer) return;
    buffer = word ? "" : buffer.slice(0, -1);
    bad = false;
    paintLine();
    if (round.onBuffer) round.onBuffer(buffer);
  }
  function onEnter() {
    if (state !== "play" || !round) return;
    if (clock) clock.key(gameMs);
    logEvent("\n", "-");
    if (round.enter && round.enter(buffer) === "handled") return;
    buffer = "";
    bad = false;
    slips = 0;
    paintLine();
    if (round.onBuffer) round.onBuffer(buffer);
  }
  attachInput(el.input, el.arena, {
    onChar,
    onBackspace,
    onEnter,
    onEscape: () => { if (state === "play" || state === "count") pause(); else if (state === "pause") resume(); },
    onRestart: () => { if (state === "play" || state === "pause") restart(); },
    quickRestart: () => "off",
  });
  /* ---- the end card's keys ----
     On the window, before any other listener on the page: the button
     with focus, the site's one-key shortcuts and the page's scrolling
     all wait. A browser's own shortcuts (with Ctrl, Alt or Cmd) and the
     function keys go through. */
  let cardAt = 0, quietUntil = 0;
  const pressed = new Set();      // keys pressed at the card itself
  const keyId = (e) => e.code || e.key;
  const cardKey = (e) => (state === "ending" || state === "end") && !e.ctrlKey && !e.metaKey && !e.altKey
    && ([...String(e.key)].length === 1 || ["Enter", "Backspace", "Tab", "Escape"].includes(e.key));
  const drop = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
  function openCardKeys() {
    cardAt = performance.now();
    quietUntil = cardAt + CARD_QUIET_MS;
    pressed.clear();
  }
  window.addEventListener("keydown", (e) => {
    if (!cardKey(e)) return;
    const now = performance.now();
    if (e.repeat) { if (!pressed.has(keyId(e))) drop(e); return; }
    if (state === "ending" || now < quietUntil) {
      if (state === "end") quietUntil = Math.min(cardAt + CARD_QUIET_MOST_MS, now + CARD_QUIET_MS);
      drop(e);
      return;
    }
    pressed.add(keyId(e));
  }, true);
  /* Space presses a button as it comes up. */
  window.addEventListener("keyup", (e) => {
    if (cardKey(e) && !pressed.has(keyId(e))) drop(e);
    pressed.delete(keyId(e));
  }, true);
  /* A finger still typing on a phone's keyboard, or on the site's, lands
     on the card once the keyboard has gone. A mouse means its click. */
  let boardWasUp = false;
  el.end.addEventListener("click", (e) => {
    if (e.detail > 0 && (boardWasUp || e.pointerType === "touch") && (state === "ending" || (state === "end" && performance.now() < cardAt + CARD_QUIET_MS))) drop(e);
  }, true);
  /* Escape on the pause menu's buttons resumes too. */
  el.pauseMenu.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); resume(); } });

  /* ---- the loop ---- */
  function loop(ts) {
    raf = 0;
    if (state !== "play") return;
    /* window.__ttGameRate runs game time faster, for the gates only
       (scripts/check-games.mjs), so a 60-second round ends in 15. */
    let left = Math.min(MAX_LAG, Math.max(0, ts - lastTs));
    lastTs = ts;
    const t0 = performance.now();
    do {
      const dt = Math.min(MAX_DT, left) * rate();
      left -= MAX_DT;
      gameMs += dt;
      /* Drawn once, at the last piece. */
      round.frame(dt, gameMs, left <= 0);
    } while (left > 0 && state === "play");
    /* The round's own work per frame, kept for the gates: on a busy or
       slow machine the gap between frames says more about the machine
       than about the game. */
    costs[costAt++ % costs.length] = performance.now() - t0;
    if (state === "play" && round.mood && music.on && ts - moodAt > 100) { moodAt = ts; followRound(round.mood()); }
    if (state === "play") raf = requestAnimationFrame(loop);
  }
  /* How the round stands, for its music. A round that is decided before it is
     over (a car across the line, a fire gone out) has its end at once. One that
     is lost with a new best has the bright end. */
  const beats = (score, before) => saving() && tally.right >= MIN_KEYS && score > 0 && score > before.score;
  let moodAt = 0, sung = false;
  function followRound(mood) {
    if (mood && mood.over !== undefined) { if (!sung) { const best = readBest(mode); sung = music.end(mood.over || (best.score > 0 && beats(Math.round(mood.score || 0), best))); } return; }
    music.follow(mood);
  }
  const costs = new Float32Array(600);
  let costAt = 0;
  function startLoop() {
    cancelAnimationFrame(raf);
    lastTs = performance.now();
    raf = requestAnimationFrame(loop);
  }

  /* ---- the round's life ---- */
  /* What the end of a round needs, loaded while the first round starts,
     so ending one costs no wait and no stutter. */
  let recorder = null, catalog = null;
  let clock = null;
  function preload() {
    preloadTotals();
    if (!recorder) recorder = import("../engine/session-recorder.js").catch(() => null);
    if (!catalog) catalog = import("../engine/achievements.js").catch(() => null);
  }

  async function begin() {
    /* No burst from the last round over this one (plans/motion-2.md,
       fault 13). The module is asked for only where a show can be: once
       it has been loaded for a best, the browser has it at hand. */
    if (document.querySelector(".tt-fireworks")) import("../fx/best-fireworks.js").then((m) => m.stopFireworks()).catch(() => {});
    if (game.modeBlocked && game.modeBlocked(mode, { readBest })) return;
    if (state === "loading") return;
    state = "loading";
    root.dataset.state = "loading";
    preload();
    try { noteStarted(pinHereTarget(document.getElementById("gx-pin"))); } catch {}
    sounds.ready();
    sung = false;
    music.ready(game.score && game.score(mode));
    if (round && round.destroy) round.destroy();
    el.start.hidden = true;
    el.end.hidden = true;
    el.arena.hidden = false;
    root.dataset.state = "play";
    document.documentElement.classList.add("gx-lock");
    /* Focus inside the tap, so a phone raises its keyboard. */
    try { el.input.focus({ preventScroll: true }); } catch {}
    mountKeyboard();
    layout();
    el.arena.querySelector(".gx-hud__mode").textContent = modeOf(mode).label;
    el.hudBest.textContent = readBest(mode).score ? scoreText(readBest(mode).score) : "None yet";
    if (modeOf(mode).times && readBest(mode).seconds) el.hudBest.textContent = `${lastedText(readBest(mode).seconds)}, ${readBest(mode).score.toLocaleString()}`;
    buffer = ""; bad = false; slips = 0; eased = false;
    /* In a match everybody plays by the same rules. */
    caps.ignore = !game.match && ((getActive() || {}).preferences || {}).ignoreCapitalization === true;
    tally = { right: 0, wrong: 0, typedChars: 0, typingMs: 0, burstAt: 0, bestStreak: 0, events: {}, rights: [], lost: [], missed: {} };
    api.pace = hasPace(mode) ? paceOf(getActive(), modeOf(mode)) : null;
    api.place = placeNow();
    /* The bar over the round names the place, where there is one to name. */
    if (api.place && !modeOf(mode).times) el.arena.querySelector(".gx-hud__mode").textContent = data.places.flatMap((v) => v.list).find((v) => v.id === api.place).label;
    api.weight = paceWeight(api.pace);
    /* The round's active time (release 311; engine/active-time.js). */
    clock = activeClock();
    gameMs = 0;
    el.stage.innerHTML = "";
    el.hint.textContent = "";
    Object.keys(hudCache).forEach((k) => delete hudCache[k]);
    paintHud();
    const r = el.stage.getBoundingClientRect();
    stageW = Math.round(r.width); stageH = Math.round(r.height);
    /* The board's ticket (lb/game-post.js), asked for as the round
       begins. A game whose round is drawn from it waits for it. */
    log = { t: [], k: "", r: "", last: 0 };
    api.rand = null;
    api.ticketDay = "";
    boardStart = null;
    /* A match (games/golf-match.js) gives the round its draws, and goes on
       with one broken off; it is on no board. */
    let kept = null;
    if (game.match) {
      const t = await game.match.begin();
      if (state !== "loading") return;
      if (!t) { backToStart(); el.modeLine.textContent = game.match.line; el.modeLine.hidden = !game.match.line; return; }
      api.rand = seeded(t.seed);
      kept = api.kept = t.kept;
    }
    const boardId = game.match ? null : boardOfMode(game.id, mode);
    /* A round that cannot count (Ciphers' Daily played again on this
       device) asks for no ticket; its card still says why. */
    const skip = !!(game.skipBoard && game.skipBoard(mode));
    /* With Save results off the round posts nowhere, so it asks for no ticket. */
    if (boardId && apiTagged() && saving()) {
      boardStart = import("../lb/game-post.js").then((m) => m.startRound(boardId, { ticket: !skip })).catch(() => null);
      if (!skip && ["replay", "race"].includes(gameBoard(boardId).check)) {
        const late = {};
        const t = await Promise.race([boardStart, new Promise((res) => setTimeout(() => res(late), TICKET_WAIT_MS))]);
        if (state !== "loading") return;
        if (t && t.ticket) { api.rand = seeded(t.seed); api.ticketDay = t.day || ""; }
        /* No ticket in time: the round plays unseeded, and its card says
           it was not posted (signed out, it says nothing). */
        else if (t === late) boardStart = boardStart.then((s) => (s ? { error: "no_ticket", me: s.me } : null));
      }
    }
    instead = null;
    round = await game.create(api, mode);
    /* A round that could not be had (Typing Race's record): back to the
       start screen, with another mode chosen and the reason said. */
    if (!round) { backToStart(); return; }
    if (kept) {
      let t = 0; const rights = [...kept.log.r].reduce((all, r, i) => { t += kept.log.t[i]; if (r === "r") all.push(t); return all; }, []);
      log = { ...kept.log, t: [...kept.log.t], last: t };
      gameMs = kept.ms;
      Object.assign(tally, { right: rights.length, rights, wrong: [...kept.log.r].filter((r) => r === "x").length });
    }
    if (siteKeyboard("game", prefsNow()) && signOf(roundKeys()) !== keysAre) { unmountKeyboard(); mountKeyboard(); layout(); }
    if (round.resize) round.resize(stageW, stageH);
    paintLine();
    setRunning(true);
    if (data.keepsMode) { const kept = ((getActive() || {}).preferences || {}).gameMode; writePreference("gameMode", { ...(kept && typeof kept === "object" ? kept : {}), [game.id]: mode }, { quiet: true }); }
    say(`${data.title}, ${modeOf(mode).label}. ${game.startSay ? game.startSay(mode) : ""}`);
    Analytics.gameStart({ mode: keyOf(mode), speed: 1 });
    /* The numbers over the stage stand as the round will begin them. */
    if (round.ready) round.ready();
    countdown(() => { if (round.start) round.start(); });
  }
  function countdown(then) {
    state = "count";
    root.dataset.state = "count";
    countLeft = 3;
    el.count.hidden = false;
    const step = () => {
      if (state !== "count") return;
      if (countLeft === 0) {
        sounds.play("go");
        el.count.hidden = true;
        state = "play";
        root.dataset.state = "play";
        pendingStart = null;
        music.hold(false);
        if (then) then();
        then = null;
        startLoop();
        return;
      }
      sounds.play("countdown");
      el.count.textContent = String(countLeft);
      el.count.classList.remove("is-tick");
      void el.count.offsetWidth;
      el.count.classList.add("is-tick");
      countLeft--;
      countTimer = setTimeout(step, COUNT_MS / rate());
    };
    clearTimeout(countTimer);
    step();
    pendingStart = then;
  }
  let pendingStart = null;
  let boardStart = null;
  const apiTagged = () => !!document.querySelector('meta[name="gt-api"]');

  function pause() {
    if (state !== "play" && state !== "count") return;
    /* A round that is only being looked at (`resting`) has no clock to stop,
       and the Paused card would stand over the picture. */
    if (state === "play" && round && round.resting && round.resting()) return;
    /* A pause counts nothing, however long. */
    if (clock) clock.pause();
    const wasCount = state === "count";
    clearTimeout(countTimer);
    cancelAnimationFrame(raf); raf = 0;
    el.count.hidden = true;
    state = "pause";
    root.dataset.state = "pause";
    el.pauseMenu.hidden = false;
    syncVirtualKeyboard();
    pausedFromCount = wasCount;
    /* "/" opens search while a game is paused (shortcuts.js). */
    setPaused(true);
    keepRound();
    sounds.play("pause");
    music.hold(true);
    say("Paused.");
    setTimeout(() => { if (state === "pause") el.resumeBtn.focus({ preventScroll: true }); }, 0);
  }
  let pausedFromCount = false;
  let instead = null;
  let nextGo = null;
  let speedKeys = 0;
  let speedMs = 0;               // the time the last card's speed was taken over
  function backToStart() {
    unmountKeyboard();
    clock = null; log = null; boardStart = null;
    document.documentElement.classList.remove("gx-lock");
    el.arena.hidden = true;
    el.start.hidden = false;
    state = "start";
    root.dataset.state = "start";
    try { el.input.blur(); } catch {}
    if (instead) choose(tabOf(instead.id)); else paintModes();
    if (instead) { el.modeLine.textContent = instead.line; el.modeLine.hidden = false; }
    el.startBtn.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function resume() {
    if (state !== "pause") return;
    sounds.play("resume");
    el.pauseMenu.hidden = true;
    setPaused(false);
    syncVirtualKeyboard();
    try { el.input.focus({ preventScroll: true }); } catch {}
    layout();
    countdown(pausedFromCount ? pendingStart : null);
    /* The count has begun: the list of layouts is shut, and the panel of sizes with it. */
    syncVirtualKeyboard();
  }
  /* A round begun again, or left with the page, reports the typing it
     had (release 311): its points to Service, as a round's are. */
  function leaveRound() {
    if (!clock || !clock.ms || !saving()) { clock = null; return; }
    const keys = tally.right + tally.wrong;
    reportService({ activeMs: clock.ms, acc: keys ? (tally.right / keys) * 100 : 0, keys, even: clock.even, run: true });
    reportTime(clock.ms, { even: clock.even });
    clock = null;
  }
  addEventListener("pagehide", () => { if (state === "play" || state === "pause" || state === "count") leaveRound(); });
  function restart() {
    leaveRound();
    clearTimeout(countTimer);
    cancelAnimationFrame(raf); raf = 0;
    el.pauseMenu.hidden = true;
    setPaused(false);
    state = "start";
    begin();
  }

  /* What to try next, and the round drawn: the speed in each part of it,
     and a mark where something was lost. */
  function paintLook(sum) {
    const tip = sum.tip != null ? String(sum.tip) : tipFor({ ...tally, won: !!sum.won });
    el.endTip.textContent = tip;
    el.endTip.hidden = !tip;
    const s = strip({ rights: tally.rights, lost: tally.lost, ms: sum.untilMs || gameMs });   // to the last key, where a picture is looked at after it
    el.endStrip.hidden = !s;
    if (!s) return;
    const n = s.marks.length;
    $("gx-strip-bars").innerHTML = s.bars.map((b) => `<span class="gx-strip__bar" style="--h:${(s.top ? b.wpm / s.top : 0).toFixed(3)}" title="${esc(`${Math.round(b.from / 1000)} to ${Math.round(b.to / 1000)} s: ${speedText(b.wpm, UNIT)}`)}"></span>`).join("")
      + s.marks.map((x) => `<span class="gx-strip__mark" style="--x:${x.toFixed(4)}"></span>`).join("");
    $("gx-strip-bars").setAttribute("aria-label", `Your speed through the round, ${speedText(Math.min(...s.bars.map((b) => b.wpm)), UNIT)} at the slowest and ${speedText(s.top, UNIT)} at the fastest.${n ? ` ${n} lost.` : ""}`);
    $("gx-strip-top").textContent = `Fastest ${speedText(s.top, UNIT)}`;
    $("gx-strip-lost").hidden = !n;
    $("gx-strip-lost").lastElementChild.textContent = `${n} lost`;
  }

  /* A key or a press skips it at once, but for the first TAIL_MS: a person
     still typing sends a key or two after the round is over. */
  function showEnd(of, ms) {
    return new Promise((done) => {
      const t0 = performance.now(), wakes = ["keydown", "input", "pointerdown"]; let was = t0, up = true;
      const end = () => { if (!up) return; up = false; clearTimeout(late); for (const w of wakes) window.removeEventListener(w, skip, true); done(); };
      const skip = (e) => { if (performance.now() - t0 < TAIL_MS || e.repeat || ["Shift", "Control", "Alt", "Meta"].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); end(); };
      const step = (now) => { if (!up) return; if (now - t0 >= ms || document.hidden) { end(); return; } of.finaleFrame(Math.min(MAX_DT, Math.max(0, now - was))); was = now; requestAnimationFrame(step); };
      const late = setTimeout(end, ms + 600);
      for (const w of wakes) window.addEventListener(w, skip, { capture: true, passive: false });
      requestAnimationFrame(step);
    });
  }
  async function finish(outcome) {
    cancelAnimationFrame(raf); raf = 0;
    clearTimeout(countTimer);
    state = "ending";
    preload();
    const sum = round.summary ? round.summary(outcome) : {};
    const shows = round.finale && !reduced ? round.finale({ ...outcome, won: sum.won }) || 0 : 0, ended = round;
    if (!shows && round.destroy) round.destroy();
    setRunning(false);
    boardWasUp = vkbd;
    unmountKeyboard();
    document.documentElement.classList.remove("gx-lock");
    el.pauseMenu.hidden = true;
    el.count.hidden = true;
    if (!sounds.on && !music.on) playFinish();

    /* The round's active time and its Service points (release 311). */
    const activeMs = clock ? clock.ms : 0;
    const even = clock ? clock.even : false;
    clock = null;
    /* The round's speed, the one speed a person is shown. */
    const roundMs = sum.typedMs || gameMs;          // without the rests a game gives, or the looking when the typing is done
    speedMs = roundMs;
    speedKeys = sum.speedKeys ?? tally.right;       // whole right words, where a mistake can be left
    const wpm = roundMs > 0 ? (speedKeys / 5) / (roundMs / 60000) : 0;
    /* The fastest the keys themselves came, for the flag limit only. */
    const typingMin = tally.typingMs / 60000;
    const burst = Math.max(wpm, sum.burstWpm != null ? sum.burstWpm : (typingMin > 0 ? (tally.typedChars / 5) / typingMin : 0));
    const keys = tally.right + tally.wrong;
    const acc = keys ? Math.round((tally.right / keys) * 1000) / 10 : 0;
    const score = Math.max(0, Math.round(sum.score || 0));
    const before = readBest(mode);
    const kept = tally.right >= MIN_KEYS;
    const counts = sum.counts !== false;           // a lost race sets no best
    /* Save results off (release 517): nothing of the round is kept or
       sent: no Service, no site totals, no best, no daily count, no
       mission, no achievement, no board and no analytics. */
    const save = saving();
    const isBest = counts && beats(score, before);
    /* The heading and the fireworks: a best was beaten, or the round was
       won. A first round that was lost beat nothing. */
    /* The other best of a mode with two: the longest round, in whole seconds. */
    const seconds = modeOf(mode).times ? Math.floor((sum.typedMs || 0) / 1000) : 0;
    const isLongest = save && kept && seconds > before.seconds;
    const newBest = (isBest && (before.score > 0 || !!sum.won)) || (isLongest && before.seconds > 0);
    /* A round given up makes no sound; one that ran its time closes softly. */
    if (!outcome.quit) {
      const lost = sum.won === false || !!sum.lost;
      /* The music plays its own end, in the place of these: the bright one for a
         new best too, though the round was lost. */
      const good = newBest || !lost, ended = sung || ((lost || sum.won || newBest) && music.end(good));
      if (!ended) { music.stop(); sounds.play(newBest ? "best" : lost ? "lose" : sum.won ? "win" : "wave"); }
    } else music.stop();
    /* Service (release 311): every round's typing counts, kept or not;
       a speed over the site's flag limit counts nothing. */
    const service = save ? reportService({ activeMs, acc, keys, suspect: burst > FLAG_WPM, even, run: true }) : { text: "", line: "" };
    if (save) reportTime(activeMs, { suspect: burst > FLAG_WPM, even });
    let earned = [], quiet = 0;
    if (kept && save) {
      /* What the profile proved before this round was saved: earned by
         the history (by runs typed before the catalog grew, say), so the
         card says so in one line and lists only what the round earned
         (the owner's report of November 22, 2026). */
      let lib = null, before = null;
      try { lib = await catalog; } catch {}
      try {
        updateActive((p) => {
          try { before = lib && lib.passing ? lib.passing(p) : null; } catch { before = null; }
          p.gameStats = p.gameStats || { rounds: 0, totalCaught: 0 };
          p.gameStats.byMode = p.gameStats.byMode || {};
          const k = keyOf(mode);
          const m = p.gameStats.byMode[k] || { highScore: 0, bestStreak: 0, rounds: 0, totalCaught: 0 };
          if (counts && score > (m.highScore || 0)) m.highScore = score;
          if (seconds > (Number(m.bestSeconds) || 0)) m.bestSeconds = seconds;
          if (tally.bestStreak > (m.bestStreak || 0)) m.bestStreak = tally.bestStreak;
          m.bestCount = Math.max(Number(m.bestCount) || 0, sum.count || 0);
          if (sum.won) m.wins = (m.wins || 0) + 1;
          /* The highest pace won (games/pace.js), beside the best. */
          if (sum.won && api.pace) m.topPace = Math.max(Number(m.topPace) || 0, api.pace);
          if (sum.won && api.pace >= HARD_PACE) m.hardWins = (Number(m.hardWins) || 0) + 1;
          /* The best accuracy of a kept round, for Stats (stats/games-view.js). */
          if (keys) m.bestAcc = Math.max(Number(m.bestAcc) || 0, acc);
          m.rounds = (m.rounds || 0) + 1;
          m.totalCaught = (m.totalCaught || 0) + (sum.count || 0);
          m.lastPlayedAt = new Date().toISOString();
          p.gameStats.byMode[k] = m;
          /* What a game keeps of its own (Fireworks' shells). */
          if (sum.keep) sum.keep(p);
          p.gameStats.rounds = (p.gameStats.rounds || 0) + 1;
          p.gameStats.totalCaught = (p.gameStats.totalCaught || 0) + (sum.count || 0);
          /* The round counts toward the daily goal (engine/daily-goal.js):
             today's bucket of profile.daily, in fields of its own, so the
             runs, the calendar on Stats and the streak, which read
             `sessions`, are what they were. sync/merge.js adds them up
             across devices, and leaves them out of a day without games. */
          const day = todayIso();
          p.daily = p.daily && typeof p.daily === "object" ? p.daily : {};
          const b = p.daily[day] || { sessions: 0, timeMs: 0, chars: 0 };
          b.games = (Number(b.games) || 0) + 1;
          /* Time typed is the one measure (release 311): active time. */
          b.gameMs = (Number(b.gameMs) || 0) + Math.max(0, Math.round(activeMs));
          b.gameChars = (Number(b.gameChars) || 0) + Math.max(0, Math.round(tally.typedChars || 0));
          /* And this game's own rounds, for a mission of one game
             (engine/missions.js, gameField; release 223). */
          const gf = gameField(game.id);
          if (GAME_FIELDS.includes(gf)) b[gf] = (Number(b[gf]) || 0) + 1;
          p.daily[day] = b;
          return p;
        });
      } catch {}
      try {
        const rec = await recorder;
        const got = rec.settleAchievements({ game: game.id, mode: keyOf(mode) }, before) || {};
        earned = got.earned || [];
        quiet = (got.quiet || []).length;
      } catch {}
    }
    if (save) try {
      Analytics.gameOver({ mode: keyOf(mode), score, caught: sum.count || 0, missed: sum.missed || 0, bestStreak: tally.bestStreak, speed: 1 });
      if (isBest) Analytics.gameNewBest({ mode: keyOf(mode), score });
    } catch {}

    /* A game may show how the round went before its card: finale(outcome)
       gives the time it takes in ms, and finaleFrame(dt) draws it. The round
       is over and kept by now, so nothing here is counted. */
    if (shows) { await showEnd(ended, shows / rate()); if (ended.destroy) ended.destroy(); }
    /* The end screen. */
    el.arena.hidden = true;
    el.end.hidden = false;
    const title = newBest && seconds ? (isLongest && isBest ? "Your longest show and highest score" : isLongest ? "Your longest show" : "Your highest score") : newBest ? "New personal best" : sum.title || "Round over";
    el.endTitle.textContent = title;
    /* Typing Race's score is its speed, so the card says it once, exact,
       and has no row for it. */
    el.endScore.innerHTML = isSpeed()
      ? `<span class="gx-end__big">${esc(speedText(wpm, UNIT))}</span>`
      : `<span class="gx-end__big">${score.toLocaleString()}<span class="gx-end__unit"> ${esc(sum.unit || "points")}</span></span>`;
    if (seconds) el.endScore.innerHTML = `<span class="gx-end__big">${lastedText(seconds)}</span>`;
    const scoreSaid = seconds ? `It lasted ${lastedSpoken(seconds)}, and scored ${score.toLocaleString()} points` : el.endScore.textContent.trim();
    /* The score counts up as the card comes, and it alone: a setting such as
       the pace is not earned (plans/motion-2.md, M8). */
    if (!seconds) countUp([el.endScore.querySelector(".gx-end__big")]);
    const rows = [
      ["Accuracy", keys ? acc + "%" : "Nothing typed"],
      ...(isSpeed() ? [] : [["Speed", speedText(wpm, UNIT)]]),
      ...(sum.rows || []),
    ];
    /* A round won says so in the good color (December 12, 2026). */
    el.endStats.innerHTML = rows.map(([k, v]) => `<div class="gx-end__stat${k === "Result" && v === "Won" ? " gx-end__stat--won" : ""}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
    /* A win at a pace offers the next, beside Play again. */
    const next = sum.won && api.pace ? nextPace(api.pace) : null;
    el.nextBtn.hidden = !next && !sum.next;
    delete el.nextBtn.dataset.pace;
    /* A game may offer its own next round: { label, go } (Star by Star). */
    nextGo = sum.next ? sum.next.go : null;
    if (sum.next) el.nextBtn.textContent = sum.next.label;
    if (next) { el.nextBtn.dataset.pace = String(next); el.nextBtn.textContent = `Try ${ruleText(next, UNIT)}`; }
    if (api.pace) el.endStats.insertAdjacentHTML("beforeend", `<div class="gx-end__stat"><dt>Pace</dt><dd>${esc(sum.pace || ruleText(api.pace, UNIT))}</dd></div>`);
    paintLook(sum);
    /* A game may add a table of its round (Typing Golf's scorecard):
       { caption, head, rows, foot }, text only. It may add marks, one a
       row: { className, d, fill }, a small drawing before the row's name,
       built as nodes and hidden from a screen reader. */
    if (el.endCard) {
      const card = sum.card;
      el.endCard.hidden = !(card && card.rows && card.rows.length);
      el.endCard.innerHTML = el.endCard.hidden ? "" : `<table class="gx-end__table"><caption>${esc(card.caption || "")}</caption>`
        + `<thead><tr>${card.head.map((h, i) => `<th scope="col"${i ? ' class="gx-end__num"' : ""}>${esc(h)}</th>`).join("")}</tr></thead>`
        + `<tbody>${card.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td class="gx-end__num">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody>`
        + (card.foot ? `<tfoot><tr>${card.foot.map((c, i) => (i ? `<td class="gx-end__num">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr></tfoot>` : "")
        + `</table>`;
      if (!el.endCard.hidden && card.marks) {
        const node = (tag, attrs) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };
        el.endCard.querySelectorAll("tbody th").forEach((th, i) => {
          const mark = card.marks[i];
          if (!mark) return;
          const svg = node("svg", { class: mark.className, viewBox: "0 0 20 20", "aria-hidden": "true" });
          svg.append(node("path", { d: mark.d, fill: mark.fill }));
          th.prepend(svg);
        });
      }
    }
    const after = readBest(mode);
    const fmt = (n) => scoreText(n);
    const bestText = isBest
      ? (before.score ? `Your last best was ${fmt(before.score)}.` : newBest ? "Your first personal best in this mode." : "Your first score in this mode.")
      /* A race's best is kept in whole wpm, so a round as fast is level
         with it, whatever its decimals. */
      : isSpeed() && kept && counts && score === after.score ? "Level with your personal best, to the whole wpm."
        : after.score ? `Your personal best: ${fmt(after.score)}.` : "";
    /* The round's service points (util/service-line.js) and a Service
       milestone's quiet line (engine/service.js, milestoneLine). */
    /* Two facts, two soft chips (the owner, December 12, 2026: "not a
       wall of text"): the best, on soft gold when this round set it,
       with its figure in bold; and the service points, the gain in
       bold. The words and the space between the two are as before. */
    const svc = sentences(service.text, service.line);
    const chip = (name, is, was, now, f) => (is && was ? `<span class="results__chip results__chip--best is-new">${name}. The last was <b class="results__chip-v">${esc(f(was))}</b>.</span>` : is ? "" : bestChipHtml(`${name}: ${f(now)}.`));
    const bestHtml = seconds ? [chip("Longest show", isLongest, before.seconds, after.seconds, lastedText), chip("Highest score", isBest, before.score, after.score, (n) => n.toLocaleString())].filter(Boolean).join(" ") || "Your first show in this mode."
      : !bestText ? ""
      : newBest ? `<span class="results__chip results__chip--best is-new">${before.score ? `Your last best was <b class="results__chip-v">${esc(fmt(before.score))}</b>.` : esc(bestText)}</span>`
        : bestChipHtml(bestText);
    const svcHtml = svc ? `<span class="results__chip gx-end__svc">${esc(svc).replace(/^(\+[\d,.]+)/, '<b class="results__chip-v">$1</b>')}</span>` : "";
    el.endBest.innerHTML = [bestHtml, svcHtml].filter(Boolean).join(" ");
    el.endNote.hidden = kept && save;
    el.endNote.textContent = !save ? "Save results is off, so this round is not saved and counts toward nothing."
      : kept ? "" : `This round is not kept: it had fewer than ${MIN_KEYS} right keys.`;
    if (earned.length) {
      let byId = null;
      try { byId = (await catalog).byId; } catch {}
      el.endAch.innerHTML = earned.map((id) => {
        const a = byId && byId(id);
        return `<li>${icon("trophy")}<span><strong>${esc(a ? a.name : id)}</strong>${a ? ". " + esc(a.desc) : ""}</span></li>`;
      }).join("");
      el.endAch.hidden = false;
    } else { el.endAch.hidden = true; el.endAch.innerHTML = ""; }
    if (el.endQuiet) {
      let lib = null;
      if (quiet) { try { lib = await catalog; } catch {} }
      el.endQuiet.hidden = !(quiet && lib && lib.quietHtml);
      el.endQuiet.innerHTML = el.endQuiet.hidden ? "" : lib.quietHtml(quiet);
    }
    say(`${title}. ${scoreSaid}. ${keys ? `Accuracy ${rows[0][1]}` : "Nothing typed"}${isSpeed() ? "" : `, speed ${rows[1][1]}`}.${earned.length ? " Achievement earned." : ""}`, { only: true });
    /* A game may mark a new personal best its own way (Star Shooter's
       fireworks); it is told whether motion is reduced. */
    if (newBest) {
      /* Every game's new best has fireworks (fx/best-fireworks.js); a game
         may still draw its own celebration. */
      if (game.celebrate) { try { Promise.resolve(game.celebrate({ reduced, root: el.end })).catch(() => {}); } catch {} }
      else import("../fx/best-fireworks.js").then((m) => {
        const prefs = (getActive && getActive() || {}).preferences || null;
        const big = el.endScore.querySelector(".gx-end__big");
        /* A score has no unit, so no round numbers. With the games' sounds
           off, the show at a game's end is quiet too. */
        return m.celebrateBest({
          prefs, host: el.end, quiet: !sounds.on,
          deed: { now: score, prev: before.score, unit: "", figure: big ? fmt(score) : "", gain: isSpeed() || !before.score ? "" : (score - before.score).toLocaleString("en-US") },
        });
      }).catch(() => {});
    }
    /* The board (lb/game-post.js): the round posts itself, and one line
       under the buttons says where it went. A round that is not kept
       says nothing more. */
    const boardBox = document.getElementById("gx-end-board");
    if (boardBox) { boardBox.hidden = true; boardBox.textContent = ""; }
    const boardId = boardOfMode(game.id, mode);
    if (boardBox && boardStart && boardId && kept && save) {
      const roundLog = { t: log.t, k: log.k, r: log.r, v: LOG_RULES, ...(sum.how ? { h: sum.how } : {}) };
      const claimed = { score: sum.posts ?? score, ms: Math.round(gameMs), won: !!sum.won, count: Number(sum.count) || 0, quit: !!outcome.quit, ...(sum.lang ? { lang: sum.lang } : {}), ...(api.pace ? { pace: api.pace } : {}) };
      /* A race's mode is its ghost's speed, in the reader's unit. */
      const name = `${data.title}, ${modeOf(mode).ghost ? ruleText(modeOf(mode).ghost, UNIT) : modeOf(mode).label}`;
      const notCounted = eased ? "Not posted: Ignore capitalization is on." : game.notCounted ? game.notCounted(mode) : "";
      import("../lb/game-post.js")
        .then((m) => m.postRound(boardBox, boardStart, { board: boardId, name, log: roundLog, claimed, texts: sum.texts || null, counts: counts && !eased && !(game.offBoard && game.offBoard(mode)), notCounted }))
        .catch(() => {});
    }
    /* What a game adds under its end card (Fireworks' shells). */
    if (game.match) game.match.end({ root: el.end, log: { t: log.t, k: log.k, r: log.r, v: LOG_RULES }, claimed: { score, ms: Math.round(gameMs) }, card: sum.holes || [] }).catch(() => {});
    if (game.afterEnd) { try { game.afterEnd({ mode, root: el.end }); } catch {} }
    try { el.input.blur(); } catch {}
    el.end.scrollIntoView({ block: "start", behavior: "instant" });
    /* On a short screen, no further than brings Play again clear of the
       tab bar (the page's scroll-padding-bottom, navigation.css). */
    el.againBtn.scrollIntoView({ block: "nearest", behavior: "instant" });
    el.againBtn.focus({ preventScroll: true });
    paintModes();
    round = null;
    openCardKeys();
    state = "end";
    root.dataset.state = "end";
  }

  function quit() {
    if (game.match && ["pause", "play", "count"].includes(state)) { keepRound(); leaveRound(); setPaused(false); setRunning(false); game.match.away(); return; }
    if (state === "pause" || state === "play" || state === "count") { state = "ending"; finish({ quit: true }); }
  }

  /* ---- the typing keyboard (Settings, Keyboard, This device) ---- */
  /* Closed once, it stays closed on this device, and the way back is here:
     on the start screen, and where a round is paused. */
  const prefsNow = () => ((getActive() || {}).preferences) || {};
  const backKeys = root.querySelectorAll("[data-gx-keys]");
  const paintKeys = () => { for (const b of backKeys) b.hidden = !onPhones(prefsNow()) || !roundKeys(); };
  for (const b of backKeys) b.addEventListener("click", () => { useSites(); paintKeys(); if (state === "pause") { mountKeyboard(); layout(); el.resumeBtn.focus({ preventScroll: true }); } else el.startBtn.focus({ preventScroll: true }); });
  paintKeys();
  /* The keys of this round, by the letters of its own words. Where those are
     not read yet, by English; begin() asks again when the round has them. */
  function roundKeys() {
    const from = game.wordsFrom ? game.wordsFrom(mode) : data.words ? game.id : null, src = from && wordsGot(from), lang = src ? src.lang : "en";
    const own = (typeof game.needed === "function" ? game.needed(mode, lang) : game.needed) || (lang === "en" ? "abcdefghijklmnopqrstuvwxyz" : "");
    return keysForRound(((getActive() || {}).settings || {}).layout || "qwerty", lang === "en" ? own : roundLetters(src, own), lang);
  }
  let keysAre = "";
  const signOf = (k) => (k ? JSON.stringify(k) : "");
  function mountKeyboard() {
    if (!siteKeyboard("game", prefsNow())) return;
    const keys = roundKeys();
    keysAre = signOf(keys);
    if (!keys) return;
    const { needed, second } = keys, put = (id) => mountVirtualKeyboard({
      input: el.input,
      layout: id,
      needed, second,
      lights: "next",
      look: touchLook(), onLook: keepLook,
      onLayout(id) { writeSetting("layout", id); put(id); layout(); },
      locked: () => state !== "pause",
      still: () => state === "play" || state === "count",
      onHeight: layout,
      onClose() { vkbd = false; usePhones(); paintKeys(); layout(); },
    });
    put(keys.id);
    vkbd = true;
    requestAnimationFrame(layout);
  }
  function unmountKeyboard() {
    if (!vkbd) return;
    unmountVirtualKeyboard();
    vkbd = false;
  }

  /* ---- pause on leaving ---- */
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  window.addEventListener("blur", () => pause());
  window.addEventListener("pagehide", () => pause());
  el.input.addEventListener("blur", () => {
    /* Closing a phone's keyboard, or tabbing away: pause, unless focus
       went to the arena's own Pause, which pauses anyway. */
    setTimeout(() => {
      if ((state === "play" || state === "count") && document.activeElement !== el.input) pause();
    }, 0);
  });

  /* ---- buttons ---- */
  el.startBtn.addEventListener("click", () => begin());
  el.pauseBtn.addEventListener("click", () => { if (state === "play" || state === "count") pause(); });
  el.resumeBtn.addEventListener("click", resume);
  el.restartBtn.addEventListener("click", restart);
  el.quitBtn.addEventListener("click", quit);
  el.againBtn.addEventListener("click", () => begin());
  el.nextBtn.addEventListener("click", () => { if (nextGo) nextGo(); else setPace(el.nextBtn.dataset.pace); begin(); });
  el.changeBtn.addEventListener("click", () => {
    el.end.hidden = true;
    el.start.hidden = false;
    root.dataset.state = "start";
    state = "start";
    paintModes();
    const cur = root.querySelector(`[data-gx-mode="${tabOf(mode)}"]`);
    if (cur) cur.focus({ preventScroll: true });
    el.start.scrollIntoView({ block: "start" });
  });
  window.addEventListener("beforeunload", () => { if (vkbd) unmountVirtualKeyboard(); });

  /* A read-only look at the round, for the gates (as window.__tt is on
     the practice page): what the game did, not what its markup says. */
  window.__ttGame = {
    id: game.id,
    get state() { return state; },
    get mode() { return mode; },
    snapshot() {
      return {
        game: game.id, mode, state, gameMs, speedMs, speedKeys, buffer, bad, pace: api.pace, weight: api.weight, lostAt: tally ? tally.lost.length : 0,
        right: tally ? tally.right : 0, wrong: tally ? tally.wrong : 0,
        ...(round && round.snapshot ? round.snapshot() : {}),
      };
    },
    consts: game.consts || {},
    /* The round's own work in each of the last frames, in ms. */
    frameCosts() { return Array.from(costs.slice(0, Math.min(costAt, costs.length))); },
    resetCosts() { costAt = 0; },
    sounds: () => ({ on: sounds.on, ...sounds.stats }),
    music: () => ({ on: music.on, ...(music.state || {}) }),
  };
}
