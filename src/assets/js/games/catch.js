/* Catch the Word (notes/games-review.md, "Designs"; plans/games.md).

   Words fall; the first letter typed picks the one that starts with it
   (no two words on screen share a first letter), and its last letter
   catches it. Classic has three lives and 90 seconds, Sprint a 60-second
   clock, and Defuse one word at a time with a bar that runs out. Classic
   and Defuse have an endless form each. When a word comes, how fast it falls and when the
   round is over are games/catch-rules.js; this file draws it and scores.

   Each falling word is one element, moved by `transform` alone. Its
   place is kept as fractions of the stage (xf across, p down), so a
   resize or a turn of the phone moves nothing a player is reading.

   THE STAGE is an orchard (games/word/orchard.js and catch-scene.js, to the
   standard in plans/games-art.md): a word hangs on a tag and its fruit
   under it, which the player's own gorilla catches from a cart. The scene is
   told what happened and knows no rule. It loads as a round begins. In
   Defuse the fruit hangs on a thread, and falls when the bar runs out. The
   evening comes on with the round. The scene's sound is games/word/sound.js,
   through the shell's own switch and volume. */

import { loadWords, makePicker, typesLetter, firstKey } from "./words.js";
import { icon } from "../util/icons.js";
import { onDark } from "./word/stage.js";
import { makeRound, multiplier, points, POWER, SPRINT_MS, ROUND_MS, LIVES, catchMost, pacedMost } from "./catch-rules.js";
import { gameFolds } from "./folds.js";
import { ORCHARD } from "./score/themes.js";

gameFolds();

export { POWER, SPRINT_MS, multiplier, points };

