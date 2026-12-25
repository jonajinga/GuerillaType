/* The stage of Boss Battle and of Boss raid: a lair, its beast, and the
   players before it. It knows nothing of the rules. The game hands it the
   state each frame and tells it what happened.

   HOW A BLOW IS SEEN. Each right letter becomes a small key over the
   player's raised hand. The finished word is thrown, letter after letter,
   at the one plate of armor that is breaking, which cracks as they land and
   at last flies off in pieces. A streak makes the keys larger and hotter,
   from paper to gold to fire; a counter fuses the word into one great key.
   In a raid each person's keys are in the color of their own bandana.

   LAYERS, from behind: the lair, painted once; the color of its anger, which
   the browser fades in; what moves far off; the beast, on a sheet cut to the
   room it needs; the players, each a small picture that the browser moves
   (word/cutouts.js), with the word in hand; one sheet as large as the stage
   for what flies, and for the water, at 1.5; and what stands nearest.

   How sharp each is, and what a slow device gives up and has back, is
   scenery/sharp.js. At its first step one thing moves in a frame, in turn:
   the beast, the players, what flies. After that all that moves is on the one
   large sheet at 1.5, since every sheet laid over another is laid again
   whenever either changes; it is drawn in one frame of three, and a key is
   answered in the two between. The frame after a key is always left to the
   word, which is the one thing that must be seen at once.

   Nothing here changes the brightness of a large part of the view quickly:
   a blow lights only the place where it lands, the color of anger moves
   slowly, and the picture never trembles. */
import { canvas, css, mix, tint, clamp, lerp, ease, keycap, mulberry32, TAU, ell } from "./lit.js";
import { debris } from "./beast.js";
import { sparks } from "./sparks.js";
import { createFigure, board } from "./figures.js";
import { createCutouts } from "../word/cutouts.js";
import { createSharp, LEAST } from "../scenery/sharp.js";

const HEAT = ["#efe6d0", "#f2d99a", "#f8c35a", "#ff9a3c", "#ff7a2a"];
const hex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
const heatOf = (combo) => Math.min(4, Math.floor(combo / 2.4));

