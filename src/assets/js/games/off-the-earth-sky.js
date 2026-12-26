/* The stage of Off the Earth: a scene for each line. The ground is a picture
   (art/off-the-earth/grounds.mjs), and so are the craft and the people
   (cast.mjs); what moves is drawn here. A scene comes as its line is typed,
   melts into the next, and nothing in it is quick.

   It is told what the other story games are told (worlds-scene.js), and
   keeps their rules: nothing flickers, no key waits, and with less motion a
   scene stands still and whole. A picture is asked for twice; a scene whose
   picture does not come stands under the stars. */
import { TAU, clamp, mix, rng, sheet, smooth } from "./worlds-art.js";
import { createSharp } from "./scenery/sharp.js";
import { dataUrl } from "../engine/data-url.js";

/* Goes up when a picture is painted again, since a browser keeps them. */
const V = 1;
export const pictureOf = (name) => dataUrl(`/assets/img/off-the-earth/${name}-v${V}.webp`);
/* How long the names stand, in seconds, before the next line comes: longer
   for more of them. */
const holdFor = (n) => 4 + n * 0.24;
const ease = (v) => v * v * (3 - 2 * v), W = 1600, H = 1000;

export function createStage(box, chapter, { reduced = false, src } = {}) {
  const make = () => { const c = sheet(1, 1); c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; c.dataset.sharp = "near"; box.append(c); return c; };
  const sharp = createSharp({ gives: ["near"] }), cv = make(), g = cv.getContext("2d"), { scenes, REMEMBERED } = chapter, n = scenes.length, clears = [], p = new Float32Array(n), seen = new Float32Array(n), pics = new Map(), R = rng(8), FLY = Array.from({ length: 46 }, () => [R(), R(), R(), R(), R()]), STAR = Array.from({ length: 260 }, () => [R(), R(), R() ** 5, R()]);
  let since = 0, line = 0, part = 0, w = 0, h = 0, dpr = 1, t = 0, lit = 0, off = false, left = 0;
  const load = (name) => { if (!pics.has(name)) { left++; let again = false; const i = new Image(); pics.set(name, null); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { pics.set(name, i); left--; if (reduced && !off) paint(0); }); i.onerror = () => { if (again || off) left--; else { again = true; setTimeout(() => { i.src = `${src(name)}?again`; }, 1200); } }; i.src = src(name); } return pics.get(name); };
  const wants = (s) => [s.ground, ...s.parts.map((q) => q.of), ...(s.globe ? ["globe"] : [])].filter((v) => v !== "stars" && v !== "room");
  const ahead = () => { for (let i = Math.min(line, n - 1); i < Math.min(n, line + 3); i++) wants(scenes[i]).forEach(load); };
  const all = () => new Promise((ok) => { scenes.forEach((s) => wants(s).forEach(load)); const see = () => (left ? setTimeout(see, 30) : ok()); see(); });
  function resize(nw, nh) { if (!nw || !nh) return; w = nw; h = nh; fit(); ahead(); paint(0); }
  /* As sharp as the screen, and less only on a device that is slow. */
  const fit = () => { dpr = sharp.of("near", w, h); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); };
  /* A unit of the stage, so that a scene fits a tall screen and a wide one. */
  const U = () => Math.min(w * 1.02, h * 1.35), cx = () => w / 2, cy = () => h * 0.5 + (h > w ? 0.02 * h : 0);

  const cover = (c, i, flip) => { const s = Math.max(w / W, h / H) * 1.02, a = W * s, b = H * s, drift = reduced ? 0 : Math.sin(t * 0.03) * a * 0.006; c.save(); c.translate(w / 2 + drift, h / 2); if (flip) c.scale(-1, 1); c.drawImage(i, -a / 2, -b / 2, a, b); c.restore(); };
  function stars(a) { g.fillStyle = "#05070f"; g.fillRect(0, 0, w, h); for (const [x, y, b, c] of STAR) { g.globalAlpha = a * (0.15 + 0.7 * b); g.fillStyle = c < 0.25 ? "#ffdcb4" : "#e4ecff"; g.beginPath(); g.arc(x * w, y * h, 0.4 + b, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  /* A plain room, and the night in its window. */
  function room(a) {
    const u = U(), q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#1c2430"); q.addColorStop(0.62, "#2b303a"); q.addColorStop(1, "#15181f"); g.fillStyle = q; g.fillRect(0, 0, w, h); const x = cx() + u * 0.13, y = cy() - u * 0.16, W2 = u * 0.3, H2 = u * 0.22; g.fillStyle = "#4a4338"; g.fillRect(x - W2 / 2 - u * 0.015, y - H2 / 2 - u * 0.015, W2 + u * 0.03, H2 + u * 0.03); const s = g.createLinearGradient(0, y - H2 / 2, 0, y + H2 / 2); s.addColorStop(0, "#0a1230"); s.addColorStop(1, "#26365c"); g.fillStyle = s; g.fillRect(x - W2 / 2, y - H2 / 2, W2, H2); g.save(); g.beginPath(); g.rect(x - W2 / 2, y - H2 / 2, W2, H2); g.clip(); for (const [a1, b1, c1] of STAR.slice(0, 60)) { g.fillStyle = `rgba(235,240,255,${0.25 + 0.7 * c1})`; g.beginPath(); g.arc(x + (a1 - 0.5) * W2, y + (b1 - 0.5) * H2, 0.6 + c1, 0, TAU); g.fill(); }
    const m = u * 0.032, X = x + W2 * 0.2, Y = y - H2 * 0.14, z = g.createRadialGradient(X, Y, m, X, Y, m * 4); z.addColorStop(0, "rgba(240,232,210,.35)"); z.addColorStop(1, "rgba(240,232,210,0)"); g.fillStyle = z; g.fillRect(X - m * 4, Y - m * 4, m * 8, m * 8); g.fillStyle = "#f2ebd8"; g.beginPath(); g.arc(X, Y, m, 0, TAU); g.fill(); g.restore(); g.fillStyle = "#4a4338"; g.fillRect(x - u * 0.004, y - H2 / 2, u * 0.008, H2); g.fillRect(x - W2 / 2, y - u * 0.004, W2, u * 0.008);
    const L = g.createRadialGradient(cx() - u * 0.24, cy() + u * 0.02, 0, cx() - u * 0.24, cy() + u * 0.02, u * 0.6); L.addColorStop(0, "rgba(255,214,140,.34)"); L.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = L; g.fillRect(0, 0, w, h);
  }
  function put(q, k, i) {
    const pic = pics.get(q.of); if (!pic) return; const u = U(), foot = q.foot == null ? null : h - ((u * q.size * pic.height) / pic.width) * (0.5 - q.foot), e = q.still ? 1 : ease(clamp(k * 1.15)), a = smooth(0, 0.4, k), from = q.from || [0, 0], bob = reduced || q.still || foot != null || q.shadow || q.lands || q.cast ? 0 : Math.sin(t * 0.5 + i * 2 + q.at[0] * 9) * 0.006, x = cx() + u * (q.at[0] + from[0] * (1 - e)), y = (foot == null ? cy() + u * q.at[1] : Math.max(foot, cy() + u * q.at[1])) + u * (from[1] * (1 - e) + bob), sw = u * q.size, sh = (sw * pic.height) / pic.width, turn = (q.turn || 0) + (reduced ? 0 : (q.roll || 0) * Math.sin(t * 0.21 + i));
    if (q.shadow) { const down = e; g.fillStyle = `rgba(10,16,6,${0.42 * a * down})`; g.beginPath(); g.ellipse(x + sw * 0.2, cy() + u * q.at[1] + sh * 0.44, sw * 0.46, sh * 0.03, 0, 0, TAU); g.fill(); }
    if (q.cast) shade(q, pic, x, y + sh * (q.cast[2] - 0.5), sw, sh, a); if (q.under) { g.save(); g.globalAlpha = 0.55 * a; g.translate(x + u * q.under[0], y + u * q.under[1]); g.rotate(turn); g.drawImage(outline(q, pic), -sw / 2, -sh / 2, sw, sh); g.restore(); }
    if (q.tie) { const X = cx() + u * q.tie[0], Y = cy() + u * q.tie[1]; g.globalAlpha = a; g.strokeStyle = q.tie[2]; g.lineWidth = Math.max(1.6, u * 0.005); g.lineCap = "round"; g.beginPath(); g.moveTo(X, Y); g.bezierCurveTo(mix(X, x, 0.25), Y - u * 0.16 * e, mix(X, x, 0.6), y + u * 0.13 * e, x, y + sh * 0.02); g.stroke(); g.globalAlpha = 1; }
    if (q.flame) flame(x, y + sh * 0.47, sw, turn, a, e);
    g.save(); g.globalAlpha = a; if (q.inside) { const c = scenes[i].cabin; g.beginPath(); g.arc(cx() + u * c[0], cy() + u * c[1], u * c[2], 0, TAU); g.clip(); } g.translate(x, y); g.rotate(turn); if (q.flip) g.scale(-1, 1); g.drawImage(pic, -sw / 2, -sh / 2, sw, sh); g.restore();
  }
  /* On the Moon a shadow is black, and lies long on the ground: the thing's own
     outline, laid down from its feet. */
  const dark = new Map();
  function outline(q, pic) { if (!dark.has(q.of)) { const c = sheet(Math.ceil(pic.width / 3), Math.ceil(pic.height / 3)), k = c.getContext("2d"); k.drawImage(pic, 0, 0, c.width, c.height); k.globalCompositeOperation = "source-in"; k.fillStyle = "#050506"; k.fillRect(0, 0, c.width, c.height); dark.set(q.of, c); } return dark.get(q.of); }
  function shade(q, pic, x, y, sw, sh, a) {
    g.save(); g.globalAlpha = 0.9 * a; g.translate(x, y); g.transform(1, 0, -q.cast[0], -q.cast[1], 0, 0); g.drawImage(outline(q, pic), -sw / 2, -sh * q.cast[2], sw, sh); g.restore();
  }
  /* The rocket's fire and its cloud. It swells slowly and never flickers. */
  function flame(x, y, s, turn, a, e) { const u = U(), L = s * (4.6 + (reduced ? 0 : 0.25 * Math.sin(t * 2.2))), q = g.createLinearGradient(0, 0, 0, L); q.addColorStop(0, `rgba(255,250,226,${a})`); q.addColorStop(0.22, `rgba(255,214,130,${0.95 * a})`); q.addColorStop(0.6, `rgba(255,140,60,${0.5 * a})`); q.addColorStop(1, "rgba(255,110,40,0)");
    for (let i = 0; i < 26; i++) { const v = i / 25, X = x - Math.sin(turn) * v * L * 1.5 + (FLY[i][0] - 0.5) * s * (0.5 + 2.4 * v), Y = y + v * (cy() + u * 0.24 - y) + s, r = s * (0.5 + 1.6 * v * FLY[i][1] + 0.5 * v); const c = g.createRadialGradient(X - r * 0.3, Y - r * 0.3, 0, X, Y, r); c.addColorStop(0, `rgba(255,250,242,${0.3 * a * e})`); c.addColorStop(1, "rgba(226,214,208,0)"); g.fillStyle = c; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); }
    g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = q; g.beginPath(); g.moveTo(-s * 0.16, 0); g.quadraticCurveTo(-s * 0.42, L * 0.3, 0, L); g.quadraticCurveTo(s * 0.42, L * 0.3, s * 0.16, 0); g.fill(); g.restore(); }
  function lights() {
    const small = w < 700, per = small ? 2 : 5, rows = Math.ceil(REMEMBERED.length / per), top = h * (rows < 2 ? 0.44 : REMEMBERED.length < 7 ? 0.34 : small ? 0.17 : 0.27), gap = Math.min(h * (small ? 0.115 : 0.25), (h * 0.8) / rows), fs = small ? 14 : 17; g.textAlign = "center"; g.textBaseline = "top"; g.font = `500 ${fs}px ${getComputedStyle(box).fontFamily}`;
    REMEMBERED.forEach((v, i) => { const row = Math.floor(i / per), of = Math.min(per, REMEMBERED.length - row * per), x = w / 2 + ((i % per) - (of - 1) / 2) * Math.min(w / per, 230), y = top + row * gap, a = reduced ? 1 : smooth(0, 1, lit * 1.1 - i * 0.26); if (a <= 0) return; const r = 26; const z = g.createRadialGradient(x, y, 0, x, y, r); z.addColorStop(0, `rgba(255,232,184,${0.7 * a})`); z.addColorStop(0.2, `rgba(255,220,160,${0.28 * a})`); z.addColorStop(1, "rgba(255,210,140,0)"); g.fillStyle = z; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = `rgba(255,250,238,${a})`; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); g.fillStyle = `rgba(238,234,224,${a})`; g.fillText(v, x, y + 13); });
  }
  function globe([X, Y, S, rise], k) { const pic = pics.get("globe"); if (!pic) return; const u = U(), s = u * S * (1600 / 900) , y = cy() + u * (Y + rise * (1 - ease(clamp(k * 1.05)))), x = cx() + u * X; g.save(); g.beginPath(); g.arc(x, y, s * 0.289, 0, TAU); g.clip(); g.drawImage(pic, x - s / 2, y - s / 3.2, s, s / 1.6); g.restore(); }

  /* `near` brings the view closer on a small screen, [how much at most, the
     height it needs], for a scene whose things lie flat on the ground. */
  function scene(i, k) {
    const [most, tall] = scenes[i].near || [1, 1], z = w < 700 ? clamp(h / (U() * tall), 1, most) : 1; if (z === 1) return whole(i, k);
    g.save(); g.translate(cx(), cy()); g.scale(z, z); g.translate(-cx(), -cy()); whole(i, k); g.restore();
  }
  function whole(i, k) {
    const s = scenes[i], u = U(), pic = pics.get(s.ground); if (s.ground === "stars") stars(1); else if (s.ground === "room") room(1); else if (pic) { if (s.globe && s.ground === "rise") { stars(0.5); globe(s.globe, k); cover(g, pic, false); } else { cover(g, pic, s.flip); if (s.globe) globe(s.globe, k); } } else stars(1);
    if (s.beep) for (let q = 0; q < 3; q++) { const v = reduced ? (q + 1) / 4 : (t * 0.22 + q / 3) % 1; g.strokeStyle = `rgba(200,226,255,${0.34 * (1 - v) * smooth(0, 0.12, v) * smooth(0.3, 0.7, k)})`; g.lineWidth = 1.6; g.beginPath(); g.arc(cx() + u * s.beep[0], cy() + u * s.beep[1], u * (0.1 + v * 0.3), 0, TAU); g.stroke(); }
    if (s.cabin) { const [X, Y, r] = s.cabin, x = cx() + u * X, y = cy() + u * Y, q = g.createRadialGradient(x - u * r * 0.3, y - u * r * 0.4, 0, x, y, u * r * 1.1); q.addColorStop(0, "#8a6436"); q.addColorStop(0.6, "#452c17"); q.addColorStop(1, "#1a100a"); g.globalAlpha = smooth(0, 0.18, k); g.fillStyle = q; g.beginPath(); g.arc(x, y, u * r, 0, TAU); g.fill(); g.globalAlpha = 1; }
    for (const q of s.parts) put(q, k, i);
    if (s.flies) for (const [a, b, c, d, e] of FLY) { const x = ((((a + (reduced ? 0 : t * 0.006 * (0.4 + c))) % 1) + 1) % 1) * w, y = h * (0.1 + 0.62 * b) + (reduced ? 0 : Math.sin(t * 0.3 + d * 9) * 8), r = (0.8 + 2.2 * c * c) * Math.max(1, u / 700), o = smooth(e * 0.7, e * 0.7 + 0.3, k) * 0.9, z = g.createRadialGradient(x, y, 0, x, y, r * 5); z.addColorStop(0, `rgba(226,255,190,${o})`); z.addColorStop(0.2, `rgba(206,255,160,${0.45 * o})`); z.addColorStop(1, "rgba(190,255,150,0)"); g.fillStyle = z; g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); }
    if (s.lights) lights();
    if (clears[i] === false && !s.lights) { g.fillStyle = `rgba(120,130,152,${0.3 * seen[i]})`; g.fillRect(0, 0, w, h); }
  }
  /* The date, whose it was, and the years so far. */
  function words(i, a) {
    const s = scenes[i], small = w < 700, font = getComputedStyle(box).fontFamily, q = g.createLinearGradient(0, 0, 0, small ? 84 : 104); q.addColorStop(0, "rgba(4,7,16,.78)"); q.addColorStop(0.6, "rgba(4,7,16,.5)"); q.addColorStop(1, "rgba(4,7,16,0)"); g.fillStyle = q; g.fillRect(0, 0, w, small ? 84 : 104); g.globalAlpha = a; g.textAlign = "center"; g.textBaseline = "top"; g.fillStyle = "#fff"; g.font = `600 ${small ? 17 : 22}px ${font}`; g.fillText(s.when, w / 2, small ? 12 : 16); g.font = `500 ${small ? 14 : 16}px ${font}`; g.fillStyle = "#e6eaf4"; const L = []; let row = ""; for (const v of s.who.split(" ")) { if (row && g.measureText(`${row} ${v}`).width > w - 32) { L.push(row); row = v; } else row = row ? `${row} ${v}` : v; } L.push(row); L.forEach((v, j) => g.fillText(v, w / 2, (small ? 35 : 45) + j * 18)); g.globalAlpha = 1;
    const y = h - 14, x0 = w * 0.1, x1 = w * 0.9, at = (v) => mix(x0, x1, (v - scenes[0].year) / (scenes[n - 1].year - scenes[0].year)), z = g.createLinearGradient(0, h - 40, 0, h); z.addColorStop(0, "rgba(4,7,16,0)"); z.addColorStop(1, "rgba(4,7,16,.62)"); g.fillStyle = z; g.fillRect(0, h - 40, w, 40); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); scenes.forEach((v, j) => { const on = j <= i; g.fillStyle = on ? (clears[j] === false ? "#a9863f" : "#ffd98f") : "#6a748e"; g.beginPath(); g.arc(at(v.year), y, j === i ? 5 : 3, 0, TAU); g.fill(); });
  }
  const names = () => line > 0 && line < n && !!scenes[line - 1].lights && performance.now() - since < holdFor(REMEMBERED.length) * 1000;
  let was = -1, melt = 1; const back = sheet(1, 1), bx = back.getContext("2d");
  function paint(dt) {
    if (!w) return; const i = Math.min(line, n - 1), set = reduced ? 1 : 1 - Math.exp(-dt * 3); for (let j = 0; j < n; j++) { const want = j < line ? 1 : j === line ? (reduced ? 1 : part) : 0; p[j] += (want - p[j]) * set; seen[j] = clears[j] === false ? Math.min(1, seen[j] + (reduced ? 1 : dt / 0.8)) : 0; }
    /* The next scene waits for the first letters of its line, and then the
       two melt, so what a line brought is seen when the line is done. The
       names come by the clock, and `holds` asks for the next line to wait
       until they have been seen. */
    if (scenes[i].lights && !lit) { lit = 0.001; since = performance.now(); } if (lit) lit += dt;
    const held = line > 0 && line < n && part < 0.06 && (!reduced || names()), now = held ? line - 1 : i; if (now !== was) { if (was >= 0 && !reduced) { back.width = cv.width; back.height = cv.height; bx.drawImage(cv, 0, 0); melt = 0; } was = now; } melt = reduced ? 1 : Math.min(1, melt + dt / 1.8);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = "high"; g.clearRect(0, 0, w, h); scene(now, Math.max(p[now], 0.001)); words(now, 1); if (melt < 1) { g.globalAlpha = 1 - ease(melt); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.globalAlpha = 1; }
  }
  return {
    resize, step(dt) { if (reduced) return; t += dt; if (sharp.pace(dt)) fit(); paint(dt); }, work() {}, paint, come(k) { part = k; if (reduced) paint(0); }, done(clear) { clears[line] = clear; line++; part = 0; if (line < n) ahead(); if (reduced) paint(0); }, remove() { off = true; cv.remove(); },
    /* Every picture, for the gate that counts flashes. */
    get ready() { return all(); }, get calm() { return sharp.level; }, get made() { return 1; }, /* True while the names stand: the next line waits for them. */
    get holds() { return names(); }, get left() { return left; }, canvases: [cv],
  };
}
