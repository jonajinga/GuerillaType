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
  const ELDERS = ["bark over bone", "cold moss rising", "pines bow down", "old wood remembers", "quiet heavy steps"];

  /* A spark on its way from the fire: it arcs, then `then` happens. */
  function lob(arcs, t, fx, fy, x, y, ms, then, small) { arcs.push({ fx, fy, x, y, t0: t, ms, then, small }); }
  function drawArcs(g, arcs, t, k) {
    for (let i = arcs.length - 1; i >= 0; i--) {
      const q = arcs[i], p = (t - q.t0) / q.ms;
      if (p >= 1) { arcs.splice(i, 1); q.then && q.then(); continue; }
      const at = (u) => { const mx = (q.fx + q.x) / 2, my = Math.min(q.fy, q.y) - 46 * k; return [(1 - u) * (1 - u) * q.fx + 2 * u * (1 - u) * mx + u * u * q.x, (1 - u) * (1 - u) * q.fy + 2 * u * (1 - u) * my + u * u * q.y]; };
      g.strokeStyle = q.small ? WARM : GOLD; g.lineWidth = (q.small ? 2.2 : 3.6) * k; g.lineCap = "round"; g.beginPath();
      const u0 = Math.max(0, p - 0.35); let [ax, ay] = at(u0); g.moveTo(ax, ay);
      for (let u = u0 + 0.07; u < p; u += 0.07) { [ax, ay] = at(u); g.lineTo(ax, ay); }
      [ax, ay] = at(p); g.lineTo(ax, ay); g.stroke();
      g.fillStyle = PALE; g.beginPath(); g.arc(ax, ay, (q.small ? 2 : 3) * k, 0, TAU); g.fill();
    }
  }
  function flames(g, x, y, k, t, burn, streak, low, still) {
    const up = (0.44 + 0.11 * burn + 0.05 * streak) * k;
    const tongue = (dx, height, wide, color, phase) => {
      const f = still ? 1 : 0.9 + 0.1 * Math.sin(t * 9 + phase) + 0.05 * Math.sin(t * 13.7 + phase * 2), sway = still ? 0 : Math.sin(t * 3.1 + phase) * 3 + Math.sin(t * 5.3 + phase) * 1.5;
      const hh = height * up * f, ww = wide * up, bx = x + dx * up;
      g.fillStyle = color; g.beginPath(); g.moveTo(bx - ww, y + 6 * k);
      g.bezierCurveTo(bx - ww * 1.3, y - hh * 0.38, bx - ww * 0.15 + sway, y - hh * 0.55, bx + sway * 1.7, y - hh);
      g.bezierCurveTo(bx + ww * 0.4 + sway, y - hh * 0.55, bx + ww * 1.3, y - hh * 0.38, bx + ww, y + 6 * k); g.closePath(); g.fill();
    };
    const c1 = low ? "#a8321f" : "#e8502a", c2 = low ? "#e8502a" : "#ff9838", c3 = low ? "#ff9838" : "#ffd27a";
    tongue(-14, 48, 13, c1, 1); tongue(15, 44, 12, c1, 3); tongue(0, 78, 19, c1, 0);
    if (streak > 1) { tongue(-9, 62, 9, c1, 5); tongue(10, 66, 9, c1, 6); }
    tongue(-5, 44, 10, c2, 2); tongue(6, 52, 11, c2, 4); tongue(0, 34, 8, c3, 4.5); if (!low) tongue(0, 18 + streak * 4, 4.5, "#fff3c4", 2.5);
  }

  /* ================= the playable stage ================= */
  function startStage(root) {
    const $ = (q) => root.querySelector(q), canvas = $("canvas"), g = canvas.getContext("2d"), input = $("[data-play='line']"), titleEl = $("[data-play='title']");
    const hud = (k, v) => { const e = $(`[data-hud='${k}']`); if (e && e.textContent !== v) e.textContent = v; };
    let still = matchMedia("(prefers-reduced-motion: reduce)").matches, auto = true, pace = 50, plate = { bg: "#111", fg: "#f2f2f0", dim: "#bdbdb9" };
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
    const does = (what, c, n = 0) => { K.moment(F, what, c, where(c), on); S.play(c.kind, what, { n, pan: pan(c) }); };

    function resize() {
      const r = canvas.getBoundingClientRect(); if (!r.width) return;
      w = r.width; h = r.height; narrow = w < 560; const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); g._dpr = dpr;
      k = clamp(Math.min(w / 900, h / 560) * 1.1, 0.62, 1.35); cx = w / 2; cy = h * 0.52; rx = w / 2 - 34 * k; ry = Math.min(h * 0.46, h / 2 - 22 * k); layers = null;
      const cs = getComputedStyle(root); plate = { bg: cs.getPropertyValue("--bg-0").trim() || "#111", fg: cs.getPropertyValue("--fg-0").trim() || "#eee", dim: cs.getPropertyValue("--fg-2").trim() || "#bbb" };
    }
    function bake() {
      const dpr = g._dpr, make = () => { const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height; const x = c.getContext("2d"); x.scale(dpr, dpr); x.lineCap = "round"; return [c, x]; };
      const [gd, a] = make(), [gl, b] = make(), [td, c] = make(), [tl, d] = make();
      let seed = 8123; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0, n = Math.round((w + h) / 12); i < n; i++) {
        const an = rand() * TAU, r = 0.24 + rand() * 0.95, x = cx + Math.cos(an) * rx * r, y = cy + Math.sin(an) * ry * r, kind = rand(), z = (0.8 + rand() * 0.5) * k;
        for (const [x2, lit] of [[a, 0], [b, 1]]) {
          if (kind < 0.55) { x2.strokeStyle = lit ? (kind < 0.3 ? "#6f9a52" : "#a88a4a") : "#0c1a18"; x2.lineWidth = 1.6 * k; x2.beginPath(); for (const dx of [-4, 0, 4]) { x2.moveTo(x, y); x2.quadraticCurveTo(x + dx * z * 0.4, y - 5 * z, x + dx * z, y - (7 + (dx ? 0 : 3)) * z); } x2.stroke(); }
          else if (kind < 0.8) { x2.fillStyle = lit ? "#8d8474" : "#111c1e"; x2.beginPath(); x2.ellipse(x, y, 5 * z, 3 * z, 0, 0, TAU); x2.fill(); if (lit) { x2.fillStyle = "#4a4238"; x2.beginPath(); x2.ellipse(x + 1.5 * z, y + 1.4 * z, 4.4 * z, 1.6 * z, 0, 0, TAU); x2.fill(); } }
          else if (kind < 0.9) { x2.fillStyle = lit ? "#c9843c" : "#0c1a18"; for (let j = 0; j < 3; j++) { x2.beginPath(); x2.ellipse(x + j * 5 * z, y + (j % 2) * 3 * z, 3 * z, 1.6 * z, j, 0, TAU); x2.fill(); } }
          else { x2.fillStyle = lit ? "#d8c9a8" : "#0c1a18"; x2.beginPath(); x2.arc(x, y - 4 * z, 2.6 * z, Math.PI, 0); x2.fill(); x2.fillRect(x - 0.8 * z, y - 4 * z, 1.6 * z, 5 * z); }
        }
      }
      const stand = []; for (let i = 0, n = Math.round((w + h) / 20); i < n; i++) { const an = rand() * TAU, r = 1.02 + rand() * 0.46; stand.push([cx + Math.cos(an) * (rx + 30) * r, cy + Math.sin(an) * (ry + 26) * r + 26 * k, (0.8 + rand() * 0.9) * k]); }
      stand.sort((m, n) => m[1] - n[1]);
      const T = [[16, 76, 42], [22, 55, 18], [28, 33, 0]];
      for (const [x, y, z] of stand) {
        const side = cx >= x ? 1 : -1, far = Math.hypot((cx - x) / rx, (cy - y + 30 * z) / ry), near = clamp((1.35 - far) * 1.5);
        c.fillStyle = "#07120f"; c.beginPath(); for (const [hf, up, dn] of T) { c.moveTo(x, y - up * z); c.lineTo(x + hf * z, y - dn * z); c.lineTo(x - hf * z, y - dn * z); c.closePath(); } c.fill();
        c.fillStyle = "#1c120c"; c.fillRect(x - 3 * z, y - 2 * z, 6 * z, 12 * z);
        c.fillStyle = mix("#07120f", MOON, 0.22); c.beginPath(); for (const [hf, up, dn] of T) { c.moveTo(x, y - up * z); c.lineTo(x - side * hf * z, y - dn * z); c.lineTo(x - side * hf * z * 0.6, y - dn * z); c.closePath(); } c.fill();
        if (near > 0.04) { d.fillStyle = mix("#07120f", WARM, 0.12 + 0.34 * near); d.beginPath(); for (const [hf, up, dn] of T) { d.moveTo(x, y - up * z); d.lineTo(x + side * hf * z, y - dn * z); d.lineTo(x + side * hf * z * 0.62, y - dn * z); d.closePath(); } d.fill(); d.fillStyle = mix("#1c120c", WARM, 0.3 * near); d.fillRect(side > 0 ? x : x - 3 * z, y - 2 * z, 3 * z, 12 * z); }
      }
      layers = { gd, gl, td, tl };
    }

    /* ---- the rules of the loop ---- */
    const cross = () => Math.pow(40 / pace, 0.6);
    const taken = (ch, but) => s.creatures.some((c) => c !== but && c.text[c.done] === ch);
    function word(kind, but) { const [a, b] = BEASTS[kind].len, pool = WORDS.filter((x) => x.length >= a && x.length <= b && !taken(x[0], but)); return pool.length ? pickOf(pool) : null; }
    function angle() { let best = 0, far = -1; for (let i = 0; i < 9; i++) { const a = R() * TAU, near = s.creatures.reduce((d, c) => Math.min(d, Math.abs(Math.atan2(Math.sin(a - c.at), Math.cos(a - c.at)))), Math.PI), sc = near * (0.7 + R() * 0.6); if (sc > far) { far = sc; best = a; } } return best; }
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
      if (kind === "toad") c.p = 0.92;
      if (kind === "bat") { const d = add("bat", text, c.at + 0.1, c.p + 0.17); d.speed = c.speed; d.second = true; }
      if (kind === "elder") title("The Elder comes");
      if (kind !== "moth" && kind !== "beetle") S.play(kind, "take", { pan: pan(c) });
      return c;
    }
    function choose() {
      if (!deck.length) { deck = ["moth", "moth", "moth", "beetle", "beetle", "owl", "fox", "hedgehog", "toad", "snail", "bat", "crow", "firefly"]; if (s.wave > 1) deck.push("boar", "owl", "fox", "crow"); deck.sort(() => R() - 0.5); }
      const kind = deck.pop();
      return (kind === "firefly" || kind === "snail" || kind === "toad") && s.creatures.some((c) => c.kind === kind) ? "moth" : kind;
    }
    function gone(c) {
      const near = c.p < 0.14 && !BEASTS[c.kind].friend;
      s.chain = t - s.lastBeat < 1.3 ? s.chain + 1 : 1; s.lastBeat = t;
      const what = near ? "near" : s.chain >= 2 ? "chain" : c.clean ? "clean" : "beat";
      const q = place(c), mult = s.combo >= 20 ? 3 : s.combo >= 10 ? 2 : s.combo >= 5 ? 1.5 : 1;
      s.score += Math.round(c.text.replace(/ /g, "").length * 10 * mult * (pace / 40) * (what === "chain" ? 1 + 0.25 * s.chain : 1) + (c.kind === "elder" ? 500 : 0));
      does(what, c, s.chain); s.lastAt = q; kick = 1; hop = what === "beat" ? 0.6 : 1;
      s.creatures.splice(s.creatures.indexOf(c), 1); if (target === c) target = null;
      if (what === "near") title("A near thing", 1100); else if (what === "chain" && s.chain >= 3) title(`${s.chain} in a row`, 1100);
      /* The toad hops on any other word done. */
      for (const x of s.creatures) if (x.kind === "toad") { x.p = Math.max(0.02, x.p - 0.17); x.a.hop = 1; const z = place(x); F.add({ x: z.x, y: z.y + 12 * k, shape: "ring", color: "#cdd49a", size: 6, grow: 60, life: 0.4, drag: 0, a: 0.6 }); S.play("toad", "take", { pan: pan(x) }); }
    }
    function finish(c) {
      if (c.kind === "fox" && !c.leapt) {
        const q = place(c); F.burst(q.x, q.y, 8, BEASTS.fox.bits, { speed: 90 }); F.burst(q.x, q.y + 14 * k, 6, DUST, { speed: 60, g: -10 });
        c.leapt = true; c.at += 1.9 + R() * 1.2; c.p = Math.min(0.95, c.p + 0.14); c.done = 0; c.target = false; c._px = null; target = null; c.text = word("fox", c) || "den"; c.a.alert = 1; S.play("fox", "miss", { pan: pan(c) }); return;
      }
      if (c.carry) { s.logs = Math.min(7, s.logs + 1); title("The log is back", 1400); }
      const was = s.combo; s.combo++;
      if ((was < 5 && s.combo >= 5) || (was < 10 && s.combo >= 10) || (was < 20 && s.combo >= 20)) { S.play("fire", "streak"); title(s.combo >= 20 ? "Streak: three times" : s.combo >= 10 ? "Streak: double" : "Streak: half again", 1200); }
      if (c.kind === "firefly") { s.glow = t + 10; title("The light widens", 1400); }
      if (c.kind === "elder") title("The Elder turns back", 2200);
      gone(c);
    }
    function slip() {
      slipped = true; s.combo = 0;
      const c = target; if (!c) { S.play("moth", "miss", {}); return; }
      c.clean = false; does("miss", c);
      if (c.kind === "owl") { c.p = Math.min(1, c.p + 0.24); c.at += 0.9; c.done = 0; c.target = false; c._px = null; target = null; }
      if (c.kind === "hedgehog") { c.done = 0; c.target = false; target = null; }
    }
    function key(ch) {
      if (s.phase !== "wave") return; slipped = false;
      let c = target;
      if (!c) {
        c = s.creatures.filter((x) => x.p <= 1 && !(x.curlFor > 0) && x.text[x.done] === ch).sort((a, b) => a.p - b.p)[0];
        if (!c) { if (ch !== " ") slip(); return; }
        target = c; c.target = true; if (c.kind !== "snail" && c.kind !== "elder") { c.done = 0; c.clean = true; }
        does("take", c);
      }
      if (c.text[c.done] !== ch) return slip();
      c.done++; nod = 1;
      const q = where(c), n = c.done - 1;
      if (still) { K.moment(F, "key", c, q, on); S.play(c.kind, "key", { n, pan: pan(c) }); }
      else { S.play(c.kind, "key", { n, pan: pan(c) }); lob(arcs, t, q.fx, q.fy, q.x, q.y, 0.09, () => K.moment(F, "key", c, where(c), on), true); }
      if (c.done >= c.text.length) finish(c);
      else if (c.kind === "elder" && c.text[c.done - 1] === " ") {
        c.p = Math.min(1, c.p + 0.08); c.a.alert = 1; const z = place(c); F.burst(z.x, z.y - 50 * k, 14, BEASTS.elder.bits, { speed: 90, g: 80, life: 1.3 }); S.play("elder", "miss", { pan: pan(c) });
        for (const d of [-0.35, 0.35]) { const tx = word("moth"); if (tx) add("moth", tx, c.at + d, Math.min(1, c.p + 0.05)); }
      }
    }
    function letGo() { if (target) { if (target.kind !== "snail" && target.kind !== "elder") target.done = 0; target.target = false; } target = null; slipped = false; }
    function again() { Object.assign(s, { logs: 5, score: 0, combo: 0, creatures: [], phase: "wave", wave: 1, waveT: 0, glow: 0, chain: 0 }); target = null; credit = 4; elderDue = false; deck = []; title("Wave 1 of 3"); S.play("fire", "wave"); }
    function typist(dt) {
      typeIn -= dt; if (typeIn > 0 || s.phase !== "wave") return;
      const gap = (12 / pace) * (0.75 + R() * 0.5);
      if (!target) {
        if (look <= 0) { look = 1; typeIn = 0.22 + 10 / pace; return; } look = 0;
        const urgent = (c) => (BEASTS[c.kind].friend ? 40 : c.kind === "toad" ? c.p * 14 : c.carry ? 3 + (1 - c.p) * 8 : c.p / (Math.abs(c.speed) || 0.03));
        const c = s.creatures.filter((x) => x.p <= 1 && !(x.curlFor > 0)).sort((a, b) => urgent(a) - urgent(b))[0];
        if (!c) { typeIn = 0.1; return; } key(c.text[c.done]); typeIn = gap; return;
      }
      if (R() < 1 / 22) { key("q" === target.text[target.done] ? "w" : "q"); typeIn = gap * 1.6; return; }
      key(target.text[target.done]); typeIn = gap;
    }
    function step(dt) {
      t += dt;
      s.light = s.glow > t ? 0.57 : 0.46;
      if (titleLeft > 0 && (titleLeft -= dt * 1000) <= 0) titleEl.classList.remove("is-on");
      F.step(dt); burn += ((s.phase === "out" ? 0 : s.logs) - burn) * Math.min(1, dt * 4);
      kick = Math.max(0, kick - dt * 5); nod = Math.max(0, nod - dt * 9); hop = Math.max(0, hop - dt * 4); cam.punch = Math.max(0, cam.punch - dt * 0.35); cam.shake = Math.max(0, cam.shake - dt * 2.5);
      for (const c of s.creatures) { K.settle(c, dt); if (c.curlFor > 0) c.curlFor -= dt; }
      if (s.phase !== "wave") { if ((wait -= dt) <= 0) { if (s.phase === "rest") { s.phase = "wave"; s.wave++; s.waveT = 0; credit = 5; title(s.wave === 3 ? "The last wave" : `Wave ${s.wave} of 3`); S.play("fire", "wave"); elderDue = s.wave === 3; } else again(); } S.danger(0); return; }
      if (auto) typist(dt);
      s.waveT += dt;
      const at = s.waveT / 36, walkers = s.creatures.filter((c) => c.kind !== "elder" && !c.second).length, most = narrow ? 3 : 6;
      if (at < 1) {
        credit = Math.min(22, credit + dt * (pace * 5 / 60) * (0.7 + 0.08 * s.wave));
        if (walkers < most && (credit >= 6 || walkers < 1)) { const c = come(choose()); if (c) credit -= BEASTS[c.kind].friend ? 2 : Math.min(12, c.text.length + 2); }
        if (elderDue && at > 0.45 && come("elder")) elderDue = false;
      }
      if ((toadT -= dt) <= 0) { toadT = 3.5; for (const x of s.creatures) if (x.kind === "toad") { x.p = Math.max(0.02, x.p - 0.09); x.a.hop = 1; } }
      let danger = s.logs <= 1 ? 0.9 : 0;
      for (const c of s.creatures.slice()) {
        const B = BEASTS[c.kind], lit = c.p <= s.light;
        if (B.friend) { c.at += dt * 0.32; c.p += Math.sin(t * 1.3 + c.seed) * dt * 0.05; if (t > c.leave) { c.p += dt * 0.5; if (c.p > 1.05) { s.creatures.splice(s.creatures.indexOf(c), 1); if (target === c) target = null; } } continue; }
        danger = Math.max(danger, c.kind === "elder" ? 0.7 : 0, clamp(1 - c.p / s.light) * 0.9 + (lit ? 0.25 : 0));
        if (c.kind === "owl") c.at += dt * 0.42 * Math.min(1, c.p * 1.6);
        if (c.kind === "moth" && !still) c.at += Math.sin(t * 3 + c.seed) * dt * 0.25;
        let v = c.speed * (lit ? 0.75 : 1);
        if (c.kind === "boar") { if (lit && !c.charge) { c.charge = true; c.a.alert = 1; S.play("boar", "take", { pan: pan(c) }); } v = c.speed * (c.charge ? 2.1 : 0.62); if (c.charge && !still && R() < 0.3) { const q = place(c); F.burst(q.x, q.y + 18 * k, 1, DUST, { speed: 30, g: -10, life: 0.5 }); } }
        if (c.curlFor > 0) v *= 0.4;
        if (c.carry) { c.p += dt * 0.13; if (c.p > 1.05) { s.creatures.splice(s.creatures.indexOf(c), 1); if (target === c) target = null; } continue; }
        c.p -= v * dt;
        if (c.kind === "toad" ? c.p > 0.03 : c.p > 0) continue;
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
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, mix("#0a1020", "#5a5878", dawn)); sky.addColorStop(1, mix("#0f1a1c", "#4a4f5a", dawn)); g.fillStyle = sky; g.fillRect(0, 0, w, h);
      /* The camera leans toward the word in hand, comes in when the fire is low, and jolts. */
      const tq = target ? place(target) : null, zt = 1 + (low ? 0.05 : 0) + cam.punch + (s.creatures.some((c) => c.kind === "elder") ? 0.02 : 0);
      cam.z += (zt - cam.z) * 0.08; cam.x += ((tq ? (cx - tq.x) * 0.03 : 0) - cam.x) * 0.06; cam.y += ((tq ? (cy - tq.y) * 0.03 : 0) - cam.y) * 0.06;
      const z = still ? 1 : cam.z, shx = still ? 0 : Math.sin(t * 41) * cam.shake * 5 * k, shy = still ? 0 : Math.cos(t * 37) * cam.shake * 4 * k;
      g.translate(cx + shx, cy + shy); g.scale(z, z); g.translate(-cx + (still ? 0 : cam.x), -cy + (still ? 0 : cam.y));
      const flick = still ? 1 : 1 + Math.sin(t * 7.3) * 0.006 + Math.sin(t * 3.1) * 0.01, ring = (0.13 + 0.87 * s.light) * flick, breathe = low && !still ? 0.75 + 0.25 * Math.sin(t * 3.1) : 1;
      if (lit) { g.save(); g.translate(cx, cy); g.scale(rx * ring, ry * ring); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); const [a, b, c] = low ? ["rgba(200,70,40,", "rgba(120,40,30,", "rgba(60,25,25,"] : ["rgba(255,176,90,", "rgba(190,104,44,", "rgba(96,56,34,"]; gr.addColorStop(0, a + 0.62 * breathe + ")"); gr.addColorStop(0.38, b + 0.42 * breathe + ")"); gr.addColorStop(0.85, c + "0.3)"); gr.addColorStop(1, c + "0.16)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); }
      g.drawImage(layers.gd, 0, 0, w, h);
      if (lit) { g.save(); g.beginPath(); g.ellipse(cx, cy, rx * ring, ry * ring, 0, 0, TAU); g.clip(); g.globalAlpha = low ? 0.4 : 1; g.drawImage(layers.gl, 0, 0, w, h); g.restore(); }
      g.beginPath(); g.ellipse(cx, cy, rx * ring, ry * ring, 0, 0, TAU); g.setLineDash([5 * k, 9 * k]); g.lineWidth = 1.6; g.strokeStyle = GOLD; g.globalAlpha = 0.45; g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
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
        const e = exits[i], u = (t - e.t0) / (e.type === "kneel" ? 1.4 : 0.75);
        if (u >= 1 || (still && u > 0.3)) { exits.splice(i, 1); continue; }
        const p = still ? { dx: 0, dy: 0, rot: 0, alpha: 1 - u / 0.3, scale: 1, sy: 1 } : K.exitPose(e.type, u, e.away, k, e.c.seed);
        if (p.curl) e.c.a.curl = 1; if (p.alert) e.c.a.alert = 1;
        K.drawBeast(g, e.c, e.x, e.y, k, t, e.lit, e.away + (p.flip ? 0 : Math.PI), p);
      }
      /* The keepers: the player's own picture at the left of the fire, and a
         second person's at the right, turned to face it. A character with
         no body yet sits behind a log. */
      const mood = s.phase === "dawn" ? "proud" : s.phase === "out" ? "tired" : low || cam.shake > 0.2 ? "surprised" : "calm";
      const keeper = (pid, side, mine) => {
        const kp = keepers[pid]; if (!kp || h < 230) return; const img = kp.moods[mood] || kp.moods.calm; if (!img) return;
        const unit = (100 * Math.max(k, 0.9)) / 400, wide = kp.box[2] * unit, tall = kp.box[3] * unit, gx = cx + side * (low ? 92 : 106) * Math.max(k, 0.8) + (low && !still ? Math.sin(t * 23 + side) * 0.8 : 0), gy = cy + (kp.whole ? 32 : 26) * k;
        if (mine) lean += ((tq ? clamp((tq.x - gx) / w * 0.6, -0.16, 0.16) : 0) - lean) * 0.12;
        const bob = mine ? nod : Math.max(0, Math.sin(t * 5.3 + 2)) * 0.5, up = mine ? hop : Math.max(0, Math.sin(t * 1.7)) * 0.25, cheer = s.phase === "dawn" && !still ? Math.abs(Math.sin(t * 4 + side)) * 6 * k : 0;
        shadow(gx, gy - 14 * k, 26 * k, 9 * k, 0.5);
        g.save(); g.translate(gx, gy - (still ? 0 : up * 8 * k) - cheer); g.rotate(still ? 0 : (mine ? lean : 0) * -side * -1 + bob * 0.06 * -side); g.scale(-side, still ? 1 : 1 - bob * 0.03);
        /* The figure's own middle is the mark's, 256 across. */
        g.drawImage(img, -(256 - kp.box[0]) * unit, -tall, wide, tall); g.restore();
        if (!kp.whole) { g.lineCap = "round"; g.strokeStyle = "#1c120c"; g.lineWidth = 13 * k; g.beginPath(); g.moveTo(gx - 30 * k, gy + 1 * k); g.lineTo(gx + 30 * k, gy + 3 * k); g.stroke(); g.strokeStyle = "#5a3a22"; g.lineWidth = 9 * k; g.stroke(); g.fillStyle = "#c9a26a"; g.beginPath(); g.arc(gx + side * 30 * k, gy + 2 * k, 3.6 * k, 0, TAU); g.fill(); }
        if (mate) { g.font = `${Math.round(13 * Math.max(1, k))}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const label = mine ? "You" : kp.name, tw = g.measureText(label).width + 12; g.fillStyle = plate.bg; g.globalAlpha = 0.9; g.beginPath(); g.roundRect ? g.roundRect(gx - tw / 2, gy + 14 * k, tw, 20, 4) : g.rect(gx - tw / 2, gy + 14 * k, tw, 20); g.fill(); g.globalAlpha = 1; g.fillStyle = plate.fg; g.fillText(label, gx, gy + 14 * k + 10.5); g.textAlign = "left"; }
      };
      keeper(who, -1, true); if (mate && mate !== who) keeper(mate, 1, false);
      /* The fire: stones, logs, a glow, and the flames. */
      for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.2, sx = cx + Math.cos(a) * 44 * k, sy = cy + 12 * k + Math.sin(a) * 17 * k; g.fillStyle = lit ? "#6f675c" : "#1a2224"; g.beginPath(); g.ellipse(sx, sy, 6.4 * k, 4.4 * k, 0, 0, TAU); g.fill(); g.fillStyle = "#1a1512"; g.beginPath(); g.ellipse(sx + Math.cos(a) * 1.6 * k, sy + 1.8 * k, 5.6 * k, 2.4 * k, 0, 0, TAU); g.fill(); }
      const LAID = [[-26, 9, 22, 2], [26, 9, -22, 2], [-30, 14, 30, 15], [-16, 20, 20, 19], [-34, 4, -12, 12], [34, 4, 12, 12], [-10, 24, 14, 24]]; g.lineCap = "round";
      for (let i = 0; i < s.logs && i < 7; i++) { const [a, b, c, d] = LAID[i]; g.strokeStyle = "#1c120c"; g.lineWidth = 11 * k; g.beginPath(); g.moveTo(cx + a * k, cy + b * k); g.lineTo(cx + c * k, cy + d * k); g.stroke(); g.strokeStyle = i % 2 ? "#6b452a" : "#5a3a22"; g.lineWidth = 7.5 * k; g.stroke(); g.fillStyle = "#c9a26a"; g.beginPath(); g.arc(cx + a * k, cy + b * k, 3 * k, 0, TAU); g.fill(); }
      const streak = s.combo >= 20 ? 3 : s.combo >= 10 ? 2 : s.combo >= 5 ? 1 : 0;
      if (lit) {
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.22 * breathe; g.fillStyle = low ? "#c8462a" : "#ff9838"; g.beginPath(); g.arc(cx, cy - 20 * k, (44 + streak * 8 + kick * 8) * k, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
        flames(g, cx, cy, k * (1 + 0.14 * kick), t, burn, streak, low, still);
        if (!still && R() < 0.06 + 0.04 * burn + 0.1 * streak) F.add({ x: cx + (R() - 0.5) * 22 * k, y: cy - 30 * k, vx: (R() - 0.5) * 16, vy: -(30 + R() * 50) * k, g: -8, drag: 0.4, shape: "dot", color: R() < 0.5 ? GOLD : WARM, size: 1.4, life: 1 + R() * 1.2 });
      } else { g.fillStyle = "#e8502a"; for (const [a, b] of [[-8, 12], [6, 15], [14, 9]]) { g.globalAlpha = still ? 0.7 : 0.5 + 0.3 * Math.sin(t * 1.3 + a); g.beginPath(); g.arc(cx + a * k, cy + b * k, 2.2 * k, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      drawArcs(g, arcs, t, k); F.draw(g, k);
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
        const { x, y } = place(c), [over, under] = ROOM[c.kind], size = (BEASTS[c.kind].size || 1) * k, pw = g.measureText(c.text).width + 16;
        const above = y - over * size - ph / 2 - 3, below = y + under * size + ph / 2 + 3, up = (y < cy && above >= ph / 2 + 4) || below > h - ph / 2 - 4;
        list.push({ c, w: pw, h: ph, x, y: up ? above : below });
      }
      const f = { x: cx, y: cy - 18 * k, w: 100 * k, h: 116 * k, fixed: true }, keep = (q) => { q.x = clamp(q.x, q.w / 2 + 4, w - q.w / 2 - 4); q.y = clamp(q.y, q.h / 2 + 4, h - q.h / 2 - 4); };
      list.forEach(keep);
      for (let n = 0; n < 10; n++) { let moved = false; const all = [f, ...list]; for (let i = 0; i < all.length; i++) for (let j = Math.max(1, i + 1); j < all.length; j++) { const a = all[i], b = all[j], ox = (a.w + b.w) / 2 + 4 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 3 - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue; moved = true; const flat = oy <= ox, dd = flat ? oy : ox, sign = flat ? (b.y >= a.y ? 1 : -1) : (b.x >= a.x ? 1 : -1), half = a.fixed ? 1 : 0.5; if (flat) { b.y += sign * dd * half; if (!a.fixed) a.y -= sign * dd * half; } else { b.x += sign * dd * half; if (!a.fixed) a.x -= sign * dd * half; } keep(b); if (!a.fixed) keep(a); } if (!moved) break; }
      for (const q of list) {
        const c = q.c; c._px = c._px == null ? q.x : c._px + (q.x - c._px) * 0.3; c._py = c._px == null || c._py == null ? q.y : c._py + (q.y - c._py) * 0.3;
        const jolt = c.a.taunt && !still ? Math.sin(t * 60) * c.a.taunt * 4 : 0, x0 = c._px - q.w / 2 + jolt, y0 = c._py - q.h / 2, B = BEASTS[c.kind];
        g.globalAlpha = (c.p > s.light + 0.02 && !c.target ? 0.86 : 1) * clamp((1.0 - c.p) / 0.05) * (c.curlFor > 0 ? 0.45 : 1);
        g.beginPath(); g.roundRect ? g.roundRect(x0, y0, q.w, q.h, 5) : g.rect(x0, y0, q.w, q.h); g.fillStyle = plate.bg; g.fill();
        g.lineWidth = c.target ? 2.5 : 1; g.strokeStyle = c.target || B.friend ? GOLD : c.carry ? WARM : "rgba(246,239,217,.45)"; if (B.friend && !c.target) g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]);
        const done = c.text.slice(0, c.done), dw = g.measureText(done).width; g.textAlign = "left"; g.fillStyle = plate.dim; g.fillText(done, x0 + 8, y0 + q.h / 2 + 1); if (done) g.fillRect(x0 + 8, y0 + q.h - 5, dw, 2);
        g.fillStyle = plate.fg; g.fillText(c.text.slice(c.done), x0 + 8 + dw, y0 + q.h / 2 + 1); g.globalAlpha = 1;
      }
    }
    function paint() {
      hud("wave", `${s.wave} of 3`); hud("logs", String(s.logs)); hud("score", s.score.toLocaleString("en-US")); hud("streak", s.combo >= 5 ? `${s.combo}, ${s.combo >= 20 ? "three times" : s.combo >= 10 ? "double" : "half again"}` : String(s.combo));
      const c = target, want = c ? `${c.text.slice(0, c.done)} \u2502 ${c.text.slice(c.done)}` : auto ? "Type here to take over" : "Type a word you see";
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
    const sync = () => root.querySelectorAll("[data-set]").forEach((b) => { const [kk, v] = b.dataset.set.split(":"), cur = { pace: String(pace), motion: still ? "off" : "on", sound: S.isOn() ? "on" : "off", music: S.musicOn() ? "on" : "off", auto: auto ? "on" : "off", shell: root.dataset.theme, who, mate: mate || "none" }[kk]; b.setAttribute("aria-pressed", String(cur === v)); });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-set],[data-do]"); if (!b) return;
      if (b.dataset.do) { const what = b.dataset.do; if (what === "low") { s.logs = 1; title("One log left", 1600); } else if (what === "dawn") { s.phase = "dawn"; wait = 7; s.creatures.length = 0; target = null; title("Dawn", 5000); S.play("fire", "dawn"); } else if (s.phase === "wave" && BEASTS[what]) come(what); return; }
      const [kk, v] = b.dataset.set.split(":");
      if (kk === "who") who = v; if (kk === "mate") mate = v === "none" ? "" : v; if (kk === "pace") pace = Number(v); if (kk === "motion") still = v === "off"; if (kk === "sound") S.on(v === "on"); if (kk === "music") S.music(v === "on");
      if (kk === "auto") { auto = v === "on"; letGo(); if (!auto) input.focus(); } if (kk === "shell") { root.dataset.theme = v; resize(); }
      sync();
    });
    sync();
    window.KTF2.stage = { state: s, key, fx: F, costs };
  }

  /* ================= the gallery ================= */
  const MOMENTS = [["take", "First letter"], ["key", "A key"], ["miss", "A wrong key"], ["near", "A near thing"], ["beat", "Beaten"], ["clean", "Beaten cleanly"], ["chain", "In a chain"], ["reach", "It reaches the fire"]];
  const FLIES = { dot: "wing dust", chip: "chips of shell", fur: "tufts of fur", feather: "feathers", drop: "drops", ring: "rings of sound", quill: "quills", star: "motes of light", leaf: "leaves" };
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
  window.KTF2.startStage = startStage; window.KTF2.startGallery = startGallery;
})();
