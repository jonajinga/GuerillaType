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

   Eyes Ahead (plans/new-games.md, section 10) is the race at night with
   only the words ahead lit: four of them, beginning at the word in hand,
   and then one, two, and three words past it as the player types clean. A
   word in the dark is a bar of its length; what is typed of it shows. It
   has a stage of its own, the road seen from behind the car
   (games/course/night-road.js), and a passage of its own (ahead-lines.js).

   The end card shows a photograph of the finish and draws the race: both places against the time, and how far
   apart they were at the end (race-look.js, chase). */

import { loadWords, typesLetter } from "./words.js";
import { raceText } from "./word-pool.js";
import { runningLine } from "./running-line.js";
import { howNow } from "./how-now.js";
import { paintRow } from "./story-line.js";
import { getActive } from "../profiles.js";
import { speedText, ruleText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { linesOf, chase } from "./race-look.js";
import { gamePicks } from "./picks.js";
import { gameFolds } from "./folds.js";
import { RACE } from "./score/themes.js";

const DATA = JSON.parse((document.getElementById("gx-data") || {}).textContent || "{\"modes\":[]}");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* The driver of the record's car: a plain gorilla, for a run may be anybody's. */
async function plainFigure() { const [{ figureSvgWith }, { outfitSvgLoaded }] = await Promise.all([import("../og/figure.js"), import("../og/outfit-lazy.js")]); return (o) => { try { return figureSvgWith(outfitSvgLoaded, { who: "gorilla", band: "own", worn: [], ...o }); } catch { return null; } }; }

/* Whose run the record is, marked as a recording is in a live race. */
const recording = (name) => `${icon("history")}<span>Recording: ${esc(name)}</span>`;

const picks = gamePicks();
gameFolds();
/* Eyes Ahead has one road, so the choice of place is put away while it is the way chosen. */
{
  const way = document.querySelector('[data-gx-mode="ahead"]'), place = [document.querySelector('[data-gx-fold="gx-picks"]'), document.getElementById("gx-picks")].filter(Boolean);
  if (way && place.length) { const see = () => { const off = way.getAttribute("aria-pressed") === "true"; for (const e of place) e.toggleAttribute("data-gx-away", off); }; new MutationObserver(see).observe(way, { attributes: true, attributeFilter: ["aria-pressed"] }); see(); }
}
/* Who drives the other car. Your best is yourself, in a silver car, and the
   record somebody else, in a gold one. */
const RIVALS = { easy: ["toad", "The toad"], medium: ["boar", "The boar"], hard: ["wolf", "The wolf"], pro: ["fox", "The fox"], best: ["", "Your best"], record: ["", "The record"], ahead: ["", "The pacer"] };
const NAMES = Object.fromEntries(Object.entries(RIVALS).map(([k, v]) => [k, v[1]]));
/* The car rolls on past the line for this long before the card. */
const ROLL_MS = 650;
/* With the other car home, somebody who has stopped typing is let go after this. */
const STOPPED_MS = 15000;
/* Eyes Ahead: the words in the light, the clean words that move it on a word,
   how far it goes, and the slipped words, within how many, that bring it back. */
const LIT = 4, RISE = 5, FAR = 3, SLIPS = 2, WITHIN = 5, PACER_NEW = 20, PACER_LEAST = 8;
const AHEAD = ["", "The light is one word ahead.", "The light is two words ahead.", "The light is three words ahead."];

/* The last race, kept from its summary for the end card's drawing. */
let raced = null;

/* The fastest win at any ghost, in wpm: the speed of the Your best ghost.
   A win over the record is on a quote, not on words, so it is not counted
   here; nor is a win in Eyes Ahead, which is slower by its nature. */
export function bestWin() {
  const p = getActive() || {};
  const by = (p.gameStats || {}).byMode || {};
  let best = 0;
  for (const [k, m] of Object.entries(by)) if (/^race-/.test(k) && k !== "race-record" && k !== "race-ahead" && m && Number(m.highScore) > best) best = Number(m.highScore);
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
    let text, rec = null, lang = null;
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
      const got = await loadWords("race");
      lang = got.lang;
      /* Eyes Ahead is typed in sentences, where the word list is English. */
      text = mode === "ahead" && (lang || "en") === "en" ? (await import("./ahead-lines.js")).aheadText(api.rand || Math.random) : raceText(got.words, api.rand || Math.random);
    }
    /* The pacer of Eyes Ahead drives at four fifths of the person's usual
       speed, the middle of their last runs (util/time-fill.js), and at
       PACER_NEW before there are runs enough to know it. */
    const usual = mode === "ahead" ? await import("../util/time-fill.js").then((m) => m.recentSpeed(getActive())).catch(() => null) : null;
    const ghostWpm = rec ? rec.wpm : mode === "ahead" ? (usual ? Math.max(PACER_LEAST, Math.round(usual * 0.8)) : PACER_NEW) : ghostOf(mode, DATA);
    const N = text.length;
    /* The road and the figures load here, when a race is to be run. */
    const [{ createRoad }, { createTunes }, { ownFigure }, { parsePicture }, { shownPicture }] = await Promise.all([import(mode === "ahead" ? "./course/night-road.js" : "./course/road.js"), import("./course/tunes.js"), import("./own-figure.js"), import("../og/picture.js"), import("../social/my-picture.js")]);
    const stage = api.stage, place = picks.take() || "coast", arena = document.getElementById("gx-arena");
    const typed = document.getElementById("gx-typed");
    let who = "gorilla", picture = {};
    try { picture = parsePicture(shownPicture()) || {}; who = picture.who || who; } catch { /* the plain gorilla will do */ }
    const own = { id: "own", who, figureOf: await ownFigure() }, [beast] = RIVALS[mode] || RIVALS.easy;
    const rivalOf = beast ? { id: beast } : mode === "best" ? { own, paint: "#7f97ad" } : mode === "ahead" ? { own: { id: "pacer", who: "gorilla", figureOf: await plainFigure() }, paint: "#6f8f7a" } : { own: { id: "record", who: "gorilla", figureOf: await plainFigure() }, paint: "#c9a227" };
    /* The line as it is typed, by the person's own settings, and the car's
       place: the letters of its whole right words, and the right start of the
       word in hand, which is what the speed is made from. A word left wrong
       takes the car back with it. */
    const how = howNow(), row = runningLine(text, how, typesLetter);
    let cursor = 0, gone = 0, words = 0, wide = api.width, cw = 14, cols = 20, tapeFs = 22;
    let finishedAt = 0, rolls = 0, quarter = 0, clean = 0, slipped = false, ended = null, photo = null;
    /* The other car's finish: when, the road as the photograph wants it, and the last key. */
    let theirs = 0, marked = null, keyAt = 0, plate = null;
    let lines = [0], rows = 2;         // where each line starts, and how many are in view
    const lineH = 34;
    /* Eyes Ahead: where each word begins, how far ahead the light begins, the
       farthest it went, the clean words in a row, the words that slipped, the
       words lit again, the words typed in the dark, and the last word a
       screen reader was given. */
    const dim = mode === "ahead", begins = dim ? [...text].reduce((a, c, i) => (i === 0 || text[i - 1] === " " ? [...a, i] : a), []) : [];
    let gap = 0, top = 0, run = 0, unseen = 0, said = 0, moved = ""; /* moved: what a screen reader is told at the next word */ const slips = [], relit = new Set(), veiled = new Set();
    const places = [];                 // [ms, characters] at each right key

    stage.classList.add("gx-race");
    stage.innerHTML = `<div class="gx-race__road"></div>${rec ? `<p class="gx-race__note">${recording(rec.name)}<span>, ${esc(speedText(rec.wpm, api.unit))}</span></p>` : ""}`;
    const tunes = createTunes({ bus: api.soundBus, chordNow: api.score && api.score.chord }), HORN = { toad: 0.62, boar: 0.5, wolf: 0.8, fox: 1 };
    const darkNow = () => { const t = document.documentElement.dataset.theme; return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches); };
    const road = createRoad(stage.querySelector(".gx-race__road"), { rival: rivalOf, place, chars: N, dark: darkNow(), own, picture, reduced: api.reduced, low: true, onEvent: (e) => tunes.horn(e === "pass" ? 1.25 : HORN[beast] || 0.9, e === "pass" ? -0.2 : 0.3) });
    /* The drivers' pictures come a moment after the road. */
    const late = [120, 400, 900].map((ms) => setTimeout(() => { if (!api.gameMs) road.draw(); }, ms));

    typed.innerHTML = `<div class="gx-tape__win"><div class="gx-tape">${[...text].map((c) => `<span class="gx-tape__c" data-base="gx-tape__c">${c === " " ? " " : esc(c)}</span>`).join("")}</div></div>`;
    typed.classList.add("gx-typed--tape", "gx-typed--lines");
    const tape = typed.querySelector(".gx-tape");
    const chars = [...tape.children];
    /* The veil: a word at or past the one in hand is dark unless it is one of
       the four in the light, or was lit again by a slip. Only the words whose
       state changes are touched. */
    function veil() {
      if (!dim) return;
      const wi = row.wordAt(Math.min(row.cursor, N - 1)), dark = new Set();
      for (let j = wi; j < begins.length; j++) if (!relit.has(j) && !(j >= wi + gap && j < wi + gap + LIT)) dark.add(j);
      for (const j of new Set([...veiled, ...dark])) {
        if (veiled.has(j) === dark.has(j)) continue;
        const base = dark.has(j) ? "gx-tape__c is-dark" : "gx-tape__c";
        for (let i = begins[j], end = begins[j + 1] ?? N + 1; i < end - 1; i++) chars[i].dataset.base = base;
      }
      veiled.clear(); for (const j of dark) veiled.add(j);
    }
    /* The words a screen reader has not been given yet, up to the first in the light. */
    function hear(wi) { const to = Math.min(begins.length - 1, wi + gap), from = Math.max(wi, said + 1); said = Math.max(said, to); const w = text.split(" "); return (from <= to ? w.slice(from, to + 1) : [w[wi] || ""]).join(" "); }
    function light(to) { gap = to; top = Math.max(top, gap); road.reach(gap); }
    veil();
    paintRow(chars, row);

    const ghostAt = rec ? () => rec.at(api.gameMs) : () => Math.min(N, (api.gameMs / 1000) * (ghostWpm * 5 / 60));
    /* Ahead of the other car, as if its road had no end: so a car that came to
       the end second is behind, as the account service reckons it. */
    const ahead = () => gone >= (rec ? (theirs ? Infinity : rec.at(api.gameMs)) : (api.gameMs / 1000) * (ghostWpm * 5 / 60));
    const wpm = () => (api.gameMs > 500 ? (gone / 5) / (api.gameMs / 60000) : 0);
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

    const name = mode === "best" ? "your best" : dim ? "the pacer" : rec ? "the record" : `the ${beast}`;
    const title = (t) => t[0].toUpperCase() + t.slice(1);
    /* The race is over; the car rolls past the line, and then the card. */
    function over(won) { ended = { won }; rolls = 0; if (won) road.win(); else if (theirs && row.done) road.arrive(); else road.lose(); if (plate) plate.remove(); tunes.cheer(won ? 2.2 : 1.2, won ? 1 : 0.5); }
    /* The other car is home first. It is cheered and drives on; the player types on. */
    const theyWon = rec ? "The record stands" : `${title(name)} won`;
    function lost() {
      theirs = api.gameMs; road.rivalHome(); tunes.cheer(1.2, 0.5);
      plate = document.createElement("p"); plate.className = "gx-race__note gx-race__won"; plate.textContent = theyWon; stage.append(plate);
      api.say(`${theyWon}. ${text.slice(cursor).split(" ")[0]}`);
    }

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
        road.step(dt / 1000, { you: gone, rival: theirs || (ended && !ended.won) ? N : ghostAt() });
        if (drawn) road.draw();
        tunes.keep("race");
        tunes.drive(Math.min(1, road.state.v / 430), road.state.near);
        if (theirs && !marked && api.gameMs - theirs >= (api.reduced ? 0 : ROLL_MS)) marked = road.mark();
        if (!ended) {
          paintHud();
          if (!theirs && ghostAt() >= N) lost();
          if (plate && api.gameMs - theirs > 4000) { plate.remove(); plate = null; }
          if (theirs && api.gameMs - Math.max(theirs - STOPPED_MS + ROLL_MS, keyAt) >= STOPPED_MS) { finishedAt = Math.max(theirs, keyAt); over(false); }
          return;
        }
        /* The photograph is of the first car over the line. */
        if (rolls >= (api.reduced ? 0 : ROLL_MS)) { photo = road.photo(marked); tunes.shutter(); api.end(ended); }
      },
      key(ch) {
        if (ended) return "ignore";
        keyAt = api.gameMs;
        const r = row.key(ch);
        if (r.res === "ignore") return "ignore";
        const bad = r.res === "bad", want = text[r.at];
        if (r.re) api.amend(r.re);
        cursor = row.cursor; gone = row.credit();
        places.push([api.gameMs, gone]);
        if (bad) { slipped = true; clean = 0; road.wrong(); } else { road.key(gone); tunes.key((road.state.you - road.state.rival) / 900); }
        const closed = row.done || (cursor > r.at && text[cursor - 1] === " ");
        if (dim && bad) {
          /* A slip lights its word again; two such words in five bring the light a word nearer. */
          const w = row.wordAt(Math.min(r.at, N - 1));
          if (!relit.has(w)) { relit.add(w); slips.push(w); run = 0; if (gap > 0 && slips.filter((x) => x > w - WITHIN).length >= SLIPS) { light(gap - 1); slips.length = 0; moved = gap ? AHEAD[gap] : "The light is on the word you type."; } }
        }
        if (dim && closed && !bad && !slipped) {
          const w = row.wordAt(Math.max(0, r.at - (row.done ? 0 : 1)));
          if (gap > 0 && !relit.has(w)) unseen++;
          if (++run >= RISE && gap < FAR) { run = 0; light(gap + 1); moved = AHEAD[gap]; tunes.gull(); }
        }
        if (closed) {
          words = row.wordAt(cursor) + (row.done ? 1 : 0);
          clean = slipped ? 0 : clean + 1;
          if (!bad) { road.word(clean > 0); tunes.word(clean); if (clean && clean % 4 === 0) tunes.gull(); }
          slipped = false;
        }
        veil();
        paintRow(chars, row);
        moveTape();
        /* Whoever is ahead when the text ends has won. */
        if (row.done) {
          finishedAt = api.gameMs;
          const won = ahead();
          if (won) api.say("You won.");
          over(won);
          return bad ? "bad" : "done";
        }
        if (bad) { api.nextKey(text[cursor]); return "bad"; }
        if (want === " ") {
          /* A screen reader hears the next word, and every quarter of
             the way, who is ahead. */
          const q = Math.floor((gone / N) * 4);
          let line = dim ? hear(row.wordAt(Math.min(cursor, N - 1))) : text.slice(cursor).split(" ")[0];
          if (moved) { line = `${moved} ${line}`; moved = ""; }
          if (q > quarter) {
            quarter = q;
            const g = ghostAt();
            if (!theirs) line = `${["", "A quarter", "Half", "Three quarters"][q] || ""} of the way, ${g > gone ? `${name} is ahead` : "you are ahead"}. ${line}`;
          }
          api.say(line);
          return "done";
        }
        return "ok";
      },
      want: () => text[cursor] || null,
      ownSlips: true,
      backspace(wide) {
        if (ended || !row.back(wide)) return;
        keyAt = api.gameMs; cursor = row.cursor; gone = row.credit(); places.push([api.gameMs, gone]);
        veil(); paintRow(chars, row); moveTape(); api.nextKey(text[cursor]);
      },
      afterKey() { api.nextKey(cursor < N ? text[cursor] : null); },
      paintLine() {},
      enter() { return "handled"; },
      summary(out) {
        const won = !!out.won;
        const ms = finishedAt || api.gameMs;
        /* The board and the best keep a race's speed whole, as its score
           (games/game-check.js checks it); the card shows it exact, the
           shell's one speed for the round. */
        const speed = ms > 0 ? (gone / 5) / (ms / 60000) : 0;
        raced = { places, ms, N, ghostPerMs: (ghostWpm * 5) / 60000, ghost: rec ? rec.places : null, rival: name, name: title(name), photo: photo || (won ? road.photo() : null), whose: rec ? rec.name : "", won, quit: !!out.quit, whole: row.done };
        return {
          score: Math.round(speed), speedKeys: gone, lang, how, won, counts: won, count: words, typedMs: ms,   // the cars roll on past the line, and that is no typing
          title: out.quit ? "Race ended" : rec ? (won ? "You beat the record" : "The record stands") : won ? "You won" : `${title(name)} won`,
          rows: [
            ...(row.done && !won ? [] : [["Result", won ? "Won" : `${pct(gone)} of the way`]]),
            ["Time", (ms / 1000).toFixed(1) + " s"],
            ...(dim ? [["Typed in the dark", String(unseen)], ["Light ahead", String(top)]] : []),
            [rec ? "The record" : title(name), [theirs && `${(theirs / 1000).toFixed(1)} s`, rec ? speedText(rec.wpm, api.unit) : !theirs && ruleText(ghostWpm, api.unit)].filter(Boolean).join(", ")],
          ],
        };
      },
      /* The other car within a few letters, and the last quarter for whichever is
         ahead (score/music.js). */
      mood() {
        if (theirs && !ended) return { danger: 0, progress: gone / N, last: false };
        const g = ghostAt(), gap = Math.abs(gone - g);
        return { danger: gone > 14 ? Math.max(0, Math.min(1, 1.2 - gap / 14)) : 0, progress: gone / N, last: Math.max(gone, g) / N > 0.75, over: ended ? ended.won : undefined };
      },
      destroy() { late.forEach(clearTimeout); tunes.off(); typed.classList.remove("gx-typed--tape", "gx-typed--lines"); stage.classList.remove("gx-race"); },
      snapshot() { return { text, cursor, gone, done: row.done, theirs, N, ghostWpm, ghostAt: ghostAt(), next: text[cursor] || null, lines: lines.slice(), rows, place, rival: name, ...(dim ? { gap, top, unseen, dark: [...veiled].sort((a, b) => a - b), word: row.wordAt(Math.min(cursor, N - 1)) } : {}), seen: { you: road.state.you / road.step1, rival: road.state.rival / road.step1 } }; },
    };
  },
};