const nWords = (n) => `${n} ${n === 1 ? "word" : "words"}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* G major, five notes, on a thing like a thumb piano. */
const WOOD = [[1, 1, 1], [2.98, 0.22, 0.35], [5.9, 0.08, 0.16]];
export const GROUND_SOUND = { wind: { hz: 420, q: 0.3, peak: 0.1, swell: [0.09, 0.45], sweep: 160 }, leaves: { hz: 3600, q: 0.6, type: "bandpass", peak: 0.024, swell: [0.17, 0.6] }, crickets: { hz: 4700, q: 22, type: "bandpass", peak: 0.09, from: 0, swell: [7.5, 0.5] }, hum: { chord: [98, 146.8], peak: 0.06 } };
/* How long the evening takes in a round with no end. */
const EVENING_MS = 180000;
/* The end of a round with a clock, for the music. */
const FINAL_MS = 15000;
/* How much of the orchard's own ground is left while the music plays. */
export const UNDER = 0.4;

export default {
  id: "catch",
  /* The basket's own knock; the notes are the scene's. */
  sounds: { catch: { ms: 160, make: (v) => { v.noise({ band: 620, ms: 60, peak: 0.16 }); v.tone({ from: 392, to: 400, ms: 140, peak: 0.16, wave: "triangle" }); } } },
  /* The two bonus words are English in every language. */
  needed: (mode, lang = "en") => (lang === "en" ? "abcdefghijklmnopqrstuvwxyz" : POWER.MODES.includes(mode) ? Object.values(POWER.WORDS).join("") : ""),
  lineHint: "Type a falling word",
  consts: { POWER, SPRINT_MS, ROUND_MS, LIVES },
  hud: (mode) => [
    { id: "score", label: "Score" },
    mode === "sprint" ? { id: "time", label: "Time" }
      : { id: "lives", label: "Lives", hearts: true },
    { id: "combo", label: "Combo" },
  ],
  score: () => ORCHARD,
  startSay: (mode) => (mode.startsWith("defuse") ? "One word at a time." : "Words fall from the top."),

  async create(api, mode) {
    const [{ words, lang }, { openOrchard }, { fruitFor, GROUND }, { createSound, scale, walker }, { loadMe }] = await Promise.all([loadWords("catch"), import("./word/catch-scene.js"), import("./word/orchard.js"), import("./word/sound.js"), import("./word/me.js")]);
    await loadMe();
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
    stage.innerHTML = `<div class="gx-catch__place" aria-hidden="true"></div>`
      + `<div class="gx-catch__banner" hidden></div>`;
    const scene = openOrchard(stage.querySelector(".gx-catch__place"), { dark: onDark(), reduced: api.reduced }), st = scene.st;
    const S = createSound({ bus: api.soundBus, level: 1 }), N = scale(196, [0, 2, 4, 7, 9]), walk = walker(11);
    let root = 0, shownLeft = -1;
    S.start(GROUND_SOUND);
    const lay = () => S.lay(() => { for (let i = 0; i < 3; i++) S.note(N(i), { ms: 260, peak: 0.2, parts: WOOD, pan: 0.1, wet: 0.35 }); });
    st.idle(lay);
    const banner = stage.querySelector(".gx-catch__banner");

    const widthOf = (text) => text.length * 0.6 * fs + 27;
    /* A tag is this tall, and its fruit hangs so far below it. */
    const tagH = () => fs * 1.55 + (single ? 16 : 0);
    const radius = (w) => (15 + Math.min(9, w.text.length)) * Math.max(1, scene.unit() * 0.9) * (single ? 1.5 : 1);
    const mark = (w, x, y) => { const f = w.f; f.x = st.x(x); f.y = st.y(y + tagH()); f.r = radius(w); f.aim = w === target; };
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
        const y = Math.round(Math.min(H * 0.32, H - 40 - tagH() - radius(w) * 3 * st.S));
        w.el.style.transform = `translate3d(${x}px, ${Math.max(4, y)}px, 0)`;
        mark(w, x + ww / 2, Math.max(4, y));
        w.f.hangs = tagH() / st.S;
        return;
      }
      const x = 4 + w.xf * Math.max(0, W - ww - 8);
      const y = w.p * Math.max(0, H + (GROUND + 12) * st.S - tagH() - radius(w) * 2.35 * st.S);
      w.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      mark(w, x + ww / 2, y);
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
    /* Where a word is across the stage, as a sound's place: -0.6 to 0.6. */
    const panOf = (w) => (single ? 0 : (w.xf - 0.5) * 1.2);

    /* What the rules say has happened. */
    function heard(what, w) {
      if (what === "spawn" || what === "miss") st.busy();
      if (what === "spawn") {
        const el = document.createElement("div");
        el.className = "gx-fall" + (w.power ? " gx-fall--power" : "") + (single ? " gx-fall--single" : "");
        if (!single) w.xf = clearPlace(w.text);
        w.el = el;
        w.f = { kind: w.power ? "apple" : fruitFor([...w.text].length), power: w.power, seed: Math.random() * 6 };
        /* Its rustle comes just after the frame that brings it, except the
           first, which opens the sound before a key is pressed. */
        const rustle = () => S.tap(2600, { ms: 90, peak: 0.05, q: 0.8, pan: panOf(w) });
        if (api.gameMs > 1000) setTimeout(rustle, 0); else rustle();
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
        api.sound("life", { soft: sprint ? 0.3 : 0.6 });
        scene.missed(w.f);
        S.tap(130, { ms: 170, peak: 0.8, q: 0.7, to: 60, type: "lowpass", pan: panOf(w) });
        for (const q of [0, 170]) S.tap(1050, { ms: 110, peak: 0.2, q: 5, at: 900 + q, to: 720 });
        api.say(sprint ? `Missed ${w.text}.` : `Missed ${w.text}. ${round.lives} ${round.lives === 1 ? "life" : "lives"} left.`);
        paintHud();
      } else if (what === "thaw") {
        stage.classList.remove("is-frozen");
        banner.hidden = true;
      } else if (what === "over") {
        over = true;
        for (const o of live()) { o.el.remove(); }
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
      /* Three notes of a chord, higher as the combo grows, then the fruit in
         the crate. */
      api.sound("catch", { soft: 0.7, pan: panOf(w) });
      root = (root + [0, 3, 1, 2][combo % 4]) % 5;
      [0, 2, 4].forEach((s, i) => S.note(N(root + s + Math.min(4, Math.floor(combo / 5))), { ms: 620, peak: 0.22, at: i * 38, parts: WOOD, pan: panOf(w), wet: 0.5 }));
      const thup = () => S.tap(300, { ms: 90, peak: 0.5, q: 1.2, to: 150 });
      scene.caught({ ...w.f, streak: combo, land: thup });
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
          scene.caught({ ...o.f, streak: combo, land: thup });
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
    /* Each right key plucks a note, and shakes the fruit. */
    function pluck(w) { S.note(N(walk(combo) + 5), { ms: 260, peak: 0.2, parts: WOOD, pan: panOf(w), wet: 0.35 }); scene.typed(w.f); }
    const held = () => (target && live().includes(target) ? target : null);

    return {
      ready: paintHud,
      start() {
        lay();
        paintHud();
        round.start(most());
      },
      resize(w, h) {
        W = w; H = h;
        scene.resize(w, h);
        fs = Math.round(Math.max(20, Math.min(30, W / 36)));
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
          w.f.late = w.left / w.total < 0.3;
          if (w.fill) w.fill.style.transform = `scaleX(${Math.max(0, w.left / w.total).toFixed(3)})`;
          w.el.classList.toggle("is-late", w.left / w.total < 0.3);
        }
        /* The clock is written when its second changes, not in every frame. */
        const left = sprint ? Math.ceil((round.lasts - api.gameMs) / 1000) : 0;
        if (sprint && left !== shownLeft) { shownLeft = left; paintHud(); }
        const came = Math.min(1, api.gameMs / (timed ? round.lasts : EVENING_MS));
        scene.evening(Math.max(0, (came - 0.12) / 0.8));
        S.alive();
        S.under(api.score && api.score.chord() !== null ? UNDER : 1);
        S.set("crickets", came);
        scene.frame(dt / 1000, { fruit: live().map((w) => w.f), frozen: round.frozenMs > 0 });
      },
      /* The round is over: a moment to see how it went, before the card. */
      finale(out) { if (out.quit) return 0; scene.finish({ won: !!out.won || sprint }); return 2400; },
      finaleFrame(dt) { S.alive(); scene.frame(dt / 1000); },
      key(ch, buf) {
        st.key();
        if (!buf) {
          if (ch === " ") return "ignore";
          const w = live().find((o) => typesLetter(ch, o.text[0]));
          if (!w) { combo = 0; paintHud(); scene.wrong(); return "bad"; }
          lock(w);
          if (w.text.length === 1) { catchWord(w); return "done"; }
          draw(w, 1);
          pluck(w);
          return "ok";
        }
        const w = held();
        if (!w) return "bad";
        if (!typesLetter(ch, w.text[buf.length])) { combo = 0; paintHud(); scene.wrong(); return "bad"; }
        if (buf.length + 1 === w.text.length) { catchWord(w); return "done"; }
        draw(w, buf.length + 1);
        pluck(w);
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
      /* The lowest word, or the bar of the one word; and the last life, or the
         last seconds (score/music.js). A bonus word that lands costs nothing. */
      mood() {
        const near = round.frozenMs > 0 ? 0 : live().reduce((m, w) => (w.power ? m : Math.max(m, single ? (0.6 - w.left / w.total) / 0.55 : (w.p - 0.5) / 0.45)), 0);
        return { danger: Math.max(0, Math.min(1, near)), last: (!sprint && round.lives === 1) || (timed && api.gameMs > round.lasts - FINAL_MS) };
      },
      destroy() { S.stop(); scene.remove(); stage.classList.remove("gx-catch", "is-frozen"); },
      snapshot() {
        const c = round.counts;
        return {
          score, ...c, lives: round.lives, combo, bestCombo, defused: single ? c.caught : 0,
          frozen: round.frozenMs > 0, frozenMs: round.frozenMs,
          target: held() ? target.text : null,
          scene: scene.snapshot(), spare: st.spare,
          words: live().map((w) => ({ text: w.text, p: w.p, power: w.power, left: w.left, total: w.total })),
        };
      },
    };
  },
};
