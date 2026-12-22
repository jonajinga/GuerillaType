/* Catch the Word (notes/games-review.md, "Designs").

   Words fall; the first letter typed picks the one that starts with it
   (no two words on screen share a first letter), and its last letter
   catches it. Classic has three lives, Sprint a 60-second clock, Defuse
   one word at a time with a bar that runs out.

   Each falling word is one element, moved by `transform` alone. Its
   place is kept as fractions of the stage (xf across, p down), so a
   resize or a turn of the phone moves nothing a player is reading. */

import { loadWords, makePicker, typesLetter, firstKey } from "./words.js";
import { icon } from "../util/icons.js";

const nWords = (n) => `${n} ${n === 1 ? "word" : "words"}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* Bonus words: an ordinary target with a box around it; the word names
   what it does. Every POWER_EVERY catches, in turn. */
export const POWER = {
  EVERY: 8,
  FREEZE_MS: 5000,
  CLEAR_PAYOUT: 0.5,
  CYCLE: ["freeze", "clear"],
  WORDS: { freeze: "freeze", clear: "clear" },
  MODES: ["classic", "sprint"],
};
export const SPRINT_MS = 60000;
const LIVES = 3;

/* The combo multiplier: wide tiers, so one slip does not undo a run. */
export function multiplier(combo) {
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  return 1;
}
export const points = (word, combo) => Math.round(10 * word.length * multiplier(combo));

/* Difficulty is a function of time alone (seconds survived), never of
   how well you play, so it is the same for everyone and predictable. */
const lengths = (t) => [[3, 5], [3, 7], [4, 9], [5, 12]][Math.min(3, Math.floor(t / 20))];
const gapMs = (t) => Math.max(900, 2400 - t * 20);
const fallMs = (t) => Math.max(4000, 9000 - t * 55);
/* Defuse: the bar for a word, and the lengths, by words defused. */
const defuseMs = (len, n) => (3000 + 450 * len) * Math.max(0.45, Math.pow(0.96, n));
const defuseLengths = (n) => (n < 5 ? [3, 5] : n < 12 ? [4, 7] : n < 20 ? [5, 9] : [6, 12]);

export default {
  id: "catch",
  needed: "abcdefghijklmnopqrstuvwxyz",
  lineHint: "Type a falling word",
  consts: { POWER, SPRINT_MS, LIVES },
  hud: (mode) => [
    { id: "score", label: "Score" },
    mode === "sprint" ? { id: "time", label: "Time" } : { id: "lives", label: "Lives", hearts: true },
    { id: "combo", label: "Combo" },
  ],
  startSay: (mode) => (mode === "defuse" ? "One word at a time." : "Words fall from the top."),

  async create(api, mode) {
    const { words, lang } = await loadWords("catch");
    const pick = makePicker(words, { lang });
    const stage = api.stage;
    const single = mode === "defuse";
    const powered = POWER.MODES.includes(mode);
    let W = api.width, H = api.height, fs = 20;
    let live = [];            // { id, text, xf, p, fallMs, el, power, gone }
    let nextId = 1;
    let target = null;
    let score = 0, combo = 0, bestCombo = 0, caught = 0, missed = 0, lives = LIVES, defused = 0, over = false;
    let spawnIn = 400;
    let frozenMs = 0;
    let nextPowerAt = POWER.EVERY, powerCount = 0;
    let ground = null, banner = null;

    stage.classList.add("gx-catch");
    stage.dataset.mode = mode;
    stage.innerHTML = `<div class="gx-catch__ground" aria-hidden="true"></div><div class="gx-catch__banner" hidden></div>`;
    ground = stage.querySelector(".gx-catch__ground");
    banner = stage.querySelector(".gx-catch__banner");

    const secs = () => api.gameMs / 1000;
    const widthOf = (text) => text.length * 0.6 * fs + 16;
    const maxOnScreen = () => Math.max(3, Math.min(8, Math.floor(W / 120)));

    function paintHud() {
      api.hud("score", score.toLocaleString());
      if (mode === "sprint") api.hud("time", Math.max(0, Math.ceil((SPRINT_MS - api.gameMs) / 1000)) + "s");
      else api.hud("lives", lives, LIVES);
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
      w.el.innerHTML = (w.power ? `<span class="gx-fall__badge">${icon(w.power === "freeze" ? "snowflake" : "zap")}</span>` : "")
        + `<span class="gx-fall__done">${esc(w.text.slice(0, n))}</span><span class="gx-fall__rest">${esc(w.text.slice(n))}</span>`
        + (single ? `<span class="gx-fall__bar"><span class="gx-fall__fill"></span></span>` : "");
      w.fill = single ? w.el.querySelector(".gx-fall__fill") : null;
    }

    function spawn(text, power) {
      const el = document.createElement("div");
      el.className = "gx-fall" + (power ? " gx-fall--power" : "") + (single ? " gx-fall--single" : "");
      const w = { id: nextId++, text, xf: Math.random(), p: 0, fallMs: fallMs(secs()), el, power: power || null, gone: false };
      if (single) { w.total = defuseMs(text.length, defused); w.left = w.total; }
      else {
        /* Keep clear of the words that have only just started falling. */
        const ww = widthOf(text);
        for (let i = 0; i < 8; i++) {
          const x = 4 + w.xf * Math.max(0, W - ww - 8);
          const clash = live.some((o) => o.p < 0.3 && !o.gone && Math.abs((4 + o.xf * Math.max(0, W - widthOf(o.text) - 8)) - x) < Math.max(ww, widthOf(o.text)) + 8);
          if (!clash) break;
          w.xf = Math.random();
        }
      }
      draw(w, 0);
      stage.appendChild(el);
      live.push(w);
      place(w);
      api.say(power ? `Bonus word: ${text}.` : text);
      if (single) api.nextKey(text[0]);
      return w;
    }

    function spawnNext() {
      const active = live.filter((w) => !w.gone);
      if (single) { if (!active.length) spawnWord(defuseLengths(defused)); return; }
      if (active.length >= maxOnScreen()) return;
      const used = new Set(active.map((w) => firstKey(w.text)));
      if (powered && caught >= nextPowerAt && !active.some((w) => w.power)) {
        const kind = POWER.CYCLE[powerCount % POWER.CYCLE.length];
        const word = POWER.WORDS[kind];
        if (!used.has(firstKey(word))) {
          powerCount++;
          nextPowerAt = caught + POWER.EVERY;
          spawn(word, kind);
          return;
        }
      }
      spawnWord(lengths(secs()), used);
    }
    function spawnWord([min, max], used) {
      const taken = used || new Set(live.filter((w) => !w.gone).map((w) => firstKey(w.text)));
      const powerWords = Object.values(POWER.WORDS);
      const word = pick({ min, max, avoid: (w) => taken.has(firstKey(w)) || powerWords.includes(w) });
      if (word) spawn(word);
    }

    function remove(w, how) {
      w.gone = true;
      live = live.filter((o) => o !== w);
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
      const t = w.el.style.transform;
      f.style.transform = t;
      stage.appendChild(f);
      setTimeout(() => f.remove(), 700);
    }

    /* Where a word is across the stage, as a sound's place: -0.6 to 0.6. */
    const panOf = (w) => (single ? 0 : (w.xf - 0.5) * 1.2);

    function catchWord(w) {
      combo++;
      if (combo > bestCombo) bestCombo = combo;
      api.streak(combo);
      caught++;
      let gain = points(w.text, combo);
      if (single) {
        const frac = Math.max(0, w.left / w.total);
        gain += Math.round(gain * 0.5 * frac);
        defused++;
      }
      score += gain;
      api.sound(w.power ? "power" : w.text.length >= 8 ? "destroyBig" : "destroy", { combo, pan: panOf(w) });
      float(w, "+" + gain);
      remove(w, "caught");
      if (w.power === "freeze") {
        frozenMs = POWER.FREEZE_MS;
        stage.classList.add("is-frozen");
        banner.hidden = false;
        banner.innerHTML = `${icon("snowflake")}<span>Frozen</span>`;
        api.say("Freeze. The words stop for 5 seconds.");
      } else if (w.power === "clear") {
        const rest = live.filter((o) => !o.gone && !o.power);
        let n = 0;
        for (const o of rest) {
          score += Math.round(points(o.text, combo) * POWER.CLEAR_PAYOUT);
          caught++; n++;
          remove(o, "caught");
        }
        api.say(n ? `Clear. ${n} ${n === 1 ? "word" : "words"} caught.` : "Clear.");
      }
      paintHud();
      if (single) spawnIn = api.reduced ? 250 : 450;
    }

    function miss(w) {
      if (w.power) { remove(w, "miss"); return; }
      missed++;
      combo = 0;
      const wasTarget = target === w;
      remove(w, "miss");
      if (wasTarget) api.setBuffer("");
      if (mode !== "sprint") lives--;
      api.lost(w.text);
      api.sound("life", { soft: mode === "sprint" ? 0.5 : 1 });
      ground.classList.remove("is-hit");
      if (!api.reduced) { void ground.offsetWidth; ground.classList.add("is-hit"); }
      api.say(mode === "sprint" ? `Missed ${w.text}.` : `Missed ${w.text}. ${lives} ${lives === 1 ? "life" : "lives"} left.`);
      paintHud();
      if (mode !== "sprint" && lives <= 0) { over = true; api.end({}); return; }
      if (single) spawnIn = 450;
    }

    function lock(w) {
      if (target && target !== w && !target.gone) { target.el.classList.remove("is-target"); draw(target, 0); }
      target = w;
      if (w) w.el.classList.add("is-target");
    }

    return {
      start() { paintHud(); spawnNext(); spawnIn = gapMs(0); },
      resize(w, h) {
        W = w; H = h;
        fs = Math.round(Math.max(20, Math.min(30, W / 32)));
        if (single) fs = Math.round(Math.max(26, Math.min(48, W / 14)));
        stage.style.setProperty("--gx-word", fs + "px");
        for (const o of live) place(o);
      },
      frame(dt) {
        if (mode === "sprint" && api.gameMs >= SPRINT_MS) { paintHud(); api.end({ title: "Time is up" }); return; }
        if (frozenMs > 0) {
          frozenMs -= dt;
          if (frozenMs <= 0) { frozenMs = 0; stage.classList.remove("is-frozen"); banner.hidden = true; }
          else banner.querySelector("span").textContent = `Frozen ${Math.ceil(frozenMs / 1000)}s`;
          if (mode === "sprint") paintHud();
          return;
        }
        if (single) {
          const w = live.find((o) => !o.gone);
          if (w) {
            w.left -= dt;
            if (w.fill) w.fill.style.transform = `scaleX(${Math.max(0, w.left / w.total).toFixed(3)})`;
            w.el.classList.toggle("is-late", w.left / w.total < 0.3);
            if (w.left <= 0) miss(w);
            if (over) return;
          } else {
            spawnIn -= dt;
            if (spawnIn <= 0) spawnNext();
          }
          return;
        }
        for (const w of live.slice()) {
          if (w.gone) continue;
          w.p += dt / w.fallMs;
          if (w.p >= 1) { miss(w); if (over) return; continue; }
          place(w);
        }
        spawnIn -= dt;
        if (spawnIn <= 0) { spawnNext(); spawnIn = gapMs(secs()); }
        if (mode === "sprint") paintHud();
      },
      key(ch, buf) {
        if (!buf) {
          if (ch === " ") return "ignore";
          const w = live.find((o) => !o.gone && typesLetter(ch, o.text[0]));
          if (!w) { combo = 0; paintHud(); return "bad"; }
          lock(w);
          if (w.text.length === 1) { catchWord(w); return "done"; }
          draw(w, 1);
          return "ok";
        }
        const w = target;
        if (!w || w.gone) return "bad";
        if (!typesLetter(ch, w.text[buf.length])) { combo = 0; paintHud(); return "bad"; }
        if (buf.length + 1 === w.text.length) { catchWord(w); return "done"; }
        draw(w, buf.length + 1);
        return "ok";
      },
      want: (buf) => (target && !target.gone ? target.text[buf.length] : null),
      afterKey(buf) {
        api.nextKey(target && !target.gone ? target.text[buf.length] : null);
        if (!buf && single) { const w = live.find((o) => !o.gone); if (w) api.nextKey(w.text[0]); }
      },
      onBuffer(buf) {
        if (!target || target.gone) return;
        if (!buf) { target.el.classList.remove("is-target"); draw(target, 0); target = null; api.nextKey(null); return; }
        draw(target, buf.length);
      },
      summary(out) {
        return {
          score, count: caught, missed, lost: over,
          title: out.title || (out.quit ? "Round ended" : "Round over"),
          rows: [["Caught", nWords(caught)], ["Missed", nWords(missed)], ["Longest combo", String(bestCombo)]],
        };
      },
      destroy() { stage.classList.remove("gx-catch", "is-frozen"); },
      snapshot() {
        return {
          score, caught, missed, lives, combo, defused, frozen: frozenMs > 0, frozenMs,
          powerCount, nextPowerAt,
          target: target ? target.text : null,
          words: live.filter((w) => !w.gone).map((w) => ({ text: w.text, p: w.p, power: w.power, left: w.left, total: w.total })),
        };
      },
    };
  },
};
