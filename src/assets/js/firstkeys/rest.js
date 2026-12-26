/* Rest (plans/young-children.md): the fingers come home to the eight
   resting keys, and two owls sleep while they stay. Keys are held here, so
   this listens to keydown and keyup. It is also the test of whether a hand
   is big enough to hold four keys at once. */
import { over } from "./hands.js";

/* The order the fingers come down: the bump first, then outward. */
const LEFT = ["KeyF", "KeyD", "KeyS", "KeyA"], RIGHT = ["KeyJ", "KeyK", "KeyL", "Semicolon"];
const CODES = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL", "Semicolon"];
const FINGER = { KeyA: "pinky", KeyS: "ring", KeyD: "middle", KeyF: "index", KeyJ: "index", KeyK: "middle", KeyL: "ring", Semicolon: "pinky" };
const CSS = `
.fkl-rest{display:grid;justify-items:center;width:100%;touch-action:none;user-select:none;-webkit-user-select:none}
.fkl-rest-row{position:relative;display:flex;justify-content:center;gap:var(--g);padding-bottom:calc(var(--k) * 3.3)}
.fkl-rest-over{position:absolute;z-index:2;top:0;left:calc(var(--k) * -1);right:calc(var(--k) * -1);height:100%;overflow:hidden;pointer-events:none}
.fkl-rest-over svg{display:block;width:100%;height:100%}
.fkl-rest-group{width:calc(var(--k) * 4)}
.fkl-rest-keys{display:flex;position:relative;z-index:1}
.fkl-rest-key{width:var(--k);height:calc(var(--k) * 1.16 + 6px);min-width:0;margin:0;padding:0 3px 6px;border:0;background:none;color:var(--fg-0);font:inherit;cursor:default}
.fkl-rest-cap{position:relative;display:grid;place-items:start center;box-sizing:border-box;padding-top:5%;width:100%;height:100%;border-radius:10px;background:var(--bg-2);box-shadow:0 0 0 1px var(--rule) inset,0 5px 0 var(--rule);font-size:calc(var(--k) * .32);font-weight:800;line-height:1}
.fkl-rest-key[data-bump] .fkl-rest-cap::after{content:"";position:absolute;bottom:11%;left:28%;right:28%;height:5px;border-radius:3px;background:currentColor}
.fkl-rest-key.is-next .fkl-rest-cap{background:var(--key,#E2A52B);color:var(--key-ink,#111);box-shadow:0 5px 0 var(--key-edge,#B47D18)}
.fkl-rest-key.is-held .fkl-rest-cap{transform:translateY(4px);box-shadow:0 0 0 2px var(--fg-0) inset,0 1px 0 var(--rule)}`;
const MOVES = `
@media (prefers-reduced-motion:no-preference){
.fkl-rest-cap{transition:transform var(--t-fast) var(--ease)}}`;

