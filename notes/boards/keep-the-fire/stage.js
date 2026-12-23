/* Keep the Fire, design boards (plans/keep-the-fire.md): the wood drawn
   anew, as one canvas scene. The playable board and every still on the
   page use it. A sketch for the owner to judge, kept out of the build;
   nothing on the site loads it.

   What is new beside games/fire-scene.js:
     the light   three flat pools, and whatever stands in them is lit on
                 the side that faces the fire and throws a shadow away
                 from it; the trees at the edge catch it too
     the dark    eyes show among the trees a moment before a creature
                 steps out
     the fire    logs with cut ends in a ring of stones, tongues that kick
                 at each word and grow with a streak, embers that rise
     scattered   a creature turns and runs back to the trees
     two ways    "five" keeps to the stage's five colors; "dozen" lets a
                 lit creature show a color of its own, with a cool rim in
                 the dark, as a camp's picture may

   Places are the game's: an angle, and how far out, 1 at the edge of the
   dark and 0 at the fire. */
(function () {
  const TAU = Math.PI * 2;
  const hex = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const mix = (a, b, k) => `rgb(${[0, 1, 2].map((i) => Math.round(hex(a, i) + (hex(b, i) - hex(a, i)) * k)).join(",")})`;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  const FIVE = { wood: "#0d1412", tree: "#050908", glow: "#33261a", dawn: "#3f3a48", orange: "#f08d42", gold: "#f3c65a", pale: "#f1ead8", teal: "#86cdbd", red: "#f58a76" };
  const PALETTES = {
    /* The rule as it stands: a ground of its own and five colors. */
    five: { ...FIVE, moon: FIVE.pale, fern: null, coat: {} },
    /* About a dozen flat colors, as a camp's picture has: a night-blue
       ground, a cool rim in the dark, ferns, and a coat for each creature
       that the firelight shows. */
    dozen: { ...FIVE, wood: "#0b111d", tree: "#04070c", glow: "#35281c", dawn: "#4a4660", moon: "#8fb4d9", fern: "#5d9466", coat: { moth: "#d9cfb4", beetle: "#3f6f78", boar: "#7a5232", owl: "#b9a078", fox: "#c8643c", elder: "#5a5f4a" } },
  };
  const SEAT = ["pale", "teal", "gold", "red"];

  /* ---- the creatures: each about 40 units across. Those seen from above
     head toward the fire (forward is up); those seen from the side face
     it. ---- */
  const DRAW = {
    moth(g, b) {
      const f = 0.5 + 0.5 * Math.abs(b);
      for (const s of [-1, 1]) {
        g.moveTo(0, -3); g.bezierCurveTo(s * 9 * f, -22, s * 27 * f, -18, s * 22 * f, -3);
        g.bezierCurveTo(s * 24 * f, 8, s * 12 * f, 16, 0, 5); g.closePath();
      }
      g.moveTo(3.2, 0); g.ellipse(0, 0, 3.2, 10, 0, 0, TAU);
      g.moveTo(-1.5, -9); g.lineTo(-6, -17); g.moveTo(1.5, -9); g.lineTo(6, -17);
    },
    beetle(g, b) {
      g.moveTo(14, 3); g.ellipse(0, 3, 14, 18, 0, 0, TAU);
      g.moveTo(8, -17); g.arc(0, -17, 8, 0, TAU);
      for (const s of [-1, 1]) {
        for (let i = -1; i <= 1; i++) { const y = 3 + i * 10, d = b * 3 * (i % 2 ? 1 : -1); g.moveTo(s * 12, y); g.lineTo(s * 22, y + i * 5 + d); g.lineTo(s * 26, y + i * 5 + 5 + d); g.lineTo(s * 12, y + 3); g.closePath(); }
        g.moveTo(s * 3, -23); g.quadraticCurveTo(s * 9, -31, s * 2, -32); g.lineTo(s * 5, -28); g.closePath();
      }
    },
    owl(g, b) {
      const f = 0.92 + 0.08 * b;
      for (const s of [-1, 1]) {
        g.moveTo(s * 5, -6); g.bezierCurveTo(s * 20 * f, -17, s * 40 * f, -11, s * 47 * f, 1);
        g.lineTo(s * 39 * f, 3); g.lineTo(s * 37 * f, 10); g.lineTo(s * 29 * f, 7); g.lineTo(s * 26 * f, 14); g.lineTo(s * 17 * f, 9); g.lineTo(s * 8, 12); g.closePath();
        g.moveTo(s * 3, -17); g.lineTo(s * 9, -24); g.lineTo(s * 8, -14); g.closePath();
      }
      g.moveTo(9, 3); g.ellipse(0, 3, 9, 13, 0, 0, TAU);
      g.moveTo(8.5, -11); g.arc(0, -11, 8.5, 0, TAU);
      g.moveTo(-7, 14); g.lineTo(0, 26); g.lineTo(7, 14); g.closePath();
    },
    boar(g, b) {
      g.moveTo(-28, 8); g.bezierCurveTo(-32, -14, -10, -24, 6, -20); g.lineTo(9, -27); g.lineTo(15, -18);
      g.bezierCurveTo(26, -14, 32, -4, 35, 5); g.lineTo(27, 10); g.lineTo(21, 11);
      for (const [x, d] of [[17, b], [9, -b], [-13, b], [-21, -b]]) { g.lineTo(x + 3, 11); g.lineTo(x + 2 + d * 2.5, 23); g.lineTo(x - 3 + d * 2.5, 23); g.lineTo(x - 3, 11); }
      g.closePath();
      g.moveTo(-28, 0); g.quadraticCurveTo(-36, -6, -33, -12); g.quadraticCurveTo(-32, -5, -27, -3); g.closePath();
    },
    fox(g, b) {
      g.moveTo(-20, 3); g.bezierCurveTo(-32, -2, -44, -16, -50, -5); g.bezierCurveTo(-48, 6, -34, 10, -21, 8);
      for (const [x, d] of [[-17, b], [-11, -b]]) { g.lineTo(x + 2, 9); g.lineTo(x + 2 + d * 3, 22); g.lineTo(x - 2 + d * 3, 22); g.lineTo(x - 2, 9); }
      g.lineTo(6, 8);
      for (const [x, d] of [[9, -b], [15, b]]) { g.lineTo(x - 2, 9); g.lineTo(x - 2 + d * 3, 22); g.lineTo(x + 2 + d * 3, 22); g.lineTo(x + 2, 8); }
      g.lineTo(22, 5); g.lineTo(36, 2); g.lineTo(27, -5); g.lineTo(25, -17); g.lineTo(20, -9); g.lineTo(15, -18); g.lineTo(12, -7);
      g.bezierCurveTo(2, -9, -12, -9, -20, 3); g.closePath();
    },
    elder(g, b) {
      g.moveTo(-32, 46); g.bezierCurveTo(-38, 2, -22, -16, -9, -18); g.lineTo(-10, -34); g.lineTo(10, -34); g.lineTo(9, -18);
      g.bezierCurveTo(22, -16, 38, 2, 32, 46); g.closePath();
      g.moveTo(0, -20); g.lineTo(-10, -37); g.lineTo(0, -47); g.lineTo(10, -37); g.closePath();
      for (const s of [-1, 1]) for (const [a, c, e, d] of [[5, -43, 26, -70], [15, -56, 34, -54], [20, -63, 20, -83], [23, -68, 38, -76]]) { g.moveTo(s * a, c); g.lineTo(s * e + b, d); g.lineTo(s * (e + 3) + b, d + 3); g.lineTo(s * (a + 3), c + 4); g.closePath(); }
    },
    firefly(g, b) {
      g.moveTo(3, 0); g.ellipse(0, 0, 3, 6, 0, 0, TAU);
      for (const s of [-1, 1]) { g.moveTo(s * 2, -3); g.ellipse(s * (6 + b), -5, 6, 3, s * 0.5, 0, TAU); }
    },
  };
  const ABOVE = { moth: 1, beetle: 1, owl: 1, firefly: 1 };
  const EYES = { moth: [2.2, -6, 1.3], beetle: [3.2, -19, 1.7], owl: [3.6, -12, 2.7], boar: [25, -6, 1.9], fox: [26, -7, 1.7], elder: [3.8, -37, 2.3], firefly: null };
  const SIZE = { elder: 1.15, firefly: 0.9, owl: 0.95 };
  /* How far a drawing reaches above and below its middle, for its word. */
  const ROOM = { moth: [24, 20], beetle: [36, 26], owl: [30, 30], boar: [30, 27], fox: [22, 26], elder: [96, 52], firefly: [14, 14], gnats: [0, 0] };

  function createScene(canvas, opts = {}) {
    const ctx = canvas.getContext("2d");
    let P = PALETTES[opts.palette || "five"], reduced = !!opts.reduced;
    let plate = { bg: "#ffffff", fg: "#111111", dim: "#3a3a3f" };
    let w = 0, h = 0, dpr = 1, k = 1, cx = 0, cy = 0, rx = 0, ry = 0, t = 0;
    let layers = null, bakedLight = -1;
    let burn = 5, kick = 0, shake = 0, flareK = 0, nod = 0, hop = 0, lean = 0, smoke = 0;
    const N = 260, X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), LEFT = new Float32Array(N), LIFE = new Float32Array(N), HUE = new Uint8Array(N), KIND = new Uint8Array(N);
    let next = 0;
    const throws = [], fleeing = [], faces = {};
    for (const [mood, svg] of Object.entries(window.KTF_MASCOT || {})) { const img = new Image(); img.src = "data:image/svg+xml," + encodeURIComponent(svg); faces[mood] = img; }

    const place = (c) => { const r = 0.13 + 0.87 * clamp(c.p, 0, 1.08); return { x: cx + Math.cos(c.at) * rx * r, y: cy + Math.sin(c.at) * ry * r }; };

    function resize(nw, nh, ratio) {
      if (!nw || !nh) return;
      w = nw; h = nh; dpr = ratio || Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      k = clamp(Math.min(w / 900, h / 560) * 1.1, 0.62, 1.35);
      cx = w / 2; cy = h * 0.52; rx = w / 2 - 34 * k; ry = Math.min(h * 0.46, h / 2 - 22 * k);
      layers = null;
    }

    /* ---- painted once for each size and each width of the light: the
       ground and the trees, each in the dark and as the fire shows it ---- */
    function bake(light) {
      const make = () => { const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height; const g = c.getContext("2d"); g.scale(dpr, dpr); g.lineCap = "round"; g.lineJoin = "round"; return [c, g]; };
      const [gd, a] = make(), [gl, b] = make(), [td, c] = make(), [tl, d] = make();
      const rand = rng(8123), ring = 0.13 + 0.87 * light;
      /* The ground: tufts, stones and, with a dozen colors, ferns. */
      for (let i = 0, n = Math.round((w + h) / 14); i < n; i++) {
        const an = rand() * TAU, r = 0.2 + rand() * 0.95, x = cx + Math.cos(an) * rx * r, y = cy + Math.sin(an) * ry * r, kind = rand(), s = (0.8 + rand() * 0.5) * k;
        if (r < 0.24) continue;
        for (const [g, lit] of [[a, false], [b, true]]) {
          if (kind < 0.62) {
            g.strokeStyle = lit ? (P.fern && kind < 0.3 ? P.fern : mix(P.glow, P.gold, 0.34)) : P.tree; g.lineWidth = 1.5 * k;
            g.beginPath(); for (const dx of [-4, 0, 4]) { g.moveTo(x, y); g.quadraticCurveTo(x + dx * s * 0.4, y - 5 * s, x + dx * s, y - (7 + (dx ? 0 : 3)) * s); } g.stroke();
          } else if (kind < 0.84) {
            g.fillStyle = lit ? mix(P.glow, P.pale, 0.3) : mix(P.wood, P.tree, 0.7);
            g.beginPath(); g.ellipse(x, y, 5 * s, 3 * s, 0, 0, TAU); g.fill();
            if (lit) { g.fillStyle = mix(P.glow, P.tree, 0.6); g.beginPath(); g.ellipse(x + 1.5 * s, y + 1.4 * s, 4.4 * s, 1.6 * s, 0, 0, TAU); g.fill(); }
          } else {
            g.strokeStyle = lit ? mix(P.glow, P.orange, 0.36) : P.tree; g.lineWidth = 3 * k;
            g.beginPath(); g.moveTo(x - 9 * s, y); g.lineTo(x + 9 * s, y + 2 * s); g.stroke();
          }
        }
      }
      /* The trees: pines around the edge, the nearer the larger. On the
         side toward the fire each tier catches the light, the more the
         closer it stands; away from it, with a dozen colors, the moon. */
      const stand = [];
      for (let i = 0, n = Math.round((w + h) / 22); i < n; i++) { const an = rand() * TAU, r = 1.02 + rand() * 0.44; stand.push([cx + Math.cos(an) * (rx + 30) * r, cy + Math.sin(an) * (ry + 26) * r + 26 * k, (0.8 + rand() * 0.85) * k]); }
      stand.sort((m, n) => m[1] - n[1]);
      const TIERS = [[16, 76, 42], [22, 55, 18], [28, 33, 0]];
      for (const [x, y, s] of stand) {
        c.fillStyle = P.tree; c.beginPath();
        for (const [half, up, down] of TIERS) { c.moveTo(x, y - up * s); c.lineTo(x + half * s, y - down * s); c.lineTo(x - half * s, y - down * s); c.closePath(); }
        c.rect(x - 3 * s, y - 2 * s, 6 * s, 12 * s); c.fill();
        const dx = (cx - x) / rx, dy = (cy - (y - 30 * s)) / ry, far = Math.hypot(dx, dy), near = clamp((1.3 - far) * 1.5 + (ring - 0.5) * 0.8), side = dx >= 0 ? 1 : -1;
        if (near > 0.04) {
          d.fillStyle = mix(P.tree, P.orange, 0.1 + 0.3 * near); d.beginPath();
          for (const [half, up, down] of TIERS) { d.moveTo(x, y - up * s); d.lineTo(x + side * half * s, y - down * s); d.lineTo(x + side * half * s * 0.66, y - down * s); d.closePath(); }
          d.rect(side > 0 ? x : x - 3 * s, y - 2 * s, 3 * s, 12 * s); d.fill();
        }
        if (P.moon !== P.pale) {
          c.fillStyle = mix(P.tree, P.moon, 0.2); c.beginPath();
          for (const [half, up, down] of TIERS) { c.moveTo(x, y - up * s); c.lineTo(x - side * half * s, y - down * s); c.lineTo(x - side * half * s * 0.62, y - down * s); c.closePath(); }
          c.fill();
        }
      }
      layers = { gd, gl, td, tl }; bakedLight = light;
    }

    function emit(x, y, n, hue, force = 1, kind = 0) {
      if (reduced) return;
      for (let i = 0; i < n; i++) {
        next = (next + 1) % N;
        const a = Math.random() * TAU, v = (30 + Math.random() * 130) * k * force;
        X[next] = x; Y[next] = y; KIND[next] = kind; HUE[next] = hue;
        if (kind === 1) { VX[next] = (Math.random() - 0.5) * 16 * k; VY[next] = -(26 + Math.random() * 46) * k; LIFE[next] = LEFT[next] = 0.9 + Math.random() * 1.3; }
        else { VX[next] = Math.cos(a) * v; VY[next] = Math.sin(a) * v - 30 * k; LIFE[next] = LEFT[next] = 0.35 + Math.random() * 0.45; }
      }
    }
    const fireAt = () => [cx, cy - 16 * k];

    function trace(c, beat) {
      ctx.beginPath();
      DRAW[c.kind](ctx, beat);
    }
    /* One creature. `alpha` fades it; `away` turns it round to run. */
    function creature(c, st, alpha = 1, away = false) {
      const { x, y } = place(c), lit = c.p <= st.light, size = (SIZE[c.kind] || 1) * k;
      const beat = reduced ? 0.5 : Math.sin(t * (c.kind === "moth" ? 15 : c.kind === "owl" ? 3 : c.kind === "firefly" ? 22 : 8) + c.seed);
      if (c.kind === "gnats") {
        for (const [gx, gy] of gnatPlaces(c)) {
          ctx.globalAlpha = alpha * (lit ? 1 : 0.7); ctx.fillStyle = P.teal;
          ctx.beginPath(); ctx.arc(gx, gy + 13 * k, 2.4 * k, 0, TAU); ctx.fill();
          ctx.globalAlpha = alpha * 0.5; ctx.beginPath();
          for (const s of [-1, 1]) ctx.ellipse(gx + s * 3.4 * k, gy + (11.5 + (reduced ? 0 : Math.sin(t * 30 + gx) * 0.8)) * k, 3 * k, 1.4 * k, s * 0.5, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1; return;
      }
      /* Far out among the trees there is nothing yet but a pair of eyes. */
      const out = clamp((1.02 - c.p) / 0.1), toFire = Math.atan2(cy - y, cx - x);
      const blink = !reduced && ((t * 0.31 + c.seed) % 1) > 0.965;
      const turn = ABOVE[c.kind] ? toFire + Math.PI / 2 + (away ? Math.PI : 0) + (reduced || c.kind !== "moth" ? 0 : Math.sin(t * 5 + c.seed) * 0.16) : 0;
      const flip = ABOVE[c.kind] ? 1 : (x > cx ? -1 : 1) * (away ? -1 : 1);
      const bob = reduced || ABOVE[c.kind] ? 0 : Math.abs(beat) * -1.6;
      const push = c.hitT ? clamp(1 - (t - c.hitT) / 0.12) * 3 * k : 0;
      const px = x - Math.cos(toFire) * push, py = y - Math.sin(toFire) * push;
      const set = () => { ctx.translate(px, py + bob * k); ctx.rotate(turn); ctx.scale(size * flip, size); };
      if (c.kind === "firefly") {
        const glowK = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(t * 2.6 + c.seed);
        ctx.globalAlpha = alpha * 0.2 * glowK; ctx.fillStyle = P.gold; ctx.beginPath(); ctx.arc(px, py + 5 * k, 15 * k, 0, TAU); ctx.fill();
        ctx.globalAlpha = alpha * (0.5 + 0.5 * glowK); ctx.beginPath(); ctx.arc(px, py + 5 * k, 4.6 * k, 0, TAU); ctx.fill();
      }
      ctx.save(); set(); ctx.lineJoin = "round"; ctx.lineCap = "round";
      trace(c, beat);
      /* The edge: pale and dim in the dark, plain in the light, gold for
         the one being typed. */
      const coat = lit && P.coat[c.kind];
      ctx.globalAlpha = alpha * out * (lit ? 1 : 0.55);
      ctx.strokeStyle = c.target ? P.gold : lit ? P.pale : P.moon; ctx.lineWidth = c.target ? 4.5 : 3; ctx.stroke();
      ctx.globalAlpha = alpha * out; ctx.fillStyle = coat ? mix(coat, P.tree, 0.25) : P.tree; ctx.fill();
      ctx.restore();
      /* The side that faces the fire catches it. */
      if (lit && out > 0.9 && !away) {
        ctx.save();
        ctx.translate(px, py); ctx.rotate(toFire); ctx.beginPath(); ctx.rect(3 * k, -90 * k, 120 * k, 180 * k); ctx.rotate(-toFire); ctx.translate(-px, -py); ctx.clip();
        set(); trace(c, beat);
        ctx.globalAlpha = alpha * clamp(1.25 - c.p / st.light * 0.7); ctx.strokeStyle = c.target ? P.gold : P.orange; ctx.lineWidth = c.target ? 4.5 : 3; ctx.lineJoin = "round"; ctx.stroke();
        if (coat) { ctx.fillStyle = coat; ctx.fill(); }
        ctx.restore();
      }
      const e = EYES[c.kind];
      if (e && !blink && !away) {
        ctx.save(); set();
        ctx.globalAlpha = alpha * (out < 1 ? 0.9 : 1); ctx.fillStyle = lit ? P.gold : P.pale;
        ctx.beginPath();
        if (!ABOVE[c.kind] && c.kind !== "elder") { ctx.arc(e[0], e[1], e[2], 0, TAU); if (c.kind === "boar") { ctx.moveTo(34, 3); ctx.lineTo(38, -7); ctx.lineTo(30, 2); } }
        else for (const s of [-1, 1]) { ctx.moveTo(s * e[0] + e[2], e[1]); ctx.arc(s * e[0], e[1], e[2], 0, TAU); }
        ctx.fill(); ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    function gnatPlaces(c) {
      const { x, y } = place(c), n = c.gnats.length;
      return c.gnats.map((_, i) => {
        const ring = i < 5 ? 0 : 1, m = ring ? n - 5 : Math.min(5, n), a = (i / Math.max(1, m)) * TAU + c.seed + (reduced ? 0 : Math.sin(t * 1.4 + i) * 0.16);
        const r = (n < 2 ? 0 : ring ? 52 : 28) * Math.max(0.85, k);
        return [clamp(x + Math.cos(a) * r, 14, w - 14), clamp(y + Math.sin(a) * r * 0.8, 16, h - 22)];
      });
    }
    function shadow(x, y, len, wide, alpha) {
      const a = Math.atan2(y - cy, x - cx);
      ctx.save(); ctx.translate(x + Math.cos(a) * len * 0.75, y + 10 * k + Math.sin(a) * len * 0.5); ctx.rotate(a);
      ctx.globalAlpha = alpha; ctx.fillStyle = P.tree; ctx.beginPath(); ctx.ellipse(0, 0, len, wide, 0, 0, TAU); ctx.fill();
      ctx.restore(); ctx.globalAlpha = 1;
    }

    function fire(st) {
      const [x, y] = [cx, cy], low = st.logs <= 1, streak = st.combo >= 20 ? 3 : st.combo >= 10 ? 2 : st.combo >= 5 ? 1 : 0;
      /* A ring of stones, and the logs with their cut ends. */
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU + 0.2, sx = x + Math.cos(a) * 44 * k, sy = y + 12 * k + Math.sin(a) * 17 * k;
        ctx.fillStyle = mix(P.tree, P.pale, 0.16 + (burn > 0.3 ? 0.12 : 0)); ctx.beginPath(); ctx.ellipse(sx, sy, 6.4 * k, 4.4 * k, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = P.tree; ctx.beginPath(); ctx.ellipse(sx + Math.cos(a) * 1.6 * k, sy + 1.6 * k, 5.6 * k, 2.6 * k, 0, 0, TAU); ctx.fill();
      }
      const LAID = [[-26, 9, 22, 2], [26, 9, -22, 2], [-30, 14, 30, 15], [-16, 20, 20, 19], [-34, 4, -12, 12], [34, 4, 12, 12], [-10, 24, 14, 24]];
      ctx.lineCap = "round";
      for (let i = 0; i < st.logs && i < LAID.length; i++) {
        const [a, b, c, d] = LAID[i];
        ctx.strokeStyle = P.tree; ctx.lineWidth = 11 * k; ctx.beginPath(); ctx.moveTo(x + a * k, y + b * k); ctx.lineTo(x + c * k, y + d * k); ctx.stroke();
        ctx.strokeStyle = mix(P.tree, P.orange, 0.34 + (i % 3) * 0.06); ctx.lineWidth = 7.5 * k; ctx.stroke();
        ctx.fillStyle = mix(P.tree, P.gold, 0.5); ctx.beginPath(); ctx.arc(x + a * k, y + b * k, 3 * k, 0, TAU); ctx.fill();
      }
      if (burn <= 0.05) {
        /* Out: a few red coals and a thread of smoke. */
        ctx.fillStyle = P.red; for (const [a, b] of [[-8, 12], [6, 15], [14, 9]]) { ctx.globalAlpha = reduced ? 0.7 : 0.5 + 0.3 * Math.sin(t * 1.3 + a); ctx.beginPath(); ctx.arc(x + a * k, y + b * k, 2.2 * k, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 0.3; ctx.strokeStyle = P.pale; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(x, y);
        for (let i = 1; i <= 6; i++) ctx.lineTo(x + Math.sin((reduced ? 0 : t * 0.8) + i * 0.9) * 7 * k * i * 0.4, y - i * 15 * k);
        ctx.stroke(); ctx.globalAlpha = 1; return;
      }
      const up = (0.44 + 0.11 * burn + 0.05 * streak) * (1 + 0.14 * kick) * k, wind = st.weather === "wind" ? 9 : 0;
      const tongue = (dx, height, wide, color, phase) => {
        const f = reduced ? 1 : 0.9 + 0.1 * Math.sin(t * 9 + phase) + 0.05 * Math.sin(t * 13.7 + phase * 2), sway = reduced ? wind : Math.sin(t * 3.1 + phase) * 3 + Math.sin(t * 5.3 + phase) * 1.5 + wind;
        const hh = height * up * f, ww = wide * up, bx = x + dx * up;
        ctx.fillStyle = color; ctx.beginPath();
        ctx.moveTo(bx - ww, y + 6 * k);
        ctx.bezierCurveTo(bx - ww * 1.3, y - hh * 0.38, bx - ww * 0.15 + sway, y - hh * 0.55, bx + sway * 1.7, y - hh);
        ctx.bezierCurveTo(bx + ww * 0.4 + sway, y - hh * 0.55, bx + ww * 1.3, y - hh * 0.38, bx + ww, y + 6 * k);
        ctx.closePath(); ctx.fill();
      };
      const outer = low ? P.red : P.orange;
      tongue(-14, 48, 13, outer, 1); tongue(15, 44, 12, outer, 3); tongue(0, 76, 19, outer, 0);
      if (streak > 1) { tongue(-8, 60, 9, outer, 5); tongue(9, 64, 9, outer, 6); }
      tongue(-5, 42, 9, low ? P.orange : P.gold, 2); tongue(6, 50, 11, low ? P.orange : P.gold, 4);
      if (!low) tongue(0, 26 + streak * 5, 6.5, P.pale, 4.5);
      /* Embers: the more the higher it burns. */
      if (!reduced && Math.random() < (0.05 + 0.035 * burn + 0.09 * streak)) emit(x + (Math.random() - 0.5) * 22 * k, y - 30 * up, 1, low ? 2 : streak ? 1 : 0, 1, 1);
    }
    function keeper(st, target) {
      const mood = st.phase === "dawn" ? "proud" : st.phase === "out" ? "tired" : st.logs <= 1 || shake > 0.2 ? "surprised" : "calm";
      const img = faces[mood] || faces.calm;
      if (reduced || !img || !img.complete || !img.naturalWidth || h < 230) return;
      const tall = 62 * k, wide = tall * (img.naturalWidth / img.naturalHeight), x = cx - (st.logs <= 1 ? 70 : 82) * k, y = cy + 32 * k;
      const to = target ? clamp((place(target).x - x) / w * 0.6, -0.16, 0.16) : 0;
      lean += (to - lean) * 0.12;
      shadow(x, y - 14 * k, 26 * k, 9 * k, 0.5);
      ctx.save(); ctx.translate(x, y - hop * 7 * k); ctx.rotate(lean + nod * 0.05); ctx.scale(1, 1 - nod * 0.025);
      ctx.drawImage(img, -wide / 2, -tall, wide, tall); ctx.restore();
    }
    function rounded(x, y, bw, bh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + bw, y, x + bw, y + bh, r); ctx.arcTo(x + bw, y + bh, x, y + bh, r); ctx.arcTo(x, y + bh, x, y, r); ctx.arcTo(x, y, x + bw, y, r); ctx.closePath(); }
    function mark(seat, x, y, r) {
      ctx.fillStyle = P[SEAT[seat % 4]]; ctx.beginPath();
      if (seat % 4 === 0) ctx.arc(x, y, r, 0, TAU);
      else if (seat % 4 === 1) ctx.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
      else if (seat % 4 === 2) { ctx.moveTo(x, y - r * 1.1); ctx.lineTo(x + r * 1.1, y + r * 0.9); ctx.lineTo(x - r * 1.1, y + r * 0.9); ctx.closePath(); }
      else { ctx.moveTo(x, y - r * 1.2); ctx.lineTo(x + r * 1.2, y); ctx.lineTo(x, y + r * 1.2); ctx.lineTo(x - r * 1.2, y); ctx.closePath(); }
      ctx.fill();
    }
    /* The words, each on the outer side of its creature, clear of the
       fire and of one another. On the site these are text laid over the
       canvas, as they are now; here they are drawn, so a still is one
       picture. */
    function plates(st) {
      const fs = Math.round(20 * (opts.plateScale || 1)), ph = fs * 1.4 + 2, list = [];
      ctx.font = `${fs}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; ctx.textBaseline = "middle";
      for (const c of st.creatures) {
        if (c.kind === "gnats") {
          gnatPlaces(c).forEach(([gx, gy], i) => {
            ctx.fillStyle = plate.bg; ctx.beginPath(); ctx.arc(gx, gy, fs * 0.66, 0, TAU); ctx.fill();
            ctx.strokeStyle = P.teal; ctx.lineWidth = 1.2; ctx.stroke();
            ctx.fillStyle = plate.fg; ctx.textAlign = "center"; ctx.fillText(c.gnats[i], gx, gy + 1);
          });
          continue;
        }
        if (c.p > 1.0 || !c.text) continue;
        const { x, y } = place(c), [over, under] = ROOM[c.kind], size = (SIZE[c.kind] || 1) * k, pw = ctx.measureText(c.text).width + 16 + (c.seat != null ? fs * 0.9 : 0);
        const above = y - over * size - ph / 2 - 3, below = y + under * size + ph / 2 + 3;
        const up = (y < cy && above >= ph / 2 + 4) || below > h - ph / 2 - 4;
        list.push({ c, w: pw, h: ph, x, y: up ? above : below });
      }
      const f = { x: cx, y: cy - 18 * k, w: 100 * k, h: 116 * k, fixed: true };
      const keep = (q) => { q.x = clamp(q.x, q.w / 2 + 4, w - q.w / 2 - 4); q.y = clamp(q.y, q.h / 2 + 4, h - q.h / 2 - 4); };
      list.forEach(keep);
      for (let n = 0; n < 10; n++) {
        let moved = false; const all = [f, ...list];
        for (let i = 0; i < all.length; i++) for (let j = Math.max(1, i + 1); j < all.length; j++) {
          const a = all[i], b = all[j], ox = (a.w + b.w) / 2 + 4 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 3 - Math.abs(a.y - b.y);
          if (ox <= 0 || oy <= 0) continue;
          moved = true;
          const flat = oy <= ox, dd = flat ? oy : ox, sign = flat ? (b.y >= a.y ? 1 : -1) : (b.x >= a.x ? 1 : -1), half = a.fixed ? 1 : 0.5;
          if (flat) { b.y += sign * dd * half; if (!a.fixed) a.y -= sign * dd * half; } else { b.x += sign * dd * half; if (!a.fixed) a.x -= sign * dd * half; }
          keep(b); if (!a.fixed) keep(a);
        }
        if (!moved) break;
      }
      for (const q of list) {
        const c = q.c, gl = c._px == null || st.still ? 1 : 0.3;
        c._px = c._px == null ? q.x : c._px + (q.x - c._px) * gl; c._py = c._py == null ? q.y : c._py + (q.y - c._py) * gl;
        const jolt = c.missT && !reduced ? Math.sin((t - c.missT) * 60) * clamp(1 - (t - c.missT) / 0.22) * 4 : 0;
        const x0 = c._px - q.w / 2 + jolt, y0 = c._py - q.h / 2, far = c.p > st.light + 0.02 && !c.target, others = c.seat != null && c.seat !== 0;
        ctx.globalAlpha = (far ? 0.86 : 1) * (c.dim ? 0.5 : 1) * clamp((1.0 - c.p) / 0.05);
        rounded(x0, y0, q.w, q.h, 5); ctx.fillStyle = plate.bg; ctx.fill();
        ctx.lineWidth = c.target ? 2.5 : 1; ctx.strokeStyle = c.target ? P.gold : c.kind === "firefly" ? P.gold : "rgba(241,234,216,.45)";
        if (c.kind === "firefly" && !c.target) ctx.setLineDash([4, 3]);
        ctx.stroke(); ctx.setLineDash([]);
        let tx = x0 + 8;
        if (c.seat != null) { mark(c.seat, tx + fs * 0.3, y0 + q.h / 2, fs * 0.28); tx += fs * 0.9; }
        const done = c.text.slice(0, c.done), dw = ctx.measureText(done).width;
        ctx.textAlign = "left"; ctx.fillStyle = plate.dim; ctx.fillText(done, tx, y0 + q.h / 2 + 1);
        if (done) { ctx.fillRect(tx, y0 + q.h - 5, dw, 2); }
        ctx.fillStyle = others ? plate.dim : plate.fg; ctx.fillText(c.text.slice(c.done), tx + dw, y0 + q.h / 2 + 1);
        ctx.globalAlpha = 1;
      }
    }

    function draw(st) {
      if (!w) return;
      if (!layers || bakedLight !== st.light) bake(st.light);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      const dawnK = st.phase === "dawn" ? 1 : clamp(st.dawn || 0), low = st.logs <= 1 && st.phase !== "dawn", lit = burn > 0.05;
      ctx.fillStyle = mix(P.wood, P.dawn, dawnK); ctx.fillRect(0, 0, w, h);
      /* The light: flat pools, the inner ones gone when the fire is low.
         It breathes slowly then, about once in two seconds, and never
         flashes. */
      const flick = reduced ? 1 : 1 + Math.sin(t * 7.3) * 0.006 + Math.sin(t * 3.1) * 0.01, ring = (0.13 + 0.87 * st.light) * flick;
      const sx = reduced ? 0 : Math.sin(t * 38) * shake * 4 * k;
      const breathe = low && !reduced ? 0.75 + 0.25 * Math.sin(t * 3.1) : 1;
      const warm = low ? P.red : P.orange;
      if (lit) for (const [r, color, a] of [[1, mix(P.wood, P.glow, 0.8), 1], [0.74, P.glow, 1], [0.46, mix(P.glow, warm, 0.13), low ? 0.5 * breathe : 1], [0.24, mix(P.glow, warm, 0.26), low ? 0 : 1], [0.11, mix(P.glow, warm, 0.4), low ? 0 : 1]]) {
        if (!a) continue;
        ctx.globalAlpha = a; ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(cx + sx, cy, rx * ring * r, ry * ring * r, 0, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(layers.gd, 0, 0, w, h);
      if (lit) { ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx * ring, ry * ring, 0, 0, TAU); ctx.clip(); ctx.globalAlpha = low ? 0.45 : 1; ctx.drawImage(layers.gl, 0, 0, w, h); ctx.restore(); }
      /* The sides of a shared fire. */
      if (st.arcs) st.arcs.forEach(([from, to], seat) => {
        ctx.strokeStyle = P[SEAT[seat % 4]]; ctx.lineWidth = 3 * k; ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx * ring * 1.035, ry * ring * 1.035, 0, from + 0.05, to - 0.05); ctx.stroke();
        ctx.globalAlpha = 0.28; ctx.lineWidth = 1.2; ctx.setLineDash([3 * k, 7 * k]);
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(from) * rx * ring, cy + Math.sin(from) * ry * ring); ctx.lineTo(cx + Math.cos(from) * rx * 1.2, cy + Math.sin(from) * ry * 1.2); ctx.stroke(); ctx.setLineDash([]);
        const m = (from + to) / 2; ctx.globalAlpha = 1; mark(seat, cx + Math.cos(m) * 64 * k, cy + 10 * k + Math.sin(m) * 34 * k, 6 * k);
      });
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * ring, ry * ring, 0, 0, TAU);
      ctx.setLineDash([5 * k, 9 * k]); ctx.lineWidth = 1.6; ctx.strokeStyle = P.gold; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      if (flareK > 0) { const p = 1 - flareK; ctx.beginPath(); ctx.ellipse(cx, cy, rx * ring * (reduced ? 1 : p) * 1.2, ry * ring * (reduced ? 1 : p) * 1.2, 0, 0, TAU); ctx.lineWidth = 7 * k; ctx.strokeStyle = P.gold; ctx.globalAlpha = flareK; ctx.stroke(); ctx.globalAlpha = 1; }
      /* Shadows fall away from the fire. */
      if (lit) for (const c of st.creatures) { if (c.kind === "gnats" || c.kind === "firefly" || c.p > st.light + 0.04) continue; const q = place(c); shadow(q.x, q.y, (18 + 30 * c.p) * k * (c.kind === "elder" ? 1.6 : 1), (c.kind === "elder" ? 13 : 8) * k, low ? 0.3 : 0.55); }
      /* Fog lies outside the ring. */
      if (st.weather === "fog") for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + 0.4, d = reduced ? 0 : Math.sin(t * 0.13 + i) * 26 * k;
        ctx.globalAlpha = 0.13; ctx.fillStyle = P.pale; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * rx * 0.86 + d, cy + Math.sin(a) * ry * 0.86, rx * 0.34, ry * 0.13, 0, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(layers.td, 0, 0, w, h);
      if (lit) { ctx.globalAlpha = (low ? 0.35 : 0.92) * (reduced ? 1 : 0.94 + 0.06 * Math.sin(t * 7.3)); ctx.drawImage(layers.tl, 0, 0, w, h); ctx.globalAlpha = 1; }
      const order = st.creatures.slice().sort((m, n) => Math.sin(m.at) * m.p - Math.sin(n.at) * n.p);
      let target = null;
      for (const c of order) { if (c.target) target = c; creature(c, st); }
      for (let i = fleeing.length - 1; i >= 0; i--) {
        const f = fleeing[i], age = t - f.t0;
        if (age < 0) continue;
        if (age > 0.5) { fleeing.splice(i, 1); continue; }
        f.c.p = f.p0 + (reduced ? 0 : age * 1.1); creature(f.c, st, 1 - age / 0.5, !reduced);
      }
      keeper(st, target);
      fire(st);
      /* A spark on its way: it arcs, and leaves a short tail. */
      for (let i = throws.length - 1; i >= 0; i--) {
        const q = throws[i], p = (t - q.t0) / q.ms;
        if (p < 0) continue;
        if (p >= 1) { emit(q.x, q.y, q.n, q.hue); throws.splice(i, 1); continue; }
        const [fx, fy] = fireAt(), at = (u) => { const mx = (fx + q.x) / 2, my = Math.min(fy, q.y) - 46 * k; return [(1 - u) * (1 - u) * fx + 2 * u * (1 - u) * mx + u * u * q.x, (1 - u) * (1 - u) * fy + 2 * u * (1 - u) * my + u * u * q.y]; };
        ctx.strokeStyle = q.small ? P.orange : P.gold; ctx.lineWidth = (q.small ? 2 : 3.4) * k; ctx.lineCap = "round"; ctx.beginPath();
        for (let u = Math.max(0, p - 0.3); u <= p; u += 0.06) { const [ax, ay] = at(u); u === Math.max(0, p - 0.3) ? ctx.moveTo(ax, ay) : ctx.lineTo(ax, ay); }
        const [hx, hy] = at(p); ctx.lineTo(hx, hy); ctx.stroke();
      }
      const hues = [P.orange, P.gold, P.red, P.teal, P.pale];
      hues.forEach((color, hue) => {
        ctx.strokeStyle = color; ctx.lineWidth = 2.4 * k; ctx.beginPath();
        for (let i = 0; i < N; i++) if (LEFT[i] > 0 && HUE[i] === hue) { ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i] - VX[i] * 0.035, Y[i] - VY[i] * (KIND[i] ? 0.06 : 0.035)); }
        ctx.globalAlpha = 0.9; ctx.stroke();
      });
      ctx.globalAlpha = 1;
      /* Wind: leaves cross low and slowly. */
      if (st.weather === "wind") { ctx.strokeStyle = mix(P.glow, P.gold, 0.5); ctx.lineWidth = 2 * k; ctx.beginPath(); for (let i = 0; i < 16; i++) { const u = ((reduced ? 0.3 : t * 0.16) + i * 0.137) % 1, y0 = ((i * 97) % 100) / 100 * h; const x0 = u * (w + 80) - 40; ctx.moveTo(x0, y0 + Math.sin(u * 9 + i) * 12); ctx.lineTo(x0 + 9 * k, y0 + Math.sin(u * 9 + i) * 12 - 3 * k); } ctx.globalAlpha = 0.7; ctx.stroke(); ctx.globalAlpha = 1; }
      /* Dawn comes from the right: the far trees pale, and birds cross. */
      if (dawnK > 0) {
        const g = ctx.createLinearGradient(w, 0, w * 0.2, 0);
        g.addColorStop(0, "rgba(241,234,216,.2)"); g.addColorStop(1, "rgba(241,234,216,0)");
        ctx.globalAlpha = dawnK; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        if (st.phase === "dawn") { ctx.strokeStyle = P.pale; ctx.lineWidth = 1.8 * k; ctx.beginPath(); for (let i = 0; i < 5; i++) { const u = ((reduced ? 0.4 : t * 0.05) + i * 0.06) % 1, bx = w * (1 - u) + i * 20 * k, by = h * 0.14 + i * 13 * k + Math.sin(u * 20 + i) * 5, fl = reduced ? 3 : Math.sin(t * 9 + i) * 4; ctx.moveTo(bx - 7 * k, by - fl * k); ctx.lineTo(bx, by); ctx.lineTo(bx + 7 * k, by - fl * k); } ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
      plates(st);
    }
    function step(dt, st) {
      t += dt;
      burn += ((st.phase === "out" ? 0 : st.logs) - burn) * Math.min(1, dt * 4);
      kick = Math.max(0, kick - dt * 5); shake = Math.max(0, shake - dt * 2.5); flareK = Math.max(0, flareK - dt * 1.9); nod = Math.max(0, nod - dt * 9); hop = Math.max(0, hop - dt * 4);
      for (let i = 0; i < N; i++) if (LEFT[i] > 0) {
        LEFT[i] -= dt;
        if (KIND[i]) { VX[i] += Math.sin(t * 4 + i) * 30 * k * dt + (st.weather === "wind" ? 40 * k * dt : 0); X[i] += VX[i] * dt; Y[i] += VY[i] * dt; }
        else { const d = Math.exp(-3 * dt); VX[i] *= d; VY[i] = VY[i] * d + 60 * k * dt; X[i] += VX[i] * dt; Y[i] += VY[i] * dt; }
      }
    }
    return {
      resize, draw, step, place, gnatPlaces,
      set(o) { if (o.palette) { P = PALETTES[o.palette]; layers = null; } if (o.reduced != null) reduced = o.reduced; if (o.plate) plate = o.plate; },
      /* What happened, told by the game. */
      key(c) { nod = 1; if (c && !reduced) { c.hitT = t; const q = place(c); throws.push({ x: q.x, y: q.y, t0: t, ms: 0.1, n: 2, hue: 0, small: true }); } },
      miss(c) { if (c) c.missT = t; if (!reduced) { const [x, y] = fireAt(); emit(x, y - 20 * k, 4, 4, 0.35); } },
      scatter(c, late = 0) { const q = place(c); kick = 1; hop = 1; throws.push({ x: q.x, y: q.y, t0: t + late, ms: 0.14, n: c.kind === "elder" ? 40 : 12, hue: c.kind === "firefly" ? 1 : 1 }); if (c.kind !== "gnats") fleeing.push({ c: { ...c, target: false }, p0: c.p, t0: t + late + 0.12 }); },
      pop(x, y) { emit(x, y, 5, 3, 0.6); },
      lost() { shake = 1; const [x, y] = fireAt(); emit(x, y, 26, 2, 1.5); },
      flare() { flareK = 1; kick = 1; },
      get size() { return k; }, get time() { return t; }, set time(v) { t = v; },
    };
  }
  window.KTF = Object.assign(window.KTF || {}, { createScene, PALETTES, ROOM });
})();
