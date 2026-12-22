/* Typing Golf (release 123): nine holes, each a short public-domain text
   (a proverb on the short course, a quote on the long one). A hole's
   par is its number of characters. Every right key is a stroke, and so
   is every Backspace. A wrong key is typed in red and the cursor waits
   until Backspace takes it out, so each mistake is a stroke over par.
   Unlike the other games, here a wrong key has to be deleted: that is
   the game. A scorecard ends the round.

   Nothing moves but the cursor, so reduced motion changes nothing. The
   holes are on the page (src/_data/golfHoles.js); the rules are
   games/golf-rules.js, which the gate reads in Node. */

import { typesLetter } from "./words.js";
import { HOLES, NEXT_MS, par, pointsFor, resultName, overText, course, wordStart } from "./golf-rules.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function poolOf(mode) {
  try {
    const all = JSON.parse((document.getElementById("gx-holes") || {}).textContent || "{}");
    return (all[mode] || []).filter((h) => h && typeof h.text === "string" && h.text);
  } catch { return []; }
}

export default {
  id: "golf",
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,;:'\"!?-",
  hud: [
    { id: "hole", label: "Hole" },
    { id: "par", label: "Par" },
    { id: "over", label: "Over par" },
  ],
  startSay: () => "Nine holes. A hole's par is its number of characters. Each Backspace is a stroke.",

  create(api, mode) {
    /* A round with a game board's ticket (games/shell.js) draws its holes
       from the ticket's seed, so the account service can play it again
       (golf-rules.js, replayGolf). */
    const holes = course(poolOf(mode), api.rand || Math.random);
    const stage = api.stage;
    const line = document.getElementById("gx-line");
    const typedEl = document.getElementById("gx-typed");
    let h = -1, text = [], pos = 0, err = null, strokes = 0, backs = 0;
    let between = false, nextIn = 0;
    const card = [];             // { par, strokes, over, backs }
    let typingMs = 0, chars = 0, firstAt = -1, lastAt = 0;
    let points = 0, saidErr = false;

    stage.classList.add("gx-golf");
    stage.innerHTML = `<div class="gx-golf__box">
        <p class="gx-golf__hole" aria-hidden="true"></p>
        <p class="gx-golf__text" aria-hidden="true"></p>
        <p class="gx-golf__by" aria-hidden="true"></p>
        <p class="gx-golf__result" aria-hidden="true" hidden></p>
        <ol class="gx-golf__card" aria-hidden="true"></ol>
      </div>`;
    const holeEl = stage.querySelector(".gx-golf__hole");
    const textEl = stage.querySelector(".gx-golf__text");
    const byEl = stage.querySelector(".gx-golf__by");
    const resultEl = stage.querySelector(".gx-golf__result");
    const cardEl = stage.querySelector(".gx-golf__card");

    const overSoFar = () => card.reduce((n, c) => n + c.over, 0) + (h >= 0 && h < holes.length && !between ? Math.max(0, strokes - pos) : 0);
    function paintHud() {
      api.hud("hole", `${Math.min(h + 1, holes.length)} of ${holes.length}`);
      api.hud("par", String(text.length));
      api.hud("over", overText(overSoFar()));
    }
    function paintText() {
      let html = "";
      text.forEach((ch, i) => {
        if (i === pos && err !== null) html += `<span class="gx-golf__c is-bad">${err === " " ? "&nbsp;" : esc(err)}</span>`;
        const cls = (i < pos ? "is-done" : i === pos && err === null ? "is-cur" : "") + (ch === " " ? " is-space" : "");
        html += `<span class="gx-golf__c${cls.trim() ? " " + cls.trim() : ""}">${esc(ch)}</span>`;
      });
      textEl.innerHTML = html;
    }
    function paintCard() {
      cardEl.innerHTML = Array.from({ length: holes.length }, (_, i) => {
        const c = card[i];
        return `<li class="gx-golf__slot${i === h && !between ? " is-now" : ""}">${c ? overText(c.over) : ""}</li>`;
      }).join("");
    }
    function paintLine() {
      line.toggleAttribute("data-bad", err !== null);
      typedEl.innerHTML = between || h < 0
        ? `<span class="gx-typed__hint">${esc(h >= holes.length - 1 && between ? "Round over" : "Next hole")}</span>`
        : `<span class="gx-golf__strokes">Strokes ${strokes}</span><span class="gx-typed__hint">${err !== null ? "Press Backspace" : `Par ${text.length}`}</span>`;
    }
    function paintAll() { paintText(); paintCard(); paintHud(); paintLine(); }

    function startHole(i) {
      h = i;
      const hole = holes[h];
      text = [...hole.text];
      pos = 0; err = null; strokes = 0; backs = 0; between = false; firstAt = -1; saidErr = false;
      holeEl.innerHTML = `Hole ${h + 1} of ${holes.length} <span class="gx-golf__par">Par ${text.length}</span>`;
      byEl.textContent = hole.by || "";
      resultEl.hidden = true;
      paintAll();
      api.say(`Hole ${h + 1} of ${holes.length}, par ${text.length}. ${hole.text}`);
      api.nextKey(text[0]);
    }
    function finishHole() {
      const over = Math.max(0, strokes - text.length);
      card.push({ par: text.length, strokes, over, backs });
      points += pointsFor(over);
      api.sound(over === 0 ? "power" : "hit");
      if (firstAt >= 0) { typingMs += Math.max(0, lastAt - firstAt); chars += Math.max(0, text.length - 1); }
      between = true;
      nextIn = NEXT_MS;
      resultEl.hidden = false;
      resultEl.textContent = `${resultName(over)}, ${strokes} strokes`;
      paintAll();
      api.nextKey(null);
      const last = h >= holes.length - 1;
      api.say(`${resultName(over)}: ${strokes} strokes on a par ${text.length}.${last ? "" : " Next hole."}`);
    }
    function summary(out) {
      const parSum = card.reduce((n, c) => n + c.par, 0);
      const strokeSum = card.reduce((n, c) => n + c.strokes, 0);
      const over = card.reduce((n, c) => n + c.over, 0);
      const clean = card.filter((c) => c.over === 0).length;
      return {
        /* The long course's holes, for its board (game-check.js): the
           short course's are drawn again from the ticket's seed. */
        texts: mode === "long" ? holes.map((x) => x.text) : null,
        score: points, count: clean,
        burstWpm: typingMs > 0 ? (chars / 5) / (typingMs / 60000) : 0,
        title: out.quit ? "Round ended" : "Round over",
        rows: [["Over par", overText(over)], ["Holes at par", `${clean} of ${card.length}`], ["Backspaces", String(card.reduce((n, c) => n + c.backs, 0))]],
        card: {
          caption: `Scorecard, ${card.length} of ${holes.length} holes`,
          head: ["Hole", "Par", "Strokes", "Result"],
          rows: card.map((c, i) => [String(i + 1), String(c.par), String(c.strokes), resultName(c.over)]),
          foot: ["Total", String(parSum), String(strokeSum), overText(over)],
        },
      };
    }

    return {
      start() {
        if (!holes.length) { api.end({ title: "No holes to play" }); return; }
        startHole(0);
      },
      frame(dt) {
        if (!between) return;
        nextIn -= dt;
        if (nextIn > 0) return;
        if (h >= holes.length - 1) { between = false; api.end({}); return; }
        if (api.mark) api.mark();
        startHole(h + 1);
      },
      key(ch) {
        if (between || h < 0) return "ignore";
        /* While a wrong key stands, nothing more is typed. */
        if (err !== null) return "bad";
        if (typesLetter(ch, text[pos])) {
          if (firstAt < 0) firstAt = api.gameMs;
          lastAt = api.gameMs;
          pos++;
          strokes++;
          if (pos >= text.length) { finishHole(); return "done"; }
          paintText(); paintHud(); paintLine();
          return "ok";
        }
        err = ch;
        paintText(); paintHud(); paintLine();
        if (!saidErr) { saidErr = true; api.say("Wrong key. Backspace takes it out."); }
        return "bad";
      },
      want: () => (err === null && !between ? text[pos] : null),
      afterKey() { if (!between) api.nextKey(err !== null ? null : text[pos]); },
      /* Every Backspace that deletes something is a stroke. */
      backspace(word) {
        if (between || h < 0) return;
        if (err === null && pos === 0) return;
        /* A Backspace takes out the wrong key; with a modifier it takes
           the rest of the word back too, for the same one stroke. */
        if (err !== null) { err = null; if (word) pos = wordStart(text.join(""), pos); }
        else pos = word ? wordStart(text.join(""), pos) : pos - 1;
        strokes++;
        backs++;
        paintText(); paintHud(); paintLine();
        api.nextKey(text[pos]);
      },
      paintLine() { paintLine(); },
      enter() { return "handled"; },
      summary,
      destroy() { stage.classList.remove("gx-golf"); line.removeAttribute("data-bad"); },
      snapshot() {
        return {
          hole: h, holes: holes.map((x) => x.text), text: text.join(""), pos, error: err, strokes, backs, between,
          par: text.length, card: card.map((c) => ({ ...c })), points, over: overSoFar(),
        };
      },
    };
  },
};