export function start(ctx) {
  const { scene, stage, keys } = ctx;
  const held = new Set(), timers = new Set();
  let phase = "left", count = 1, stars = 0, most = 0, turns = false, waiting = true;
  let starTimer = 0, pause = 0, ask = "", shown = "", close = false;

  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const drop = (t) => { clearTimeout(t); timers.delete(t); };

  const style = document.createElement("style");
  style.textContent = CSS + (ctx.still() ? "" : MOVES);
  const box = document.createElement("div");
  box.className = "fkl-rest";
  stage.append(style, box);

  const art = (q) => scene.querySelector(q);
  const key = (code) => box.querySelector(`[data-code="${code}"]`);
  const group = (side, codes) => `<div class="fkl-rest-group" data-hand="${side}"><div class="fkl-rest-keys">${codes.map((c) => `<button type="button" class="fkl-rest-key" data-code="${c}" aria-pressed="false"${c === "KeyF" || c === "KeyJ" ? " data-bump" : ""}><span class="fkl-rest-cap">${ctx.big(keys[c])}</span></button>`).join("")}</div></div>`;

  /* The keys a finger must be on now; in the last part, both hands, or one in its turn. */
  const asked = () => phase === "left" ? LEFT.slice(0, count) : phase === "right" ? RIGHT.slice(0, count)
    : !turns ? [...LEFT, ...RIGHT] : stars % 2 ? RIGHT : LEFT;
  const missing = () => asked().filter((c) => !held.has(c));
  const wanted = () => phase === "end" ? [] : phase === "both" ? missing() : missing().slice(0, 1);

  /* Each key's cap stands over its fingertip, so the hands are sized from the keys. */
  function fit() {
    if (waiting) return;
    const wide = stage.clientWidth || innerWidth;
    /* On a narrow screen the row takes the whole width, so that a key is still 48 wide. */
    const room = wide < 440 ? Math.min(440, document.documentElement.clientWidth) : wide;
    const k = Math.max(40, Math.min(54, Math.max(48, innerHeight * .06), (room - 6) / 8));
    const g = Math.max(6, Math.min(k * 2.2, room - k * 8));
    const row = box.firstElementChild;
    row.style.cssText = `--k:${k}px;--g:${g}px`;
    close = g < k * 1.75;
    /* Where the row is wider than its place, it stands out evenly on both sides. */
    const over = Math.max(0, k * 8 + g - wide);
    row.style.justifySelf = over ? "start" : "";
    row.style.marginInline = over ? `${-over / 2}px` : "";
    hands();
    point();
  }

  /* The two hands lie over the keys, each fingertip on its own, measured from the keys themselves. Where the hands would cross, only the one that is asked for shows. */
  function hands() {
    const row = box.querySelector(".fkl-rest-row"), lay = box.querySelector(".fkl-rest-over");
    if (!row || !lay) return;
    const r = row.getBoundingClientRect(), at = {};
    for (const c of CODES) { const q = key(c).getBoundingClientRect(); at[c] = [q.left - r.left + q.width / 2, q.top - r.top + q.height * .46, q.width, q.bottom - r.top]; }
    const u = at.KeyF[2], foot = at.KeyF[3], turn = (LEFT.includes(wanted()[0]) || !wanted().length) ? "L" : "R";
    lay.innerHTML = over({ u, pad: u, width: r.width, height: r.height, only: close ? turn : "", long: [at.KeyD[0], foot + u * .2, Math.max(u, at.KeyK[0] - at.KeyD[0]), u * .9],
      L: { pinky: at.KeyA, ring: at.KeyS, middle: at.KeyD, index: at.KeyF }, R: { index: at.KeyJ, middle: at.KeyK, ring: at.KeyL, pinky: at.Semicolon } }, shown);
  }

  function point() {
    if (waiting || phase === "end") return ctx.flyHide();
    const next = wanted()[0];
    if (next) ctx.flyTo(key(next), true);
    /* All down: the light goes to where the next star will be. */
    else ctx.flyTo(art(`.fkl-star[data-at="${Math.min(stars, 4)}"]`));
  }

  function paint() {
    const done = phase === "end", want = wanted();
    /* A key not asked for yet only dips: its feather waits. */
    const known = new Set(phase === "left" ? asked() : phase === "right" ? [...LEFT, ...asked()] : CODES);
    for (const c of CODES) {
      const b = key(c), is = held.has(c);
      b.classList.toggle("is-held", is);
      b.classList.toggle("is-next", !is && want.includes(c));
      b.setAttribute("aria-pressed", is);
      art(`.fkl-feather[data-code="${c}"]`).classList.toggle("is-on", done || (is && known.has(c)));
    }
    art('.fkl-owl[data-hand="L"]').classList.toggle("is-asleep", done || LEFT.every((c) => held.has(c)));
    art('.fkl-owl[data-hand="R"]').classList.toggle("is-asleep", done || (phase !== "left" && RIGHT.every((c) => held.has(c))));
    /* One brass finger to a hand: the next one it has to put down. */
    const fingers = [LEFT, RIGHT].map((h, i) => `${i ? "R" : "L"}_${FINGER[h.find((c) => want.includes(c))] || ""}`).join();
    if (shown !== fingers || close) { shown = fingers; hands(); }
    if (done) return ctx.flyHide();
    if (want.length) {
      const text = `Hold ${ctx.big(keys[want[0]])}.`;
      if (text !== ask) { ask = text; ctx.ask(ask); }
    }
    point();
  }

  /* Go on as far as the fingers that are down allow. */
  function step() {
    if (waiting || phase === "end") return;
    if (phase !== "both" && !pause) {
      const h = phase === "left" ? LEFT : RIGHT;
      while (count < 4 && h.slice(0, count).every((c) => held.has(c))) count++;
      /* The owl is seen asleep for a moment before the next thing is asked. */
      if (h.every((c) => held.has(c))) pause = later(() => {
        pause = 0;
        if (phase === "left") { phase = "right"; count = 1; } else both();
        step();
      }, 1100);
    }
    if (phase === "both") {
      most = Math.max(most, CODES.filter((c) => held.has(c)).length);
      const all = !missing().length;
      if (all && !starTimer && !pause) starTimer = later(star, 1200);
      if (!all && starTimer) { drop(starTimer); starTimer = 0; }
    }
    paint();
  }

  function both() {
    phase = "both";
    /* Some keyboards cannot feel eight keys at once: then each hand takes its turn. */
    later(() => { if (most < 8 && phase === "both") { turns = true; if (starTimer) { drop(starTimer); starTimer = 0; } step(); } }, 6000);
  }

  function star() {
    starTimer = 0;
    art(`.fkl-star[data-at="${stars}"]`).classList.add("is-on");
    ctx.note(stars, true);
    stars++;
    if (stars < 5) return step();
    paint();
    pause = later(end, 1100);
  }

  function end() {
    phase = "end";
    paint();
    art("svg").classList.add("is-done");
    ctx.done();
  }

  function press(code) {
    if (waiting || phase === "end" || held.has(code)) return;
    held.add(code);
    if (asked().includes(code)) ctx.note(CODES.indexOf(code));
    step();
  }
  function release(code) { if (held.delete(code)) step(); }

  function begin() {
    waiting = false;
    shown = ask = "";
    box.innerHTML = `<div class="fkl-rest-row">${group("L", CODES.slice(0, 4))}${group("R", CODES.slice(4))}<div class="fkl-rest-over"></div></div>`;
    /* A drawn key is held for as long as a pointer, Space, or Enter holds it. */
    for (const b of box.querySelectorAll(".fkl-rest-key")) {
      const c = b.dataset.code;
      b.addEventListener("pointerdown", (e) => { b.setPointerCapture(e.pointerId); press(c); });
      for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(t, () => release(c));
      b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(c); } });
      b.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") release(c); });
    }
    paint();
    fit();
    ctx.say("Rest your fingers. Feel the two bumps.");
  }

  /* A key let go outside the window sends no keyup. */
  const blur = () => { held.clear(); step(); };
  addEventListener("blur", blur);
  addEventListener("resize", fit);
  addEventListener("scroll", point, { passive: true });

  begin();

  return {
    down(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (waiting) { if (!/^Key[A-Z]$/.test(e.code)) return; begin(); }
      if (!CODES.includes(e.code)) return;
      e.preventDefault();
      press(e.code);
    },
    up(e) { release(e.code); },
    hear() { ctx.say(ask); point(); },
    stop() {
      for (const t of timers) clearTimeout(t);
      timers.clear();
      phase = "end";
      removeEventListener("blur", blur);
      removeEventListener("resize", fit);
      removeEventListener("scroll", point);
      ctx.flyHide();
      art("svg")?.classList.remove("is-done");
      style.remove();
      box.remove();
    },
  };
}
