/* Typing Race (notes/games-review.md, "Designs").

   You and the ghost type the same text. You move by each right
   character; the ghost moves at exactly its speed, counting five
   characters as a word, as every speed on the site does. So a ghost at
   60 wpm finishes 160 characters in 32 seconds, whatever the words.

   The race is run on a road (games/course/road.js), which slides past at
   the player's own speed: each character is a stretch of it. The player's
   own gorilla drives, in what it wears, and each speed of ghost has a
   creature of the wood in a car of its own. The place is drawn by chance,
   or chosen (games/picks.js). The road knows no rules: it is told where
   both cars are and what a key did.

   The text stands under it in whole lines, broken only between words: on a
   phone the one just typed, the one being typed in the middle, and the next;
   on a computer the one being typed and the next; and one alone when the
   screen is short (race-look.js, linesOf). Each letter is a cell drawn once;
   a key changes the classes of two of them.

   The record (plans/games.md, G15) is a ghost that is a
   real run: a ranked text and the fastest run posted on it, played back
   from its keys (race-record.js), so it pauses, slips and goes back where
   the person did. It is in the build with accounts alone.

   The end card shows a photograph of the finish and draws the race: both places against the time, and how far
   apart they were at the end (race-look.js, chase). */

import { loadWords, makePicker, typesLetter } from "./words.js";
import { getActive } from "../profiles.js";
import { speedText, ruleText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { linesOf, chase } from "./race-look.js";
import { gamePicks } from "./picks.js";
import { gameFolds } from "./folds.js";
import { RACE } from "./score/themes.js";

const WORDS = 30;
const DATA = JSON.parse((document.getElementById("gx-data") || {}).textContent || "{\"modes\":[]}");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* The driver of the record's car: a plain gorilla, for a run may be anybody's. */
async function plainFigure() { const [{ figureSvgWith }, { outfitSvgLoaded }] = await Promise.all([import("../og/figure.js"), import("../og/outfit-lazy.js")]); return (o) => { try { return figureSvgWith(outfitSvgLoaded, { who: "gorilla", band: "own", worn: [], ...o }); } catch { return null; } }; }

/* Whose run the record is, marked as a recording is in a live race. */
const recording = (name) => `${icon("history")}<span>Recording: ${esc(name)}</span>`;

const picks = gamePicks();
gameFolds();
/* Who drives the other car. Your best is yourself, in a silver car, and the
   record somebody else, in a gold one. */
const RIVALS = { easy: ["toad", "The toad"], medium: ["boar", "The boar"], hard: ["wolf", "The wolf"], pro: ["fox", "The fox"], best: ["", "Your best"], record: ["", "The record"] };
const NAMES = Object.fromEntries(Object.entries(RIVALS).map(([k, v]) => [k, v[1]]));
/* The car rolls on past the line for this long before the card. */
const ROLL_MS = 650;

/* The last race, kept from its summary for the end card's drawing. */
let raced = null;

/* The fastest win at any ghost, in wpm: the speed of the Your best ghost.
   A win over the record is on a quote, not on words, so it is not counted
   here. */
export function bestWin() {
  const p = getActive() || {};
  const by = (p.gameStats || {}).byMode || {};
  let best = 0;
  for (const [k, m] of Object.entries(by)) if (/^race-/.test(k) && k !== "race-record" && m && Number(m.highScore) > best) best = Number(m.highScore);
  return Math.round(best);
}

function ghostOf(mode, data) {
  if (mode === "best") return bestWin();
  const m = data.modes.find((x) => x.id === mode);
  return (m && m.ghost) || 60;
}

export default {
  id: "race",
  ownsLine: true,
  /* The record's text is a quote, with its capitals and marks. */
  wordsFrom: (mode) => (mode === "record" ? null : "race"),
  needed: (mode, lang = "en") => lang !== "en" ? " " : "abcdefghijklmnopqrstuvwxyz " + (mode === "record" ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,;:?!-()'\"" : ""),
  /* A wrong key is a tire that slips. The rest is games/course/tunes.js. */
  sounds: { wrong: { ms: 170, make: (v) => { v.noise({ band: 1100, ms: 140, peak: 0.24 }); v.tone({ from: 120, to: 72, ms: 160, peak: 0.26 }); } } },
  score: () => RACE,
  hud: () => [
    { id: "speed", label: "Speed" },
  ],
  formatScore: (n, unit) => speedText(n, unit),
  /* The game board (lb/game-post.js): a lost race sets no best, and is not posted. */
  notCounted: () => "Not posted: only a win goes on the board.",
  modeBlocked: (mode) => (mode === "best" && !bestWin() ? "Win a race first. Then you can race yourself at the speed of your fastest win." : ""),
  startSay: (mode) => `Type the text. ${NAMES[mode] || "The other car"} starts when the countdown ends.`,

  /* The race drawn, in the place of the shell's strip of speeds. */
  afterEnd({ root }) {
    root.querySelectorAll(".gx-chase, .gx-race__whose, .gx-photo").forEach((e) => e.remove());
    if (raced && raced.whose) {
      const p = document.createElement("p");
      p.className = "gx-race__whose";
      p.innerHTML = recording(raced.whose);
      root.querySelector("#gx-end-stats").after(p);
    }
    if (raced && raced.photo) {
      raced.photo.className = "gx-photo";
      raced.photo.setAttribute("aria-hidden", "true");
      root.prepend(raced.photo);
    }
    const d = raced && chase(raced), other = raced && raced.name;
    raced = null;
    if (!d) return;
    const strip = root.querySelector("#gx-end-strip");
    strip.hidden = true;
    const fig = document.createElement("figure");
    fig.className = "gx-chase";
    const path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${(x * 100).toFixed(2)} ${(100 - y * 100).toFixed(2)}`).join("");
    fig.innerHTML = `<svg class="gx-chase__svg" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${esc(d.say)}"><path class="gx-chase__ghost" d="${path(d.ghost)}"/><path class="gx-chase__you" d="${path(d.you)}"/></svg>
      <figcaption class="gx-strip__cap"><span class="gx-chase__who gx-chase__who--you">You</span><span class="gx-chase__who gx-chase__who--ghost">${esc(other)}</span><span>${esc(d.line)}</span></figcaption>`;
    strip.before(fig);
  },

  async create(api, mode) {
    let text, rec = null;
    if (mode === "record") {
      const got = await import("./race-record.js").then((m) => m.takeRecord()).catch(() => ({ why: "unread" }));
      /* No race to give: the shell goes back to the start screen, which
         says why, with a ghost chosen that can be raced. */
      if (!got.rec) {
        const best = bestWin();
        api.instead(best ? "best" : "easy", `${got.why === "limit" ? "This network has raced the record as often as it may today without an account." : got.why === "none" ? "No text has a record to race just now." : "The record could not be reached."} ${best ? "Your best is chosen instead." : "The toad is chosen instead."}`);
        return null;
      }
      ({ text, rec } = got);
    } else {
      const { words: pool, lang } = await loadWords("race");
      const pick = makePicker(pool, { useMissed: false, lang });
      const list = [];
      for (let i = 0; i < WORDS; i++) list.push(pick({ min: 2, max: 8 }) || "word");
      text = list.join(" ");
    }
    const ghostWpm = rec ? rec.wpm : ghostOf(mode, DATA);
    const N = text.length;
    /* The road and the figures load here, when a race is to be run. */
    const [{ createRoad }, { createTunes }, { ownFigure }, { parsePicture }, { shownPicture }] = await Promise.all([import("./course/road.js"), import("./course/tunes.js"), import("./own-figure.js"), import("../og/picture.js"), import("../social/my-picture.js")]);
    const stage = api.stage, place = picks.take() || "coast", arena = document.getElementById("gx-arena");
    const typed = document.getElementById("gx-typed");
    let who = "gorilla";
    try { who = (parsePicture(shownPicture()) || {}).who || who; } catch { /* the plain gorilla will do */ }
    const own = { id: "own", who, figureOf: await ownFigure() }, [beast] = RIVALS[mode] || RIVALS.easy;
    const rivalOf = beast ? { id: beast } : mode === "best" ? { own, paint: "#7f97ad" } : { own: { id: "record", who: "gorilla", figureOf: await plainFigure() }, paint: "#c9a227" };
    let cursor = 0, words = 0, wide = api.width, cw = 14, cols = 20, tapeFs = 22;
    let finishedAt = 0, rolls = 0, quarter = 0, clean = 0, slipped = false, ended = null, photo = null;
    let lines = [0], rows = 2;         // where each line starts, and how many are in view
    const lineH = 34;
    const places = [];                 // [ms, characters] at each right key

    stage.classList.add("gx-race");
    stage.innerHTML = `<div class="gx-race__road"></div>${rec ? `<p class="gx-race__note">${recording(rec.name)}<span>, ${esc(speedText(rec.wpm, api.unit))}</span></p>` : ""}`;
    const tunes = createTunes({ bus: api.soundBus, chordNow: api.score && api.score.chord }), HORN = { toad: 0.62, boar: 0.5, wolf: 0.8, fox: 1 };
    const darkNow = () => { const t = document.documentElement.dataset.theme; return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches); };
    const road = createRoad(stage.querySelector(".gx-race__road"), { rival: rivalOf, place, chars: N, dark: darkNow(), own, reduced: api.reduced, onEvent: (e) => tunes.horn(e === "pass" ? 1.25 : HORN[beast] || 0.9, e === "pass" ? -0.2 : 0.3) });
    /* The drivers' pictures come a moment after the road. */
    const late = [120, 400, 900].map((ms) => setTimeout(() => { if (!api.gameMs) road.draw(); }, ms));

    typed.innerHTML = `<div class="gx-tape__win"><div class="gx-tape">${[...text].map((c) => `<span class="gx-tape__c">${c === " " ? " " : esc(c)}</span>`).join("")}</div></div>`;
    typed.classList.add("gx-typed--tape", "gx-typed--lines");
    const tape = typed.querySelector(".gx-tape");
    const chars = [...tape.children];
    chars[0].classList.add("is-cur");

    const ghostAt = rec ? () => rec.at(api.gameMs) : () => Math.min(N, (api.gameMs / 1000) * (ghostWpm * 5 / 60));
    const wpm = () => (api.gameMs > 500 ? (cursor / 5) / (api.gameMs / 60000) : 0);
    const pct = (n) => Math.floor((n / N) * 100) + "%";

    /* The cells as lines of whole words. */
    function layLines() {
      lines = linesOf(text, cols);
      typed.style.setProperty("--gx-rows", String(rows));
      tape.replaceChildren(...lines.map((from, i) => {
        const line = document.createElement("div");
        line.className = "gx-tape__line";
        line.append(...chars.slice(from, lines[i + 1] ?? N));
        return line;
      }));
    }
    let shown = null;
    function moveTape() {
      let at = 0;
      while (at < lines.length - 1 && cursor >= lines[at + 1]) at++;
      const y = ((rows === 3 ? 1 : 0) - at) * lineH;
      if (y !== shown) { shown = y; tape.style.transform = `translate3d(0, ${y}px, 0)`; }
    }
    /* A whole number, four times a second: "105.35 wpm" changed on every
       frame, and could not be read (plans/motion-2.md, M8). The card has it
       exact. */
    let hudAt = -Infinity;
    function paintHud() {
      const now = performance.now();
      if (now - hudAt < 250) return;
      hudAt = now;
      api.hud("speed", speedText(wpm(), api.unit, 0));
    }

    const name = mode === "best" ? "your best" : rec ? "the record" : `the ${beast}`;
    const title = (t) => t[0].toUpperCase() + t.slice(1);
    /* The race is over; the first car rolls past the line, and then the card. */
    function over(won) { ended = { won }; rolls = 0; if (won) road.win(); else road.lose(); tunes.cheer(won ? 2.2 : 1.2, won ? 1 : 0.5); }

    return {
      ready: paintHud,
      start() { tunes.lay(); paintHud(); api.nextKey(text[0]); api.say(`Go. ${text.split(" ")[0]}`); },
      resize(w, h) {
        wide = w;
        tapeFs = wide < 480 ? 22 : 26;
        cw = Math.ceil(tapeFs * 0.6);
        typed.style.setProperty("--gx-tape", tapeFs + "px");
        rows = arena.clientHeight < 300 ? 1 : wide < 480 && arena.clientHeight >= 340 ? 3 : 2;
        /* Lines keep 8 px clear at each side of the box. */
        cols = Math.max(1, Math.floor(((typed.clientWidth || wide) - 16) / cw));
        typed.style.setProperty("--gx-cell", cw + "px");
        typed.style.setProperty("--gx-cols", String(cols));
        typed.style.setProperty("--gx-lh", lineH + "px");
        shown = null;
        layLines(); moveTape();
        road.resize(w, h, devicePixelRatio || 1);
      },
      frame(dt, at, drawn = true) {
        if (ended) rolls += dt;
        road.step(dt / 1000, { you: cursor, rival: ended && !ended.won ? N : ghostAt() });
        if (drawn) road.draw();
        tunes.keep("race");
        tunes.drive(Math.min(1, road.state.v / 430), road.state.near);
        if (!ended) { paintHud(); if (ghostAt() >= N && cursor < N) { finishedAt = api.gameMs; over(false); } return; }
        /* The photograph is taken as the first car crosses the line. */
        if (rolls >= (api.reduced ? 0 : ROLL_MS)) { photo = road.photo(); tunes.shutter(); api.end(ended); }
      },
      key(ch) {
        if (ended || cursor >= N) return "ignore";
        const want = text[cursor];
        if (!typesLetter(ch, want)) {
          chars[cursor].classList.add("is-bad");
          slipped = true; clean = 0; road.wrong();
          return "bad";
        }
        chars[cursor].classList.remove("is-cur", "is-bad");
        chars[cursor].classList.add("is-done");
        cursor++;
        places.push([api.gameMs, cursor]);
        road.key(cursor);
        tunes.key((road.state.you - road.state.rival) / 900);
        if (want === " " || cursor === N) { clean = slipped ? 0 : clean + 1; road.word(clean > 0); tunes.word(clean); if (clean && clean % 4 === 0) tunes.gull(); slipped = false; }
        if (want === " ") words++;
        if (cursor < N) chars[cursor].classList.add("is-cur");
        moveTape();
        if (cursor >= N) {
          words++;
          finishedAt = api.gameMs;
          api.say("You won.");
          over(true);
          return "done";
        }
        if (want === " ") {
          /* A screen reader hears the next word, and every quarter of
             the way, who is ahead. */
          const q = Math.floor((cursor / N) * 4);
          let line = text.slice(cursor).split(" ")[0];
          if (q > quarter) {
            quarter = q;
            const g = ghostAt();
            line = `${["", "A quarter", "Half", "Three quarters"][q] || ""} of the way, ${g > cursor ? `${name} is ahead` : "you are ahead"}. ${line}`;
          }
          api.say(line);
          return "done";
        }
        return "ok";
      },
      want: () => text[cursor] || null,
      afterKey() { api.nextKey(cursor < N ? text[cursor] : null); },
      /* The cursor never goes back in a race. */
      backspace() {},
      unslip() { if (chars[cursor]) chars[cursor].classList.remove("is-bad"); },
      paintLine(buf, bad) { document.getElementById("gx-line").toggleAttribute("data-bad", bad); },
      enter() { return "handled"; },
      summary(out) {
        const won = !!out.won;
        const ms = finishedAt || api.gameMs;
        /* The board and the best keep a race's speed whole, as its score
           (games/game-check.js checks it); the card shows it exact, the
           shell's one speed for the round. */
        const speed = ms > 0 ? (cursor / 5) / (ms / 60000) : 0;
        raced = { places, ms, N, ghostPerMs: (ghostWpm * 5) / 60000, ghost: rec ? rec.places : null, rival: name, name: title(name), photo: photo || (won ? road.photo() : null), whose: rec ? rec.name : "", won, quit: !!out.quit };
        return {
          score: Math.round(speed), won, counts: won, count: words, typedMs: ms,   // the cars roll on past the line, and that is no typing
          title: out.quit ? "Race ended" : rec ? (won ? "You beat the record" : "The record stands") : won ? "You won" : `${title(name)} won`,
          rows: [
            ["Result", won ? "Won" : `${pct(cursor)} of the way`],
            ["Time", (ms / 1000).toFixed(1) + " s"],
            rec ? ["The record", speedText(rec.wpm, api.unit)] : [title(name), ruleText(ghostWpm, api.unit)],
          ],
        };
      },
      /* The other car within a few letters, and the last quarter for whichever is
         ahead (score/music.js). */
      mood() {
        const g = ghostAt(), gap = Math.abs(cursor - g);
        return { danger: cursor > 14 ? Math.max(0, Math.min(1, 1.2 - gap / 14)) : 0, progress: cursor / N, last: Math.max(cursor, g) / N > 0.75, over: ended ? ended.won : undefined };
      },
      destroy() { late.forEach(clearTimeout); tunes.off(); typed.classList.remove("gx-typed--tape", "gx-typed--lines"); stage.classList.remove("gx-race"); },
      snapshot() { return { text, cursor, N, ghostWpm, ghostAt: ghostAt(), next: text[cursor] || null, lines: lines.slice(), rows, place, rival: name, seen: { you: road.state.you / road.step1, rival: road.state.rival / road.step1 } }; },
    };
  },
};
