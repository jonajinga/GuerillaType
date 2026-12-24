/* The game as it was before the new stage, kept for the trial's page. */
/* Catch the Word (notes/games-review.md, "Designs"; plans/games.md).

   Words fall; the first letter typed picks the one that starts with it
   (no two words on screen share a first letter), and its last letter
   catches it. Classic has three lives and 90 seconds, Sprint a 60-second
   clock, and Defuse one word at a time with a bar that runs out. Classic
   and Defuse have an endless form each. When a word comes, how fast it falls and when the
   round is over are games/catch-rules.js; this file draws it and scores.

   Each falling word is one element, moved by `transform` alone. Its
   place is kept as fractions of the stage (xf across, p down), so a
   resize or a turn of the phone moves nothing a player is reading. */

import { loadWords, makePicker, typesLetter, firstKey } from "../../../src/assets/js/games/words.js";
import { icon } from "../../../src/assets/js/util/icons.js";
import { makeRound, multiplier, points, POWER, SPRINT_MS, ROUND_MS, LIVES, catchMost, pacedMost } from "../../../src/assets/js/games/catch-rules.js";

export { POWER, SPRINT_MS, multiplier, points };

const nWords = (n) => `${n} ${n === 1 ? "word" : "words"}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export default {
  id: "catch",
  needed: "abcdefghijklmnopqrstuvwxyz",
  lineHint: "Type a falling word",
  consts: { POWER, SPRINT_MS, ROUND_MS, LIVES },
  hud: (mode) => [
    { id: "score", label: "Score" },
    mode === "sprint" ? { id: "time", label: "Time" }
      : { id: "lives", label: "Lives", hearts: true },
    { id: "combo", label: "Combo" },
  ],
  startSay: (mode) => (mode.startsWith("defuse") ? "One word at a time." : "Words fall from the top."),

  async create(api, mode) {
    const { words, lang } = await loadWords("catch");
    const pick = makePicker(words, { lang });
    const stage = api.stage;
    let W = api.width, H = api.height, fs = 20;
    let target = null, over = false, won = false;
    let score = 0, combo = 0, bestCombo = 0;

    const round = makeRound({ mode, pace: api.pace, pick, keyOf: firstKey, on: heard, restMs: api.reduced ? 250 : 450 });
    const { single, sprint } = round;
    const timed = round.lasts !== Infinity;

    stage.classList.add("gx-catch");
    stage.dataset.mode = mode;
    stage.innerHTML = `<div class="gx-catch__ground" aria-hidden="true"></div>`
      + `<div class="gx-catch__banner" hidden></div>`;
    const ground = stage.querySelector(".gx-catch__ground");
    const banner = stage.querySelector(".gx-catch__banner");

    const widthOf = (text) => text.length * 0.6 * fs + 16;
    const most = () => (api.pace && !single ? pacedMost(W) : catchMost(W));
    const live = () => round.live;

    function paintHud() {
      api.hud("score", score.toLocaleString());
      if (sprint) api.hud("time", Math.max(0, Math.ceil((round.lasts - api.gameMs) / 1000)) + "s");
      else api.hud("lives", round.lives, LIVES);
      api.hud("combo", combo ? combo + (multiplier(combo) > 1 ? ` (${multiplier(combo)}x)` : "") : "0");
    }

    function place(w) {
      const ww = widthOf(w.text);
      if (single) {
        const x = Math.max(4, (W - ww) / 2);
        w.el.style.transform = `translate3d(${x}px, ${Math.round(H * 0.32)}px, 0)`;
        return;
      }
      const x = 4 + w.xf * Math.max(0, W - ww - 8);
      const y = w.p * Math.max(0, H - fs * 1.9);
      w.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }

    function draw(w, typed) {
      const n = typed || 0;
      w.el.innerHTML = (w.power ? `<span class="gx-fall__badge">${icon(w.power === "freeze" ? "snowflake" : "bolt")}</span>` : "")
        + `<span class="gx-fall__done">${esc(w.text.slice(0, n))}</span><span class="gx-fall__rest">${esc(w.text.slice(n))}</span>`
        + (single ? `<span class="gx-fall__bar"><span class="gx-fall__fill"></span></span>` : "");
      w.fill = single ? w.el.querySelector(".gx-fall__fill") : null;
    }

    /* Keep clear of the words that have only just started falling: the
       first place that is clear of them, or the one with the most room. */
    function clearPlace(text) {
      const ww = widthOf(text), room = Math.max(0, W - ww - 8);
      const near = live().filter((o) => o.el && o.p < 0.3).map((o) => { const ow = widthOf(o.text); return { x: 4 + o.xf * Math.max(0, W - ow - 8), w: ow }; });
      let best = Math.random(), gap = -Infinity;
      for (let i = 0; i < 24; i++) {
        const xf = Math.random(), x = 4 + xf * room;
        const g = Math.min(...near.map((o) => Math.max(o.x - (x + ww), x - (o.x + o.w))));
        if (g > gap) { gap = g; best = xf; }
        if (g >= 8) break;
      }
      return best;
    }

    function drop(w, how) {
      if (target === w) target = null;
      if (api.reduced) { w.el.remove(); return; }
      w.el.classList.add(how === "miss" ? "is-missed" : "is-caught");
      setTimeout(() => w.el.remove(), 260);
    }

    function float(w, text) {
      if (api.reduced) return;
      const f = document.createElement("div");
      f.className = "gx-float";
      f.textContent = text;
      f.style.transform = w.el.style.transform;
      stage.appendChild(f);
      setTimeout(() => f.remove(), 700);
    }
    const hitMark = (node) => {
      node.classList.remove("is-hit");
      if (!api.reduced) { void node.offsetWidth; node.classList.add("is-hit"); }
    };
    /* Where a word is across the stage, as a sound's place: -0.6 to 0.6. */
    const panOf = (w) => (single ? 0 : (w.xf - 0.5) * 1.2);

    /* What the rules say has happened. */
    function heard(what, w) {
      if (what === "spawn") {
        const el = document.createElement("div");
        el.className = "gx-fall" + (w.power ? " gx-fall--power" : "") + (single ? " gx-fall--single" : "");
        if (!single) w.xf = clearPlace(w.text);
        w.el = el;
        draw(w, 0);
        stage.appendChild(el);
        place(w);
        api.say(w.power ? `Bonus word: ${w.text}.` : w.text);
        if (single) api.nextKey(w.text[0]);
      } else if (what === "pass") {
        if (target === w) { api.setBuffer(""); api.nextKey(null); }
        drop(w, "miss");
      } else if (what === "miss") {
        const wasTarget = target === w;
        combo = 0;
        drop(w, "miss");
        if (wasTarget) { api.setBuffer(""); api.nextKey(null); }
        api.lost(w.text);
        api.sound("life", { soft: sprint ? 0.5 : 1 });
        hitMark(ground);
        api.say(sprint ? `Missed ${w.text}.` : `Missed ${w.text}. ${round.lives} ${round.lives === 1 ? "life" : "lives"} left.`);
        paintHud();
      } else if (what === "thaw") {
        stage.classList.remove("is-frozen");
        banner.hidden = true;
      } else if (what === "over") {
        over = true;
        paintHud();
        if (w === "won") { won = true; api.end({ won: true, title: `You lasted ${ROUND_MS / 1000} seconds` }); }
        else if (w === "time") api.end({ title: "Time is up" });
        else api.end({});
      }
    }
    function catchWord(w) {
      combo++;
      if (combo > bestCombo) bestCombo = combo;
      api.streak(combo);
      let gain = points(w.text, combo);
      if (single) gain += Math.round(gain * 0.5 * Math.max(0, w.left / w.total));
      gain = Math.round(gain * api.weight);
      score += gain;
      api.sound(w.power ? "power" : w.text.length >= 8 ? "destroyBig" : "destroy", { combo, pan: panOf(w) });
      float(w, "+" + gain);
      const also = round.caught(w);
      drop(w, "caught");
      if (w.power === "freeze") {
        stage.classList.add("is-frozen");
        banner.hidden = false;
        banner.innerHTML = `${icon("snowflake")}<span>Frozen</span>`;
        api.say("Freeze. The words stop for 5 seconds.");
      } else if (w.power === "clear") {
        for (const o of also) {
          score += Math.round(points(o.text, combo) * POWER.CLEAR_PAYOUT * api.weight);
          drop(o, "caught");
        }
        api.say(also.length ? `Clear. ${nWords(also.length)} caught.` : "Clear.");
      }
      paintHud();
    }

    function lock(w) {
      if (target && target !== w && live().includes(target)) { target.el.classList.remove("is-target"); draw(target, 0); }
      target = w;
      if (w) w.el.classList.add("is-target");
    }
    const held = () => (target && live().includes(target) ? target : null);

    return {
      start() {
        paintHud();
        round.start(most());
      },
      resize(w, h) {
        W = w; H = h;
        fs = Math.round(Math.max(20, Math.min(30, W / 32)));
        if (single) fs = Math.round(Math.max(26, Math.min(48, W / 14)));
        stage.style.setProperty("--gx-word", fs + "px");
        for (const o of live()) place(o);
      },
      frame(dt) {
        round.step(dt, api.gameMs, most());
        if (over) return;
        if (round.frozenMs > 0) banner.querySelector("span").textContent = `Frozen ${Math.ceil(round.frozenMs / 1000)}s`;
        for (const w of live()) {
          if (!single) { place(w); continue; }
          if (w.fill) w.fill.style.transform = `scaleX(${Math.max(0, w.left / w.total).toFixed(3)})`;
          w.el.classList.toggle("is-late", w.left / w.total < 0.3);
        }
        if (sprint) paintHud();
      },
      key(ch, buf) {
        if (!buf) {
          if (ch === " ") return "ignore";
          const w = live().find((o) => typesLetter(ch, o.text[0]));
          if (!w) { combo = 0; paintHud(); return "bad"; }
          lock(w);
          if (w.text.length === 1) { catchWord(w); return "done"; }
          draw(w, 1);
          return "ok";
        }
        const w = held();
        if (!w) return "bad";
        if (!typesLetter(ch, w.text[buf.length])) { combo = 0; paintHud(); return "bad"; }
        if (buf.length + 1 === w.text.length) { catchWord(w); return "done"; }
        draw(w, buf.length + 1);
        return "ok";
      },
      want: (buf) => { const w = held(); return w ? w.text[buf.length] : null; },
      afterKey(buf) {
        const w = held();
        api.nextKey(w ? w.text[buf.length] : null);
        if (!buf && single && live()[0]) api.nextKey(live()[0].text[0]);
      },
      onBuffer(buf) {
        const w = held();
        if (!w) return;
        if (!buf) { w.el.classList.remove("is-target"); draw(w, 0); target = null; api.nextKey(null); return; }
        draw(w, buf.length);
      },
      summary(out) {
        const c = round.counts;
        const rows = [["Caught", nWords(c.caught)], ["Missed", nWords(c.missed)], ["Longest combo", String(bestCombo)]];
        return {
          score, count: c.caught, missed: c.missed, ...(api.pace ? { won } : { lost: over && !timed }),
          title: out.title || (out.quit ? "Round ended" : "Round over"),
          rows,
        };
      },
      destroy() { stage.classList.remove("gx-catch", "is-frozen"); },
      snapshot() {
        const c = round.counts;
        return {
          score, ...c, lives: round.lives, combo, bestCombo, defused: single ? c.caught : 0,
          frozen: round.frozenMs > 0, frozenMs: round.frozenMs,
          target: held() ? target.text : null,
          words: live().map((w) => ({ text: w.text, p: w.p, power: w.power, left: w.left, total: w.total })),
        };
      },
    };
  },
};
