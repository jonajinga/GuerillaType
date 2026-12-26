/* Punctuation Storm (notes/games-review.md, "Designs").

   Fragments full of punctuation fall in lanes. Type one exactly and it
   clears the moment the line matches it; spaces are part of it, so
   there is no key to press after. A key that starts no fragment on
   screen is counted and not typed. A fragment in the gutter costs a
   shield and the combo; three shields, and the storm wins. Whoever
   outlasts its 90 seconds has won. Endless, chosen beside 90 seconds, is
   the storm as it was before, with its own bests. When fragments come and how long they
   fall is games/storm-rules.js, by the round's pace.

   For the first 20 seconds one short fragment falls at a time, with its
   hardest key shown large beside it and, on a computer, the hand that
   reaches it.

   THE STAGE is a lighthouse in a storm at sea (games/word/headland.js and
   storm-scene.js, to plans/games-art.md). Each fragment hangs under a scrap
   of cloud. The lamp's beam rests at every moment on the fragment being
   typed, or with none begun on the one nearest the sea, and each mark strikes
   in its own way as it is typed: a comma falls as rain, an exclamation mark
   is a bolt behind the cloud, a bracket a wave. The three shields are the
   three lamps at the gallery, and a leak puts one out. Outlast the storm and
   the morning comes, and a steamer is home by your light.

   The Skip punctuation setting is ignored here, and the start screen
   says so when it is on: honoring it would delete the game. */

import { MODE_POOLS, scoreFor } from "../engine/punct-fragments.js";
import { fingerForKey } from "../engine/layouts.js";
import { STORM, SHIFTED, loadAt, makeEndless, makeStorm } from "./storm-rules.js";
import { getActive } from "../profiles.js";
import { onDark } from "./word/stage.js";
import { typesLetter } from "./letters.js";
import { gameFolds } from "./folds.js";
import { GALE } from "./score/themes.js";

gameFolds();

const nFragments = (n) => `${n} ${n === 1 ? "fragment" : "fragments"}`;
/* Where the plate of a fragment's key and hand stands, in the stage's own
   points: [left, top]. x, y, w, and tall are the fragment's box, W the
   stage's width, pw and ph the plate's size, and keeper the figure's box as
   [left, top, right, bottom]. To the right of the fragment, else to its
   left, else under it, else over it: the first that lies inside the stage
   and does not meet the keeper, with a little room. Kept apart from the
   game so that the gate can ask it for every place a fragment can be. */
