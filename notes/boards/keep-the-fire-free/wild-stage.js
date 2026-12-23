/* Keep the Fire with the rules put aside: the playable stage and the
   gallery. A sketch, kept out of the build. The stage's rules are a short
   loop made for looking: three waves, the Elder in the third, dawn, and
   round again, with every creature of the table met along the way. */
(function () {
  const K = window.KTF2, S = window.KTF2S, { BEASTS, ORDER, ROOM, mix, clamp, NIGHT, MOON, WARM, GOLD, PALE, SPARK, DUST } = K;
  const TAU = Math.PI * 2, R = Math.random, pickOf = (a) => a[Math.floor(R() * a.length)];
  const WORDS = ("ash oak elm fir dew fog log moss fern pine bark root leaf wind rain star moon path hill pond reed twig seed nest wing glow dusk cold warm dark mist calm wild deer hare wren lark song hush turn keep hold burn coal heat damp soft slow east west tall deep near sky sun ice mud bud bee ant web den dry wet low hum " +
    "ember flame smoke spark cedar birch maple alder hazel thorn brook creek ridge stone shade night light frost cloud quiet still watch guard tinder kindle hollow meadow forest branch timber shadow winter autumn spring summer lantern thicket bramble feather whisper evening morning horizon journey shelter blanket crackle glimmer flicker " +
    "campfire moonlight starlight woodsmoke firewood clearing evergreen mountain midnight twilight footpath hillside riverbank waterfall wilderness stillness nightfall daybreak kindling woodland treeline overnight firelight snowdrift " +
    "undergrowth candlelight thunderstorm wintergreen mountainside constellation neighborhood watercourse").split(" ");
  const LISTS = {
    common: { name: "Common words", words: WORDS },
    home: { name: "The home row", words: "sad lad lass ask add all dad fad gas had has jag sag lag flag flak dash gash hash lash slash flash flask glass salad salsa shall alfalfa half hall fall gall saga sash adds asks alas flags halls falls".split(" ") },
    code: { name: "Code", words: "let var const null true false void this new case else for while break return async await yield import export class static throw catch final switch string number object symbol module typeof delete default extends function continue debugger interface protected instanceof implements undefined constructor".split(" ") },
    long: { name: "Long words", words: WORDS.filter((x) => x.length >= 7) },
  };
  /* The fires. Each has a fuel that colors it, one thing it does, and one
     thing it costs, so that none is always best. */
  const FIRES = {
    hearth: { name: "Hearth", cols: ["#e8502a", "#ff9838", "#ffd27a", "#fff3c4"], glow: "255,176,90", mid: "190,104,44", says: "Oak. Nothing added and nothing taken away." },
    leap: { name: "Leaping flame", cols: ["#1f8a5a", "#4fd08a", "#c8f5a0", "#f4ffe0"], glow: "130,225,150", mid: "50,130,84", says: "Green, from copper. A clean word leaps on and types two letters of the nearest creature. A wrong key narrows the ring for three seconds." },
    blue: { name: "Cold flame", cols: ["#2a56c8", "#4f9be8", "#a8dcff", "#f0fbff"], glow: "130,180,255", mid: "50,90,170", says: "Blue, from driftwood. Each key slows what it strikes. The ring is smaller." },
    forge: { name: "Forge", cols: ["#c8321f", "#ff6a3a", "#ffe0b0", "#ffffff"], glow: "255,150,120", mid: "200,80,50", says: "White, from charcoal. Each word done drives back everything in the ring. What is still in the dark comes faster." },
  };
  /* A scene is one definition: its sky, its ground, what grows and lies
     on it, where creatures may come from, its weather and who lives
     there. plans/keep-the-fire.md, part three, has the whole schema. */
  const SCENES = {
    clearing: { name: "The clearing", sky: ["#0a1020", "#0f1a1c"], dark: "#0c1a18", tufts: ["#6f9a52", "#a88a4a"], stone: "#8d8474", tree: "pine", treeFill: "#07120f", paths: [[0, TAU]], weather: "motes", deck: ["moth", "moth", "beetle", "beetle", "owl", "fox", "hedgehog", "boar", "luna", "firefly", "scarab", "wolf"], great: "elder" },
    river: { name: "The river", sky: ["#07131f", "#0b1d24"], dark: "#0a1c1e", tufts: ["#5fa06a", "#8fae6a"], stone: "#7f8f90", tree: "willow", treeFill: "#081612", paths: [[0, TAU]], water: [0.25, 1.35], weather: "mist", deck: ["moth", "toad", "frog", "frog", "snail", "pondsnail", "luna", "hornet", "firefly", "bat", "fox", "beetle"], great: "elder" },
    snow: { name: "The snow", sky: ["#111a28", "#1b2632"], dark: "#2a3642", ground: "#1e2a36", tufts: ["#c9d6de", "#9fb0ba"], stone: "#b9c6ce", tree: "birch", treeFill: "#0e151c", paths: [[Math.PI * 0.9, Math.PI * 2.1]], weather: "snow", deck: ["stoat", "stoat", "wolf", "barnowl", "crow", "porcupine", "boar", "moth", "owl", "hedgehog", "bat"], great: "elder" },
  };
  const TRAIL = { plain: "#ffd27a", scout: "#e0584a", finch: "#3fb5b0", otter: "#a57be0", marten: "#e0b040" };
  const ELDERS = ["bark over bone", "cold moss rising", "pines bow down", "old wood remembers", "quiet heavy steps"];

  /* A throw on its way. It arcs, or as a bolt goes straight, and `then`
     happens where it lands. `st`: { kind: ember | brand | gold | bolt,
     color, trail, r }. */
  function lob(arcs, t, fx, fy, x, y, ms, then, small, st) { arcs.push({ fx, fy, x, y, t0: t, ms, then, small, st: st || { kind: small ? "ember" : "brand", color: small ? WARM : GOLD, trail: small ? WARM : GOLD, r: small ? 2 : 3 } }); }
  function drawArcs(g, arcs, t, k, F) {
    for (let i = arcs.length - 1; i >= 0; i--) {
      const q = arcs[i], p = (t - q.t0) / q.ms, st = q.st, bolt = st.kind === "bolt";
      if (p < 0) continue;
      if (p >= 1) { arcs.splice(i, 1); q.then && q.then(); continue; }
      const at = (u) => { if (bolt) return [q.fx + (q.x - q.fx) * u, q.fy + (q.y - q.fy) * u]; const mx = (q.fx + q.x) / 2, my = Math.min(q.fy, q.y) - 46 * k; return [(1 - u) * (1 - u) * q.fx + 2 * u * (1 - u) * mx + u * u * q.x, (1 - u) * (1 - u) * q.fy + 2 * u * (1 - u) * my + u * u * q.y]; };
      const [ax, ay] = at(p), big = st.kind !== "ember", r = st.r * (big ? 1.5 : 1.25) * k;
      /* It lights the ground it passes over. */
      g.globalCompositeOperation = "lighter"; const lg = g.createRadialGradient(ax, ay + 16 * k, 0, ax, ay + 16 * k, (big ? 46 : 26) * k); lg.addColorStop(0, "rgba(255,170,90,.22)"); lg.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = lg; g.beginPath(); g.ellipse(ax, ay + 16 * k, (big ? 46 : 26) * k, (big ? 20 : 11) * k, 0, 0, TAU); g.fill();
      /* A tail of sparks, shed as it goes. */
      if (F) for (let n = big ? 2 : 1; n > 0; n--) F.add({ x: ax + (R() - 0.5) * 4 * k, y: ay + (R() - 0.5) * 4 * k, vx: (R() - 0.5) * 30, vy: 10 + R() * 30, g: 90, drag: 1.5, shape: "dot", color: R() < 0.4 ? st.trail : st.color, size: 0.9 + R() * (big ? 1.4 : 0.8), life: 0.22 + R() * 0.22 });
      if (bolt) { const [bx, by] = at(Math.max(0, p - 0.45)); g.strokeStyle = st.color; g.lineWidth = r * 1.2; g.lineCap = "round"; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(bx, by); g.lineTo(ax, ay); g.stroke(); g.globalAlpha = 1; }
      /* The body: a coal with a hot heart and a glow round it. */
      const gl = g.createRadialGradient(ax, ay, 0, ax, ay, r * 3.2); gl.addColorStop(0, "rgba(255,230,170,.75)"); gl.addColorStop(0.35, "rgba(255,150,70,.4)"); gl.addColorStop(1, "rgba(255,150,70,0)"); g.fillStyle = gl; g.beginPath(); g.arc(ax, ay, r * 3.2, 0, TAU); g.fill();
      g.globalCompositeOperation = "source-over";
      if (big) {
        /* A brand: a burning stick, turning end over end. */
        g.save(); g.translate(ax, ay); g.rotate(t * 24 + q.t0); g.lineCap = "round"; g.strokeStyle = "#3a2414"; g.lineWidth = 4.2 * k; g.beginPath(); g.moveTo(-9 * k, 0); g.lineTo(6 * k, 0); g.stroke();
        g.fillStyle = st.color; g.beginPath(); g.ellipse(8 * k, 0, 6.5 * k, 4.6 * k, 0, 0, TAU); g.fill(); g.fillStyle = "#fff3c4"; g.beginPath(); g.ellipse(8.5 * k, 0, 3 * k, 2 * k, 0, 0, TAU); g.fill(); g.restore();
        if (st.kind === "gold") { g.strokeStyle = GOLD; g.lineWidth = 1.6 * k; g.globalAlpha = 0.9; g.beginPath(); g.arc(ax, ay, 12 * k, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      } else { g.fillStyle = st.color; g.beginPath(); g.arc(ax, ay, r, 0, TAU); g.fill(); g.fillStyle = "#fff3c4"; g.beginPath(); g.arc(ax - r * 0.2, ay - r * 0.2, r * 0.45, 0, TAU); g.fill(); }
    }
  }
  /* Mist: soft layers that drift and let the light through. */
  function mist(g, t, w, h, cx, cy, rx, ry, still) {
    g.globalCompositeOperation = "screen";
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + layer * 0.7, drift = still ? 0 : t * (0.012 + layer * 0.007) * (layer % 2 ? -1 : 1), rr = 0.72 + layer * 0.16;
      const x = cx + Math.cos(a + drift) * rx * rr, y = cy + Math.sin(a + drift) * ry * rr, wide = rx * (0.5 - layer * 0.08), tall = ry * (0.16 + layer * 0.03);
      g.save(); g.translate(x, y); g.scale(1, tall / wide); const gr = g.createRadialGradient(0, 0, 0, 0, 0, wide); gr.addColorStop(0, `rgba(190,215,225,${0.11 - layer * 0.02})`); gr.addColorStop(0.6, "rgba(190,215,225,.04)"); gr.addColorStop(1, "rgba(190,215,225,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, wide, 0, TAU); g.fill(); g.restore();
    }
    g.globalCompositeOperation = "source-over";
  }
  function flames(g, x, y, k, t, burn, streak, low, still, cols = FIRES.hearth.cols) {
    const up = (0.44 + 0.11 * burn + 0.05 * streak) * k;
    const tongue = (dx, height, wide, color, phase) => {
      const f = still ? 1 : 0.9 + 0.1 * Math.sin(t * 9 + phase) + 0.05 * Math.sin(t * 13.7 + phase * 2), sway = still ? 0 : Math.sin(t * 3.1 + phase) * 3 + Math.sin(t * 5.3 + phase) * 1.5;
      const hh = height * up * f, ww = wide * up, bx = x + dx * up;
      g.fillStyle = color; g.beginPath(); g.moveTo(bx - ww, y + 6 * k);
      g.bezierCurveTo(bx - ww * 1.3, y - hh * 0.38, bx - ww * 0.15 + sway, y - hh * 0.55, bx + sway * 1.7, y - hh);
      g.bezierCurveTo(bx + ww * 0.4 + sway, y - hh * 0.55, bx + ww * 1.3, y - hh * 0.38, bx + ww, y + 6 * k); g.closePath(); g.fill();
    };
    const c1 = low ? mix(cols[0], "#200808", 0.3) : cols[0], c2 = low ? cols[0] : cols[1], c3 = low ? cols[1] : cols[2];
    tongue(-14, 48, 13, c1, 1); tongue(15, 44, 12, c1, 3); tongue(0, 78, 19, c1, 0);
    if (streak > 1) { tongue(-9, 62, 9, c1, 5); tongue(10, 66, 9, c1, 6); }
    tongue(-5, 44, 10, c2, 2); tongue(6, 52, 11, c2, 4); tongue(0, 34, 8, c3, 4.5); if (!low) tongue(0, 18 + streak * 4, 4.5, cols[3], 2.5);
  }

  /* ================= the playable stage ================= */
  function startStage(root) {
    const $ = (q) => root.querySelector(q), canvas = $("canvas"), g = canvas.getContext("2d"), input = $("[data-play='line']"), titleEl = $("[data-play='title']");
    const hud = (k, v) => { const e = $(`[data-hud='${k}']`); if (e && e.textContent !== v) e.textContent = v; };
    let still = matchMedia("(prefers-reduced-motion: reduce)").matches, auto = false, begun = false, night = 1, pace = 50, plate = { bg: "#111", fg: "#f2f2f0", dim: "#bdbdb9" };
    let fire = "hearth", scene = "clearing", list = "common", narrowT = 0, mateAt = null, mateIn = 1, frogT = 2;
    const SC = () => SCENES[scene], FI = () => FIRES[fire], fam = (c) => K.famOf(c.kind), roomOf = (kind) => ROOM[K.famOf(kind)];
    let w = 0, h = 0, k = 1, cx = 0, cy = 0, rx = 0, ry = 0, t = 0, layers = null, narrow = false;
    const F = K.makeFx(), arcs = [], exits = [], cam = { z: 1, x: 0, y: 0, punch: 0, shake: 0 };
    const s = { logs: 5, score: 0, combo: 0, light: 0.46, creatures: [], phase: "wave", wave: 1, waveT: 0, glow: 0, chain: 0, lastBeat: -9, lastAt: null };
    let target = null, id = 0, credit = 4, wait = 0, elderDue = false, titleLeft = 0, slipped = false, deck = [], burn = 5, kick = 0, nod = 0, hop = 0, typeIn = 0.8, look = 0, crackle = 2, toadT = 4;
    /* The keepers: each a person's own picture with what it wears, lit by
       the fire. Loaded before the first wave and never while a key waits. */
    const keepers = {}; let lean = 0, who = "plain", mate = "";
    for (const [pid, fig] of Object.entries(window.KTF_FIGURES || {})) {
      keepers[pid] = { name: fig.name, box: fig.box, whole: fig.who === "gorilla", moods: {} };
      for (const [mood, svg] of Object.entries(fig.faces)) { const img = new Image(); img.onload = () => { const c2 = document.createElement("canvas"), sc = 1.5; c2.width = fig.box[2] * sc; c2.height = fig.box[3] * sc; const x = c2.getContext("2d"); x.drawImage(img, 0, 0, c2.width, c2.height); x.globalCompositeOperation = "source-atop"; const gr = x.createLinearGradient(c2.width, 0, c2.width * 0.35, 0); gr.addColorStop(0, "rgba(255,150,60,.42)"); gr.addColorStop(1, "rgba(255,150,60,0)"); x.fillStyle = gr; x.fillRect(0, 0, c2.width, c2.height); keepers[pid].moods[mood] = c2; }; img.src = "data:image/svg+xml," + encodeURIComponent(svg); }
    }
    const title = (text, ms = 2000) => { titleEl.textContent = text; titleEl.classList.add("is-on"); titleLeft = ms; };
    const place = (c) => { const r = 0.13 + 0.87 * clamp(c.p, 0, 1.08); return { x: cx + Math.cos(c.at) * rx * r, y: cy + Math.sin(c.at) * ry * r }; };
    const where = (c) => { const q = place(c); return { x: q.x, y: q.y, fx: cx, fy: cy - 14 * k, k, fromX: s.lastAt ? s.lastAt.x : undefined, fromY: s.lastAt ? s.lastAt.y : undefined }; };
    const on = {
      punch: (v) => { if (!still) cam.punch = Math.max(cam.punch, v); }, shake: (v) => { if (!still) cam.shake = Math.max(cam.shake, v); },
      exit: (c, type) => { const q = place(c); exits.push({ c: { ...c, a: { ...c.a }, target: false }, type, t0: t, x: q.x, y: q.y, away: Math.atan2(q.y - cy, q.x - cx), lit: c.p <= s.light ? 1 : 0.2 }); },
    };
    const pan = (c) => Math.cos(c.at) * 0.6 * Math.min(1, c.p + 0.2);
    /* Where a keeper's throwing hand is: mine at the left of the fire, a second person's at the right. */
    /* The keeper's arm. It rests with a brand in the fire, winds back on a
       word's first letter, flicks at each key and throws through on the
       last. `a` is its angle now: 0 points at the fire, less is up and
       back. A throw leaves from the brand's tip, where it is on the key. */
    const arms = { "-1": { a: 0.5, goal: 0.5, ext: 1, back: 0 }, "1": { a: 0.5, goal: 0.5, ext: 1, back: 0 } };
    const armGeo = (side, ang, ext) => {
      /* `dir` is the way to the fire from this keeper. */
      const dir = -side, U = (100 * Math.max(k, 0.9)) / 400, gx = cx + side * (low1 ? 92 : 106) * Math.max(k, 0.8), sx = gx + dir * 6 * U, sy = cy + (bust[side] ? 26 * k - 96 * U : 32 * k - 236 * U), L = 64 * U * ext, el = ang - 0.6;
      const ex = sx + dir * Math.cos(el) * L, ey = sy + Math.sin(el) * L, hx = ex + dir * Math.cos(ang + 0.3) * L, hy = ey + Math.sin(ang + 0.3) * L, tx = hx + dir * Math.cos(ang + 0.1) * 50 * U, ty = hy + Math.sin(ang + 0.1) * 50 * U;
      return { sx, sy, ex, ey, hx, hy, tx, ty, U };
    };
    let low1 = false; const bust = { "-1": false, "1": false };
    const hand = (side) => { const A = arms[side], G = armGeo(side, A.a, A.ext); return { x: G.tx, y: G.ty }; };
    const armDo = (side, what) => { const A = arms[side]; if (what === "take") { A.goal = -2.1; A.back = 1; } else if (what === "key") { A.a = -0.55; A.goal = -2.0; A.ext = 1.12; A.back = 1; } else if (what === "last") { A.a = -0.1; A.goal = 0.2; A.ext = 1.3; A.back = 0.35; } else { A.goal = 0.5; A.back = 0; } };
    const does = (what, c, n = 0) => { K.moment(F, what, c, where(c), on); S.play(c.kind, what, { n, pan: pan(c) }); };

    function resize() {
      const r = canvas.getBoundingClientRect(); if (!r.width) return;
      w = r.width; h = r.height; narrow = w < 560; const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); g._dpr = dpr;
      k = clamp(Math.min(w / 900, h / 560) * 1.1, 0.62, 1.35); cx = w / 2; cy = h * 0.52; rx = w / 2 - 34 * k; ry = Math.min(h * 0.46, h / 2 - 22 * k); layers = null;
      const cs = getComputedStyle(root); plate = { bg: cs.getPropertyValue("--bg-0").trim() || "#111", fg: cs.getPropertyValue("--fg-0").trim() || "#eee", dim: cs.getPropertyValue("--fg-2").trim() || "#bbb" };
    }
    /* The wood, painted once for each size and scene: far trees, the
       ground in the dark and as the fire shows it, and the near trees in
       the dark and with the fire on them. It is composed, not scattered:
       a trodden ring, a camp, a path the creatures come by, large shapes
       and few small ones, and trees at three depths. */
    function bake() {
      const dpr = g._dpr, make = () => { const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height; const x = c.getContext("2d"); x.scale(dpr, dpr); x.lineCap = "round"; x.lineJoin = "round"; return [c, x]; };
      const [far, fa] = make(), [gd, a] = make(), [gl, b] = make(), [td, c] = make(), [tl, d] = make();
      let seed = 8123 + scene.length * 977; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const S0 = SC(), snow = scene === "snow", K2 = Math.max(k, 0.8), both = (fn) => { fn(a, 0); fn(b, 1); };
      const at = (an, r) => [cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r];
      /* Moonlight through gaps in the trees, on the dark ground. */
      for (const [mx, my, mw] of [[0.2, 0.2, 0.16], [0.78, 0.16, 0.12], [0.12, 0.78, 0.13], [0.86, 0.8, 0.15]]) { const gr = a.createRadialGradient(w * mx, h * my, 0, w * mx, h * my, w * mw); gr.addColorStop(0, "rgba(127,163,200,.16)"); gr.addColorStop(1, "rgba(127,163,200,0)"); a.fillStyle = gr; a.save(); a.translate(w * mx, h * my); a.rotate(-0.5); a.scale(1, 0.45); a.translate(-w * mx, -h * my); a.beginPath(); a.arc(w * mx, h * my, w * mw, 0, TAU); a.fill(); a.restore(); }
      /* The path the creatures come by: trodden earth from the trees to the ring. */
      const pa = S0.pathAt ?? 2.5;
      both((x, lit) => { x.strokeStyle = lit ? (snow ? "#9fb0bc" : "#5a4230") : mix(S0.dark, "#000000", 0.3); x.lineWidth = 34 * K2; x.globalAlpha = lit ? 0.7 : 0.6; x.beginPath(); const [x0, y0] = at(pa, 1.5), [x1, y1] = at(pa + 0.25, 0.9), [x2, y2] = at(pa + 0.1, 0.36); x.moveTo(x0, y0); x.quadraticCurveTo(x1, y1, x2, y2); x.stroke(); x.globalAlpha = 1; });
      /* The trodden ring round the fire. */
      both((x, lit) => { x.fillStyle = lit ? (snow ? "#8fa0ac" : "#4a3424") : mix(S0.dark, "#000000", 0.25); x.globalAlpha = lit ? 0.6 : 0.5; x.beginPath(); x.ellipse(cx, cy + 8 * k, rx * 0.2 + 70 * K2, ry * 0.16 + 44 * K2, 0, 0, TAU); x.fill(); x.globalAlpha = 1; });
      if (S0.water) {
        /* The river: water between two banks, with stones in it and reeds along it. */
        const [w0, w1] = S0.water;
        both((x, lit) => {
          x.lineCap = "butt";
          /* It runs off the stage at both ends, and never stops short. */
          const run = (rr) => { x.beginPath(); const [sx0, sy0] = at(w0 - 1.25, rr * 2.4), [ex0, ey0] = at(w1 + 1.25, rr * 2.4); x.moveTo(sx0, sy0); x.ellipse(cx, cy, rx * rr, ry * rr, 0, w0 - 0.5, w1 + 0.5); x.lineTo(ex0, ey0); x.stroke(); };
          x.lineJoin = "round";
          x.strokeStyle = lit ? "#3a2c20" : "#06100e"; x.lineWidth = ry * 0.32; run(0.78);
          x.strokeStyle = lit ? "#2a6480" : "#0b2636"; x.lineWidth = ry * 0.25; run(0.78);
          x.strokeStyle = lit ? "#4f93ae" : "#123a50"; x.lineWidth = ry * 0.1; run(0.8);
          x.lineCap = "round"; x.strokeStyle = lit ? "#a8d6e6" : "#1f4c62"; x.lineWidth = 1.5 * k;
          for (let i = 0; i < 26; i++) { const an = w0 - 0.4 + rand() * (w1 - w0 + 0.8), rr = 0.7 + rand() * 0.17, [px, py] = at(an, rr), len = (8 + rand() * 16) * k; x.beginPath(); x.moveTo(px - len / 2, py); x.quadraticCurveTo(px, py - 2 * k, px + len / 2, py); x.stroke(); }
          for (let i = 0; i < 7; i++) { const [px, py] = at(w0 - 0.3 + rand() * (w1 - w0 + 0.6), 0.72 + rand() * 0.13), z = (5 + rand() * 7) * k; x.fillStyle = lit ? "#9aa6a4" : "#0c1a1c"; x.beginPath(); x.ellipse(px, py, z, z * 0.6, 0, 0, TAU); x.fill(); if (lit) { x.fillStyle = "#56605e"; x.beginPath(); x.ellipse(px + z * 0.2, py + z * 0.25, z * 0.8, z * 0.3, 0, 0, TAU); x.fill(); } }
          for (let i = 0; i < 34; i++) { const an = w0 - 0.45 + rand() * (w1 - w0 + 0.9), inner = rand() < 0.5, [px, py] = at(an, inner ? 0.645 : 0.915), z = (0.8 + rand() * 0.7) * k; x.strokeStyle = lit ? (rand() < 0.5 ? "#7fa860" : "#a8b070") : "#081410"; x.lineWidth = 1.8 * k; x.beginPath(); for (const dx of [-3, 0, 3.5]) { x.moveTo(px + dx * z, py); x.quadraticCurveTo(px + dx * z * 1.4, py - 12 * z, px + dx * z * 2.2, py - (20 + rand() * 8) * z); } x.stroke(); if (rand() < 0.4) { x.fillStyle = lit ? "#6a4a30" : "#081410"; x.beginPath(); x.ellipse(px, py - 22 * z, 1.8 * z, 5 * z, 0, 0, TAU); x.fill(); } }
        });
      }
      /* Large shapes first: rocks, a fallen trunk, roots at the ring's edge. */
      const rock = (x, lit, px, py, z) => { x.fillStyle = lit ? S0.stone : mix(S0.dark, "#000000", 0.35); x.beginPath(); x.moveTo(px - 16 * z, py + 6 * z); x.lineTo(px - 10 * z, py - 7 * z); x.lineTo(px + 4 * z, py - 11 * z); x.lineTo(px + 16 * z, py - 2 * z); x.lineTo(px + 13 * z, py + 7 * z); x.closePath(); x.fill(); if (lit) { x.fillStyle = mix(S0.stone, "#ffffff", 0.25); x.beginPath(); x.moveTo(px - 10 * z, py - 7 * z); x.lineTo(px + 4 * z, py - 11 * z); x.lineTo(px + 2 * z, py - 3 * z); x.lineTo(px - 9 * z, py - 1 * z); x.closePath(); x.fill(); x.fillStyle = mix(S0.stone, "#000000", 0.45); x.beginPath(); x.moveTo(px + 2 * z, py - 3 * z); x.lineTo(px + 16 * z, py - 2 * z); x.lineTo(px + 13 * z, py + 7 * z); x.lineTo(px - 16 * z, py + 6 * z); x.lineTo(px - 9 * z, py - 1 * z); x.closePath(); x.fill(); } if (snow && lit) { x.fillStyle = "#eef3f6"; x.beginPath(); x.ellipse(px - 2 * z, py - 9 * z, 10 * z, 3 * z, -0.2, 0, TAU); x.fill(); } };
      const rocks = []; for (let i = 0; i < 5; i++) rocks.push([...at(0.6 + i * 1.33 + rand() * 0.5, 0.52 + rand() * 0.42), (0.8 + rand() * 0.9) * K2]);
      both((x, lit) => { for (const [px, py, z] of rocks) rock(x, lit, px, py, z); });
      both((x, lit) => { const [px, py] = at(pa + 2.4, 0.86); x.strokeStyle = lit ? "#2a1c12" : mix(S0.dark, "#000000", 0.4); x.lineWidth = 17 * K2; x.beginPath(); x.moveTo(px - 46 * K2, py + 6 * K2); x.lineTo(px + 44 * K2, py - 10 * K2); x.stroke(); if (lit) { x.strokeStyle = snow ? "#dfe7ec" : "#6b4a30"; x.lineWidth = 9 * K2; x.beginPath(); x.moveTo(px - 46 * K2, py + 3 * K2); x.lineTo(px + 44 * K2, py - 13 * K2); x.stroke(); x.fillStyle = "#c9a26a"; x.beginPath(); x.ellipse(px + 45 * K2, py - 10 * K2, 4 * K2, 7.5 * K2, 0, 0, TAU); x.fill(); x.strokeStyle = "#6b4a30"; x.lineWidth = 3 * K2; x.beginPath(); x.moveTo(px - 10 * K2, py - 4 * K2); x.lineTo(px - 18 * K2, py - 20 * K2); x.stroke(); } });
      /* Then the small things, in clumps, and few of them. */
      for (let cl = 0, n = Math.round((w + h) / 95); cl < n; cl++) {
        const an = rand() * TAU, r = 0.36 + rand() * 0.86, kind = rand();
        for (let i = 0, m = 3 + Math.floor(rand() * 4); i < m; i++) {
          const [px, py] = at(an + (rand() - 0.5) * 0.24, r + (rand() - 0.5) * 0.12), z = (0.8 + rand() * 0.6) * k, pick = rand();
          both((x, lit) => {
            if (kind < 0.6) { x.strokeStyle = lit ? (pick < 0.5 ? S0.tufts[0] : S0.tufts[1]) : S0.dark; x.lineWidth = 1.6 * k; x.beginPath(); for (const dx of [-4, 0, 4]) { x.moveTo(px, py); x.quadraticCurveTo(px + dx * z * 0.4, py - 5 * z, px + dx * z, py - (7 + (dx ? 0 : 3)) * z); } x.stroke(); }
            else if (kind < 0.8) { x.fillStyle = lit ? (snow ? "#e8eef2" : pick < 0.5 ? "#c9843c" : "#a8562a") : S0.dark; x.beginPath(); x.ellipse(px, py, 3.2 * z, 1.7 * z, pick * 3, 0, TAU); x.fill(); }
            else { x.fillStyle = lit ? "#d8c9a8" : S0.dark; x.beginPath(); x.arc(px, py - 4 * z, 2.8 * z, Math.PI, 0); x.fill(); x.fillRect(px - 0.8 * z, py - 4 * z, 1.6 * z, 5 * z); if (lit) { x.fillStyle = "#b5543a"; x.beginPath(); x.arc(px, py - 4 * z, 2.8 * z, Math.PI, 0); x.fill(); } }
          });
        }
      }
      if (snow) both((x, lit) => { for (let i = 0; i < 9; i++) { const [px, py] = at(rand() * TAU, 0.45 + rand() * 0.7); x.fillStyle = lit ? "#dfe7ec" : "#33414e"; x.beginPath(); x.ellipse(px, py, (18 + rand() * 20) * k, (5 + rand() * 4) * k, 0, 0, TAU); x.fill(); } });
      /* The camp: a log to sit on, his pack, and a kettle on a stone. */
      both((x, lit) => {
        const L = (px, py, len) => { x.strokeStyle = lit ? "#1c120c" : mix(S0.dark, "#000000", 0.4); x.lineWidth = 14 * K2; x.beginPath(); x.moveTo(px - len, py); x.lineTo(px + len, py + 3 * K2); x.stroke(); if (lit) { x.strokeStyle = "#5a3a22"; x.lineWidth = 10 * K2; x.stroke(); x.fillStyle = "#c9a26a"; x.beginPath(); x.ellipse(px + len, py + 3 * K2, 3 * K2, 5 * K2, 0, 0, TAU); x.fill(); } };
        L(cx - 108 * K2, cy + 34 * K2, 34 * K2); L(cx + 108 * K2, cy + 34 * K2, 34 * K2);
        const bx = cx - 168 * K2, by = cy + 26 * K2; x.fillStyle = lit ? "#5d6b3a" : mix(S0.dark, "#000000", 0.4); x.beginPath(); x.roundRect(bx - 13 * K2, by - 26 * K2, 26 * K2, 30 * K2, 7 * K2); x.fill(); if (lit) { x.fillStyle = "#7a8a4e"; x.beginPath(); x.roundRect(bx - 13 * K2, by - 26 * K2, 26 * K2, 11 * K2, 6 * K2); x.fill(); x.fillStyle = "#3f4a26"; x.fillRect(bx - 8 * K2, by - 8 * K2, 16 * K2, 9 * K2); x.strokeStyle = "#c9a26a"; x.lineWidth = 2 * K2; x.beginPath(); x.moveTo(bx - 5 * K2, by - 16 * K2); x.lineTo(bx - 5 * K2, by - 9 * K2); x.stroke(); x.strokeStyle = "#8a6a4a"; x.lineWidth = 5 * K2; x.beginPath(); x.moveTo(bx - 14 * K2, by - 30 * K2); x.lineTo(bx + 14 * K2, by - 30 * K2); x.stroke(); }
        const kx = cx + 30 * K2, ky = cy + 52 * K2; x.fillStyle = lit ? S0.stone : mix(S0.dark, "#000000", 0.4); x.beginPath(); x.ellipse(kx, ky + 6 * K2, 16 * K2, 5 * K2, 0, 0, TAU); x.fill(); x.fillStyle = lit ? "#2a3238" : "#05090a"; x.beginPath(); x.ellipse(kx, ky - 3 * K2, 9 * K2, 8 * K2, 0, 0, TAU); x.fill(); x.fillRect(kx - 5 * K2, ky - 13 * K2, 10 * K2, 4 * K2); x.beginPath(); x.moveTo(kx + 7 * K2, ky - 5 * K2); x.lineTo(kx + 16 * K2, ky - 10 * K2); x.lineTo(kx + 15 * K2, ky - 6 * K2); x.closePath(); x.fill(); if (lit) { x.strokeStyle = "#8a959c"; x.lineWidth = 1.6 * K2; x.beginPath(); x.arc(kx, ky - 9 * K2, 8 * K2, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); x.fillStyle = "rgba(255,150,70,.5)"; x.beginPath(); x.ellipse(kx - 4 * K2, ky - 4 * K2, 2.4 * K2, 5 * K2, 0, 0, TAU); x.fill(); }
      });
      /* The trees, at three depths. Each scene has kinds of its own. */
      const T = [[16, 76, 42], [22, 55, 18], [28, 33, 0]];
      const tree = (x, kind, px, py, z, fill, lit, near, side) => {
        if (kind === "stump") { x.fillStyle = lit ? mix("#3a2414", WARM, 0.3 * near) : fill; if (!lit || near > 0.04) { x.fillRect(px - 8 * z, py - 10 * z, 16 * z, 18 * z); x.fillStyle = lit ? mix("#c9a26a", WARM, 0.2) : mix(fill, MOON, 0.25); x.beginPath(); x.ellipse(px, py - 10 * z, 8 * z, 3.4 * z, 0, 0, TAU); x.fill(); } return; }
        if (kind === "birch") {
          if (!lit) { x.strokeStyle = "#c9d2d8"; x.lineWidth = 4.5 * z; x.beginPath(); x.moveTo(px, py + 10 * z); x.lineTo(px + 2 * z, py - 84 * z); x.stroke(); x.strokeStyle = "#8a959c"; x.lineWidth = 1.6 * z; x.beginPath(); for (const [by, bx, len] of [[-30, 1, 22], [-46, -1, 26], [-60, 1, 18], [-72, -1, 15]]) { x.moveTo(px + 1 * z, py + by * z); x.lineTo(px + bx * len * z, py + (by - 15) * z); x.lineTo(px + bx * (len + 8) * z, py + (by - 12) * z); } x.stroke(); x.fillStyle = "#1a2228"; for (const by of [-12, -34, -55]) x.fillRect(px - 2 * z, py + by * z, 3 * z, 1.6 * z); }
          else if (near > 0.04) { x.strokeStyle = mix("#c9d2d8", WARM, 0.55 * near); x.lineWidth = 2 * z; x.beginPath(); x.moveTo(px + side * 1.6 * z, py + 10 * z); x.lineTo(px + 2 * z + side * 1.6 * z, py - 84 * z); x.stroke(); }
          return;
        }
        if (kind === "oak" || kind === "willow") {
          const blobs = kind === "oak" ? [[0, -58, 30], [-24, -44, 22], [24, -46, 24], [-8, -30, 20], [14, -28, 20]] : [[0, -56, 28], [-22, -40, 20], [22, -40, 20], [-30, -18, 12], [30, -18, 12], [-14, -12, 11], [14, -10, 11]];
          if (!lit) { x.fillStyle = "#1c120c"; x.fillRect(px - 4 * z, py - 30 * z, 8 * z, 42 * z); x.fillStyle = fill; for (const [ox, oy, rr] of blobs) { x.beginPath(); x.ellipse(px + ox * z, py + oy * z, rr * z, rr * (kind === "willow" ? 1.35 : 1) * z, 0, 0, TAU); x.fill(); } x.fillStyle = mix(fill, MOON, 0.2); x.beginPath(); x.ellipse(px - side * 22 * z, py - 50 * z, 9 * z, 18 * z, 0, 0, TAU); x.fill(); }
          else if (near > 0.04) { x.fillStyle = mix(fill, WARM, 0.1 + 0.3 * near); x.beginPath(); x.ellipse(px + side * 24 * z, py - 44 * z, 9 * z, 22 * z, 0, 0, TAU); x.fill(); x.fillStyle = mix("#1c120c", WARM, 0.3 * near); x.fillRect(side > 0 ? px : px - 4 * z, py - 28 * z, 4 * z, 40 * z); }
          return;
        }
        if (!lit) { x.fillStyle = fill; x.beginPath(); for (const [hf, up, dn] of T) { x.moveTo(px, py - up * z); x.lineTo(px + hf * z, py - dn * z); x.lineTo(px - hf * z, py - dn * z); x.closePath(); } x.fill(); x.fillStyle = "#1c120c"; x.fillRect(px - 3 * z, py - 2 * z, 6 * z, 12 * z); x.fillStyle = mix(fill, MOON, 0.22); x.beginPath(); for (const [hf, up, dn] of T) { x.moveTo(px, py - up * z); x.lineTo(px - side * hf * z, py - dn * z); x.lineTo(px - side * hf * z * 0.6, py - dn * z); x.closePath(); } x.fill(); if (kind === "snowfir") { x.fillStyle = "#dfe7ec"; x.beginPath(); for (const [hf, up, dn] of T) { x.moveTo(px, py - up * z); x.lineTo(px + hf * 0.62 * z, py - (dn + (up - dn) * 0.42) * z); x.lineTo(px - hf * 0.62 * z, py - (dn + (up - dn) * 0.42) * z); x.closePath(); } x.fill(); } }
        else if (near > 0.04) { x.fillStyle = mix(fill, WARM, 0.12 + 0.34 * near); x.beginPath(); for (const [hf, up, dn] of T) { x.moveTo(px, py - up * z); x.lineTo(px + side * hf * z, py - dn * z); x.lineTo(px + side * hf * z * 0.62, py - dn * z); x.closePath(); } x.fill(); x.fillStyle = mix("#1c120c", WARM, 0.3 * near); x.fillRect(side > 0 ? px : px - 3 * z, py - 2 * z, 3 * z, 12 * z); }
      };
      const kinds = S0.tree === "birch" ? ["birch", "birch", "birch", "snowfir", "snowfir"] : S0.tree === "willow" ? ["willow", "willow", "willow", "oak", "stump"] : ["pine", "pine", "pine", "pine", "oak", "oak", "stump"];
      const pathGap = (an) => Math.abs(Math.atan2(Math.sin(an - pa), Math.cos(an - pa))) < 0.2;
      /* Far: small, and paler, so the wood has a back to it. */
      const farFill = mix(S0.treeFill, S0.sky[1], 0.55);
      for (let i = 0, n = Math.round((w + h) / 26); i < n; i++) { const an = rand() * TAU, r = 1.3 + rand() * 0.5, [px, py] = [cx + Math.cos(an) * (rx + 30) * r, cy + Math.sin(an) * (ry + 26) * r]; const kd = pickOf(kinds.filter((x) => x !== "stump")); tree(fa, kd === "birch" ? "pine" : kd, px, py, (0.5 + rand() * 0.3) * k, farFill, false, 0, cx >= px ? 1 : -1); }
      /* Middle: the ring of the wood, with undergrowth at its feet. */
      const stand = [];
      for (let i = 0, n = Math.round((w + h) / (snow ? 34 : 26)); i < n; i++) { const an = rand() * TAU; if (pathGap(an)) continue; const r = 1.04 + rand() * 0.34; stand.push([cx + Math.cos(an) * (rx + 30) * r, cy + Math.sin(an) * (ry + 26) * r + 26 * k, (0.85 + rand() * 0.75) * k, pickOf(kinds)]); }
      /* Near: a few great ones at the edges, that frame the stage. */
      for (const [fx2, fy2, z] of [[0.03, 0.34, 2.1], [0.97, 0.3, 2.3], [0.08, 1.02, 2.4], [0.93, 1.04, 2.2], [0.5, 1.1, 1.9], [0.3, 0.02, 1.2], [0.74, 0.04, 1.3]]) stand.push([w * fx2, h * fy2 + 40 * k, z * k, kinds[0]]);
      stand.sort((m, n) => m[1] - n[1]);
      for (const [px, py, z, kd] of stand) {
        const side = cx >= px ? 1 : -1, farness = Math.hypot((cx - px) / rx, (cy - py + 30 * z) / ry), near = clamp((1.35 - farness) * 1.5);
        if (kd !== "stump" && rand() < 0.7) { const bx = px + (rand() - 0.5) * 30 * z, by = py + 8 * z; c.fillStyle = mix(S0.treeFill, snow ? "#33414e" : "#12261c", 0.6); for (const [ox, rr] of [[-10, 9], [0, 12], [11, 8]]) { c.beginPath(); c.ellipse(bx + ox * z, by - rr * 0.5 * z, rr * z, rr * 0.8 * z, 0, 0, TAU); c.fill(); } if (near > 0.04) { d.fillStyle = mix(S0.treeFill, snow ? "#c9d6de" : "#5f8a48", 0.5 * near); d.beginPath(); d.ellipse(bx + side * 6 * z, by - 7 * z, 7 * z, 5 * z, 0, 0, TAU); d.fill(); } }
        tree(c, kd, px, py, z, S0.treeFill, false, near, side); tree(d, kd, px, py, z, S0.treeFill, true, near, side);
      }
      layers = { far, gd, gl, td, tl };
    }

    /* ---- the rules of the loop ---- */
    const cross = () => Math.pow(40 / pace, 0.6);
    const taken = (ch, but) => s.creatures.some((c) => c !== but && c.text[c.done] === ch);
    function word(kind, but) {
      /* From the list chosen. Where it has no word of the creature's length, the nearest length it has. */
      const [a, b] = BEASTS[kind].len, free = LISTS[list].words.filter((x) => !taken(x[0], but)), pool = free.filter((x) => x.length >= a && x.length <= b);
      if (pool.length) return pickOf(pool); if (!free.length) return null;
      const d = (x) => (x.length < a ? a - x.length : x.length - b), best = Math.min(...free.map(d)); return pickOf(free.filter((x) => d(x) === best));
    }
    function angle() { let best = 0, far = -1; for (let i = 0; i < 9; i++) { const [p0, p1] = pickOf(SC().paths), a = p0 + R() * (p1 - p0), near = s.creatures.reduce((d, c) => Math.min(d, Math.abs(Math.atan2(Math.sin(a - c.at), Math.cos(a - c.at)))), Math.PI), sc = near * (0.7 + R() * 0.6); if (sc > far) { far = sc; best = a; } } return best; }
    function add(kind, text, at = angle(), p = 1.05) {
      const B = BEASTS[kind], level = 1 + (s.wave - 1) * 0.14;
      const c = { id: ++id, kind, text, done: 0, p, at, seed: R() * 100, speed: B.cross ? level * (0.92 + R() * 0.16) / (B.cross * cross()) : 0, a: K.newPose(), clean: true, target: false };
      s.creatures.push(c); return c;
    }
    function come(kind) {
      const text = kind === "elder" ? pickOf(ELDERS.filter((x) => !taken(x[0]))) : word(kind);
      if (!text) return null;
      const c = add(kind, text);
      if (kind === "firefly") { c.p = 0.72; c.leave = t + 10; title("A firefly", 1400); }
      if (K.famOf(kind) === "toad") c.p = 0.92;
      if (kind === "wolf" && !s.creatures.some((x) => x.kind === "wolf" && x !== c)) { const tx = word("wolf"); if (tx) { const d = add("wolf", tx, c.at + 0.5, c.p + 0.04); d.speed = c.speed; } }
      if (kind === "bat") { const d = add("bat", text, c.at + 0.1, c.p + 0.17); d.speed = c.speed; d.second = true; }
      if (kind === "elder") title("The Elder comes");
      if (kind !== "moth" && kind !== "beetle") S.play(kind, "take", { pan: pan(c) });
      return c;
    }
    function choose() {
      if (!deck.length) deck = SC().deck.slice().sort(() => R() - 0.5);
      const kind = deck.pop(), one = ["firefly", "snail", "pondsnail", "toad", "wolf", "porcupine", "luna"];
      return one.includes(kind) && s.creatures.some((c) => c.kind === kind) ? "moth" : kind;
    }
    /* Beaten. The rules settle on the key; the blow is seen to land a
       tenth of a second later, and the creature holds still till then. */
    function gone(c, by = -1) {
      const near = c.p < 0.14 && !BEASTS[c.kind].friend, mine = by < 0;
      if (mine) { s.chain = t - s.lastBeat < 1.3 ? s.chain + 1 : 1; s.lastBeat = t; }
      const what = !mine ? "beat" : near ? "near" : s.chain >= 2 ? "chain" : c.clean ? "clean" : "beat";
      const q = place(c), mult = s.combo >= 20 ? 3 : s.combo >= 10 ? 2 : s.combo >= 5 ? 1.5 : 1, len = c.text.replace(/ /g, "").length;
      s.score += Math.round(len * 10 * (mine ? mult : 1) * (pace / 40) * (what === "chain" ? 1 + 0.25 * s.chain : 1) + (c.kind === "elder" ? 500 : 0));
      const fast = mine && c.t0 != null && len >= 4 && (len / 5) / (Math.max(0.2, t - c.t0) / 60) > pace * 1.3, wq = { ...where(c) }, n = s.chain;
      S.play(c.kind, what, { n, pan: pan(c) });
      s.creatures.splice(s.creatures.indexOf(c), 1); if (target === c) target = null;
      const land = () => { K.moment(F, what, c, wq, on); kick = 1; if (fast) F.add({ x: wq.x, y: wq.y, shape: "ring", color: PALE, size: 6, grow: 260, life: 0.3, drag: 0 }); };
      if (still) land(); else {
        exits.push({ c: { ...c, a: { ...c.a }, target: true }, type: "hold", t0: t, x: q.x, y: q.y, away: Math.atan2(q.y - cy, q.x - cx), lit: c.p <= s.light ? 1 : 0.2 });
        const hd = hand(by < 0 ? -1 : 1), col = FI().cols[1], trail = by < 0 ? TRAIL[who] : TRAIL[mate];
        lob(arcs, t, hd.x, hd.y, q.x, q.y, fast ? 0.06 : 0.1, land, false, { kind: fast ? "bolt" : what === "clean" || what === "chain" ? "gold" : "brand", color: col, trail, r: 3.2 });
      }
      if (mine) { s.lastAt = q; hop = what === "beat" ? 0.6 : 1; if (what === "near") title("A near thing", 1100); else if (what === "chain" && s.chain >= 3) title(`${s.chain} in a row`, 1100); else if (fast) title("Fast", 700); }
      /* What its going sets off. */
      for (const x of s.creatures) if (x.kind === "toad") { x.p = Math.max(0.02, x.p - 0.17); x.a.hop = 1; const z = place(x); F.add({ x: z.x, y: z.y + 12 * k, shape: "ring", color: "#cdd49a", size: 6, grow: 60, life: 0.4, drag: 0, a: 0.6 }); S.play("toad", "take", { pan: pan(x) }); }
      if (c.kind === "wolf") for (const x of s.creatures) if (x.kind === "wolf") { x.speed *= 1.6; x.a.alert = 1; S.play("wolf", "take", { pan: pan(x) }); title("The other wolf howls", 1200); }
      if (c.kind === "luna") for (const d of [-0.16, 0.16]) { const tx = word("moth"); if (tx) add("moth", tx, c.at + d, Math.min(1, c.p + 0.03)); }
      if (mine && fire === "forge") for (const x of s.creatures) if (x.p <= s.light && !BEASTS[x.kind].friend && !x.carry) { x.p += 0.1; x.a.hit = 1; }
      if (mine && fire === "leap" && c.clean) {
        /* The flame leaps to the nearest creature and types two of its letters. */
        const x = s.creatures.filter((y) => !BEASTS[y.kind].friend && !y.mate && !(y.curlFor > 0) && y.p <= 1).sort((m, o) => Math.hypot(place(m).x - q.x, place(m).y - q.y) - Math.hypot(place(o).x - q.x, place(o).y - q.y))[0];
        if (x) { const z = place(x); x.done = Math.min(x.text.length - 1, x.done + 2); x.jumped = true; if (!still) lob(arcs, t + 0.1, q.x, q.y, z.x, z.y, 0.12, () => K.moment(F, "key", x, where(x), on), true, { kind: "bolt", color: FI().cols[2], trail: FI().cols[1], r: 2.6 }); }
      }
    }
    function finish(c) {
      if (c.kind === "fox" && !c.leapt) {
        const q = place(c); F.burst(q.x, q.y, 8, BEASTS.fox.bits, { speed: 90 }); F.burst(q.x, q.y + 14 * k, 6, DUST, { speed: 60, g: -10 });
        c.leapt = true; c.at += 1.9 + R() * 1.2; c.p = Math.min(0.95, c.p + 0.14); c.done = 0; c.target = false; c._px = null; target = null; c.text = word("fox", c) || "den"; c.a.alert = 1; S.play("fox", "miss", { pan: pan(c) }); return;
      }
      if (c.carry) { s.logs = Math.min(7, s.logs + 1); title("The log is back", 1400); }
      const was = s.combo; s.combo++;
      if ((was < 5 && s.combo >= 5) || (was < 10 && s.combo >= 10) || (was < 20 && s.combo >= 20)) { S.play("fire", "streak"); kick = 2.2; if (!still) { F.add({ x: cx, y: cy - 20 * k, shape: "ring", color: FI().cols[2], size: 20, grow: 300, life: 0.5, drag: 0 }); for (let i = 0; i < 26; i++) F.add({ x: cx + (R() - 0.5) * 30 * k, y: cy - 30 * k, vx: (R() - 0.5) * 90, vy: -(120 + R() * 180) * k, g: 60, drag: 0.8, shape: "dot", color: R() < 0.5 ? FI().cols[2] : FI().cols[1], size: 1.6 + R(), life: 0.9 + R() * 0.6 }); } }
      if (c.kind === "firefly") { s.glow = t + 10; title("The light widens", 1400); }
      if (c.kind === "elder") title("The Elder turns back", 2200);
      if (c.kind === "barnowl" && !c.pass) { const q = place(c); F.burst(q.x, q.y, 8, BEASTS.barnowl.bits, { speed: 90 }); c.pass = true; c.p = Math.min(1, c.p + 0.4); c.at += 1.4; c.done = 0; c.clean = true; c.target = false; c._px = null; target = null; c.text = word("barnowl", c) || "wing"; c.a.alert = 1; S.play("barnowl", "miss", { pan: pan(c) }); title("It comes round again", 1200); return; }
      gone(c);
    }
    function slip() {
      slipped = true; s.combo = 0;
      if (fire === "leap") narrowT = t + 3;
      for (const x of s.creatures) if (x.kind === "hornet") { x.speed *= 1.25; x.a.alert = 1; }
      const c = target; if (!c) { S.play("moth", "miss", {}); return; }
      c.clean = false; does("miss", c);
      if (fam(c) === "owl") { c.p = Math.min(1, c.p + 0.24); c.at += 0.9; c.done = 0; c.target = false; c._px = null; target = null; }
      if (fam(c) === "hedgehog") { c.done = 0; c.target = false; target = null; }
    }
    function key(ch) {
      if (s.phase !== "wave") return; slipped = false;
      let c = target;
      if (!c) {
        c = s.creatures.filter((x) => x.p <= 1 && !x.mate && !(x.curlFor > 0) && x.text[x.done] === ch).sort((a, b) => a.p - b.p)[0];
        if (!c) { if (ch !== " ") slip(); return; }
        target = c; c.target = true; if (fam(c) !== "snail" && c.kind !== "elder" && !c.jumped) { c.done = 0; c.clean = true; } c.t0 = t;
        does("take", c); armDo(-1, "take");
      }
      if (c.text[c.done] !== ch) return slip();
      c.done++; nod = 1; c.jumped = false;
      const n = c.done - 1, len = c.text.length, last = c.done >= len;
      /* The key is felt on the press: the sound, the gorilla's arm, a spit
         of sparks at his hand, and the creature's flinch all come now. The
         ember lands after, and it is larger with each letter of the word. */
      S.play(c.kind, "key", { n, pan: pan(c) }); c.a.hit = 0.6; armDo(-1, last ? "last" : "key");
      if (fire === "blue") c.slowT = t + 2;
      if (c.kind === "scarab") c.speed *= 1.12;
      if (c.kind === "stoat" && !c.ran && c.done >= Math.ceil(len / 2) && !last) { c.ran = true; c.p = Math.min(1, c.p + 0.22); c.speed *= 1.6; c.a.alert = 1; title("It darts back", 900); }
      if (!still) {
        const hd = hand(-1); F.burst(hd.x, hd.y, 3, { shape: "line", cols: [FI().cols[1], FI().cols[2]], size: 2 }, { speed: 90, dir: Math.atan2(place(c).y - hd.y, place(c).x - hd.x), spread: 0.9, life: 0.2 });
        if (!last) { const q = place(c); lob(arcs, t, hd.x, hd.y, q.x, q.y, 0.09, () => { if (s.creatures.includes(c)) K.moment(F, "key", c, where(c), on); }, true, { kind: "ember", color: FI().cols[1], trail: TRAIL[who], r: 1.6 + 2.4 * (c.done / len) }); }
      } else if (!last) K.moment(F, "key", c, where(c), on);
      if (last) finish(c);
      else if (c.kind === "elder" && c.text[c.done - 1] === " ") {
        c.p = Math.min(1, c.p + 0.08); c.a.alert = 1; const z = place(c); F.burst(z.x, z.y - 50 * k, 14, BEASTS.elder.bits, { speed: 90, g: 80, life: 1.3 }); S.play("elder", "miss", { pan: pan(c) });
        for (const d of [-0.35, 0.35]) { const tx = word("moth"); if (tx) add("moth", tx, c.at + d, Math.min(1, c.p + 0.05)); }
      }
    }
    /* A second person at the fire: they take what comes on their side, at
       their own speed, and their throws are their own color. */
    function mateStep(dt) {
      if (!mate || mate === who || s.phase !== "wave") { if (mateAt) { mateAt.mate = false; mateAt = null; } return; }
      if (mateAt && !s.creatures.includes(mateAt)) mateAt = null;
      if ((mateIn -= dt) > 0) return;
      if (!mateAt) { mateAt = s.creatures.filter((x) => Math.cos(x.at) > 0.15 && x.p <= 0.95 && x !== target && !BEASTS[x.kind].friend && !x.carry && !(x.curlFor > 0)).sort((a, b) => a.p - b.p)[0] || null; if (mateAt) { mateAt.mate = true; mateAt.done = 0; } mateIn = 0.5; return; }
      const c = mateAt; mateIn = (12 / 38) * (0.75 + R() * 0.5); c.done++; c.a.hit = 0.6; armDo(1, c.done >= c.text.length ? "last" : "key");
      S.play(c.kind, "key", { n: c.done - 1, pan: 0.5 });
      if (c.done >= c.text.length) { mateAt = null; if (c.kind === "fox" && !c.leapt) { c.leapt = true; c.at += 2; c.done = 0; c.mate = false; c._px = null; c.text = word("fox", c) || "den"; return; } gone(c, 1); return; }
      if (!still) { const hd = hand(1), q = place(c); lob(arcs, t, hd.x, hd.y, q.x, q.y, 0.09, () => { if (s.creatures.includes(c)) K.moment(F, "key", c, where(c), on); }, true, { kind: "ember", color: FI().cols[1], trail: TRAIL[mate], r: 1.6 + 2.4 * (c.done / c.text.length) }); }
    }
    function letGo() { if (target) { if (fam(target) !== "snail" && target.kind !== "elder") target.done = 0; target.target = false; } target = null; slipped = false; }
    function again() { Object.assign(s, { logs: 5, score: 0, combo: 0, creatures: [], phase: "wave", wave: 1, waveT: 0, glow: 0, chain: 0 }); target = null; credit = 4; elderDue = false; deck = []; title("Wave 1 of 3"); S.play("fire", "wave"); }
    function typist(dt) {
      typeIn -= dt; if (typeIn > 0 || s.phase !== "wave") return;
      const gap = (12 / pace) * (0.75 + R() * 0.5);
      if (!target) {
        if (look <= 0) { look = 1; typeIn = 0.22 + 10 / pace; return; } look = 0;
        const urgent = (c) => (BEASTS[c.kind].friend ? 40 : fam(c) === "toad" ? c.p * 14 : c.carry ? 3 + (1 - c.p) * 8 : c.p / (Math.abs(c.speed) || 0.03));
        const c = s.creatures.filter((x) => x.p <= 1 && !x.mate && !(x.curlFor > 0)).sort((a, b) => urgent(a) - urgent(b))[0];
        if (!c) { typeIn = 0.1; return; } key(c.text[c.done]); typeIn = gap; return;
      }
      if (R() < 1 / 22) { key("q" === target.text[target.done] ? "w" : "q"); typeIn = gap * 1.6; return; }
      key(target.text[target.done]); typeIn = gap;
    }
    function step(dt) {
      t += dt;
      if (!begun) { F.step(dt); burn += (5 - burn) * Math.min(1, dt * 4); return; }
      s.light = Math.min(narrowT > t ? 0.36 : 1, (fire === "blue" ? 0.4 : 0.46) + (s.glow > t ? 0.11 : 0));
      if (titleLeft > 0 && (titleLeft -= dt * 1000) <= 0) titleEl.classList.remove("is-on");
      F.step(dt); burn += ((s.phase === "out" ? 0 : s.logs) - burn) * Math.min(1, dt * 4);
      kick = Math.max(0, kick - dt * 5); nod = Math.max(0, nod - dt * 9); hop = Math.max(0, hop - dt * 4); cam.punch = Math.max(0, cam.punch - dt * 0.35); cam.shake = Math.max(0, cam.shake - dt * 2.5);
      for (const c of s.creatures) { K.settle(c, dt); if (c.curlFor > 0) c.curlFor -= dt; }
      for (const side of [-1, 1]) { const A = arms[side]; A.a += (A.goal - A.a) * (1 - Math.exp(-dt * 13)); A.ext += (1 - A.ext) * (1 - Math.exp(-dt * 9)); if (A.back > 0 && A.back < 1) { A.back -= dt; if (A.back <= 0) A.goal = 0.5; } if (side === -1 && !target && A.back === 1) { A.back = 0; A.goal = 0.5; } if (side === 1 && !mateAt && A.back === 1) { A.back = 0; A.goal = 0.5; } }
      if (s.phase !== "wave") { if ((wait -= dt) <= 0) { if (s.phase === "rest") { s.phase = "wave"; s.wave++; s.waveT = 0; credit = 5; title(s.wave === 3 ? "The last wave" : `Wave ${s.wave} of 3`); S.play("fire", "wave"); elderDue = s.wave === 3; } else if (s.phase === "dawn") { const order = Object.keys(SCENES); scene = order[(order.indexOf(scene) + 1) % order.length]; night++; layers = null; again(); title(`Night ${night}: ${SCENES[scene].name.toLowerCase()}`, 2600); sync(); } else { again(); title("The same night again", 2000); } } S.danger(0); return; }
      if (auto) typist(dt);
      mateStep(dt);
      s.waveT += dt;
      const at = s.waveT / 36, walkers = s.creatures.filter((c) => c.kind !== "elder" && !c.second).length, most = narrow ? 3 : 6;
      if (at < 1) {
        credit = Math.min(22, credit + dt * (pace * 5 / 60) * (0.7 + 0.08 * s.wave));
        if (walkers < most && (credit >= 6 || walkers < 1)) { const c = come(choose()); if (c) credit -= BEASTS[c.kind].friend ? 2 : Math.min(12, c.text.length + 2); }
        if (elderDue && at > 0.45 && come("elder")) elderDue = false;
      }
      if ((toadT -= dt) <= 0) { toadT = 3.5; for (const x of s.creatures) if (x.kind === "toad") { x.p = Math.max(0.02, x.p - 0.09); x.a.hop = 1; } }
      if ((frogT -= dt) <= 0) { frogT = 2; for (const x of s.creatures) if (x.kind === "frog") { x.p = Math.max(0.02, x.p - 0.2); x.a.hop = 1; const z = place(x); F.add({ x: z.x, y: z.y + 10 * k, shape: "ring", color: "#e6f0b0", size: 5, grow: 70, life: 0.4, drag: 0, a: 0.6 }); S.play("frog", "key", { n: 2, pan: pan(x) }); } }
      let danger = s.logs <= 1 ? 0.9 : 0;
      for (const c of s.creatures.slice()) {
        const B = BEASTS[c.kind], lit = c.p <= s.light;
        if (B.friend) { c.at += dt * 0.32; c.p += Math.sin(t * 1.3 + c.seed) * dt * 0.05; if (t > c.leave) { c.p += dt * 0.5; if (c.p > 1.05) { s.creatures.splice(s.creatures.indexOf(c), 1); if (target === c) target = null; } } continue; }
        danger = Math.max(danger, c.kind === "elder" ? 0.7 : 0, clamp(1 - c.p / s.light) * 0.9 + (lit ? 0.25 : 0));
        if (fam(c) === "owl") c.at += dt * 0.42 * Math.min(1, c.p * 1.6);
        if (fam(c) === "moth" && !still) c.at += Math.sin(t * 3 + c.seed) * dt * 0.25;
        let v = c.speed * (lit ? 0.75 : 1);
        if (c.kind === "boar") { if (lit && !c.charge) { c.charge = true; c.a.alert = 1; S.play("boar", "take", { pan: pan(c) }); } v = c.speed * (c.charge ? 2.1 : 0.62); if (c.charge && !still && R() < 0.3) { const q = place(c); F.burst(q.x, q.y + 18 * k, 1, DUST, { speed: 30, g: -10, life: 0.5 }); } }
        if (c.curlFor > 0) v *= c.kind === "porcupine" ? 1 : 0.4;
        if (c.slowT > t) v *= 0.55;
        if (fire === "forge" && !lit) v *= 1.25;
        /* Wading the river. */
        if (SC().water && c.p > 0.62 && c.p < 0.92 && !BEASTS[c.kind].above) { const an = ((c.at % TAU) + TAU) % TAU; if (an > SC().water[0] && an < SC().water[1]) { v *= 0.55; if (!still && R() < 0.08) { const z = place(c); F.add({ x: z.x, y: z.y + 12 * k, shape: "ring", color: "#8fc8dc", size: 4, grow: 40, life: 0.5, drag: 0, a: 0.6 }); } } }
        if (c.carry) { c.p += dt * 0.13; if (c.p > 1.05) { s.creatures.splice(s.creatures.indexOf(c), 1); if (target === c) target = null; } continue; }
        c.p -= v * dt;
        if (fam(c) === "toad" ? c.p > 0.03 : c.p > 0) continue;
        /* It is at the fire. */
        s.logs = Math.max(0, s.logs - B.takes); s.combo = 0; c.p = 0.02; does("reach", c);
        if (target === c) target = null;
        if (c.kind === "crow" && s.logs > 0) { c.carry = true; c.done = 0; c.target = false; c.clean = true; c.text = word("crow", c) || "nest"; c._px = null; title("It has a log. Take it back.", 1800); }
        else s.creatures.splice(s.creatures.indexOf(c), 1);
        for (const x of s.creatures) if (x.p <= s.light && !BEASTS[x.kind].friend && !x.carry) x.p += 0.3;
        if (!s.logs) { s.phase = "out"; wait = 4.5; s.creatures.length = 0; target = null; title("The fire is out", 4000); S.play("fire", "out"); return; }
        if (s.logs === 1) title("One log left", 1600);
      }
      S.danger(danger);
      if (at >= 1 && !s.creatures.some((c) => !BEASTS[c.kind].friend) && !elderDue) {
        if (s.wave >= 3) { s.phase = "dawn"; wait = 7; s.creatures.length = 0; title("Dawn", 5000); S.play("fire", "dawn"); }
        else { s.phase = "rest"; wait = 3; s.logs = Math.min(5, s.logs + 1); title("The fire burns up", 2400); }
      }
      if (s.logs && (crackle -= dt) <= 0) { crackle = 2.4 + R() * 4; S.play("fire", "crackle"); }
    }

    /* ---- the picture ---- */
    function draw() {
      if (!w) return; if (!layers) bake();
      const dpr = g._dpr, low = s.logs <= 1 && s.phase !== "dawn", lit = burn > 0.05, dawn = s.phase === "dawn" ? 1 : s.wave === 3 ? clamp(s.waveT / 36) * 0.5 : 0;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1;
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, mix(SC().ground || SC().sky[0], "#5a5878", dawn)); sky.addColorStop(1, mix(SC().ground || SC().sky[1], "#4a4f5a", dawn)); g.fillStyle = sky; g.fillRect(0, 0, w, h);
      /* The camera leans toward the word in hand, comes in when the fire is low, and jolts. */
      const tq = target ? place(target) : null, zt = 1 + (low ? 0.05 : 0) + cam.punch + (s.creatures.some((c) => c.kind === "elder") ? 0.02 : 0);
      cam.z += (zt - cam.z) * 0.08; cam.x += ((tq ? (cx - tq.x) * 0.03 : 0) - cam.x) * 0.06; cam.y += ((tq ? (cy - tq.y) * 0.03 : 0) - cam.y) * 0.06;
      const z = still ? 1 : cam.z, shx = still ? 0 : Math.sin(t * 41) * cam.shake * 5 * k, shy = still ? 0 : Math.cos(t * 37) * cam.shake * 4 * k;
      g.translate(cx + shx, cy + shy); g.scale(z, z); g.translate(-cx + (still ? 0 : cam.x), -cy + (still ? 0 : cam.y));
      const flick = still ? 1 : 1 + Math.sin(t * 7.3) * 0.006 + Math.sin(t * 3.1) * 0.01, ring = (0.13 + 0.87 * s.light) * flick, breathe = low && !still ? 0.75 + 0.25 * Math.sin(t * 3.1) : 1;
      if (lit) { g.save(); g.translate(cx, cy); g.scale(rx * ring, ry * ring); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); const [a, b, c] = low ? ["rgba(200,70,40,", "rgba(120,40,30,", "rgba(60,25,25,"] : [`rgba(${FI().glow},`, `rgba(${FI().mid},`, scene === "snow" ? "rgba(150,150,160," : "rgba(96,56,34,"]; gr.addColorStop(0, a + 0.62 * breathe + ")"); gr.addColorStop(0.36, b + 0.44 * breathe + ")"); gr.addColorStop(0.8, c + "0.34)"); gr.addColorStop(0.93, c + "0.3)"); gr.addColorStop(0.985, b + "0.16)"); gr.addColorStop(1, b + "0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); }
      g.drawImage(layers.far, 0, 0, w, h);
      g.drawImage(layers.gd, 0, 0, w, h);
      if (lit) { g.save(); g.beginPath(); g.ellipse(cx, cy, rx * ring, ry * ring, 0, 0, TAU); g.clip(); g.globalAlpha = low ? 0.4 : 1; g.drawImage(layers.gl, 0, 0, w, h); g.restore(); }
      /* The limit is the light's own edge. With motion off, a thin line marks it as well. */
      if (still) { g.beginPath(); g.ellipse(cx, cy, rx * ring, ry * ring, 0, 0, TAU); g.lineWidth = 1.2; g.strokeStyle = GOLD; g.globalAlpha = 0.3; g.stroke(); g.globalAlpha = 1; }
      if (lit && SC().water && !still) { g.strokeStyle = `rgba(${FI().glow},.5)`; g.lineWidth = 2 * k; g.lineCap = "round"; for (let i = 0; i < 16; i++) { const an = SC().water[0] - 0.3 + (i / 16) * (SC().water[1] - SC().water[0] + 0.6), rr = 0.68 + ((i * 7) % 5) * 0.022, x0 = cx + Math.cos(an) * rx * rr, y0 = cy + Math.sin(an) * ry * rr, len = (6 + ((i * 13) % 9)) * k; g.globalAlpha = 0.25 + 0.3 * Math.sin(t * 2.3 + i * 1.7); if (g.globalAlpha > 0.05) { g.beginPath(); g.moveTo(x0 - len / 2, y0); g.lineTo(x0 + len / 2, y0); g.stroke(); } } g.globalAlpha = 1; }
      const shadow = (x, y, len, wide, al) => { const a = Math.atan2(y - cy, x - cx); g.save(); g.translate(x + Math.cos(a) * len * 0.75, y + 10 * k + Math.sin(a) * len * 0.5); g.rotate(a); g.globalAlpha = al; g.fillStyle = "#04080a"; g.beginPath(); g.ellipse(0, 0, len, wide, 0, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1; };
      if (lit) for (const c of s.creatures) { if (BEASTS[c.kind].friend || c.p > s.light + 0.04) continue; const q = place(c); shadow(q.x, q.y, (18 + 30 * c.p) * k * (c.kind === "elder" ? 1.7 : 1), (c.kind === "elder" ? 14 : 8) * k, low ? 0.3 : 0.5); }
      g.drawImage(layers.td, 0, 0, w, h);
      if (lit) { g.globalAlpha = (low ? 0.3 : 0.95) * (still ? 1 : 0.93 + 0.07 * Math.sin(t * 7.3)); g.drawImage(layers.tl, 0, 0, w, h); g.globalAlpha = 1; }
      /* The creatures, the far ones first. */
      for (const c of s.creatures.slice().sort((m, n) => Math.sin(m.at) * m.p - Math.sin(n.at) * n.p)) {
        const q = place(c), out = clamp((1.03 - c.p) / 0.1), l = c.p <= s.light ? 1 : 0.15, tf = Math.atan2(cy - q.y, cx - q.x) + (c.carry ? Math.PI : 0);
        if (out < 1) { g.fillStyle = PALE; g.globalAlpha = 0.9; for (const d of [-1, 1]) { g.beginPath(); g.arc(q.x + d * 4 * k, q.y, 1.8 * k, 0, TAU); g.fill(); } g.globalAlpha = 1; }
        if (out > 0.05) { g.globalAlpha = out; if (c.target) { g.strokeStyle = GOLD; g.lineWidth = 2 * k; g.globalAlpha = 0.8 * out; g.beginPath(); g.ellipse(q.x, q.y + 14 * k, 30 * k * (BEASTS[c.kind].size || 1), 9 * k, 0, 0, TAU); g.stroke(); g.globalAlpha = out; } K.drawBeast(g, c, q.x, q.y, k, still ? 0.4 : t, l, tf); }
      }
      for (let i = exits.length - 1; i >= 0; i--) {
        const e = exits[i];
        if (e.type === "hold") { if (t - e.t0 > 0.11) { exits.splice(i, 1); continue; } K.drawBeast(g, e.c, e.x, e.y, k, t, e.lit, e.away + Math.PI); continue; }
        const u = (t - e.t0) / (e.type === "kneel" ? 1.4 : 0.75);
        if (u >= 1 || (still && u > 0.3)) { exits.splice(i, 1); continue; }
        const p = still ? { dx: 0, dy: 0, rot: 0, alpha: 1 - u / 0.3, scale: 1, sy: 1 } : K.exitPose(e.type, u, e.away, k, e.c.seed);
        if (p.curl) e.c.a.curl = 1; if (p.alert) e.c.a.alert = 1;
        K.drawBeast(g, e.c, e.x, e.y, k, t, e.lit, e.away + (p.flip ? 0 : Math.PI), p);
      }
      /* The keepers: the player's own picture at the left of the fire, and a
         second person's at the right, turned to face it. A character with
         no body yet sits behind a log. */
      const mood = s.phase === "dawn" ? "proud" : s.phase === "out" ? "tired" : low || cam.shake > 0.2 ? "surprised" : "calm";
      low1 = low;
      const keeper = (pid, side, mine) => {
        const kp = keepers[pid]; if (!kp || h < 230) return; bust[side] = !kp.whole; const img = kp.moods[mood] || kp.moods.calm; if (!img) return;
        const unit = (100 * Math.max(k, 0.9)) / 400, wide = kp.box[2] * unit, tall = kp.box[3] * unit, gx = cx + side * (low ? 92 : 106) * Math.max(k, 0.8) + (low && !still ? Math.sin(t * 23 + side) * 0.8 : 0), gy = cy + (kp.whole ? 32 : 26) * k;
        if (mine) lean += ((tq ? clamp((tq.x - gx) / w * 0.6, -0.16, 0.16) : 0) - lean) * 0.12;
        const bob = mine ? nod : Math.max(0, Math.sin(t * 5.3 + 2)) * 0.5, up = mine ? hop : Math.max(0, Math.sin(t * 1.7)) * 0.25, cheer = s.phase === "dawn" && !still ? Math.abs(Math.sin(t * 4 + side)) * 6 * k : 0;
        shadow(gx, gy - 14 * k, 26 * k, 9 * k, 0.5);
        g.save(); g.translate(gx, gy - (still ? 0 : up * 8 * k) - cheer); g.rotate(still ? 0 : (mine ? lean : 0) * -side * -1 + bob * 0.06 * -side); g.scale(-side, still ? 1 : 1 - bob * 0.03);
        /* The figure's own middle is the mark's, 256 across. */
        g.drawImage(img, -(256 - kp.box[0]) * unit, -tall, wide, tall); g.restore();
        /* The arm, and the brand in its hand. */
        { const AA = arms[side], G = armGeo(side, still ? (AA.back ? -0.3 : 0.5) : AA.a, still ? 1 : AA.ext), U = G.U, off = gx - (cx + side * (low1 ? 92 : 106) * Math.max(k, 0.8));
          g.save(); g.translate(off, 0); g.lineCap = "round"; g.lineJoin = "round";
          g.strokeStyle = "#f1ead8"; g.globalAlpha = 0.35; g.lineWidth = 34 * U; g.beginPath(); g.moveTo(G.sx, G.sy); g.lineTo(G.ex, G.ey); g.lineTo(G.hx, G.hy); g.stroke(); g.globalAlpha = 1;
          g.strokeStyle = "#0b0f0e"; g.lineWidth = 28 * U; g.beginPath(); g.moveTo(G.sx, G.sy); g.lineTo(G.ex, G.ey); g.lineTo(G.hx, G.hy); g.stroke();
          g.strokeStyle = "#4a3020"; g.lineWidth = 9 * U; g.beginPath(); g.moveTo(G.hx - (G.tx - G.hx) * 0.25, G.hy - (G.ty - G.hy) * 0.25); g.lineTo(G.tx, G.ty); g.stroke();
          g.fillStyle = "#0b0f0e"; g.beginPath(); g.arc(G.hx, G.hy, 17 * U, 0, TAU); g.fill();
          g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(${FI().glow},.35)`; g.beginPath(); g.arc(G.tx, G.ty, 26 * U, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over";
          g.fillStyle = FI().cols[1]; g.beginPath(); g.ellipse(G.tx, G.ty, 12 * U, 15 * U * (still ? 1 : 0.9 + 0.2 * Math.sin(t * 17 + side)), 0, 0, TAU); g.fill(); g.fillStyle = FI().cols[3]; g.beginPath(); g.arc(G.tx, G.ty + 2 * U, 5 * U, 0, TAU); g.fill();
          g.restore(); }
        if (!kp.whole) { g.lineCap = "round"; g.strokeStyle = "#1c120c"; g.lineWidth = 14 * Math.max(k, 0.8); g.beginPath(); g.moveTo(gx - 34 * Math.max(k, 0.8), gy + 2 * k); g.lineTo(gx + 34 * Math.max(k, 0.8), gy + 5 * k); g.stroke(); g.strokeStyle = "#5a3a22"; g.lineWidth = 10 * Math.max(k, 0.8); g.stroke(); }
        if (mate) { g.font = `${Math.round(13 * Math.max(1, k))}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const label = mine ? "You" : kp.name, tw = g.measureText(label).width + 12; g.fillStyle = plate.bg; g.globalAlpha = 0.9; g.beginPath(); g.roundRect ? g.roundRect(gx - tw / 2, gy + 14 * k, tw, 20, 4) : g.rect(gx - tw / 2, gy + 14 * k, tw, 20); g.fill(); g.globalAlpha = 1; g.fillStyle = plate.fg; g.fillText(label, gx, gy + 14 * k + 10.5); g.textAlign = "left"; }
      };
      keeper(who, -1, true); if (mate && mate !== who) keeper(mate, 1, false);
      /* The fire: stones, logs, a glow, and the flames. */
      for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.2, sx = cx + Math.cos(a) * 44 * k, sy = cy + 12 * k + Math.sin(a) * 17 * k; g.fillStyle = lit ? "#6f675c" : "#1a2224"; g.beginPath(); g.ellipse(sx, sy, 6.4 * k, 4.4 * k, 0, 0, TAU); g.fill(); g.fillStyle = "#1a1512"; g.beginPath(); g.ellipse(sx + Math.cos(a) * 1.6 * k, sy + 1.8 * k, 5.6 * k, 2.4 * k, 0, 0, TAU); g.fill(); }
      const LAID = [[-26, 9, 22, 2], [26, 9, -22, 2], [-30, 14, 30, 15], [-16, 20, 20, 19], [-34, 4, -12, 12], [34, 4, 12, 12], [-10, 24, 14, 24]]; g.lineCap = "round";
      for (let i = 0; i < s.logs && i < 7; i++) { const [a, b, c, d] = LAID[i]; g.strokeStyle = "#1c120c"; g.lineWidth = 11 * k; g.beginPath(); g.moveTo(cx + a * k, cy + b * k); g.lineTo(cx + c * k, cy + d * k); g.stroke(); g.strokeStyle = i % 2 ? "#6b452a" : "#5a3a22"; g.lineWidth = 7.5 * k; g.stroke(); g.fillStyle = "#c9a26a"; g.beginPath(); g.arc(cx + a * k, cy + b * k, 3 * k, 0, TAU); g.fill(); }
      const streak = s.combo >= 20 ? 3 : s.combo >= 10 ? 2 : s.combo >= 5 ? 1 : 0;
      if (lit) {
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.22 * breathe; g.fillStyle = low ? "#c8462a" : FI().cols[1]; g.beginPath(); g.arc(cx, cy - 20 * k, (44 + streak * 8 + kick * 8) * k, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
        flames(g, cx, cy, k * (1 + 0.14 * kick), t, burn, streak, low, still, FI().cols);
        if (!still && R() < 0.06 + 0.04 * burn + 0.1 * streak) F.add({ x: cx + (R() - 0.5) * 22 * k, y: cy - 30 * k, vx: (R() - 0.5) * 16, vy: -(30 + R() * 50) * k, g: -8, drag: 0.4, shape: "dot", color: R() < 0.5 ? FI().cols[2] : FI().cols[1], size: 1.4, life: 1 + R() * 1.2 });
      } else { g.fillStyle = "#e8502a"; for (const [a, b] of [[-8, 12], [6, 15], [14, 9]]) { g.globalAlpha = still ? 0.7 : 0.5 + 0.3 * Math.sin(t * 1.3 + a); g.beginPath(); g.arc(cx + a * k, cy + b * k, 2.2 * k, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      drawArcs(g, arcs, t, k, F); F.draw(g, k);
      /* The weather of the place. */
      if (!still && SC().weather === "snow") { g.fillStyle = "#eef3f6"; for (let i = 0; i < 70; i++) { const u = (t * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1, x = ((i * 97) % 100) / 100 * w + Math.sin(t * 0.7 + i) * 14, y = u * (h + 20) - 10; g.globalAlpha = 0.5 + (i % 3) * 0.2; g.beginPath(); g.arc(x, y, (1 + (i % 3) * 0.6) * k, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      if (SC().weather === "mist") mist(g, t, w, h, cx, cy, rx, ry, still);
      if (!still && SC().weather === "motes") { g.fillStyle = "#e6f0a0"; for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * 0.07 * (i % 2 ? 1 : -1), rr = 0.7 + (i % 4) * 0.09; g.globalAlpha = 0.25 + 0.25 * Math.sin(t * 1.7 + i * 2); g.beginPath(); g.arc(cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr, 1.6 * k, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      if (dawn > 0) { const gr = g.createLinearGradient(w, 0, w * 0.1, 0); gr.addColorStop(0, "rgba(255,214,170,.34)"); gr.addColorStop(1, "rgba(255,214,170,0)"); g.globalAlpha = dawn; g.fillStyle = gr; g.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2); g.globalAlpha = 1; }
      /* The edges close in a little, more when the fire is low. */
      const vg = g.createRadialGradient(cx, cy, Math.min(w, h) * 0.35, cx, cy, Math.max(w, h) * 0.72); vg.addColorStop(0, "rgba(4,7,12,0)"); vg.addColorStop(1, `rgba(4,7,12,${low ? 0.75 : 0.45})`); g.fillStyle = vg; g.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
      plates();
    }
    function plates() {
      const fs = 20, ph = fs * 1.4 + 2, list = [];
      g.font = `${fs}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; g.textBaseline = "middle";
      for (const c of s.creatures) {
        if (c.p > 1.0 || (c.second && s.creatures.some((x) => x.kind === "bat" && !x.second && x.text === c.text))) continue;
        const { x, y } = place(c), [over, under] = roomOf(c.kind), size = (BEASTS[c.kind].size || 1) * k, pw = g.measureText(c.text).width + 16;
        const above = y - over * size - ph / 2 - 3, below = y + under * size + ph / 2 + 3, up = (y < cy && above >= ph / 2 + 4) || below > h - ph / 2 - 4;
        list.push({ c, w: pw, h: ph, x, y: up ? above : below });
      }
      const f = { x: cx, y: cy - 18 * k, w: 100 * k, h: 116 * k, fixed: true }, keep = (q) => { q.x = clamp(q.x, q.w / 2 + 4, w - q.w / 2 - 4); q.y = clamp(q.y, q.h / 2 + 4, h - q.h / 2 - 4); };
      list.forEach(keep);
      for (let n = 0; n < 10; n++) { let moved = false; const all = [f, ...list]; for (let i = 0; i < all.length; i++) for (let j = Math.max(1, i + 1); j < all.length; j++) { const a = all[i], b = all[j], ox = (a.w + b.w) / 2 + 4 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 3 - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue; moved = true; const flat = oy <= ox, dd = flat ? oy : ox, sign = flat ? (b.y >= a.y ? 1 : -1) : (b.x >= a.x ? 1 : -1), half = a.fixed ? 1 : 0.5; if (flat) { b.y += sign * dd * half; if (!a.fixed) a.y -= sign * dd * half; } else { b.x += sign * dd * half; if (!a.fixed) a.x -= sign * dd * half; } keep(b); if (!a.fixed) keep(a); } if (!moved) break; }
      for (const q of list) {
        const c = q.c; c._px = c._px == null ? q.x : c._px + (q.x - c._px) * 0.3; c._py = c._px == null || c._py == null ? q.y : c._py + (q.y - c._py) * 0.3;
        const jolt = c.a.taunt && !still ? Math.sin(t * 60) * c.a.taunt * 4 : 0, x0 = c._px - q.w / 2 + jolt, y0 = c._py - q.h / 2, B = BEASTS[c.kind];
        g.globalAlpha = (c.p > s.light + 0.02 && !c.target ? 0.96 : 1) * clamp(0.55 + (1.0 - c.p) / 0.03) * (c.curlFor > 0 ? 0.45 : 1);
        g.beginPath(); g.roundRect ? g.roundRect(x0, y0, q.w, q.h, 5) : g.rect(x0, y0, q.w, q.h); g.fillStyle = plate.bg; g.fill();
        g.lineWidth = c.target ? 2.5 : 1; g.strokeStyle = c.mate ? TRAIL[mate] : c.target || B.friend ? GOLD : c.carry ? WARM : c.slowT > t ? "#8fc0ff" : "rgba(246,239,217,.7)"; if (c.mate) g.lineWidth = 2.5; if (B.friend && !c.target) g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]);
        const done = c.text.slice(0, c.done), dw = g.measureText(done).width; g.textAlign = "left"; g.fillStyle = plate.dim; g.fillText(done, x0 + 8, y0 + q.h / 2 + 1); if (done) g.fillRect(x0 + 8, y0 + q.h - 5, dw, 2);
        g.fillStyle = plate.fg; g.fillText(c.text.slice(c.done), x0 + 8 + dw, y0 + q.h / 2 + 1); g.globalAlpha = 1;
      }
    }
    function paint() {
      hud("night", String(night)); hud("wave", `${s.wave} of 3`); hud("logs", String(s.logs)); hud("score", s.score.toLocaleString("en-US")); hud("streak", s.combo >= 5 ? `${s.combo}  x${s.combo >= 20 ? "3" : s.combo >= 10 ? "2" : "1.5"}` : String(s.combo));
      const c = target, want = !begun ? "Press Begin, then type any word you see" : c ? `${c.text.slice(0, c.done)} \u2502 ${c.text.slice(c.done)}` : auto ? "Type here to take over" : "Type a word you see";
      if (input.placeholder !== want) input.placeholder = want; input.toggleAttribute("data-bad", slipped);
    }
    new ResizeObserver(resize).observe(canvas); resize();
    let last = 0, seen = true; new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(root);
    const costs = [];
    function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!seen || document.hidden) return; const c0 = performance.now(); step(dt); draw(); paint(); costs.push(performance.now() - c0); if (costs.length > 2000) costs.shift(); }
    requestAnimationFrame(frame); title("Wave 1 of 3");
    input.addEventListener("input", () => { const v = input.value.toLowerCase(); input.value = ""; if (!v) return; if (auto) { auto = false; sync(); letGo(); } for (const ch of v) if (/^[a-z ]$/.test(ch)) key(ch); });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === "Backspace") { e.preventDefault(); letGo(); } });
    canvas.addEventListener("click", () => input.focus());
    const sync = () => root.querySelectorAll("[data-set]").forEach((b) => { const [kk, v] = b.dataset.set.split(":"), cur = { pace: String(pace), motion: still ? "off" : "on", sound: S.isOn() ? "on" : "off", music: S.musicOn() ? "on" : "off", auto: auto ? "on" : "off", shell: root.dataset.theme, who, mate: mate || "none", fire, scene, list }[kk]; b.setAttribute("aria-pressed", String(cur === v)); });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-set],[data-do]"); if (!b) return;
      if (b.dataset.do) { const what = b.dataset.do; if (what === "low") { s.logs = 1; title("One log left", 1600); } else if (what === "dawn") { s.phase = "dawn"; wait = 7; s.creatures.length = 0; target = null; title("Dawn", 5000); S.play("fire", "dawn"); } else if (s.phase === "wave" && BEASTS[what]) come(what); return; }
      const [kk, v] = b.dataset.set.split(":");
      if (kk === "fire") { fire = v; const e = $("[data-play='fire-says']"); if (e) e.textContent = FIRES[v].says; } if (kk === "scene") { scene = v; layers = null; again(); title(SCENES[v].name, 1800); } if (kk === "list") { list = v; again(); title(LISTS[v].name, 1500); } if (kk === "who") who = v; if (kk === "mate") mate = v === "none" ? "" : v; if (kk === "pace") pace = Number(v); if (kk === "motion") still = v === "off"; if (kk === "sound") S.on(v === "on"); if (kk === "music") S.music(v === "on");
      if (kk === "auto") { auto = v === "on"; letGo(); if (!auto) input.focus(); } if (kk === "shell") { root.dataset.theme = v; resize(); }
      sync();
    });
    sync();
    const cover = $("[data-play='begin']");
    function begin() { if (begun) return; begun = true; if (cover) cover.hidden = true; S.on(true); S.music(true); again(); title(`Night 1: ${SCENES[scene].name.toLowerCase()}`, 2600); sync(); input.focus(); }
    if (cover) cover.addEventListener("click", begin);
    input.addEventListener("focus", () => { if (!begun) begin(); });
    window.KTF2.stage = { state: s, key, fx: F, costs };
  }

  /* ================= the gallery ================= */
  const MOMENTS = [["take", "First letter"], ["key", "A key"], ["miss", "A wrong key"], ["near", "A near thing"], ["beat", "Beaten"], ["clean", "Beaten cleanly"], ["chain", "In a chain"], ["reach", "It reaches the fire"]];
  const FLIES = { line: "bright streaks", dot: "wing dust", chip: "chips of shell", fur: "tufts of fur", feather: "feathers", drop: "drops", ring: "rings of sound", quill: "quills", star: "motes of light", leaf: "leaves" };
  const LEAVES = { flutter: "spirals off, weaving", flip: "flips on its back, rights itself and runs", skid: "skids back on its heels, turns and bolts", swoop: "wheels round and climbs away", somersault: "turns head over tail and is gone", hop: "takes three long hops back to the water", tumble: "tumbles off, wing over wing", roll: "rolls away as a ball", drop: "lifts off and away, shedding feathers", shell: "pulls into its shell, which spins away", join: "flies into the fire and feeds it", kneel: "kneels, sheds its leaves, and sinks into the wood" };
  const ATFIRE = { burn: "flies into the flame", roll: "rolls a log out of the ring", blast: "charges through and sends two logs flying", lift: "lifts a log straight up and away", grab: "snatches a log and runs", sit: "sits on the coals, which steam", carry: "and its fellow carry a log off between them", scatter: "rolls through the embers and scatters them", steal: "flies off slowly with a burning log, and can be caught", douse: "crawls over the coals and damps them", join: "does no harm", crush: "treads three logs into the ground" };
  function startGallery(host) {
    host.innerHTML = ORDER.map((kind) => { const B = BEASTS[kind]; return `<article class="beast" data-kind="${kind}"><div class="beast__pic"><canvas></canvas></div><div class="beast__body"><h3>${B.name}</h3><p class="beast__met">${B.met}</p><p>${B.trick}</p><p><strong>Beaten by:</strong> ${B.beaten}</p><p class="beast__small">Struck, it sheds ${FLIES[B.bits.shape]}. Beaten, it ${LEAVES[B.exit]}. At the fire, it ${ATFIRE[B.reach]}.</p><div class="beast__keys">${MOMENTS.map(([m, label]) => `<button class="btn" data-m="${m}">${label}</button>`).join("")}</div></div></article>`; }).join("");
    const cards = [...host.querySelectorAll(".beast")].map((el) => {
      const kind = el.dataset.kind, cv = el.querySelector("canvas"), g = cv.getContext("2d"), F = K.makeFx(), arcs = [];
      const c = { kind, text: "word", done: 0, seed: kind.length * 3.7, a: K.newPose(), carry: false };
      const st = { w: 0, h: 0, exit: null, shake: 0, dash: 0, hide: 0, hideFrom: 0, n: 0, seen: false };
      new IntersectionObserver((e) => { st.seen = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(el);
      el.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (!b) return; fire(b.dataset.m); });
      const geo = () => { const k = BEASTS[kind].great ? 0.62 : 0.95; return { k, x: st.w * 0.66, y: st.h * (BEASTS[kind].great ? 0.6 : 0.52), fx: st.w * 0.16, fy: st.h * 0.62 }; };
      const on = { shake: (v) => { st.shake = v; }, punch: () => {}, exit: (cc, type) => { st.exit = { type, t0: performance.now() / 1000 }; } };
      function fire(m) {
        const G = geo(), t = performance.now() / 1000;
        if (st.exit) st.exit = null; c.curlFor = 0;
        const go = () => { K.moment(F, m, c, { ...G, x: m === "reach" ? G.fx + 30 : G.x, fromX: st.w * 0.95, fromY: st.h * 0.2 }, on); };
        S.play(kind, m, { n: m === "key" ? st.n++ % 8 : m === "chain" ? 3 : 0, force: true });
        if (m === "key") { c.done = Math.min(6, c.done + 1); lob(arcs, t, G.fx, G.fy - 14, G.x, G.y, 0.1, go, true); }
        else if (m === "miss") { lob(arcs, t, G.fx, G.fy - 14, G.fx + (G.x - G.fx) * 0.62, G.fy + (G.y - G.fy) * 0.62 + 10, 0.1, go, true); }
        else if (m === "reach") { st.dash = t; setTimeout(go, 220); st.hideFrom = t + 0.24; st.hide = t + 1.5; }
        else if (m === "take") go();
        else { lob(arcs, t, G.fx, G.fy - 14, G.x, G.y, 0.13, go, false); c.done = 0; }
      }
      return { el, cv, g, F, arcs, c, st, geo, kind };
    });
    let last = 0;
    function frame(now) {
      requestAnimationFrame(frame); const t = now / 1000, dt = Math.min(0.05, t - last || 0); last = t; if (document.hidden) return;
      for (const card of cards) {
        const { cv, g, F, arcs, c, st, kind } = card; if (!st.seen) continue;
        const box = cv.parentElement, w = box.clientWidth, h = box.clientHeight; if (!w) continue;
        if (st.w !== w || st.h !== h) { st.w = w; st.h = h; cv.width = w * 2; cv.height = h * 2; }
        const G = card.geo(); g.setTransform(2, 0, 0, 2, 0, 0);
        K.settle(c, dt); if (c.curlFor > 0) c.curlFor -= dt; F.step(dt); st.shake = Math.max(0, st.shake - dt * 2.5);
        g.fillStyle = "#0c1420"; g.fillRect(0, 0, w, h);
        g.save(); g.translate(Math.sin(t * 41) * st.shake * 4, Math.cos(t * 37) * st.shake * 3);
        const gr = g.createRadialGradient(G.fx, G.fy, 0, G.fx, G.fy, w * 0.95); gr.addColorStop(0, "rgba(255,176,90,.6)"); gr.addColorStop(0.4, "rgba(190,104,44,.36)"); gr.addColorStop(1, "rgba(60,40,30,.1)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = "#04080a"; g.globalAlpha = 0.45; g.beginPath(); g.ellipse(G.x + 26 * G.k, G.y + (BEASTS[kind].great ? 48 : 20) * G.k, 34 * G.k, 7 * G.k, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { g.strokeStyle = "#1c120c"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(G.fx - 18 + i * 4, G.fy + 4 + i * 4); g.lineTo(G.fx + 18 - i * 5, G.fy + 2 + i * 5); g.stroke(); g.strokeStyle = "#5a3a22"; g.lineWidth = 5; g.stroke(); }
        flames(g, G.fx, G.fy, 0.62, t, 4, 0, false, false);
        const toFire = Math.PI;
        if (st.exit) { const u = (t - st.exit.t0) / (st.exit.type === "kneel" ? 1.4 : 0.8); if (u >= 1.5) { st.exit = null; c.a = K.newPose(); c.done = 0; } else if (u < 1) { const p = K.exitPose(st.exit.type, u, 0, G.k * 0.75, c.seed); if (p.curl) c.a.curl = 1; if (p.alert) c.a.alert = 1; K.drawBeast(g, c, G.x, G.y, G.k, t, 1, p.flip ? 0 : toFire, p); } }
        else if (!(t > st.hideFrom && t < st.hide)) { const d = st.dash ? clamp((t - st.dash) / 0.22) : 0, x = st.dash && d < 1 ? G.x + (G.fx + 30 - G.x) * d : G.x; if (d >= 1) st.dash = 0; K.drawBeast(g, c, x, G.y, G.k, t, 1, toFire); }
        drawArcs(g, arcs, t, 0.8); F.draw(g, 0.9); g.restore();
      }
    }
    requestAnimationFrame(frame);
  }
  window.KTF2.flames = flames; window.KTF2.startStage = startStage; window.KTF2.startGallery = startGallery;
})();
