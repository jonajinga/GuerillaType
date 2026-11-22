/* Word Snake (release 122): a snake on a grid, and the letters of a
   word placed on it, one to a cell. Typing the next letter of the word
   sends the snake to that letter by the shortest free way; it eats the
   letters in the order typed, and until a letter is typed it goes
   straight on. Eating the word's last letter grows the snake by a cell
   and brings the next word. Hitting itself, or a wall in Classic, costs
   one of three lives, cuts the snake back to three cells, and stops it
   until the next key.

   The old Word Snake was lost before it could be played (notes/games-
   review.md): this one waits for the first key of the round, and again
   after every hit.

   The DOM: the grid is one box, each cell of the snake one element
   moved by `transform`, eased from cell to cell in the time of a step;
   with reduced motion it steps from cell to cell. The rules are
   games/snake-rules.js, which the gate reads in Node. */

import { loadWords, makePicker, typesLetter } from "./words.js";
import { icon } from "../util/icons.js";
import {
  LIVES, START_LEN, AFTER_HIT_LEN, gridFor, cellFor, stepMs, lengths, points, multiplier,
  DIRS, stepFrom, nextDir, freeDir, placeLetters,
} from "./snake-rules.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export default {
  id: "snake",
  needed: "abcdefghijklmnopqrstuvwxyz",
  lineHint: "Type the word's next letter",
  consts: { LIVES, START_LEN },
  hud: [
    { id: "score", label: "Score" },
    { id: "lives", label: "Lives", hearts: true },
    { id: "length", label: "Length" },
  ],
  startSay: (mode) => (mode === "calm" ? "Calm: no walls, and one speed. The snake waits for your first letter." : "The snake waits for your first letter."),

  async create(api, mode) {
    const { words, lang } = await loadWords("snake");
    const pick = makePicker(words, { lang });
    const stage = api.stage;
    const calm = mode === "calm";
    const walls = !calm;
    const reduced = api.reduced;

    let W = api.width, H = api.height;
    const { cols: COLS, rows: ROWS } = gridFor(W, Math.max(160, H - 56));
    let cell = 30;
    const cx = Math.floor(COLS / 2), cy = Math.floor(ROWS / 2);
    let body = Array.from({ length: START_LEN }, (_, i) => ({ x: cx - i, y: cy }));
    let dir = DIRS[0];
    let grow = 0;
    let word = "", letters = [], typed = 0, eaten = 0;
    let moving = false, resumeIn = 0, stepIn = 0, wordIn = 0;
    let score = 0, combo = 0, bestCombo = 0, done = 0, hits = 0, lives = LIVES, over = false;
    let wraps = 0, maxLen = START_LEN;
    /* Speed while typing: each word's letters, over the time from its
       first key to its last. */
    let wordStart = 0, lastKey = 0, chars = 0, typingMs = 0;

    stage.classList.add("gx-snake");
    stage.dataset.mode = mode;
    stage.innerHTML = `<div class="gx-snake__box">
        <p class="gx-snake__word" aria-hidden="true"></p>
        <div class="gx-snake__grid${walls ? "" : " gx-snake__grid--open"}">
          <div class="gx-snake__letters"></div>
          <div class="gx-snake__body"></div>
        </div>
      </div>`;
    const grid = stage.querySelector(".gx-snake__grid");
    const wordEl = stage.querySelector(".gx-snake__word");
    const lettersEl = stage.querySelector(".gx-snake__letters");
    const bodyEl = stage.querySelector(".gx-snake__body");
    const segs = [];

    function paintHud() {
      api.hud("score", score.toLocaleString());
      api.hud("lives", lives, LIVES);
      api.hud("length", String(body.length));
    }
    const at = (c) => `translate3d(${c.x * cell}px, ${c.y * cell}px, 0)`;

    /* ---- drawing ---- */
    function paintWord() {
      const L = [...word];
      wordEl.innerHTML = L.map((ch, i) => `<span class="gx-snake__wl${i < eaten ? " is-eaten" : i < typed ? " is-typed" : ""}">${esc(ch)}</span>`).join("");
    }
    function paintLetters() {
      lettersEl.innerHTML = letters.map((l, i) => l.eaten ? "" :
        `<span class="gx-snake__letter${i === eaten && typed > eaten ? " is-target" : i < typed ? " is-typed" : ""}" style="transform:${at(l)}">${esc(l.ch)}</span>`).join("");
    }
    function paintBody(jump = new Set()) {
      while (segs.length < body.length) {
        const e = document.createElement("span");
        e.className = "gx-snake__seg";
        bodyEl.appendChild(e);
        segs.push(e);
      }
      while (segs.length > body.length) segs.pop().remove();
      const ms = reduced ? 0 : Math.min(160, stepMs(mode, done));
      body.forEach((c, i) => {
        const e = segs[i];
        e.classList.toggle("gx-snake__seg--head", i === 0);
        /* A cell that comes back on the other side, or a new one, does
           not glide across the grid. */
        e.style.transition = ms && !jump.has(i) && e.dataset.placed ? `transform ${ms}ms linear` : "none";
        e.style.transform = at(c);
        e.dataset.placed = "1";
      });
      if (segs[0]) segs[0].innerHTML = icon("chevron-right");
      if (segs[0]) segs[0].style.setProperty("--gx-turn", (Math.atan2(dir.dy, dir.dx) * 180 / Math.PI) + "deg");
    }
    function layout() {
      cell = cellFor(W, Math.max(120, H - 56), COLS, ROWS);
      stage.style.setProperty("--gx-cell", cell + "px");
      grid.style.width = COLS * cell + "px";
      grid.style.height = ROWS * cell + "px";
      segs.forEach((e) => { e.style.transition = "none"; });
      paintLetters();
      paintBody();
    }

    /* ---- the round's events ---- */
    function newWord() {
      const [min, max] = lengths(done);
      word = pick({ min, max }) || "word";
      letters = placeLetters(word, body, COLS, ROWS) || [];
      typed = 0; eaten = 0;
      paintWord(); paintLetters();
      api.say(`Next word: ${word}.`);
      api.nextKey(word[0]);
    }
    function hit(what) {
      hits++;
      lives--;
      combo = 0;
      body = body.slice(0, AFTER_HIT_LEN);
      grow = 0;
      moving = false;
      resumeIn = typed > eaten ? 1000 : 0;
      const d = freeDir(body, COLS, ROWS, walls, typed > eaten ? null : dir);
      if (d) dir = d;
      stage.classList.remove("is-hit");
      if (!reduced) { void stage.offsetWidth; stage.classList.add("is-hit"); }
      paintBody(new Set(body.map((_, i) => i)));
      paintHud();
      if (lives <= 0) { over = true; api.say(`The snake hit ${what}.`); api.end({ title: "Out of lives" }); return; }
      api.say(`The snake hit ${what}. ${lives} ${lives === 1 ? "life" : "lives"} left. It waits for your next letter.`);
    }
    function step() {
      const target = typed > eaten ? letters[eaten] : null;
      if (target) {
        const d = nextDir(body, target, COLS, ROWS, walls);
        if (d) dir = d;
      }
      const head = body[0];
      const n = stepFrom(head.x, head.y, dir, COLS, ROWS, walls);
      if (!n) { hit("a wall"); return; }
      const tailMoves = grow === 0;
      const hitsSelf = body.slice(0, tailMoves ? -1 : body.length).some((c) => c.x === n.x && c.y === n.y);
      if (hitsSelf) { hit("itself"); return; }
      const jumped = Math.abs(n.x - head.x) + Math.abs(n.y - head.y) > 1;
      if (jumped) wraps++;
      body.unshift(n);
      if (grow > 0) grow--; else body.pop();
      if (body.length > maxLen) maxLen = body.length;
      const jump = new Set(jumped ? [0] : []);
      /* Each cell takes the place of the one before it; a cell that
         follows the head across an edge jumps too. */
      for (let i = 1; i < body.length; i++) if (Math.abs(body[i].x - body[i - 1].x) + Math.abs(body[i].y - body[i - 1].y) > 1) jump.add(i);
      if (target && n.x === target.x && n.y === target.y) {
        target.eaten = true;
        eaten++;
        if (eaten === letters.length) {
          combo++;
          if (combo > bestCombo) bestCombo = combo;
          api.streak(combo);
          done++;
          score += points(word, combo);
          grow++;
          chars += Math.max(0, [...word].length - 1);
          typingMs += Math.max(0, lastKey - wordStart);
          api.setBuffer("");
          api.say(`${word}, eaten. The snake grows.`);
          word = ""; letters = []; typed = 0; eaten = 0;
          paintWord();
          wordIn = 250;
        }
        paintLetters();
        paintWord();
        paintHud();
      }
      paintBody(jump);
    }

    return {
      start() { layout(); paintHud(); newWord(); },
      resize(w, h) { W = w; H = h; layout(); },
      frame(dt) {
        if (wordIn > 0) { wordIn -= dt; if (wordIn <= 0) newWord(); }
        if (!moving) {
          if (resumeIn > 0) { resumeIn -= dt; if (resumeIn <= 0) moving = true; }
          return;
        }
        stepIn -= dt;
        while (stepIn <= 0 && moving && !over) {
          stepIn += stepMs(mode, done);
          step();
        }
      },
      key(ch, buf) {
        if (!word || typed >= letters.length) return "ignore";
        const L = [...word];
        if (!typesLetter(ch, L[typed])) { combo = 0; paintHud(); return "bad"; }
        if (typed === 0) wordStart = api.gameMs;
        lastKey = api.gameMs;
        typed++;
        if (!moving) { moving = true; resumeIn = 0; stepIn = Math.min(stepIn, stepMs(mode, done)); }
        paintWord(); paintLetters();
        /* The last letter too is "ok": the line keeps the word until the
           snake has eaten it, so Backspace can take back a letter it has
           not reached. */
        return "ok";
      },
      afterKey() { api.nextKey(word && typed < word.length ? [...word][typed] : null); },
      /* Backspace takes back letters typed and not yet eaten; an eaten
         letter stays eaten. */
      onBuffer(buf) {
        if (!word) return;
        typed = Math.max(eaten, Math.min(typed, buf.length));
        if (buf.length < eaten) api.setBuffer([...word].slice(0, eaten).join(""));
        paintWord(); paintLetters();
        api.nextKey([...word][typed]);
      },
      enter() { return "handled"; },
      summary(out) {
        return {
          score, count: done, missed: hits,
          wpm: typingMs > 0 ? Math.round((chars / 5) / (typingMs / 60000)) : 0,
          title: out.title || (out.quit ? "Round ended" : "Round over"),
          rows: [["Words eaten", String(done)], ["Longest snake", String(maxLen)], ["Hits", String(hits)], ["Longest combo", String(bestCombo)]],
        };
      },
      destroy() { stage.classList.remove("gx-snake", "is-hit"); },
      snapshot() {
        return {
          score, words: done, hits, lives, combo, over, moving, wraps, maxLen,
          cols: COLS, rows: ROWS, cell, fontPx: Math.round(cell * 0.6), walls,
          stepMs: stepMs(mode, done),
          head: { ...body[0] }, body: body.map((c) => ({ ...c })), length: body.length, dir: { ...dir },
          word, typed, eaten, letters: letters.map((l) => ({ ...l })),
          grid: (() => { const r = grid.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, sw: s.width, sh: s.height }; })(),
        };
      },
    };
  },
};
