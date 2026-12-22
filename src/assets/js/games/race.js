/* Typing Race (notes/games-review.md, "Designs").

   You and the ghost type the same text. You move by each right
   character; the ghost moves at exactly its speed, counting five
   characters as a word, as every speed on the site does. So a ghost at
   60 wpm finishes 160 characters in 32 seconds, whatever the words.

   The text runs through the typed line as a tape: one line that moves
   under a cursor that stays put, so it fits a phone above its
   keyboard. Each character is a cell a whole number of pixels wide and
   the window over the tape a whole number of cells, so no letter is cut
   at either end. Each is a span drawn once; a key changes the classes
   of two of them and the tape's transform.

   On a phone the tape showed three words ahead. There the same cells are
   laid as lines of whole words, three in view: the one just typed, the
   one being typed in the middle, and the next (race-look.js, linesOf).

   The end card draws the race: both places against the time, and how far
   apart they were at the end (race-look.js, chase). */

import { loadWords, makePicker, typesLetter } from "./words.js";
import { getActive } from "../profiles.js";
import { speedText, ruleText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { linesOf, chase } from "./race-look.js";

const WORDS = 30;
const DATA = JSON.parse((document.getElementById("gx-data") || {}).textContent || "{\"modes\":[]}");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* The last race, kept from its summary for the end card's drawing. */
let raced = null;

/* The fastest win at any ghost, in wpm: the speed of the Your best ghost. */
export function bestWin() {
  const p = getActive() || {};
  const by = (p.gameStats || {}).byMode || {};
  let best = 0;
  for (const [k, m] of Object.entries(by)) if (/^race-/.test(k) && m && Number(m.highScore) > best) best = Number(m.highScore);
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
  needed: "abcdefghijklmnopqrstuvwxyz ",
  hud: [
    { id: "speed", label: "Speed" },
    { id: "you", label: "You" },
    { id: "ghost", label: "Ghost" },
  ],
  formatScore: (n, unit) => speedText(n, unit),
  /* The game board (lb/game-post.js): a lost race sets no best, and is not posted. */
  notCounted: () => "Not posted: only a win goes on the board.",
  modeBlocked: (mode) => (mode === "best" && !bestWin() ? "Win a race first. This ghost types at the speed of your fastest win." : ""),
  startSay: () => "Type the text. The ghost starts when the countdown ends.",

  /* The race drawn, in the place of the shell's strip of speeds. */
  afterEnd({ root }) {
    root.querySelectorAll(".gx-chase").forEach((e) => e.remove());
    const d = raced && chase(raced);
    raced = null;
    if (!d) return;
    const strip = root.querySelector("#gx-end-strip");
    strip.hidden = true;
    const fig = document.createElement("figure");
    fig.className = "gx-chase";
    const path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${(x * 100).toFixed(2)} ${(100 - y * 100).toFixed(2)}`).join("");
    fig.innerHTML = `<svg class="gx-chase__svg" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${esc(d.say)}"><path class="gx-chase__ghost" d="${path(d.ghost)}"/><path class="gx-chase__you" d="${path(d.you)}"/></svg>
      <figcaption class="gx-strip__cap"><span class="gx-chase__who gx-chase__who--you">You</span><span class="gx-chase__who gx-chase__who--ghost">Ghost</span><span>${esc(d.line)}</span></figcaption>`;
    strip.before(fig);
  },

  async create(api, mode) {
    const ghostWpm = ghostOf(mode, DATA);
    const { words: pool, lang } = await loadWords("race");
    const pick = makePicker(pool, { useMissed: false, lang });
    const list = [];
    for (let i = 0; i < WORDS; i++) list.push(pick({ min: 2, max: 8 }) || "word");
    const text = list.join(" ");
    const N = text.length;
    const stage = api.stage;
    const typed = document.getElementById("gx-typed");
    let cursor = 0, words = 0;
    let W = api.width, cw = 14, cols = 20, tapeFs = 22;
    let finishedAt = 0, quarter = 0;
    let lines = null, lineH = 34;      // where each line starts, on a phone
    const places = [];                 // [ms, characters] at each right key
    const arena = document.getElementById("gx-arena");

    stage.classList.add("gx-race");
    stage.innerHTML = `
      <div class="gx-race__track">
        <div class="gx-race__lane"><span class="gx-race__who">You</span><div class="gx-race__road"><span class="gx-race__car" data-who="you">${icon("car")}</span></div></div>
        <div class="gx-race__lane"><span class="gx-race__who">Ghost</span><div class="gx-race__road"><span class="gx-race__car" data-who="ghost">${icon("ghost")}</span></div></div>
      </div>
      <p class="gx-race__note">The ghost types at ${esc(ruleText(ghostWpm, api.unit))}.</p>`;
    const you = stage.querySelector('[data-who="you"]');
    const ghost = stage.querySelector('[data-who="ghost"]');
    const road = stage.querySelector(".gx-race__road");
    let roadW = 200;

    typed.innerHTML = `<div class="gx-tape__win"><div class="gx-tape">${[...text].map((c) => `<span class="gx-tape__c">${c === " " ? " " : esc(c)}</span>`).join("")}</div></div>`;
    typed.classList.add("gx-typed--tape");
    const tape = typed.querySelector(".gx-tape");
    const chars = [...tape.children];
    chars[0].classList.add("is-cur");

    const ghostAt = () => Math.min(N, (api.gameMs / 1000) * (ghostWpm * 5 / 60));
    const wpm = () => (api.gameMs > 500 ? (cursor / 5) / (api.gameMs / 60000) : 0);
    const pct = (n) => Math.floor((n / N) * 100) + "%";

    /* The cells as lines of whole words, or back as one line. */
    function layLines(on) {
      lines = on ? linesOf(text, cols) : null;
      typed.classList.toggle("gx-typed--lines", on);
      if (!on) { tape.replaceChildren(...chars); return; }
      tape.replaceChildren(...lines.map((from, i) => {
        const line = document.createElement("div");
        line.className = "gx-tape__line";
        line.append(...chars.slice(from, lines[i + 1] ?? N));
        return line;
      }));
    }
    function moveTape() {
      if (lines) {
        let at = 0;
        while (at < lines.length - 1 && cursor >= lines[at + 1]) at++;
        tape.style.transform = `translate3d(0, ${(1 - at) * lineH}px, 0)`;
        return;
      }
      const x = (Math.floor(cols * 0.35) - cursor) * cw;
      tape.style.transform = `translate3d(${x}px, 0, 0)`;
    }
    function moveCars() {
      you.style.transform = `translate3d(${((cursor / N) * roadW).toFixed(1)}px, 0, 0)`;
      ghost.style.transform = `translate3d(${((ghostAt() / N) * roadW).toFixed(1)}px, 0, 0)`;
    }
    function paintHud() {
      api.hud("speed", speedText(wpm(), api.unit));
      api.hud("you", pct(cursor));
      api.hud("ghost", pct(ghostAt()));
    }

    return {
      start() { paintHud(); api.nextKey(text[0]); api.say(`Go. ${text.split(" ")[0]}`); },
      resize(w) {
        W = w;
        tapeFs = W < 480 ? 22 : 26;
        cw = Math.ceil(tapeFs * 0.6);
        typed.style.setProperty("--gx-tape", tapeFs + "px");
        roadW = Math.max(40, (road.clientWidth || W - 80) - 34);
        const three = W < 480 && arena.clientHeight >= 340;
        /* Lines keep 8 px clear at each side of the box. */
        cols = Math.max(1, Math.floor(((typed.clientWidth || W) - (three ? 16 : 0)) / cw));
        typed.style.setProperty("--gx-cell", cw + "px");
        typed.style.setProperty("--gx-cols", String(cols));
        typed.style.setProperty("--gx-lh", lineH + "px");
        layLines(three);
        moveTape(); moveCars();
      },
      frame() {
        moveCars();
        paintHud();
        if (ghostAt() >= N && cursor < N) api.end({ won: false });
      },
      key(ch) {
        if (cursor >= N) return "ignore";
        const want = text[cursor];
        if (!typesLetter(ch, want)) {
          chars[cursor].classList.add("is-bad");
          return "bad";
        }
        chars[cursor].classList.remove("is-cur", "is-bad");
        chars[cursor].classList.add("is-done");
        cursor++;
        places.push([api.gameMs, cursor]);
        if (want === " ") words++;
        if (cursor < N) chars[cursor].classList.add("is-cur");
        moveTape(); moveCars();
        if (cursor >= N) {
          words++;
          finishedAt = api.gameMs;
          api.say("You won.");
          api.end({ won: true });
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
            line = `${["", "A quarter", "Half", "Three quarters"][q] || ""} of the way, ${g > cursor ? "the ghost is ahead" : "you are ahead"}. ${line}`;
          }
          api.say(line);
          return "done";
        }
        return "ok";
      },
      want: () => text[cursor] || null,
      afterKey() { api.nextKey(cursor < N ? text[cursor] : null); },
      paintLine(buf, bad) { document.getElementById("gx-line").toggleAttribute("data-bad", bad); },
      enter() { return "handled"; },
      summary(out) {
        const won = !!out.won;
        const ms = finishedAt || api.gameMs;
        /* The board and the best keep a race's speed whole, as its score
           (games/game-check.js checks it); the card shows it exact, the
           shell's one speed for the round. */
        const speed = ms > 0 ? (cursor / 5) / (ms / 60000) : 0;
        raced = { places, ms, N, ghostPerMs: (ghostWpm * 5) / 60000, won, quit: !!out.quit };
        return {
          score: Math.round(speed), won, counts: won, count: words,
          title: out.quit ? "Race ended" : won ? "You won" : "The ghost won",
          rows: [
            ["Result", won ? "Won" : `${pct(cursor)} of the way`],
            ["Time", (ms / 1000).toFixed(1) + "s"],
            ["Ghost", ruleText(ghostWpm, api.unit)],
          ],
        };
      },
      destroy() { typed.classList.remove("gx-typed--tape", "gx-typed--lines"); stage.classList.remove("gx-race"); },
      snapshot() { return { text, cursor, N, ghostWpm, ghostAt: ghostAt(), next: text[cursor] || null, lines: lines ? lines.slice() : null }; },
    };
  },
};
