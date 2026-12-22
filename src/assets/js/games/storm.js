/* Punctuation Storm (notes/games-review.md, "Designs").

   Fragments full of punctuation fall in lanes. Type one exactly and it
   clears the moment the line matches it; spaces are part of it, so
   there is no key to press after. A key that starts no fragment on
   screen is counted and not typed. A fragment in the gutter costs a
   shield and the combo; three shields, and the storm wins.

   The Skip punctuation setting is ignored here, and the start screen
   says so when it is on: honoring it would delete the game. */

import { MODE_POOLS, STORM, pickFragment, scoreFor, spawnIntervalMs, fallMs } from "../engine/punct-fragments.js";
import { getActive } from "../profiles.js";

const nFragments = (n) => `${n} ${n === 1 ? "fragment" : "fragments"}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* The start screen's notice, when Skip punctuation is on. */
const notice = document.getElementById("gx-notice");
if (notice) notice.hidden = !((getActive() || {}).preferences || {}).skipPunctuation;

export default {
  id: "storm",
  needed: "abcdefghijklmnopqrstuvwxyz0123456789 .,;:'\"!?()[]{}<>-_=+*/\\&%$#@~|^",
  consts: { STORM },
  lineHint: "Type a fragment exactly",
  hud: [
    { id: "score", label: "Score" },
    { id: "shields", label: "Shields", hearts: true },
    { id: "combo", label: "Combo" },
  ],
  startSay: () => "Fragments fall. Type each one exactly.",

  create(api, mode) {
    const pool = MODE_POOLS[mode] || MODE_POOLS.mixed;
    const stage = api.stage;
    let W = api.width, H = api.height, fs = 18, lanes = 2, gutterH = 44;
    let live = [];          // { text, lane, p, fallMs, el }
    let score = 0, cleared = 0, combo = 0, bestCombo = 0, shields = STORM.SHIELDS, leaks = 0, over = false;
    let spawnIn = 300;
    const secs = () => api.gameMs / 1000;

    stage.classList.add("gx-storm");
    stage.innerHTML = `<div class="gx-storm__lanes" aria-hidden="true"></div><div class="gx-storm__gutter" aria-hidden="true"></div>`;
    const lanesEl = stage.querySelector(".gx-storm__lanes");
    const gutter = stage.querySelector(".gx-storm__gutter");

    function paintHud() {
      api.hud("score", score.toLocaleString());
      api.hud("shields", shields, STORM.SHIELDS);
      api.hud("combo", String(combo));
    }
    const laneW = () => W / lanes;
    const gutterY = () => Math.max(40, H - gutterH);
    function place(f) {
      const x = f.lane * laneW() + Math.max(4, (laneW() - f.text.length * 0.6 * fs - 16) / 2);
      const y = f.p * (gutterY() - fs * 1.6);
      f.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
    function paintMatch(buf) {
      for (const f of live) {
        const n = buf && f.text.startsWith(buf) ? buf.length : 0;
        if (f.n === n) continue;
        f.n = n;
        f.el.innerHTML = `<span class="gx-fall__done">${esc(f.text.slice(0, n))}</span><span class="gx-fall__rest">${esc(f.text.slice(n))}</span>`;
        f.el.classList.toggle("is-target", n > 0);
      }
    }
    function spawn() {
      if (live.length >= Math.min(STORM.MAX_ON_SCREEN, lanes * 2)) return;
      const busy = new Set(live.filter((f) => f.p < 0.25).map((f) => f.lane));
      const free = Array.from({ length: lanes }, (_, i) => i).filter((i) => !busy.has(i));
      if (!free.length) return;
      const text = pickFragment(live.map((f) => f.text), pool);
      if (!text) return;
      const el = document.createElement("div");
      el.className = "gx-fall gx-fall--frag";
      el.dataset.frag = text;
      const f = { text, lane: free[Math.floor(Math.random() * free.length)], p: 0, fallMs: fallMs(secs()), el, n: -1 };
      live.push(f);
      stage.appendChild(el);
      paintMatch(api.buffer);
      place(f);
      api.say(text.split("").join(" "));
    }
    function clear(f) {
      combo++;
      if (combo > bestCombo) bestCombo = combo;
      api.streak(combo);
      cleared++;
      score += scoreFor(f.text, combo);
      api.sound(f.text.length >= 12 ? "destroyBig" : "destroy", { combo, pan: ((f.lane + 0.5) / lanes - 0.5) * 1.2 });
      live = live.filter((o) => o !== f);
      if (api.reduced) f.el.remove();
      else { f.el.classList.add("is-caught"); setTimeout(() => f.el.remove(), 260); }
      paintHud();
    }
    function leak(f) {
      live = live.filter((o) => o !== f);
      f.el.remove();
      leaks++;
      shields--;
      api.lost(f.text);
      api.sound("life");
      combo = 0;
      if (api.buffer && f.text.startsWith(api.buffer) && !live.some((o) => o.text.startsWith(api.buffer))) api.setBuffer("");
      if (!api.reduced) { gutter.classList.remove("is-hit"); void gutter.offsetWidth; gutter.classList.add("is-hit"); }
      paintHud();
      if (shields <= 0) { over = true; api.say("The storm wins."); api.end({ title: "The storm wins" }); return; }
      api.say(`Leak. ${shields} ${shields === 1 ? "shield" : "shields"} left.`);
    }

    return {
      start() { paintHud(); spawn(); spawnIn = spawnIntervalMs(0); },
      resize(w, h) {
        W = w; H = h;
        gutterH = H < 260 ? 24 : 44;
        stage.style.setProperty("--gx-gutter", gutterH + "px");
        lanes = W < 480 ? 2 : W < 900 ? 3 : 4;
        fs = Math.round(Math.max(16, Math.min(22, (W / lanes - 20) / (15 * 0.6))));
        stage.style.setProperty("--gx-word", fs + "px");
        lanesEl.style.setProperty("--lanes", lanes);
        for (const f of live) { if (f.lane >= lanes) f.lane = lanes - 1; place(f); }
      },
      frame(dt) {
        for (const f of live.slice()) {
          f.p += dt / f.fallMs;
          if (f.p >= 1) { leak(f); if (over) return; continue; }
          place(f);
        }
        spawnIn -= dt;
        if (spawnIn <= 0) { spawn(); spawnIn = spawnIntervalMs(secs()); }
      },
      key(ch, buf) {
        if (!buf && ch === " ") return "ignore";
        const next = buf + ch;
        const exact = live.find((f) => f.text === next);
        if (exact) { clear(exact); paintMatch(""); return "done"; }
        if (!live.some((f) => f.text.startsWith(next))) { combo = 0; paintHud(); return "bad"; }
        paintMatch(next);
        return "ok";
      },
      onBuffer(buf) { paintMatch(buf); },
      summary(out) {
        return {
          score, count: cleared, lost: over,
          title: out.title || (out.quit ? "Round ended" : "Round over"),
          rows: [["Cleared", nFragments(cleared)], ["Leaks", nFragments(leaks)], ["Longest combo", String(bestCombo)]],
        };
      },
      destroy() { stage.classList.remove("gx-storm"); },
      snapshot() {
        return {
          score, cleared, combo, shields, leaks, spawnMs: spawnIntervalMs(secs()), fallMs: fallMs(secs()),
          fragments: live.map((f) => ({ text: f.text, p: f.p, lane: f.lane })),
        };
      },
    };
  },
};
