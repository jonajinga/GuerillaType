/* The game as it was before the new stage, kept for the trial's page. */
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

   The Skip punctuation setting is ignored here, and the start screen
   says so when it is on: honoring it would delete the game. */

import { MODE_POOLS, scoreFor } from "../../../src/assets/js/engine/punct-fragments.js";
import { fingerForKey } from "../../../src/assets/js/engine/layouts.js";
import { STORM, SHIFTED, loadAt, makeEndless, makeStorm } from "../../../src/assets/js/games/storm-rules.js";
import { getActive } from "../../../src/assets/js/profiles.js";

const nFragments = (n) => `${n} ${n === 1 ? "fragment" : "fragments"}`;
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
const isEndless = (mode) => /-endless$/.test(mode);
const KEY_NAMES = { ",": "comma", ".": "period", "'": "apostrophe", '"': "quotation mark", "-": "hyphen", "_": "underscore", ":": "colon", ";": "semicolon", "`": "backtick" };

/* The start screen's notice, when Skip punctuation is on. */
const notice = document.getElementById("gx-notice");
if (notice) notice.hidden = !((getActive() || {}).preferences || {}).skipPunctuation;

export default {
  id: "storm",
  needed: "abcdefghijklmnopqrstuvwxyz0123456789 .,;:'\"!?()[]{}<>-_=+*/\\&%$#@~|^",
  consts: { STORM },
  lineHint: "Type a fragment exactly",
  hud: (mode) => [
    ...(isEndless(mode) ? [] : [{ id: "time", label: "Time" }]),
    { id: "score", label: "Score" },
    { id: "shields", label: "Shields", hearts: true },
    { id: "combo", label: "Combo" },
  ],
  startSay: (mode) => (isEndless(mode) ? "Fragments fall. Type each one exactly." : "Fragments fall for 90 seconds. Type each one exactly."),

  create(api, mode) {
    const endless = isEndless(mode);
    const pool = MODE_POOLS[mode.replace("-endless", "")] || MODE_POOLS.mixed;
    const stage = api.stage;
    let W = api.width, H = api.height, fs = 18, lanes = 2, gutterH = 44;
    let score = 0, cleared = 0, combo = 0, bestCombo = 0, leaks = 0, won = false;
    const on = (what, f) => { if (what === "spawn") spawned(f); else if (what === "leak") leak(f); else outlasted(); };
    const storm = endless
      ? makeEndless({ pool, on, room: () => new Set(storm.live.filter((o) => o.p < 0.25).map((o) => o.lane)).size < lanes })
      : makeStorm({ pace: api.pace, pool, on });
    /* A hand is named only where there is a keyboard under it. */
    const hands = matchMedia("(any-pointer: fine)").matches && !matchMedia("(pointer: coarse)").matches;
    const layout = ((getActive() || {}).settings || {}).layout || "qwerty";
    let hint = null;        // { f, el, w }

    stage.classList.add("gx-storm");
    stage.innerHTML = `<div class="gx-storm__lanes" aria-hidden="true"></div><div class="gx-storm__gutter" aria-hidden="true"></div>`;
    const lanesEl = stage.querySelector(".gx-storm__lanes");
    const gutter = stage.querySelector(".gx-storm__gutter");

    function paintHud() {
      api.hud("score", score.toLocaleString());
      if (!endless) api.hud("time", Math.max(0, Math.ceil((STORM.LENGTH_MS - api.gameMs) / 1000)) + "s");
      api.hud("shields", storm.shields, STORM.SHIELDS);
      api.hud("combo", String(combo));
    }
    const laneW = () => W / lanes;
    const gutterY = () => Math.max(40, H - gutterH);
    function place(f) {
      const x = f.lane * laneW() + Math.max(4, (laneW() - f.text.length * 0.6 * fs - 16) / 2);
      const y = f.p * (gutterY() - fs * 1.6);
      f.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (hint && hint.f === f) {
        const w = f.text.length * 0.6 * fs + 16;
        const right = x + w + 12 + hint.w <= W;
        hint.el.style.transform = `translate3d(${(right ? x + w + 12 : Math.max(0, x - 12 - hint.w)).toFixed(1)}px, ${Math.max(0, y - 8).toFixed(1)}px, 0)`;
      }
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
      hint = { f, el, w: el.offsetWidth };
      return `${KEY_NAMES[ch] || ch}${side ? `, ${side} hand` : ""}`;
    }
    function paintMatch(buf) {
      for (const f of storm.live) {
        const n = buf && f.text.startsWith(buf) ? buf.length : 0;
        if (f.n === n) continue;
        f.n = n;
        f.el.innerHTML = `<span class="gx-fall__done">${esc(f.text.slice(0, n))}</span><span class="gx-fall__rest">${esc(f.text.slice(n))}</span>`;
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
      Object.assign(f, { lane: from[Math.floor(Math.random() * from.length)], el, n: -1 });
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
      api.sound(f.text.length >= 12 ? "destroyBig" : "destroy", { combo, pan: ((f.lane + 0.5) / lanes - 0.5) * 1.2 });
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
      api.sound("life");
      combo = 0;
      if (api.buffer && f.text.startsWith(api.buffer) && !storm.live.some((o) => o.text.startsWith(api.buffer))) api.setBuffer("");
      if (!api.reduced) { gutter.classList.remove("is-hit"); void gutter.offsetWidth; gutter.classList.add("is-hit"); }
      paintHud();
      const shields = storm.shields;
      if (shields <= 0) { api.say("The storm wins."); api.end({ title: "The storm wins" }); return; }
      api.say(`Leak. ${shields} ${shields === 1 ? "shield" : "shields"} left.`);
    }
    function outlasted() {
      won = true;
      paintHud();
      api.say("The storm is over, and you outlasted it.");
      api.end({ won: true, title: "You outlasted the storm" });
    }

    return {
      start() { paintHud(); },
      resize(w, h) {
        W = w; H = h;
        gutterH = H < 260 ? 24 : 44;
        stage.style.setProperty("--gx-gutter", gutterH + "px");
        lanes = W < 480 ? 2 : W < 900 ? 3 : 4;
        fs = Math.round(Math.max(16, Math.min(22, (W / lanes - 20) / (15 * 0.6))));
        stage.style.setProperty("--gx-word", fs + "px");
        lanesEl.style.setProperty("--lanes", lanes);
        for (const f of storm.live) { if (f.lane >= lanes) f.lane = lanes - 1; place(f); }
      },
      frame(dt) {
        storm.step(dt, api.gameMs, Math.min(STORM.MAX_ON_SCREEN, lanes * 2));
        if (storm.over) return;
        for (const f of storm.live) place(f);
        paintHud();
      },
      key(ch, buf) {
        if (!buf && ch === " ") return "ignore";
        const next = buf + ch;
        const exact = storm.live.find((f) => f.text === next);
        if (exact) { clear(exact); paintMatch(""); return "done"; }
        if (!storm.live.some((f) => f.text.startsWith(next))) { combo = 0; paintHud(); return "bad"; }
        paintMatch(next);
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
      destroy() { stage.classList.remove("gx-storm"); },
      snapshot() {
        return {
          score, cleared, combo, shields: storm.shields, leaks, load: loadAt(api.gameMs, api.pace), hint: hint ? hint.el.textContent : "",
          fragments: storm.live.map((f) => ({ text: f.text, p: f.p, lane: f.lane, fallMs: f.fallMs })),
        };
      },
    };
  },
};
