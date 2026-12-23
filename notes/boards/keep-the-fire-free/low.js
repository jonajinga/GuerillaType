/* Keep the Fire: one still of the clearing from a lower angle, for the
   owner to compare with the view from above. A sketch, kept out of the
   build. It is painted in planes from far to near, each in its own bare
   color with the fire's light laid on after, which is how the Fireworks
   places are made (games/scenery/places.js); the build would use that
   engine and its kit, not this drawing. */
(function () {
  const K = window.KTF2, TAU = Math.PI * 2, { mix, WARM, GOLD, PALE, MOON } = K;
  function draw(cv) {
    const box = cv.parentElement, w = box.clientWidth, h = Math.round(Math.min(620, w * 0.56)), g = cv.getContext("2d");
    if (!w) return; box.style.height = h + "px"; cv.width = w * 2; cv.height = h * 2; g.setTransform(2, 0, 0, 2, 0, 0); g.lineCap = "round"; g.lineJoin = "round";
    const k = Math.max(0.55, Math.min(1.25, w / 1100)), hor = h * 0.46, fx = w * 0.5, fy = h * 0.74;
    let seed = 4711; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    /* Sky, moon and stars. */
    const sky = g.createLinearGradient(0, 0, 0, hor); sky.addColorStop(0, "#070c18"); sky.addColorStop(1, "#16243a"); g.fillStyle = sky; g.fillRect(0, 0, w, hor + 4);
    g.fillStyle = "#c9d6e6"; for (let i = 0; i < 80; i++) { g.globalAlpha = 0.3 + rand() * 0.6; g.fillRect(rand() * w, rand() * hor * 0.8, 1.3, 1.3); } g.globalAlpha = 1;
    const mg = g.createRadialGradient(w * 0.78, h * 0.13, 0, w * 0.78, h * 0.13, 120 * k); mg.addColorStop(0, "rgba(200,220,240,.35)"); mg.addColorStop(1, "rgba(200,220,240,0)"); g.fillStyle = mg; g.fillRect(0, 0, w, hor);
    g.fillStyle = "#e9eef2"; g.beginPath(); g.arc(w * 0.78, h * 0.13, 17 * k, 0, TAU); g.fill();
    /* A plane of pines: `z` its size, `fill` its bare color, `gap` a way through. */
    const pine = (x, y, z, fill, lit) => {
      g.fillStyle = "#1c120c"; g.fillRect(x - 3.4 * z, y - 30 * z, 6.8 * z, 34 * z);
      g.fillStyle = fill; g.beginPath(); for (const [hf, up, dn] of [[15, 150, 96], [22, 118, 62], [29, 86, 26]]) { g.moveTo(x, y - up * z); g.lineTo(x + hf * z, y - dn * z); g.lineTo(x - hf * z, y - dn * z); g.closePath(); } g.fill();
      const side = fx >= x ? 1 : -1;
      g.fillStyle = mix(fill, MOON, 0.2); g.beginPath(); for (const [hf, up, dn] of [[15, 150, 96], [22, 118, 62], [29, 86, 26]]) { g.moveTo(x, y - up * z); g.lineTo(x + (x < w * 0.78 ? 1 : -1) * hf * z, y - dn * z); g.lineTo(x + (x < w * 0.78 ? 1 : -1) * hf * 0.62 * z, y - dn * z); g.closePath(); } g.fill();
      if (lit > 0.03) { g.fillStyle = mix(fill, WARM, lit); g.beginPath(); for (const [hf, up, dn] of [[22, 118, 62], [29, 86, 26]]) { g.moveTo(x + side * hf * 0.2 * z, y - (dn + (up - dn) * 0.5) * z); g.lineTo(x + side * hf * z, y - dn * z); g.lineTo(x + side * hf * 0.45 * z, y - dn * z); g.closePath(); } g.fill(); g.fillStyle = mix("#1c120c", WARM, lit * 1.2); g.fillRect(side > 0 ? x : x - 3.4 * z, y - 30 * z, 3.4 * z, 34 * z); }
    };
    const oak = (x, y, z, fill, lit) => { g.fillStyle = "#1c120c"; g.fillRect(x - 5 * z, y - 60 * z, 10 * z, 64 * z); g.fillStyle = fill; for (const [ox, oy, rr] of [[0, -112, 44], [-34, -92, 32], [36, -94, 34], [-12, -72, 28], [20, -70, 28]]) { g.beginPath(); g.ellipse(x + ox * z, y + oy * z, rr * z, rr * 0.9 * z, 0, 0, TAU); g.fill(); } if (lit > 0.03) { const side = fx >= x ? 1 : -1; g.fillStyle = mix(fill, WARM, lit); g.beginPath(); g.ellipse(x + side * 30 * z, y - 80 * z, 14 * z, 26 * z, 0, 0, TAU); g.fill(); g.fillStyle = mix("#1c120c", WARM, lit * 1.2); g.fillRect(side > 0 ? x : x - 5 * z, y - 58 * z, 5 * z, 62 * z); } };
    const plane = (y, z, fill, n, lit, skip) => { for (let i = 0; i < n; i++) { const x = ((i + 0.2 + rand() * 0.6) / n) * (w + 80) - 40; if (skip && Math.abs(x - skip) < 46 * k) continue; const near = Math.max(0, 1 - Math.abs(x - fx) / (w * 0.5)); (rand() < 0.22 ? oak : pine)(x, y + rand() * 6 * z, z * (0.85 + rand() * 0.35) * k, fill, lit * near); } };
    plane(hor + 2, 0.5, "#182a34", 34, 0);
    g.fillStyle = "rgba(160,190,205,.10)"; g.fillRect(0, hor - 30 * k, w, 36 * k);
    plane(hor + 10 * k, 0.8, "#10211f", 22, 0.1, w * 0.4);
    /* The ground: dark, then the fire's pool on it, seen low so it lies flat. */
    const gr0 = g.createLinearGradient(0, hor, 0, h); gr0.addColorStop(0, "#0c1a18"); gr0.addColorStop(1, "#060d0c"); g.fillStyle = gr0; g.fillRect(0, hor + 8 * k, w, h);
    /* The path they come by, out of the gap in the trees. */
    g.fillStyle = "#12201c"; g.beginPath(); g.moveTo(w * 0.385, hor + 12 * k); g.lineTo(w * 0.415, hor + 12 * k); g.quadraticCurveTo(w * 0.47, h * 0.6, w * 0.46, fy - 20 * k); g.lineTo(w * 0.36, fy - 14 * k); g.quadraticCurveTo(w * 0.4, h * 0.6, w * 0.385, hor + 12 * k); g.fill();
    g.save(); g.translate(fx, fy + 10 * k); g.scale(1, 0.33); const pool = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.36); pool.addColorStop(0, "rgba(255,176,90,.68)"); pool.addColorStop(0.4, "rgba(190,104,44,.46)"); pool.addColorStop(0.9, "rgba(96,56,34,.3)"); pool.addColorStop(1, "rgba(96,56,34,0)"); g.fillStyle = pool; g.beginPath(); g.arc(0, 0, w * 0.36, 0, TAU); g.fill(); g.restore();
    plane(hor + 30 * k, 1.25, "#081410", 12, 0.3, w * 0.4);
    /* Tufts and stones on the lit ground, larger as they come near. */
    for (let i = 0; i < 46; i++) { const y = hor + 40 * k + rand() * (h - hor - 60 * k), x = rand() * w, d = (y - hor) / (h - hor), z = (0.5 + d * 1.2) * k, lit = Math.hypot((x - fx) / (w * 0.36), (y - fy - 10 * k) / (w * 0.36 * 0.33)) < 1; if (Math.abs(x - fx) < 120 * k && Math.abs(y - fy) < 50 * k) continue; if (rand() < 0.7) { g.strokeStyle = lit ? (rand() < 0.5 ? "#6f9a52" : "#a88a4a") : "#0e1e1a"; g.lineWidth = 1.6 * z; g.beginPath(); for (const dx of [-4, 0, 4]) { g.moveTo(x, y); g.quadraticCurveTo(x + dx * z * 0.4, y - 6 * z, x + dx * z, y - (9 + (dx ? 0 : 4)) * z); } g.stroke(); } else { g.fillStyle = lit ? "#8d8474" : "#101c1e"; g.beginPath(); g.ellipse(x, y, 8 * z, 4 * z, 0, 0, TAU); g.fill(); } }
    /* Creatures: out of the wood behind, smaller the farther back. */
    const beast = (kind, x, y, z, lit, text, done, target, face = 0) => {
      const c = { kind, seed: x * 0.01, a: K.newPose(), done, text };
      if (lit > 0.5) { g.fillStyle = "rgba(4,8,10,.5)"; g.beginPath(); g.ellipse(x - (fx - x) * 0.06, y + 22 * z * k, 30 * z * k, 6 * z * k, 0, 0, TAU); g.fill(); }
      if (target) { g.strokeStyle = GOLD; g.lineWidth = 2; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(x, y + 22 * z * k, 34 * z * k, 8 * z * k, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      K.drawBeast(g, c, x, y, z * k, 1.3, lit, face || Math.atan2(fy - y, fx - x));
      if (!text) return; const fs = Math.round(Math.max(15, 19 * Math.min(1.1, z + 0.25) * k)); g.font = `${fs}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; g.textBaseline = "middle"; const tw = g.measureText(text).width + 16, th = fs * 1.5, px = Math.max(4, Math.min(w - tw - 4, x - tw / 2)), py = y - (K.ROOM[K.famOf(kind)][0] + 14) * z * k - th;
      g.fillStyle = "#111111"; g.beginPath(); g.roundRect(px, py, tw, th, 5); g.fill(); g.lineWidth = target ? 2.5 : 1; g.strokeStyle = target ? GOLD : "rgba(246,239,217,.7)"; g.stroke();
      const dw = g.measureText(text.slice(0, done)).width; g.fillStyle = "#bdbdb9"; g.fillText(text.slice(0, done), px + 8, py + th / 2 + 1); if (done) g.fillRect(px + 8, py + th - 5, dw, 2); g.fillStyle = "#f2f2f0"; g.fillText(text.slice(done), px + 8 + dw, py + th / 2 + 1);
    };
    g.fillStyle = PALE; for (const [ex, ey] of [[w * 0.2, hor + 4 * k], [w * 0.88, hor + 14 * k]]) for (const d of [-1, 1]) { g.beginPath(); g.arc(ex + d * 4 * k, ey, 1.8 * k, 0, TAU); g.fill(); }
    beast("owl", w * 0.66, h * 0.2, 0.8, 0.15, "wren", 0, false, Math.PI * 0.62);
    beast("fox", w * 0.42, hor + 46 * k, 0.7, 0.2, "dusk", 0, false, 0.3);
    beast("boar", w * 0.12, h * 0.66, 1.05, 0.15, "moonlight", 0, false, 0);
    beast("hedgehog", w * 0.74, h * 0.64, 1, 1, "lantern", 3, true, Math.PI);
    beast("moth", w * 0.6, h * 0.52, 0.8, 1, "fern", 0, false);
    /* The camp. */
    const stone = (a) => { const sx = fx + Math.cos(a) * 52 * k, sy = fy + 14 * k + Math.sin(a) * 14 * k; g.fillStyle = "#6f675c"; g.beginPath(); g.ellipse(sx, sy, 8 * k, 5 * k, 0, 0, TAU); g.fill(); g.fillStyle = "#1a1512"; g.beginPath(); g.ellipse(sx + Math.cos(a) * 2 * k, sy + 2 * k, 7 * k, 2.6 * k, 0, 0, TAU); g.fill(); };
    for (let i = 0; i < 6; i++) stone(Math.PI + (i / 5) * Math.PI);
    const log = (x, y, len) => { g.strokeStyle = "#1c120c"; g.lineWidth = 16 * k; g.beginPath(); g.moveTo(x - len, y); g.lineTo(x + len, y + 3 * k); g.stroke(); g.strokeStyle = "#5a3a22"; g.lineWidth = 11 * k; g.stroke(); g.fillStyle = "#c9a26a"; g.beginPath(); g.ellipse(x + len, y + 3 * k, 3.4 * k, 6 * k, 0, 0, TAU); g.fill(); };
    log(fx - 150 * k, fy + 26 * k, 46 * k);
    g.fillStyle = "#5d6b3a"; g.beginPath(); g.roundRect(fx - 236 * k, fy - 12 * k, 30 * k, 36 * k, 8 * k); g.fill(); g.fillStyle = "#7a8a4e"; g.beginPath(); g.roundRect(fx - 236 * k, fy - 12 * k, 30 * k, 13 * k, 7 * k); g.fill(); g.fillStyle = "#3f4a26"; g.fillRect(fx - 230 * k, fy + 8 * k, 18 * k, 10 * k);
    const fig = (window.KTF_FIGURES || {}).scout, img = fig && draw.img;
    if (img && img.complete && img.naturalWidth) { const U = (150 * k) / 400, tall = fig.box[3] * U, wide = fig.box[2] * U, gx = fx - 150 * k, gy = fy + 24 * k; g.fillStyle = "rgba(4,8,10,.5)"; g.beginPath(); g.ellipse(gx - 26 * k, gy + 2 * k, 46 * k, 9 * k, 0, 0, TAU); g.fill(); g.drawImage(img, gx - (256 - fig.box[0]) * U, gy - tall, wide, tall);
      const sx = gx + 8 * U, sy = gy - 236 * U, ex = sx + 44 * U, ey = sy - 40 * U, hx = ex + 20 * U, hy = ey - 58 * U, tx = hx - 12 * U, ty = hy - 46 * U;
      g.strokeStyle = "rgba(241,234,216,.35)"; g.lineWidth = 34 * U; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = "#0b0f0e"; g.lineWidth = 28 * U; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = "#4a3020"; g.lineWidth = 9 * U; g.beginPath(); g.moveTo(hx + 3 * U, hy + 12 * U); g.lineTo(tx, ty); g.stroke(); g.fillStyle = "#0b0f0e"; g.beginPath(); g.arc(hx, hy, 17 * U, 0, TAU); g.fill();
      g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,176,90,.4)"; g.beginPath(); g.arc(tx, ty, 26 * U, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over"; g.fillStyle = "#ff9838"; g.beginPath(); g.ellipse(tx, ty, 12 * U, 15 * U, 0, 0, TAU); g.fill(); g.fillStyle = "#fff3c4"; g.beginPath(); g.arc(tx, ty + 2 * U, 5 * U, 0, TAU); g.fill(); }
    for (const [a, b, c2, d] of [[-30, 10, 26, 3], [30, 10, -26, 3], [-36, 16, 36, 17], [-18, 23, 24, 22]]) { g.strokeStyle = "#1c120c"; g.lineWidth = 13 * k; g.beginPath(); g.moveTo(fx + a * k, fy + b * k); g.lineTo(fx + c2 * k, fy + d * k); g.stroke(); g.strokeStyle = "#5a3a22"; g.lineWidth = 9 * k; g.stroke(); }
    g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,152,56,.22)"; g.beginPath(); g.arc(fx, fy - 30 * k, 80 * k, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over";
    K.flames(g, fx, fy, k * 1.5, 0.7, 5, 1, false, true);
    for (let i = 0; i < 6; i++) stone((i / 5) * Math.PI);
    g.fillStyle = "#8d8474"; g.beginPath(); g.ellipse(fx + 96 * k, fy + 40 * k, 18 * k, 6 * k, 0, 0, TAU); g.fill(); g.fillStyle = "#2a3238"; g.beginPath(); g.ellipse(fx + 96 * k, fy + 30 * k, 11 * k, 10 * k, 0, 0, TAU); g.fill(); g.fillRect(fx + 90 * k, fy + 17 * k, 12 * k, 5 * k);
    /* An ember on its way. */
    g.globalCompositeOperation = "lighter"; const eg = g.createRadialGradient(w * 0.64, h * 0.55, 0, w * 0.64, h * 0.55, 20 * k); eg.addColorStop(0, "rgba(255,230,170,.8)"); eg.addColorStop(1, "rgba(255,150,70,0)"); g.fillStyle = eg; g.beginPath(); g.arc(w * 0.64, h * 0.55, 20 * k, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over"; g.fillStyle = "#ff9838"; g.beginPath(); g.arc(w * 0.64, h * 0.55, 4.5 * k, 0, TAU); g.fill(); g.fillStyle = GOLD; for (let i = 1; i < 7; i++) { g.globalAlpha = 1 - i / 8; g.beginPath(); g.arc(w * 0.64 - i * 9 * k, h * 0.55 + i * i * 0.9 * k, 1.6 * k, 0, TAU); g.fill(); } g.globalAlpha = 1;
    /* The near plane: dark ferns and one great trunk, that frame the camp. */
    g.fillStyle = "#04090a"; g.fillRect(w * 0.9, 0, w * 0.1 + 2, h); g.fillStyle = mix("#04090a", WARM, 0.22); g.fillRect(w * 0.9, h * 0.3, 7 * k, h * 0.7);
    for (let i = 0; i < 30; i++) { const x = rand() * w, z = (1.4 + rand() * 1.3) * k; g.strokeStyle = "#04090a"; g.lineWidth = 3.4 * z; g.beginPath(); for (const dx of [-7, -2, 4, 9]) { g.moveTo(x, h + 4); g.quadraticCurveTo(x + dx * z, h - 16 * z, x + dx * 2.2 * z, h - (20 + rand() * 12) * z); } g.stroke(); }
    const vg = g.createRadialGradient(fx, fy, h * 0.4, fx, fy, w * 0.75); vg.addColorStop(0, "rgba(4,7,12,0)"); vg.addColorStop(1, "rgba(4,7,12,.55)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  }
  K.startLow = (cv) => { const fig = (window.KTF_FIGURES || {}).scout; if (fig) { draw.img = new Image(); draw.img.onload = () => draw(cv); draw.img.src = "data:image/svg+xml," + encodeURIComponent(fig.faces.calm); } draw(cv); new ResizeObserver(() => draw(cv)).observe(cv.parentElement); };
})();