export function createBossStage(host, { lair, beast: makeBeast, players, reduced = false, me = 0, dprMost = 3, top = () => 0, room = null, sharp = createSharp() }) {
  const layer = (z, mark) => { const c = document.createElement("canvas"); c.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:${z}`; c.setAttribute("aria-hidden", "true"); c.dataset.sharp = mark; host.append(c); return c; };
  const ground = layer(0, "ground"), flush = layer(0, "soft"), far = layer(1, "wide"), body = layer(2, "near"), main = layer(4, "wide"), g = main.getContext("2d"), fg = far.getContext("2d"), bg = body.getContext("2d"), base = document.createElement("canvas"); let nearBits = [];
  const cuts = createCutouts(host), hands = cuts.layer(); hands.box.style.zIndex = 3; host.append(hands.box);
  /* The beast's sheet, in px of the stage. */
  let B = { x: 0, y: 0, w: 1, h: 1 }, wideRes = 1, hand = 1, turn = 0, groundIs = "", fresh = true;
  let w = 0, h = 0, dpr = 1, res = 1, wait = 0, moodNow = 0, L = null, beast = null, t = 0, push = 0, pushV = 0, pushAt = -9, freeze = 0, anger = 0, moodAt = -1, kept = { hp: 1 }; const lite = () => sharp.level > 1;
  const fx = sparks(), bits = debris(), shots = [], caps = new Map(), rnd = mulberry32(3), floats = [];
  const P = players.map((o, i) => ({ ...o, i, fig: null, typed: "", drop: 0, throwT: 9, knock: 0, kv: 0, up: 0, guard: 0, face: "calm", down: false, out: 0, wrongT: 9, joy: 0, combo: 0, rush: 0 }));

  function cap(ch, col, size) { const id = `${ch}|${col}|${size}`; let c = caps.get(id); if (c) return c; const px = Math.max(8, Math.round(size * dpr)); c = canvas(px * 1.1, px * 1.1); const q = c.getContext("2d"); q.translate(c.width / 2, c.height / 2); keycap(q, px, px * 0.96, { col, legend: ch.toUpperCase(), rand: mulberry32(4), wear: 0, ink: "#22160e" }); caps.set(id, c); if (caps.size > 320) caps.delete(caps.keys().next().value); return c; }
  /* The letters, painted ahead, one a frame, in the colors a round begins in. */
  let warmed = false, warmAt = 0; function warmCap() { const p = P[me], n = warmAt++; if (n >= 130) return false; const heat = Math.floor(n / 26), size = capSize(p); cap(String.fromCharCode(97 + (n % 26)), colorOf(p, heat), size); return true; }
  /* One size for a player's letters, whatever size they are laid down at. */
  const capSize = (p) => Math.round(p.size * (P.length > 1 ? 0.21 : 0.25) * 1.3);
  const colorOf = (p, heat) => (P.length > 1 && p.i !== me ? hex(mix(p.color, "#fff4dc", 0.25)) : P.length > 1 ? hex(mix(p.color, HEAT[heat], heat ? 0.55 : 0.25)) : HEAT[heat]);

  function resize(nw, nh) {
    if (!nw || !nh || (nw === w && nh === h)) return; w = nw; h = nh; dpr = Math.min(dprMost, sharp.of(sharp.level > 1 ? "ground" : "", w, h)); L = lair.layout(w, h, P.length);
    /* Its head keeps under what is written at the top, down to a size that is
       still a beast's. `tall` is its height in its own units. */
    const over = top(); if (over) L.beast.s = Math.max(L.beast.s * (P.length > 1 ? 0.56 : 0.68), Math.min(L.beast.s, (L.y0 - over) / ((P.length > 1 && lair.tallest || lair.tall) * L.S)));
    base.width = Math.round(w * dpr); base.height = Math.round(h * dpr);
    const e = { w, h, ...L }, c = base.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); lair.bake(c, e); lair.dark(c, e); caps.clear(); moodAt = -1; moodNow = 0; groundIs = ""; paintFlush(); cuts.size(w, h, 1);
    /* what stands nearest, cut to its own corners */
    warmed = false; warmAt = 0; for (const b of nearBits) b.cv.remove(); nearBits = lair.near(e).map(([x, y, bw, bh]) => { const cv = canvas(bw * dpr, bh * dpr), q = cv.getContext("2d"); q.setTransform(dpr, 0, 0, dpr, -x * dpr, -y * dpr); lair.front(q, e); cv.dataset.sharp = "near"; cv.style.cssText = `position:absolute;inset:auto;left:${x}px;top:${y}px;width:${bw}px;height:${bh}px;pointer-events:none;z-index:5`; host.append(cv); return { cv, x, y, w: bw, h: bh }; });
    { const z = L.S * L.beast.s, x = w / 2 + L.beast.x * L.S, y = L.y0 + L.beast.y * L.S, [up, down, left, right] = room || [9e3, 9e3, 9e3, 9e3], x0 = Math.max(0, Math.floor(x - left * z)), y0 = Math.max(0, Math.floor(y - up * z)); B = { x: x0, y: y0, w: Math.min(w, Math.ceil(x + right * z)) - x0, h: Math.min(h, Math.ceil(y + down * z + (lair.water ? 10 : 0))) - y0 }; body.style.inset = "auto"; body.style.left = B.x + "px"; body.style.top = B.y + "px"; body.style.width = B.w + "px"; body.style.height = B.h + "px"; }
    fine();
    const was = beast && { pose: beast.pose, hp: kept.hp }; beast = makeBeast({ scale: L.S * L.beast.s * dpr, reduced }); kept2.clear(); if (was) { beast.enter(0); beast.armor.health(was.hp); beast.to(was.pose); }
    P.forEach((p, i) => { const at = L.players[i] || L.players[0], right = at.x <= L.beast.x + 1; p.x = w / 2 + at.x * L.S; p.y = L.y0 + at.y * L.S; p.size = L.size * L.S; p.dir = right ? 1 : -1; p.fig = createFigure(p.figureOf, { px: p.size * dpr, turn: right ? "right" : "left", warmSide: lair.water ? -1 : right ? 1 : -1, warm: lair.warm || (lair.water ? [255, 176, 92] : [255, 140, 70]), cool: lair.cool || (lair.water ? [140, 190, 255] : [170, 140, 255]) }); p.board = board(p.size * dpr * (P.length > 1 ? 0.66 : 0.8), P.length > 1 ? "#b9b09a" : undefined); p.boardV = p.wordV = null; });
    return Promise.all(P.map((p) => p.fig.ready));
  }
  /* Each sheet's pixels, by how quick the machine has shown itself. */
  function fine() {
    if (!w) return; const put = (c, a, b) => { a = Math.round(a); b = Math.round(b); if (c.width === a && c.height === b) return false; c.width = a; c.height = b; return true; };
    const gr = Math.min(dpr, sharp.of("ground", w, h)); put(ground, w * gr, h * gr); { const m = moodNow; moodNow = -1; paintMood(m); }
    const one = lite(); wideRes = Math.min(dpr, LEAST); res = one ? wideRes : sharp.of("near", B.w, B.h); res = Math.min(dpr, res); hand = Math.min(dpr, sharp.of("near", 200, 200)); put(main, w * wideRes, h * wideRes); fresh = true;
    put(body, one ? 1 : B.w * res, one ? 1 : B.h * res); for (const el of [body, far, hands.box]) el.style.visibility = one ? "hidden" : "visible"; if (!one && lair.behind.name && lair.id !== "press") put(far, w * wideRes, h * wideRes); else put(far, 1, 1);
    refl = null; wait = 0; turn = 0; fx.thin([1, 0.7, 0.45][Math.min(2, sharp.level)]);
  }
  /* The color of its anger, as a soft sheet that the browser fades; on a slow
     device it is painted into the ground, a step at a time. */
  function paintFlush() { flush.width = Math.round(w / 4); flush.height = Math.round(h / 4); const c = flush.getContext("2d"), x = flush.width * 0.6, y = flush.height * 0.4, q = c.createRadialGradient(x, y, 0, x, y, flush.width * 0.7); q.addColorStop(0, lair.mood[0]); q.addColorStop(1, lair.mood[1]); c.fillStyle = q; c.fillRect(0, 0, flush.width, flush.height); }
  function paintMood(m) { if (m === moodNow) return; moodNow = m; const a = Math.max(0, m), into = lite(), key = `${into ? a : 0} ${ground.width} ${dpr} ${w}`; flush.style.opacity = into ? 0 : a; flush.style.visibility = into || !a ? "hidden" : "visible"; if (key === groundIs) return; groundIs = key; const c = ground.getContext("2d"); c.globalAlpha = 1; c.drawImage(base, 0, 0, ground.width, ground.height); if (into && a) { c.globalAlpha = a; c.drawImage(flush, 0, 0, ground.width, ground.height); } }
  /* A heavy blow moves the whole picture once and lets it settle. It never
     trembles: a shaking coat of fur is a flicker over half the view. */
  function jolt(k) { if (reduced || t - pushAt < 0.9) return; pushAt = t; pushV += k * 130; }
  const toStage = (x, y) => [w / 2 + (L.beast.x + x * L.beast.s) * L.S, L.y0 + (L.beast.y + y * L.beast.s) * L.S];
  /* A beast that is stopped, or falls, goes from where it is: the swing of the
     blow before is taken out of it, or its pale parts sweep out and back. */
  const still = () => { for (const q of Object.values(beast.body ? beast.body.s : {})) q.v *= 0.25; };
  /* Where a plate is on the stage. */
  function plateAt(q) { const o = beast.where(q); if (Array.isArray(o)) return [...toStage(o[0], o[1]), o[2]]; const m = o.m; return m ? [(m.a * o.x + m.c * o.y + m.e) / res + (lite() ? 0 : B.x), (m.b * o.x + m.d * o.y + m.f) / res + (lite() ? 0 : B.y), o.a] : [...toStage(o.x, o.y - 200), 0]; }
  const handOf = (p) => { const f = p.fig.get("back", "throw", "calm"); return f ? [p.x + (f.hand[0] - f.feet[0]) / dpr, p.y + (f.hand[1] - f.feet[1]) / dpr - p.size * 0.08] : [p.x, p.y - p.size]; };
  /* The letters over a player's hand: an arc that closes up as it fills. */
  function arc(p, i, n) { const [hx, hy] = handOf(p), size = p.size * (P.length > 1 ? (p.rush > 0.6 ? 0.165 : 0.21) : p.rush > 0.6 ? 0.19 : 0.25), room = P.length > 1 ? p.size * 1.15 : p.size * 1.5, gap = Math.min(size * 1.08, room / Math.max(1, n)), x = hx + (i - (n - 1) / 2) * gap + p.dir * size * 0.3, q = n > 1 ? (i / (n - 1)) * 2 - 1 : 0; return [clamp(x, size * 0.6, w - size * 0.6), hy - size * 0.95 + q * q * size * 0.32, q * 0.13, size]; }

  /* ---- what the game tells it ---- */
  const S = {
    arrive() { beast.armor.whole(); kept.hp = 1; beast.to("idle"); shots.length = 0; anger = 0; for (const p of P) { p.face = "calm"; p.joy = 0; } if (lair.water && !reduced) for (let i = 0; i < 3; i++) later(0.25 + i * 0.2, () => { const [x, y] = toStage(-60 + i * 120, 0); fx.ring(x, y + 4, 90 * L.S, { life: 1.1 }); fx.burst("drop", x, y, 14, { force: 260 * L.S, dir: -Math.PI / 2, spread: 1.6, k: "#cfeff0", g: 900 * L.S, r: 2.6 }); }); },
    /* The letters of the word in hand that are typed so far. */
    typed(i, text, combo = 0) { const p = P[i]; if (!p || p.typed === text) { if (p) p.combo = combo; return; } if (text.length > p.typed.length) { p.drop = 1; if (!reduced && i === me) { const [x, y] = arc(p, text.length - 1, text.length); fx.burst("spark", x, y, 3, { force: 70, life: 0.22, r: 1.6, k: "#fff1c8", g: 0 }); } } p.typed = text; p.combo = combo; },
    wrong(i = me) { const p = P[i]; p.wrongT = 0; if (!reduced) { const [x, y] = arc(p, p.typed.length, p.typed.length + 1); fx.burst("puff", x, y, 3, { force: 30, life: 0.4, r: 5, k: "#9aa3b4", g: -40 }); } },
    /* A finished word: n letters, thrown. `hp` is the health once it lands. */
    /* They leave close together: a row of pale keys one after another over one
       dark place is a flicker. */
    hit(i, { text, combo = 0, counter = false, hp }) {
      const p = P[i]; if (!p || !beast) return; const heat = heatOf(combo), n = Math.max(1, text.length), q = beast.armor.next, col = colorOf(p, heat); /* Two words a second and more: smaller keys, so that so many in one place do not flicker. */ p.rush += ((p.throwT < 0.6 ? 1 : 0) - p.rush) * 0.5; p.typed = ""; p.throwT = 0; p.guard = 0;
      if (counter) { const [x, y] = arc(p, 0, 1); shots.push({ p, q, text: text[0] || "G", x0: x, y0: y, t: -0.02, d: 0.24, size: p.size * (P.length > 1 ? (i === me ? 0.36 : 0.26) : 0.62), col, heat: 4, last: true, counter: true, hp, big: 1 }); }
      else for (let j = 0; j < n; j++) { const [x, y, , size] = arc(p, j, n); shots.push({ p, q, text: text[j], x0: x, y0: y, t: -j * 0.013, d: 0.18, size: size * (1 + heat * 0.09) * (P.length > 1 && i !== me ? 0.76 : 1), size0: size, col, heat, last: j === n - 1, hp, big: clamp((combo / 10) * 0.6 + n / 18), j }); }
      if (reduced) for (const s of shots.splice(0)) if (s.last) land(s);
    },
    wind() { if (beast.pose !== "wind") beast.to("wind"); },
    /* The guard is up: the blow comes, and lands on the board. */
    guard(i) { const p = P[i]; p.guard = 1; p.typed = ""; if (P.length > 1) return; /* stopped part way, so it does not sweep out and back */ beast.to("strike"); later(0.08, () => { const [x, y] = [p.x + p.dir * p.size * 0.34, p.y - p.size * 0.82]; jolt(0.55); fx.burst("spark", x, y, 14, { force: 420 * L.S, life: 0.35, r: 2.4, k: ["#fff3c4", "#ffc45a", "#ffffff"], g: 300 }); still(); beast.to("dazed"); }); },
    /* A raid's strike falls on everyone at once; who is safe holds a board. */
    slam(hurt) { const hits = () => { for (const p of P) if (!p.down) { if (hurt.includes(p.i)) S.hurt(p.i); else { p.guard = 1; p.kv = 60; fx.burst("spark", p.x, p.y - p.size, 9, { force: 260 * L.S, dir: -Math.PI / 2, spread: 2.4, life: 0.3, r: 2, k: "#fff3c4", g: 300 }); } } }; beast.to("strike"); later(0.15, () => { jolt(1); { const [x, y] = beast.hoof ? toStage(143, 0) : [toStage(...beast.mouth())[0], L.y0]; if (lair.water) { fx.ring(x, y + 6, 150 * L.S, { life: 0.9 }); fx.burst("drop", x, y, 14, { force: 420 * L.S, dir: -Math.PI / 2, spread: 1.6, k: "#8fc0c6", r: 3, g: 1000 * L.S, life: 0.8 }); return hits(); } fx.ring(x, y + 6, 260 * L.S, { life: 0.8, k: "rgba(255,190,110,.8)", w: 5 }); fx.burst("chip", x, y, 12, { force: 360 * L.S, dir: -Math.PI / 2, spread: 2, r: 5 * L.S, k: ["#7a5a6c", "#a07a86", "#ffb45e"], g: 1000 * L.S, life: 0.8 }); fx.burst("puff", x, y, 8, { force: 120 * L.S, dir: -Math.PI / 2, spread: 3, r: 14 * L.S, k: "#8a6a78", g: -20, life: 0.9 }); } hits(); }); later(0.8, () => { if (beast.pose === "strike") { still(); beast.to("idle"); } }); },
    /* Struck: the beast has got through to one player. */
    strike(i) { const p = P[i]; beast.to("strike"); later(0.14, () => { jolt(1); S.hurt(p.i); if (lair.water) { const x = p.x + p.dir * p.size, y = L.y0 + 8; fx.ring(x, y, 130 * L.S, { life: 0.9 }); fx.burst("drop", x, y, 26, { force: 480 * L.S, dir: -Math.PI / 2, spread: 1.8, k: ["#8fc0c6", "#6fa6b0"], r: 3, g: 1100 * L.S, life: 0.9 }); } }); later(0.8, () => { if (beast.pose === "strike") { still(); beast.to("idle"); } }); },
    hurt(i) { const p = P[i]; p.face = "surprised"; p.faceT = 0.9; p.kv = 340; p.typed = ""; p.guard = 0; const x = p.x, y = p.y - p.size * 0.95; fx.burst("heart", x, y, 1, { force: 0, up: 130 * L.S, r: p.size * 0.16, k: "#ff6a5e", g: 0, life: 1 }); if (!reduced && P.length < 2) fx.burst("chip", x, y, 8, { force: 200 * L.S, r: 4 * L.S, k: "#ff6a5e", g: 600, life: 0.6 }); },
    stagger() { if (beast.pose !== "strike") beast.to("dazed"); }, rest() { if (!["fall"].includes(beast.pose)) beast.to("idle"); },
    /* Its jaw shuts on the letters in hand: the last `n` fly into it. */
    bite(i, text, n) { const p = P[i]; beast.snap(); const [mx, my] = toStage(...beast.mouth()); for (let j = 0; j < n; j++) { const k = text.length - 1 - j, [x, y, , size] = arc(p, k, text.length); shots.push({ p, eaten: true, text: text[k], x0: x, y0: y, tx: mx, ty: my, t: -j * 0.03, d: 0.2, size, col: HEAT[0], heat: 0 }); floats.push(text[k]); } p.typed = text.slice(0, -n); },
    snap() { if (beast.snap) beast.snap(); },
    heal() { if (beast.swell) beast.swell(); const [x, y] = toStage(...beast.mouth()); if (!reduced) for (let i = 0; i < 4; i++) fx.add({ kind: "bubble", x: x + (Math.random() - 0.5) * 90 * L.S, y, vy: -50, r: 3 + Math.random() * 4, life: 0.9, k: "rgba(150,214,180,.8)" }); },
    down(i) { const p = P[i]; p.down = true; p.typed = ""; p.guard = 0; }, back(i) { const p = P[i]; if (!p.down) return; p.down = false; p.kv = 0; p.up = 1; fx.burst("heart", p.x, p.y - p.size, 1, { up: 70, force: 0, g: 0, r: p.size * 0.14, k: "#ff8a7a", life: 1.1 }); fx.burst("spark", p.x, p.y - p.size * 0.5, 14, { force: 190, life: 0.5, r: 2, k: p.color || "#ffd98a", g: -60 }); },
    /* The board comes up as the guard word is typed, 0 to 1. */
    guarding(i, k) { const p = P[i]; if (k > 0) p.guard = Math.max(p.guard, 0.12 + k * 0.4); },
    /* The start: it waits. */
    wait() { S.reset(); beast.enter(lair.water ? -0.02 : 0); beast.to("lurk"); for (let i = 0; i < 120; i++) beast.step(1 / 60); },
    beaten() { for (const p of P) { p.typed = ""; p.guard = 0; } later(0.24, () => { still(); beast.to("fall"); }); later(0.74, () => { jolt(0.8); const [x, y] = toStage(0, 0); if (lair.water) { fx.ring(x, y + 6, 240 * L.S, { life: 1.4 }); fx.ring(x, y + 6, 150 * L.S, { life: 1.1 }); fx.burst("drop", x, y, 26, { force: 560 * L.S, dir: -Math.PI / 2, spread: 2, k: ["#7fb2ba", "#5f98a4"], r: 3.4, g: 1100 * L.S, life: 1.2 }); } else { fx.burst("puff", x, y, 18, { force: 260 * L.S, dir: -Math.PI / 2, spread: 3.1, r: 22 * L.S, k: "#8a6a78", g: -10, life: 1.4 }); fx.ring(x, y + 8, 320 * L.S, { life: 1, k: "rgba(255,190,110,.6)", w: 5 }); } }); later(1.1, () => { for (const p of P) if (!p.down) p.joy = 1; }); },
    /* The end of a round, held behind the card. */
    end(won) { ended = won ? "won" : "lost"; if (won) { for (const p of P) { p.down = false; p.joy = 1; } } else { beast.to("lurk"); for (const p of P) { p.down = true; p.typed = ""; } } endT = 0; },
  };
  const alone = P.length < 2; let ended = "", endT = 0, refl = null; const waits = []; const later = (s, f) => { if (reduced && s < 0.6) f(); else waits.push([s, f]); };

  function land(s) {
    if (s.eaten) { if (S.onLand) S.onLand(s); return; } const [x, y] = plateAt(s.q), k = s.big, near0 = s.last, many = P.length > 1, own = many ? hex(mix(s.p.color, "#ffffff", 0.2)) : null; if (near0 && beast.lookAt) beast.lookAt(clamp((s.p.x - w / 2) / (w * 0.4), -1, 1));
    /* In a party a blow is one mark in the striker's own color, and nothing
       else falls, so that four at once can still be told apart. */
    if (many) { if (near0 && !reduced) fx.burst("spark", x, y, s.counter ? 6 : 3, { force: (150 + 160 * k) * L.S, life: 0.35, r: 2.6 + k, k: own, g: 100 }); }
    else if (!reduced) { fx.burst("spark", x, y, s.counter ? 18 : s.last ? 5 : 1, { force: (200 + 260 * k) * L.S, life: 0.3, r: 1.8 + k, k: s.heat > 1 ? ["#fff0b8", "#ffb040"] : ["#fff6e0", "#e8d6ac"], g: 260 }); fx.burst("chip", x, y, s.counter ? 18 : 2, { force: (160 + 220 * k) * L.S, r: (3 + 3 * k) * L.S, k: [tint(s.q.col || "#d2a04c", 0.8), tint(s.q.col || "#d2a04c", 1.3)], g: 900 * L.S, life: 0.8 }); }
    beast.struck(s.q, near0 ? clamp(0.18 + k * 0.7 + (s.counter ? 0.5 : 0)) : 0.05);
    if (!near0) { if (S.onLand) S.onLand(s); return; } /* four at once: only your own blow leaves a ring, and a smaller one */ if (!reduced && s.p.rush < 0.6 && (!many || s.p.i === me)) fx.ring(x, y, (30 + 70 * k) * L.S * (many ? 0.6 : 1), { flat: 1, life: many ? 0.45 : 0.32, k: many ? own : s.heat > 1 ? "rgba(255,206,110,.6)" : "rgba(255,246,224,.5)", w: 3 + 3 * k });
    if (s.counter) { jolt(0.8); freeze = reduced ? 0 : 0.09; }
    settle(s.hp, s.p.dir, own); if (S.onLand) S.onLand(s);
  }
  /* The armor shows the health it is told. */
  function settle(hp, dir = 1, own = null) {
    if (hp == null || hp > kept.hp) { kept.hp = Math.max(kept.hp, hp ?? 0); return; } kept.hp = hp; const { broke } = beast.armor.health(hp);
    for (const q of broke) { if (!drawn) continue; const [x, y, a] = plateAt(q), pic = beast.armor.pic(q, 3), u = L.S * L.beast.s; if (!reduced && !own) bits.shatter(pic.cv, x, y, pic.w * u, pic.h * u, a || 0, dir * 160 * L.S, -300 * L.S, rnd); /* one spray, shared by all that break at once: pale chips by the dozen flicker */ fx.burst("chip", x, y, own ? 6 : Math.max(3, Math.round(12 / broke.length)), { force: 260 * L.S, r: (own ? 7 : 5) * L.S, k: own || [tint(q.col || "#d2a04c", 0.7), tint(q.col || "#d2a04c", 1.05)], g: 900 * L.S, life: 0.9 }); jolt(0.4); if (S.onBreak) S.onBreak(q); }
  }

  function step(dt, { windAt = 0, bite = 0, angry = 0, idle = 0, clock = 0 } = {}, gap = dt) {
    if (!beast) return; if (gap && sharp.pace(gap)) fine(); if (!warmed && !shots.length) warmed = !(beast.armor.warm() || warmCap()); if (freeze > 0) { freeze -= dt; return; } t += dt; endT += dt;
    for (let i = waits.length - 1; i >= 0; i--) { waits[i][0] -= dt; if (waits[i][0] <= 0) { const f = waits[i][1]; waits.splice(i, 1); f(); } }
    anger += (angry - anger) * Math.min(1, dt * 1.5); beast.set({ anger, wind: windAt, bite, idle, clock }); beast.step(dt); fx.step(dt);
    const want = ended === "won" ? 0 : clamp(clamp(anger * 0.8 + (beast.heat > 0.5 ? 0.12 : 0)) * 1); if (moodAt < 0) moodAt = 0; moodAt += clamp(want - moodAt, -dt * 0.5, dt * 0.5); paintMood(Math.round(moodAt * 16) / 16);
    bits.step(dt, { fall: 1100 * L.S, floor: lair.water ? L.y0 + 10 * L.S : L.y0 + 60 * L.S, land(q) { if (lair.water) { fx.ring(q.x, L.y0 + 8, 34 * L.S, { life: 0.8 }); fx.burst("drop", q.x, L.y0 + 6, 5, { force: 160 * L.S, dir: -Math.PI / 2, spread: 1.2, k: "#cfeff0", r: 2.2, g: 800 * L.S }); } else fx.burst("puff", q.x, q.y, 2, { force: 20, r: 7 * L.S, k: "#8a6a78", g: 0 }); } });
    pushV += (-push * 150 - pushV * 22) * dt; push += pushV * dt;
    for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; s.t += dt; /* on a slow machine a blow lands in a frame of rest */ if (s.t >= s.d && !(sharp.level && !rests() && s.t < s.d + 0.04)) { shots.splice(i, 1); land(s); } }
    for (const p of P) {
      p.drop = Math.max(0, p.drop - dt * 9); p.throwT += dt; p.wrongT += dt; p.guard = Math.max(0, p.guard - dt * 1.7); p.up = Math.max(0, p.up - dt * 1.5); if (p.faceT > 0 && (p.faceT -= dt) <= 0) p.face = "calm";
      p.kv += (-p.knock * 190 - p.kv * 15) * dt; p.knock += p.kv * dt; p.out += ((p.down ? 1 : 0) - p.out) * Math.min(1, dt * (reduced ? 99 : 7)); p.held = !p.down && p.typed.length > 0;
    }
    /* breath: steam from its nose, more of it when it is angry */
    if (!reduced && !ended && !lite() && Math.random() < dt * (1.2 + anger * 5)) { const [x, y] = toStage(...beast.snout()); fx.add({ kind: "puff", x: x + (lair.water ? 0 : (Math.random() < 0.5 ? -1 : 1) * 14 * L.S), y, vx: lair.water ? -30 : 0, vy: lair.water ? -8 : 16, r: (5 + anger * 5) * L.S, life: 1.1, k: "#d5dde6", soft: 0.2 + anger * 0.12 }); }
    if (ended === "won" && lair.water && !reduced && Math.random() < dt * 5) { const [x] = toStage((Math.random() - 0.4) * 300, 0); fx.add({ kind: "bubble", x, y: L.y0 + (10 + Math.random() * 60) * L.S, vy: -14, r: 1.5 + Math.random() * 3, life: 1.2, k: "rgba(220,250,250,.7)" }); }
  }

  /* A picture kept for the pen: painted once at the players' own ratio. */
  const kept2 = new Map(), once = (id, bw, bh, paint, mark) => { let v = kept2.get(id); if (!v || v.at !== dpr) { const c = canvas(bw * dpr, bh * dpr), q = c.getContext("2d"); q.setTransform(dpr, 0, 0, dpr, 0, 0); paint(q); kept2.set(id, (v = { c, w: bw, h: bh, made: 1, at: dpr, name: id, mark })); } return v; };
  const figureOf = (f) => (f.v ||= { c: f.cv, w: f.w / dpr, h: f.h / dpr, made: 1, name: "own" });
  function player(p, g, lay) {
    const f = p.down && p.out > 0.5 ? p.fig.get("front", "sit", "tired") : p.joy ? p.fig.get("front", Math.sin(t * 5 + p.i) > -0.2 ? "throw" : "sit", "proud") : p.fig.get("back", (p.held || (p.throwT > 0.05 && p.throwT < 0.16) || p.guard > 0.05) && p.throwT > 0.05 ? "throw" : "sit", p.face); if (!f) return;
    const still = reduced || lite(), br = still ? 0 : Math.sin(t * 1.7 + p.i * 1.3) * 0.009, fw = p.throwT < 0.3 && !reduced ? Math.sin((p.throwT / 0.3) * Math.PI) * 0.16 : 0, hop = p.joy && !reduced && ended !== "lost" ? Math.abs(Math.sin(t * 4.4 + p.i * 0.9)) * p.size * 0.1 * Math.max(0, 1 - endT / 9) : 0, kx = -p.dir * p.knock * 0.9 * L.S, sw = p.size * 0.33, sh = p.size * 0.07;
    lay(once("shadow" + p.size, sw * 2, sh * 2, (q) => { q.fillStyle = "rgba(2,4,12,.42)"; ell(q, sw, sh, sw, sh); }), p.x + kx - sw, p.y - sh);
    g.save(); g.translate(p.x + kx, p.y - hop); g.rotate(p.dir * (fw - clamp(p.knock / 60, -0.3, 0.5) * 0.5) + (p.out && !p.joy ? p.dir * -0.62 * p.out + 0.02 * Math.sin(t * 0.8) : 0)); g.scale(1, 1 + br - (p.guard > 0.6 ? 0.05 : 0) + (p.up ? Math.sin(p.up * 9) * 0.05 * p.up : 0)); if (p.down && !p.joy) g.globalAlpha = 0.6; /* fallen: tipped over, and faint */ lay(figureOf(f), -f.feet[0] / dpr, -f.feet[1] / dpr); g.restore();
    if (p.guard > 0.02) { const q = Math.min(1, p.guard * 2.4), v = (p.boardV ||= { c: p.board, w: p.board.width / dpr, h: p.board.height / dpr, made: 1, name: "board" }); g.save(); g.translate(p.x + p.dir * p.size * (alone ? 0.36 : 0.05), p.y - p.size * (alone ? 0.74 : 0.98) - (1 - q) * -p.size * 0.4); g.rotate(p.dir * (alone ? 1.15 : 0.06)); g.globalAlpha = q * (alone ? 1 : 0.8); lay(v, -v.w / 2, -v.h / 2); g.restore(); }
    /* the word in hand: one picture, painted anew as its letters move; or
       straight on the one sheet, where they move only as one is typed or thrown */
    const n = p.typed.length; if (!n || p.down) return; const heat = heatOf(p.combo), col = colorOf(p, heat), wob = p.wrongT < 0.3 && !reduced ? Math.sin(p.wrongT * 60) * (0.3 - p.wrongT) * 16 : 0;
    if (heat > 1 && !reduced) { const [x0, y0] = arc(p, 0, n), [x1] = arc(p, n - 1, n), R = p.size * 0.7; g.save(); g.globalAlpha = 0.08 * heat; lay(once("heat", R * 2, R * 2, (q) => { const e = q.createRadialGradient(R, R, 2, R, R, R); e.addColorStop(0, "rgba(255,170,70,1)"); e.addColorStop(1, "rgba(255,140,40,0)"); q.fillStyle = e; q.fillRect(0, 0, R * 2, R * 2); }, "soft"), (x0 + x1) / 2 - R, y0 - R); g.restore(); }
    const at = Array.from({ length: n }, (_, i) => { const [x, y, a, size] = arc(p, i, n), fresh = i === n - 1 ? p.drop : 0; return [x + wob, y - (still ? 0 : Math.sin(t * 3.2 + i * 0.7) * size * 0.06) - fresh * size * 0.4, a, size * (1 + heat * 0.06) * (1 + fresh * 0.55)]; });
    if (lite()) { at.forEach(([x, y, a, z], i) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(cap(p.typed[i].toLowerCase(), col, capSize(p)), -z * 0.55, -z * 0.55, z * 1.1, z * 1.1); g.restore(); }); return; }
    const m = Math.max(...at.map((q) => q[3])) * 0.8, x0 = Math.floor(Math.min(...at.map((q) => q[0])) - m), y0 = Math.floor(Math.min(...at.map((q) => q[1])) - m), bw = Math.ceil(Math.max(...at.map((q) => q[0])) + m) - x0, bh = Math.ceil(Math.max(...at.map((q) => q[1])) + m) - y0, v = (p.wordV ||= { c: canvas(1, 1), made: 0, name: "word" }), sign = `${p.typed} ${col} ${hand} ${at.map((q) => q.map((n) => n.toFixed(1))).join()}`; if (v.sign === sign) { lay(v, x0, y0); return; } v.sign = sign; const pw = Math.ceil(bw * hand), ph = Math.ceil(bh * hand), c = v.c.getContext("2d");
    if (v.c.width < pw || v.c.height < ph || v.res !== hand) { v.c.width = Math.max(pw, v.res === hand ? v.c.width : 0); v.c.height = Math.max(ph, v.res === hand ? v.c.height : 0); v.res = hand; } else { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, v.c.width, v.c.height); }
    v.w = v.c.width / hand; v.h = v.c.height / hand; v.made++; at.forEach(([x, y, a, z], i) => { const k = Math.cos(a) * hand, q = Math.sin(a) * hand; c.setTransform(k, q, -q, k, (x - x0) * hand, (y - y0) * hand); c.drawImage(cap(p.typed[i].toLowerCase(), col, capSize(p)), -z * 0.55, -z * 0.55, z * 1.1, z * 1.1); }); lay(v, x0, y0);
  }

  let reflT = -9, drawn = false;
  /* One frame. A quick device moves it all; one a little slower, in turn, the
     beast (0), the players (1), and what flies (2); a slow one, all of it on
     one sheet in one frame of three, and in the others it only makes ready. */
  let at = 0; const rests = () => (lite() ? (at + 1) % 3 !== 0 : (at + 1) % 3 === 1);
  function draw() {
    if (!beast) return; if (wait > 0 && !window.__ttFullShow) { wait--; if (sharp.level && beast.prep) beast.prep(); return; }
    const one = lite(), all = !sharp.level || fresh; at = all ? 0 : (at + 1) % 3; if (one && at) { if (beast.prep) beast.prep(); return; } drawn = true; fresh = false; const e = { t, w, h, ...L, reduced, lite: one, players: L.players }, shift = (c, r, x = 0, y = 0) => { c.setTransform(r, 0, 0, r, 0, 0); c.translate(push * 0.5 * L.S - x, push * L.S - y); };
    if (one) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, main.width, main.height); shift(g, wideRes); if (lair.behind.name && lair.id !== "press") { g.save(); g.translate(w / 2, L.y0); g.scale(L.S, L.S); lair.behind(g, e); g.restore(); } drawBeast(g); for (const p of P) player(p, g, (v, x, y) => g.drawImage(v.c, x, y, v.w, v.h)); g.globalAlpha = 1; drawOver(e); return; }
    if (far.width > 1 && turn++ % 3 === 0) { fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, far.width, far.height); shift(fg, wideRes); fg.translate(w / 2, L.y0); fg.scale(L.S, L.S); lair.behind(fg, e); }
    if (all || at === 0) { bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, body.width, body.height); shift(bg, res, B.x, B.y); drawBeast(bg); }
    if (all || at === 1) { hands.begin(); hands.g.setTransform(1, 0, 0, 1, push * 0.5 * L.S, push * L.S); for (const p of P) player(p, hands.g, hands.lay); hands.end(); }
    if (all || at === 2) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, main.width, main.height); shift(g, wideRes); drawOver(e); }
  }
  function drawBeast(g) {
    g.save(); if (lair.water) { g.beginPath(); g.moveTo(-20, -20); g.lineTo(w + 20, -20); g.lineTo(w + 20, L.y0 + 6 * L.S); for (let x = w + 20; x > -20; x -= 26 * L.S) g.quadraticCurveTo(x - 6 * L.S, L.y0 + (reduced ? 7 : 7 + Math.sin(t * 1.9 + x * 0.05) * 2.4) * L.S, x - 26 * L.S, L.y0 + 5 * L.S); g.closePath(); g.clip(); }
    g.translate(w / 2, L.y0); g.scale(L.S, L.S); g.translate(L.beast.x, L.beast.y); g.scale(L.beast.s, L.beast.s); beast.draw(g); g.restore();
  }
  function drawOver(e) {
    const inUnits = (f) => { g.save(); g.translate(w / 2, L.y0); g.scale(L.S, L.S); f(); g.restore(); };
    if (lair.water) mirror();
    fx.drawRings(g); bits.draw(g);
    for (const s of shots) { if (s.t < 0) { const c = cap(s.text.toLowerCase(), s.col, s.counter ? Math.round(s.size * 1.3) : capSize(s.p)); g.drawImage(c, s.x0 - s.size * 0.55, s.y0 - s.size * 0.55, s.size * 1.1, s.size * 1.1); continue; }
      const q = Math.min(1, s.t / s.d), e1 = q * q * (1.6 - 0.6 * q), [tx, ty] = s.eaten ? [s.tx, s.ty] : plateAt(s.q), x = lerp(s.x0, tx, e1), y = lerp(s.y0, ty, e1) - Math.sin(q * Math.PI) * 26 * L.S * (s.eaten ? 1.4 : 1), q0 = Math.max(0, e1 - 0.24), bx = lerp(s.x0, tx, q0), by = lerp(s.y0, ty, q0) - Math.sin(Math.max(0, q - 0.2) * Math.PI) * 26 * L.S;
      if (!s.eaten && !s.j) { const gr = g.createLinearGradient(bx, by, x, y), k = s.heat > 1 ? "255,176,70" : "255,240,210"; gr.addColorStop(0, `rgba(${k},0)`); gr.addColorStop(1, P.length > 1 ? css(mix(s.p.color, "#ffffff", 0.1), 0.24) : `rgba(${k},.3)`); g.strokeStyle = gr; g.lineWidth = s.size * (0.4 + s.heat * 0.07); g.lineCap = "round"; g.beginPath(); g.moveTo(bx, by); g.lineTo(x, y); g.stroke(); }
      const c = cap(s.text.toLowerCase(), s.col, s.counter ? Math.round(s.size * 1.3) : capSize(s.p)), z = s.size * (s.eaten ? 1 - q * 0.5 : 1); g.save(); g.translate(x, y); g.rotate(s.eaten ? q * 5 : (s.counter ? q * 6 : q * 3 + s.j)); g.drawImage(c, -z * 0.55, -z * 0.55, z * 1.1, z * 1.1); g.restore(); }
    fx.draw(g); if (!lite()) inUnits(() => lair.over(g, e));
    /* what it ate comes up again, once it is gone */
    if (ended === "won" && lair.water) { const all = (floats.length ? floats : [..."etaonis"]).slice(-9); all.forEach((ch, i) => { const q = ease((endT - 0.4 - i * 0.14) / 0.8), [x0] = toStage(-250 + (i * 480) / Math.max(1, all.length - 1), 0), x = Math.min(w - 16, Math.max(L.wet ? 20 : L.players[0].x * L.S + w / 2 + 70 * L.S, x0)), size = 25 * L.S, c = cap(ch, HEAT[1], Math.round(size * 1.3)); if (q <= 0) return; g.save(); g.globalAlpha = q; g.translate(x, L.y0 + (26 + (i % 3) * 17 + (1 - q) * 30 + (reduced ? 0 : Math.sin(t * 1.5 + i) * 2.4)) * L.S); g.rotate(Math.sin(t * 0.9 + i * 2) * (reduced ? 0 : 0.12)); g.drawImage(c, -size / 2, -size / 2, size, size); g.globalAlpha = q * 0.5; g.fillStyle = "#1a5562"; g.fillRect(-size * 0.7, size * 0.18, size * 1.4, size * 0.4); g.restore(); }); }
  }
  /* The beast once more, small, for the water to show; on a slow phone this
     is done in the frames that are otherwise left out. */
  function reflect() { const k = 0.4, rw = Math.ceil(w * k), rh = Math.ceil((L.y0 + 5 * L.S) * k); refl ||= canvas(rw, rh); if (refl.width !== rw || refl.height !== rh) { refl.width = rw; refl.height = rh; } reflT = t; const c = refl.getContext("2d"), z = k * L.S * L.beast.s; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, rw, rh); c.setTransform(z, 0, 0, z, k * (w / 2 + L.beast.x * L.S), k * (L.y0 + L.beast.y * L.S)); beast.draw(c); }
  /* The beast in the water: drawn again, small, now and then, and laid
     upside down, in strips that sway more the nearer they are. */
  function mirror() {
    const top = L.y0 + 5 * L.S, deep = (L.wet || h) - top, k = 0.4; if (!refl || t < reflT || (t - reflT > [0.06, 0.3, 0.7][Math.min(2, sharp.level)])) reflect(); const rw = refl.width;
    const n = lite() ? 8 : 13, x0 = L.wet ? 0 : (L.players[0].x + 90) * L.S + w / 2; g.save(); g.beginPath(); g.rect(x0, top, w, deep); g.clip(); for (let i = 0; i < n; i++) { const p = i / n, y = top + p * deep, tall = Math.min(top, deep * 1.7), from = top - ((i + 1) / n) * tall, sway = reduced ? 0 : (Math.sin(t * 1.6 + i * 0.8) * (1 + p * 5) + Math.sin(t * 0.7 + i * 1.9) * p * 4) * L.S; g.globalAlpha = 0.4 * (1 - p * 0.75); g.drawImage(refl, 0, Math.max(0, from) * k, rw, (tall / n) * k, sway, y, w, deep / n + 0.7); } g.restore(); g.globalAlpha = 1;
    g.strokeStyle = "rgba(190,236,238,.32)"; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < (lite() ? 12 : 26); i++) { const p = ((i * 0.618) % 1) ** 1.4, y = top + 2 + p * deep, x = x0 + ((i * 0.377) % 1) * (w - x0) + Math.sin((reduced ? 0 : t) * 0.6 + i) * 8, l = (6 + p * 26) * L.S; if (x - l < x0) continue; g.moveTo(x - l, y); g.quadraticCurveTo(x, y - 1.6, x + l, y); } g.stroke();
  }

  return Object.defineProperties(S, Object.getOwnPropertyDescriptors({
    resize, step, draw, /* A round taken up part way: the armor is as it would be by then. */
    taken(hp) { kept.hp = hp; beast.armor.health(hp); }, settle: (hp) => { if (!shots.some((s) => s.last && !s.eaten)) settle(hp); }, players: P, get beast() { return beast; }, get layout() { return L; }, get heat() { return beast ? beast.heat : 0; }, get t() { return t; },
    /* `up` false leaves the beast where it waits, for arrive() to raise. */
    reset(up = true) { ended = ""; waits.length = 0; shots.length = 0; fx.clear(); bits.all.length = 0; floats.length = 0; kept.hp = 1; anger = 0; for (const p of P) Object.assign(p, { typed: "", down: false, joy: 0, face: "calm", guard: 0, out: 0, knock: 0, kv: 0 }); if (beast) { beast.armor.whole(); if (up) { beast.to("idle"); beast.enter(0); } } },
    set reduced(v) { reduced = v; },
    /* The whole picture as one, for the measure of its flashing. */
    picture(c, cw, ch) { const k = cw / w, q = ch / h; c.drawImage(ground, 0, 0, cw, ch); c.globalAlpha = Number(flush.style.opacity) || 0; c.drawImage(flush, 0, 0, cw, ch); c.globalAlpha = 1; if (far.width > 1) c.drawImage(far, 0, 0, cw, ch); if (!lite()) { c.drawImage(body, B.x * k, B.y * q, B.w * k, B.h * q); hands.onto(c, k); } c.drawImage(main, 0, 0, cw, ch); for (const b of nearBits) c.drawImage(b.cv, b.x * k, b.y * q, b.w * k, b.h * q); },
    /* A key was struck: the next frame is the word's. */
    keyed() { wait = 1; }, fine, get tier() { return sharp.level; },
    destroy() { for (const c of [ground, flush, far, body, main, ...nearBits.map((b) => b.cv)]) c.remove(); hands.box.remove(); },
  }));
}