export const PLATE_H = 52;
export function plateSpot(x, y, w, tall, W, pw, ph, keeper) {
  const [kx0, ky0, kx1, ky1] = [keeper[0] - 6, keeper[1] - 6, keeper[2] + 6, keeper[3] + 6];
  const inside = ([hx, hy]) => hx >= 0 && hx + pw <= W && hy >= 0, clear = ([hx, hy]) => !(hx < kx1 && hx + pw > kx0 && hy < ky1 && hy + ph > ky0);
  const mid = Math.max(4, Math.min(W - pw - 4, x)), up = Math.max(0, y - 8);
  /* Beside the fragment first. Where the keeper stands in the way of all
     four, the plate goes just past the keeper: to its right, to its left,
     over it, or under it, on the fragment's own line where it can. */
  const spots = [[x + w + 10, up], [x - 10 - pw, up], [mid, y + tall + 8], [mid, y - ph - 8], [kx1 + 1, up], [kx0 - pw - 1, up], [mid, ky0 - ph - 1], [mid, ky1 + 1], [kx1 + 1, Math.max(0, ky0 - ph - 1)], [Math.max(0, kx0 - pw - 1), Math.max(0, ky0 - ph - 1)]];
  return spots.find((q) => inside(q) && clear(q)) || spots.find(inside) || spots[2];
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* The key of a fragment that is hardest to find: a mark that takes Shift
   before one that does not, the rarer before the common. */
const COMMON = ".,'\"-?!:;()/";
export function hardestKey(text) {
  const marks = [...new Set([...text])].filter((c) => /[^A-Za-z0-9 ]/.test(c));
  const list = marks.length ? marks : [...text];
  const rank = (c) => (COMMON.includes(c) ? COMMON.indexOf(c) : 40) + (SHIFTED.test(c) ? 20 : 0);
  return list.sort((a, b) => rank(b) - rank(a))[0];
}
/* The end of the 90 seconds, for the music. */
const FINAL_MS = 15000;
/* How much of the sea and the rain is left while the music plays. */
export const UNDER = 0.3;
const isEndless = (mode) => /-endless$/.test(mode);
const KEY_NAMES = { ",": "comma", ".": "period", "'": "apostrophe", '"': "quotation mark", "-": "hyphen", "_": "underscore", ":": "colon", ";": "semicolon", "`": "backtick" };

/* The start screen's notice, when Skip punctuation is on. */
const notice = document.getElementById("gx-notice");
if (notice) notice.hidden = !((getActive() || {}).preferences || {}).skipPunctuation;

/* D minor, five notes, plucked. */
const HARP = [[1, 1, 1], [2, 0.3, 0.5], [3.01, 0.12, 0.3]];
export const GROUND_SOUND = { sea: { hz: 340, q: 0.3, peak: 0.24, swell: [0.12, 0.5], sweep: 150 }, rain: { hz: 5200, q: 0.4, type: "bandpass", peak: 0.06 }, wind: { hz: 520, q: 3.2, type: "bandpass", peak: 0.12, swell: [0.07, 0.6], sweep: 210 }, low: { chord: [73.4, 110], peak: 0.08 } };
const thunder = (S, big, pan) => { S.tap(180, { ms: big ? 2300 : 1300, peak: big ? 0.42 : 0.22, q: 0.4, a: 0.12, at: 160, to: 48, type: "lowpass", wet: 0.7, pan }); S.tap(90, { ms: 1500, peak: big ? 0.3 : 0.14, q: 0.6, a: 0.3, at: 700, to: 44, type: "lowpass", wet: 0.6, pan }); };
/* Each mark's own sound. */
const HEARD = {
  rain: (S, N, p) => [0, 70, 150, 210].forEach((a, i) => S.note(N(13 - i), { ms: 130, peak: 0.06, at: a + 260, to: N(13 - i) * 1.3, pan: p, wet: 0.6 })),
  hail: (S, N, p) => [0, 90, 160].forEach((a) => S.tap(3100, { ms: 34, peak: 0.13, q: 5, at: a + 380, pan: p, wet: 0.4 })),
  gulls: (S, N, p) => [0, 210].forEach((a) => S.note(1180, { ms: 170, peak: 0.034, at: a + 60, to: 830, wave: "triangle", a: 0.03, pan: p, wet: 0.8 })),
  wind: (S, N, p) => S.tap(620, { ms: 700, peak: 0.13, q: 2.4, a: 0.16, to: 1900, pan: p, wet: 0.5 }),
  bolt: (S, N, p) => thunder(S, true, p),
  spout: (S, N, p) => S.note(N(3), { ms: 900, peak: 0.07, a: 0.2, to: N(8), wave: "triangle", pan: p, wet: 0.7 }),
  wave: (S, N, p) => S.tap(500, { ms: 1000, peak: 0.17, q: 0.5, a: 0.3, to: 1500, pan: p, wet: 0.3 }),
  spark: (S, N, p) => { thunder(S, false, p); [0, 60].forEach((a) => S.tap(5400, { ms: 30, peak: 0.05, q: 6, at: a, pan: p })); },
};

export default {
  id: "storm",
  /* A fragment cleared: a breath of air as its cloud goes. */
  sounds: { clear: { ms: 260, make: (v) => { v.noise({ band: 1500, ms: 240, peak: 0.16 }); v.tone({ from: 294, to: 440, ms: 200, peak: 0.14, wave: "triangle" }); } } },
  needed: "abcdefghijklmnopqrstuvwxyz0123456789 .,;:'\"!?()[]{}<>-_=+*/\\&%$#@~|^",
  consts: { STORM },
  lineHint: "Type a fragment exactly",
  hud: (mode) => [
    ...(isEndless(mode) ? [] : [{ id: "time", label: "Time" }]),
    { id: "score", label: "Score" },
    { id: "combo", label: "Combo" },
  ],
  score: () => GALE,
  startSay: (mode) => (isEndless(mode) ? "Fragments fall. Type each one exactly." : "Fragments fall for 90 seconds. Type each one exactly."),

  async create(api, mode) {
    const [{ openStorm, STRIKE }, { createSound, scale, walker }, { loadMe }] = await Promise.all([import("./word/storm-scene.js"), import("./word/sound.js"), import("./word/me.js")]);
    await loadMe();
    const endless = isEndless(mode);
    const pool = MODE_POOLS[mode.replace("-endless", "")] || MODE_POOLS.mixed;
    const stage = api.stage;
    let W = api.width, H = api.height, fs = 18, lanes = 2;
    let score = 0, cleared = 0, combo = 0, bestCombo = 0, leaks = 0, won = false;
    const on = (what, f) => { st.busy(); if (what === "spawn") spawned(f); else if (what === "leak") leak(f); else outlasted(); };
    const storm = endless
      ? makeEndless({ pool, on, room: () => new Set(storm.live.filter((o) => o.p < 0.25).map((o) => o.lane)).size < lanes })
      : makeStorm({ pace: api.pace, pool, on });
    /* A hand is named only where there is a keyboard under it. */
    const hands = matchMedia("(any-pointer: fine)").matches && !matchMedia("(pointer: coarse)").matches;
    const layout = ((getActive() || {}).settings || {}).layout || "qwerty";
    let shownLeft = -1, ended = false;
    let hint = null;        // { f, el, w }

    stage.classList.add("gx-storm");
    stage.innerHTML = `<div class="gx-storm__place" aria-hidden="true"></div>`;
    const scene = openStorm(stage.querySelector(".gx-storm__place"), { dark: onDark(), reduced: api.reduced }), st = scene.st;
    const S = createSound({ bus: api.soundBus, level: 1 }), N = scale(146.8, [0, 3, 5, 7, 10]), walk = walker(12);
    S.start(GROUND_SOUND);
    const lay = () => S.lay(() => { for (let i = 0; i < 3; i++) S.note(N(i), { ms: 330, peak: 0.2, wave: "triangle", parts: HARP, pan: 0.1, wet: 0.45 }); });
    st.idle(lay);

    function paintHud() {
      api.hud("score", score.toLocaleString());
      if (!endless) api.hud("time", Math.max(0, Math.ceil((STORM.LENGTH_MS - api.gameMs) / 1000)) + "s");
      api.hud("combo", String(combo));
    }
    const laneW = () => W / lanes;
    const wide = (f) => f.text.length * 0.6 * fs + 25, tall = () => fs * 1.6;
    /* A fragment falls from under the cloud to the sea. */
    const seaY = () => Math.max(60, H - (scene.spot.sea - 62) * st.S);
    const pan = (f) => ((f.lane + 0.5) / lanes - 0.5) * 1.2;
    function place(f) {
      const w = wide(f), x = Math.max(4, Math.min(W - w - 4, f.lane * laneW() + (laneW() - w) / 2)), top = Math.min(34, H * 0.08);
      const y = top + f.p * Math.max(0, seaY() - tall() - top);
      f.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      f.ux = st.x(x + w / 2); f.uy = st.y(y + tall() / 2);
      if (hint && hint.f === f) {
        /* The plate that names the key and the hand stands beside its
           fragment: to the right, else to the left, else under it, else over
           it. It never lies on the keeper: a place that would meet the
           figure is passed over for the next. */
        const k = scene.keeper, at = plateSpot(x, y, w, tall(), W, hint.w, PLATE_H, [st.px(k[0]), st.py(k[1]), st.px(k[2]), st.py(k[3])]);
        hint.el.style.transform = `translate3d(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px, 0)`;
        hint.at = at;
      }
    }
    /* The fragment the beam rests on. */
    function aimed() {
      let f = null, typed = false;
      for (const o of storm.live) {
        const t = !!api.buffer && o.text.startsWith(api.buffer);
        if (!f || (t && !typed) || (t === typed && o.p > f.p)) { f = o; typed = t; }
      }
      return f ? { x: f.ux, y: f.uy, typed, text: f.text } : null;
    }
    /* A mark strikes as it is typed; every key plucks a string. */
    function strike(ch, f) {
      const kind = STRIKE(ch), { ux, uy } = f, p = pan(f);
      /* The letter is painted first; what its mark does comes in the frame
         after, a hundredth of a second later. */
      if (kind) requestAnimationFrame(() => setTimeout(() => {
        if (storm.over || ended) return;
        const seen = scene.struck(kind, ux, uy);
        if (seen || (kind !== "bolt" && kind !== "spark")) HEARD[kind](S, N, p);
        else S.tap(140, { ms: 500, peak: 0.24, q: 0.5, to: 60, type: "lowpass", wet: 0.6 });
      }, 0));
      S.note(N(walk(combo) + 4), { ms: 330, peak: 0.2, wave: "triangle", parts: HARP, pan: pan(f), wet: 0.45 });
    }
    function dropHint(f) { if (hint && (!f || hint.f === f)) { hint.el.remove(); hint = null; } }
    function showHint(f) {
      dropHint();
      const ch = hardestKey(f.text), finger = hands ? fingerForKey(ch, layout) : null;
      const el = document.createElement("div");
      el.className = "gx-storm__hint";
      const side = finger ? (finger[0] === "L" ? "left" : "right") : "";
      el.innerHTML = `<kbd>${esc(ch)}</kbd>${side ? `<span>${side} hand</span>` : ""}`;
      stage.appendChild(el);
      /* Its width is known without asking the page, which would lay it out. */
      hint = { f, el, w: side ? 146 : 54 };
      return `${KEY_NAMES[ch] || ch}${side ? `, ${side} hand` : ""}`;
    }
    function paintMatch(buf) {
      for (const f of storm.live) {
        const n = buf && f.text.startsWith(buf) ? buf.length : 0;
        if (f.n === n) continue;
        f.n = n;
        f.tx.innerHTML = `<span class="gx-fall__done">${esc(f.text.slice(0, n))}</span><span class="gx-fall__rest">${esc(f.text.slice(n))}</span>`;
        f.el.classList.toggle("is-target", n > 0);
      }
    }
    /* The rules bring a fragment; here it takes a lane and shows. */
    function spawned(f) {
      /* The lanes where it lies over nothing: not where one has just come,
         nor where it would catch up with one on the way down. */
      const crowd = (i) => storm.live.filter((o) => o !== f && o.lane === i && (o.p < 0.25 || (1 - o.p) * o.fallMs > f.fallMs * 0.88)).length;
      const all = Array.from({ length: lanes }, (_, i) => i), least = Math.min(...all.map(crowd));
      const from = all.filter((i) => crowd(i) === least);
      const el = document.createElement("div");
      el.className = "gx-fall gx-fall--frag";
      el.dataset.frag = f.text;
      const tx = document.createElement("span");
      Object.assign(f, { lane: from[Math.floor(Math.random() * from.length)], el, tx, n: -1 });
      el.append(tx);
      setTimeout(() => { if (el.isConnected) el.prepend(scene.cloudlet(wide(f))); }, 0);
      setTimeout(() => S.tap(260, { ms: 500, peak: 0.12, q: 0.6, a: 0.12, pan: pan(f), type: "lowpass" }), 0);
      stage.appendChild(el);
      const key = !endless && api.gameMs < STORM.OPENING_MS ? showHint(f) : "";
      paintMatch(api.buffer);
      place(f);
      api.say(f.text.split("").join(" ") + (key ? `. Hardest key: ${key}.` : ""));
    }
    function clear(f) {
      combo++;
      if (combo > bestCombo) bestCombo = combo;
      api.streak(combo);
      cleared++;
      score += Math.round(scoreFor(f.text, combo) * api.weight);
      api.sound("clear", { soft: 0.7, pan: pan(f) });
      strike(f.text[f.text.length - 1], f);
      [0, 2, 4].forEach((s, i) => S.note(N(s + Math.min(4, Math.floor(combo / 4)) + 2), { ms: 700, peak: 0.17, wave: "triangle", at: 40 + i * 55, parts: HARP, pan: pan(f), wet: 0.6 }));
      scene.cleared(f.ux, f.uy, combo);
      storm.clear(f);
      dropHint(f);
      if (api.reduced) f.el.remove();
      else { f.el.classList.add("is-caught"); setTimeout(() => f.el.remove(), 260); }
      paintHud();
    }
    function leak(f) {
      f.el.remove();
      dropHint(f);
      leaks++;
      api.lost(f.text);
      api.sound("life", { soft: 0.5 });
      scene.leaked(f.ux);
      S.tap(420, { ms: 700, peak: 0.6, q: 0.4, to: 120, type: "lowpass", pan: pan(f) });
      S.tap(2400, { ms: 620, peak: 0.14, q: 0.6, a: 0.05, at: 120, to: 700 });
      combo = 0;
      if (api.buffer && f.text.startsWith(api.buffer) && !storm.live.some((o) => o.text.startsWith(api.buffer))) api.setBuffer("");
      paintHud();
      const shields = storm.shields;
      if (shields <= 0) { api.say("The storm wins."); api.end({ title: "The storm wins" }); return; }
      api.say(`Leak. ${shields} ${shields === 1 ? "lamp" : "lamps"} left.`);
    }
    function outlasted() {
      won = true;
      paintHud();
      api.say("The storm is over, and you outlasted it.");
      api.end({ won: true, title: "You outlasted the storm" });
    }

    return {
      ready: paintHud,
      start() { lay(); paintHud(); },
      resize(w, h) {
        W = w; H = h;
        scene.resize(w, h);
        lanes = W < 480 ? 2 : W < 900 ? 3 : 4;
        fs = Math.round(Math.max(16, Math.min(24, (W / lanes - 30) / (15 * 0.6))));
        stage.style.setProperty("--gx-word", fs + "px");
        for (const f of storm.live) { if (f.lane >= lanes) f.lane = lanes - 1; place(f); }
      },
      frame(dt) {
        storm.step(dt, api.gameMs, Math.min(STORM.MAX_ON_SCREEN, lanes * 2));
        if (storm.over) return;
        for (const f of storm.live) place(f);
        /* The clock is written when its second changes, not in every frame. */
        const left = Math.ceil((STORM.LENGTH_MS - api.gameMs) / 1000);
        if (left !== shownLeft) { shownLeft = left; paintHud(); }
        /* The sky darkens with what is asked and what is let by, and lifts
           with a combo. */
        const load = Math.min(1, 0.22 + loadAt(api.gameMs, api.pace) * 0.24 + storm.live.reduce((n, f) => n + f.p, 0) * 0.13 + (STORM.SHIELDS - storm.shields) * 0.14 - Math.min(0.3, combo * 0.025));
        S.alive();
        S.under(api.score && api.score.chord() !== null ? UNDER : 1);
        S.set("rain", 0.3 + scene.level * 1.1);
        S.set("wind", 0.2 + scene.level);
        scene.frame(dt / 1000, { aim: aimed(), progress: endless ? 0.5 - 0.5 * Math.cos(api.gameMs / 45000) : api.gameMs / STORM.LENGTH_MS, load });
      },
      /* The round is over: the morning, or the lamp gone out. */
      finale(out) {
        if (out.quit) return 0;
        for (const f of storm.live) f.el.remove();
        dropHint();
        scene.finish({ won });
        return won ? 3400 : 2400;
      },
      finaleFrame(dt) { S.alive(); scene.frame(dt / 1000); },
      /* With Ignore capitalization on, a letter stands as its fragment has it. */
      shown(ch, buf) {
        if (storm.live.some((f) => f.text.startsWith(buf + ch))) return ch;
        const f = storm.live.find((o) => o.text.length > buf.length && o.text.startsWith(buf) && typesLetter(ch, o.text[buf.length]));
        return f ? f.text[buf.length] : ch;
      },
      key(ch, buf) {
        st.key();
        if (!buf && ch === " ") return "ignore";
        const next = buf + ch;
        const exact = storm.live.find((f) => f.text === next);
        if (exact) { clear(exact); paintMatch(""); return "done"; }
        if (!storm.live.some((f) => f.text.startsWith(next))) { combo = 0; paintHud(); scene.wrong(); return "bad"; }
        paintMatch(next);
        strike(ch, storm.live.filter((f) => f.text.startsWith(next)).sort((a, b) => b.p - a.p)[0]);
        return "ok";
      },
      /* One fragment on screen, or one begun, and the key is known. */
      want: (buf) => { const f = storm.live.filter((o) => o.text.startsWith(buf)); return f.length === 1 ? f[0].text[buf.length] : null; },
      onBuffer(buf) { paintMatch(buf); },
      summary(out) {
        return {
          score, count: cleared, ...(endless ? { lost: !out.quit } : { won }),
          title: out.title || (out.quit ? "Round ended" : "Round over"),
          rows: [["Cleared", nFragments(cleared)], ["Leaks", nFragments(leaks)], ["Longest combo", String(bestCombo)]],
        };
      },
      /* The fragment nearest the sea, and the last lamp or the last seconds
         (score/music.js). */
      mood() {
        const near = storm.live.reduce((m, f) => Math.max(m, f.p), 0);
        return { danger: Math.max(0, Math.min(1, (near - 0.5) / 0.45)), last: storm.shields === 1 || (!endless && api.gameMs > STORM.LENGTH_MS - FINAL_MS) };
      },
      destroy() { ended = true; S.stop(); scene.remove(); stage.classList.remove("gx-storm"); },
      snapshot() {
        const a = aimed();
        return {
          beam: { ...scene.beam, on: a && a.text }, lamps: scene.lamps, spare: st.spare,
          score, cleared, combo, shields: storm.shields, leaks, load: loadAt(api.gameMs, api.pace), hint: hint ? hint.el.textContent : "", keeper: scene.keeper.map((v, i) => (i % 2 ? st.py(v) : st.px(v))), stage: [W, H],
          fragments: storm.live.map((f) => ({ text: f.text, p: f.p, lane: f.lane, fallMs: f.fallMs })),
        };
      },
    };
  },
};
