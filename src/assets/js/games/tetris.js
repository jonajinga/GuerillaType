/* Word Tetris (release 121): words fall into a well as blocks, a letter
   to a cell, sliding from side to side as they fall. The first right
   letter holds a block over the columns it is above; its last letter
   drops it, and each letter falls to the bottom of its own column. A
   row is full when every column has a letter at that height, and a
   full row clears. A block that lands before it is typed scores
   nothing, breaks the combo, and lands as blank cells, and a row with a
   blank never clears.

   Classic lasts until a letter finds no room in its column; Sprint is
   two minutes, and a full well empties and breaks the combo.

   The DOM, not a canvas: the well is one box, its letters are cells
   placed once and redrawn only when the stack changes, and the falling
   block is one element moved by `transform`. With reduced motion the
   block steps a whole row at a time and nothing else moves.

   The rules are games/tetris-rules.js, which the gate reads in Node. */

import { loadWords, makePicker, typesLetter } from "./words.js";
import {
  COLS, SPRINT_MS, ROW_POINTS, rowsFor, cellFor, lengths, fallMs, slideMs, points, multiplier,
  restRow, settle, clearRows, slide,
} from "./tetris-rules.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export default {
  id: "tetris",
  needed: "abcdefghijklmnopqrstuvwxyz",
  lineHint: "Type the falling word",
  consts: { COLS, SPRINT_MS, ROW_POINTS },
  hud: (mode) => [
    { id: "score", label: "Score" },
    mode === "sprint" ? { id: "time", label: "Time" } : { id: "rows", label: "Rows" },
    { id: "combo", label: "Combo" },
  ],
  startSay: () => "Words fall into the well. Type one to drop it where it is.",

  async create(api, mode) {
    const { words, lang } = await loadWords("tetris");
    const pick = makePicker(words, { lang });
    const stage = api.stage;
    const sprint = mode === "sprint";
    const reduced = api.reduced;
    const secs = () => api.gameMs / 1000;

    let W = api.width, H = api.height;
    const ROWS = rowsFor(W, Math.max(200, H - 40));
    let cell = 32;
    /* Each column's letters, from the floor up. */
    let stack = Array.from({ length: COLS }, () => []);
    let block = null;        // { text, len, col, dir, drop, rate, slideIn, aimed, typed, x }
    let next = null;
    let spawnIn = 300;
    let score = 0, combo = 0, bestCombo = 0, rows = 0, locked = 0, landed = 0, emptied = 0, over = false;

    stage.classList.add("gx-tet");
    stage.dataset.mode = mode;
    stage.innerHTML = `<div class="gx-tet__box">
        <p class="gx-tet__next" aria-hidden="true">Next <span class="gx-tet__next-word"></span></p>
        <div class="gx-tet__well">
          <div class="gx-tet__aim"></div>
          <div class="gx-tet__stack"></div>
          <div class="gx-tet__block" hidden></div>
        </div>
      </div>`;
    const well = stage.querySelector(".gx-tet__well");
    const stackEl = stage.querySelector(".gx-tet__stack");
    const aimEl = stage.querySelector(".gx-tet__aim");
    const blockEl = stage.querySelector(".gx-tet__block");
    const nextEl = stage.querySelector(".gx-tet__next-word");

    function paintHud() {
      api.hud("score", score.toLocaleString());
      if (sprint) api.hud("time", Math.max(0, Math.ceil((SPRINT_MS - api.gameMs) / 1000)) + "s");
      else api.hud("rows", String(rows));
      api.hud("combo", combo ? combo + (multiplier(combo) > 1 ? ` (${multiplier(combo)}x)` : "") : "0");
    }
    const heights = () => stack.map((c) => c.length);

    /* ---- drawing ---- */
    function paintStack(fresh = null) {
      let html = "";
      stack.forEach((col, c) => col.forEach((ch, r) => {
        const isNew = fresh && fresh.has(c + ":" + r);
        html += `<span class="gx-tet__cell${ch === null ? " is-blank" : ""}${isNew && !reduced ? " is-new" : ""}" style="transform:translate(${c * cell}px,${(ROWS - 1 - r) * cell}px)">${ch === null ? "" : esc(ch)}</span>`;
      }));
      stackEl.innerHTML = html;
      paintAim();
    }
    /* Where each letter of the block would come to rest, in dashed
       cells, so a player sees what a drop does before typing. */
    function paintAim() {
      if (!block) { aimEl.innerHTML = ""; return; }
      let html = "";
      for (let i = 0; i < block.len; i++) {
        const c = block.col + i, r = stack[c].length;
        if (r < ROWS) html += `<span class="gx-tet__ghost" style="transform:translate(${c * cell}px,${(ROWS - 1 - r) * cell}px)"></span>`;
      }
      aimEl.innerHTML = html;
    }
    function paintBlock() {
      if (!block) { blockEl.hidden = true; return; }
      const L = [...block.text];
      blockEl.hidden = false;
      blockEl.classList.toggle("is-aimed", block.aimed);
      blockEl.innerHTML = L.map((ch, i) => `<span class="gx-tet__bcell${i < block.typed ? " is-done" : ""}">${esc(ch)}</span>`).join("");
      placeBlock();
    }
    function placeBlock() {
      if (!block) return;
      const d = reduced ? Math.floor(block.drop) : block.drop;
      const x = reduced ? block.col : block.x;
      blockEl.style.transform = `translate3d(${(x * cell).toFixed(1)}px, ${((d - 1) * cell).toFixed(1)}px, 0)`;
    }
    function layout() {
      cell = cellFor(W, Math.max(120, H - 40), ROWS);
      stage.style.setProperty("--gx-cell", cell + "px");
      well.style.width = COLS * cell + "px";
      well.style.height = ROWS * cell + "px";
      paintStack();
      paintBlock();
    }

    /* ---- the round's events ---- */
    function pickWord() {
      const [min, max] = lengths(secs());
      return pick({ min, max: Math.min(max, COLS) }) || "word";
    }
    function spawn() {
      const text = next || pickWord();
      next = pickWord();
      nextEl.textContent = next;
      const len = [...text].length;
      const col = Math.floor(Math.random() * (COLS - len + 1));
      block = { text, len, col, x: col, dir: Math.random() < 0.5 ? -1 : 1, drop: 1, rate: ROWS / fallMs(secs(), len), slideIn: slideMs(secs()), aimed: false, typed: 0 };
      paintBlock();
      paintAim();
      api.say(text);
      api.nextKey(text[0]);
      if (ROWS - restRow(heights(), col, len) < 1) land(false);
    }
    /* The block comes to rest: typed (dropped where it is aimed) or not
       (it reached the stack first). */
    function land(typed) {
      const b = block;
      block = null;
      blockEl.hidden = true;
      const before = heights();
      const ok = settle(stack, b.text, b.col, ROWS, !typed);
      const fresh = new Set();
      stack.forEach((col, c) => { for (let r = before[c]; r < col.length; r++) fresh.add(c + ":" + r); });
      if (typed) {
        combo++;
        if (combo > bestCombo) bestCombo = combo;
        api.streak(combo);
        locked++;
        score += points(b.text, combo);
      } else {
        landed++;
        combo = 0;
        api.setBuffer("");
        api.nextKey(null);
      }
      const n = clearRows(stack);
      if (n) {
        rows += n;
        score += ROW_POINTS * n;
      }
      paintStack(n ? null : fresh);
      paintHud();
      const said = [typed ? `${b.text} dropped.` : `${b.text} landed untyped, as blanks.`];
      if (n) said.push(n === 1 ? "A row cleared." : `${n} rows cleared.`);
      if (!ok) {
        if (sprint) {
          stack = Array.from({ length: COLS }, () => []);
          emptied++;
          combo = 0;
          paintStack();
          paintHud();
          said.push("The well was full, so it empties.");
          stage.classList.remove("is-full");
          if (!reduced) { void stage.offsetWidth; stage.classList.add("is-full"); }
        } else {
          over = true;
          api.say(said.join(" "));
          api.end({ title: "The well is full" });
          return;
        }
      }
      api.say(said.join(" "));
      spawnIn = 280;
    }

    return {
      start() { paintHud(); layout(); spawn(); },
      resize(w, h) { W = w; H = h; layout(); },
      frame(dt) {
        if (sprint && api.gameMs >= SPRINT_MS) { paintHud(); api.end({ title: "Time is up" }); return; }
        if (sprint) paintHud();
        if (!block) {
          spawnIn -= dt;
          if (spawnIn <= 0) spawn();
          return;
        }
        const b = block;
        if (!b.aimed) {
          b.slideIn -= dt;
          if (b.slideIn <= 0) {
            b.slideIn += slideMs(secs());
            /* A block never slides into letters higher than its bottom. */
            const fits = (c) => ROWS - restRow(heights(), c, b.len) >= b.drop;
            let s = slide(b.col, b.dir, b.len);
            if (!fits(s.col)) { s = slide(b.col, -b.dir, b.len); if (!fits(s.col)) s = { col: b.col, dir: -b.dir }; }
            b.col = s.col; b.dir = s.dir;
            paintAim();
          }
        }
        /* The block's place across eases to its column; reduced motion
           shows the column itself. */
        if (!reduced) b.x += (b.col - b.x) * Math.min(1, dt / 70);
        b.drop += dt * b.rate;
        const floor = ROWS - restRow(heights(), b.col, b.len);
        if (b.drop >= floor) { b.drop = floor; placeBlock(); land(false); return; }
        placeBlock();
      },
      key(ch, buf) {
        if (!block) return "ignore";
        const L = [...block.text];
        if (!typesLetter(ch, L[buf.length])) { combo = 0; paintHud(); return "bad"; }
        block.aimed = true;
        block.typed = buf.length + 1;
        if (block.typed === L.length) { land(true); return "done"; }
        paintBlock();
        return "ok";
      },
      afterKey(buf) { api.nextKey(block ? [...block.text][buf.length] : null); },
      onBuffer(buf) {
        if (!block) return;
        block.typed = buf.length;
        /* Letting go (Enter, or Backspace to nothing) lets the block slide again. */
        if (!buf) block.aimed = false;
        paintBlock();
        api.nextKey([...block.text][buf.length]);
      },
      summary(out) {
        return {
          score, count: rows, missed: landed,
          title: out.title || (out.quit ? "Round ended" : "Round over"),
          rows: [["Rows cleared", String(rows)], ["Words dropped", String(locked)], ["Landed untyped", String(landed)], ["Longest combo", String(bestCombo)]],
        };
      },
      destroy() { stage.classList.remove("gx-tet", "is-full"); },
      snapshot() {
        return {
          score, rows, locked, landed, emptied, combo, over, ROWS, COLS, cell,
          fontPx: Math.round(cell * 0.62),
          heights: heights(),
          stack: stack.map((c) => c.map((x) => (x === null ? "_" : x)).join("")),
          blanks: stack.reduce((n, c) => n + c.filter((x) => x === null).length, 0),
          next,
          block: block ? { text: block.text, col: block.col, drop: block.drop, shown: reduced ? Math.floor(block.drop) : block.drop, aimed: block.aimed, typed: block.typed, rate: block.rate } : null,
          well: (() => { const r = well.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, sw: s.width, sh: s.height }; })(),
        };
      },
    };
  },
};
