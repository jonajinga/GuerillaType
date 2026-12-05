/* The live scene's script (inlined into scene.html by scene-page.mjs). Plain JS, no imports: anime.js is on
   window.anime. Every animation goes in RUN, so reduced motion can stop them all, and the check can count. */
(() => {
  const S = __S__, OS = __OS__;
  const { animate } = window.anime;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const room = $("#room"), yard = $("#yard"), svgs = [room, yard];
  const RUN = new Set();
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = media.matches;
  window.sceneRunning = () => RUN.size;

  /* run an anime.js animation of a plain object; resolves when done (at once under reduced motion). A tween
     given a job (o.job) can be cut short: job.cancel() stops it and resolves it where it stands. */
  function tween(obj, to, o = {}) {
    if (reduced && !o.force) { Object.assign(obj, to); o.onUpdate && o.onUpdate(); return Promise.resolve(); }
    if (o.job && o.job.dead) return Promise.resolve();
    return new Promise((res) => {
      const rec = { a: null, res };
      const a = rec.a = animate(obj, { ...to, duration: o.duration || 600, ease: o.ease || "linear", loop: o.loop || 0, alternate: !!o.alternate, delay: o.delay || 0,
        onUpdate: () => o.onUpdate && o.onUpdate(),
        onComplete: () => { RUN.delete(a); o.job && o.job.tweens.delete(rec); res(); } });
      RUN.add(a);
      if (o.job) o.job.tweens.add(rec);
    });
  }
  const loops = [];
  function loop(obj, to, o) { // a looping animation that runs while motion is allowed
    const L = { start() { if (reduced || L.a) return; L.a = animate(obj, { ...to, duration: o.duration, ease: o.ease || "linear", loop: true, alternate: !!o.alternate, onUpdate: () => o.onUpdate() }); RUN.add(L.a); },
      stop() { if (L.a) { L.a.pause(); RUN.delete(L.a); L.a = null; } o.rest && o.rest(); } };
    loops.push(L); return L;
  }
  const wait = (ms, job) => (reduced ? Promise.resolve() : tween({ t: 0 }, { t: 1 }, { duration: ms, job }));
  const setCls = (c, on) => svgs.forEach((s) => s.classList.toggle(c, on));
  const press = (id, on) => { const b = document.getElementById(id); if (b) b.setAttribute("aria-pressed", on ? "true" : "false"); };

  /* ---- sound: WebAudio, made here, quiet; nothing until a button is pressed ---- */
  let ac = null, master = null, muted = false, crackle = null, tune = null;
  function audio() {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ac.destination); }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function click(up = true) {
    const a = audio(), t = a.currentTime, n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * 0.03, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
    n.buffer = b; const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = up ? 3200 : 2400; f.Q.value = 2;
    const g = a.createGain(); g.gain.value = 0.35; n.connect(f).connect(g).connect(master); n.start(t);
    const o = a.createOscillator(), og = a.createGain(); o.frequency.value = up ? 1800 : 1400; og.gain.setValueAtTime(0.05, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.025); o.connect(og).connect(master); o.start(t); o.stop(t + 0.03);
  }
  function fireSound(on) {
    if (crackle) { crackle.stop(); crackle = null; }
    if (!on || !ac) return;
    const a = ac, len = a.sampleRate * 4, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
    let br = 0;
    for (let i = 0; i < len; i++) { br = (br + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = br * 0.5; } // a low hiss
    for (let k = 0; k < 70; k++) { const at = Math.floor(Math.random() * (len - 2000)), l = 60 + Math.random() * 500, amp = 0.15 + Math.random() * 0.5; for (let i = 0; i < l; i++) d[at + i] += (Math.random() * 2 - 1) * amp * Math.pow(1 - i / l, 3); }
    const s = a.createBufferSource(); s.buffer = b; s.loop = true;
    const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2600; const g = a.createGain(); g.gain.value = 0.22;
    s.connect(f).connect(g).connect(master); s.start(); crackle = s;
  }
  // the radio's tune: an original music-box air in G major, eight bars, through a small speaker
  const AIR = [[67, 1], [71, 1], [74, 2], [72, 1], [71, 1], [69, 2], [67, 1], [69, 1], [71, 1], [74, 1], [76, 2], [74, 2],
    [72, 1], [71, 1], [69, 1], [67, 1], [69, 2], [64, 2], [66, 1], [67, 1], [69, 1], [71, 1], [67, 4]];
  function radioSound(on) {
    if (tune) { clearTimeout(tune.timer); tune.bus.disconnect(); tune = null; }
    if (!on || !ac) return;
    const a = ac, bus = a.createGain(), lp = a.createBiquadFilter(), hp = a.createBiquadFilter();
    bus.gain.value = 0.16; lp.type = "lowpass"; lp.frequency.value = 2400; hp.type = "highpass"; hp.frequency.value = 280;
    bus.connect(hp).connect(lp).connect(master);
    const beat = 0.32, bar = () => {
      let t = a.currentTime + 0.05;
      for (const [m, l] of AIR) {
        const fr = 440 * Math.pow(2, (m - 69) / 12);
        for (const [mul, gn] of [[1, 1], [2, 0.25], [3.01, 0.08]]) { const o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = fr * mul; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * gn, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + beat * l * 1.6 + 0.2); o.connect(g).connect(bus); o.start(t); o.stop(t + beat * l * 1.6 + 0.3); }
        t += beat * l;
      }
      tune.timer = setTimeout(bar, (t - a.currentTime) * 1000 + 600);
    };
    tune = { bus, timer: 0 }; bar();
  }

  /* ---- the room's frame and the painter's order for what moves ---- */
  const at = (u, v, z = 0) => [(u - v) * S * 0.8660254, (u + v) * S / 2 - z * S];
  const things = $(".l-things", room);
  function resort(el, u, v) {
    const r = 0.25;
    let before = null;
    for (const c of things.children) {
      if (c === el || c.id === "mGor" || c.id === "mDog" || !c.dataset.fb) continue;
      const [u0, v0, u1, v1] = c.dataset.fb.split(" ").map(Number);
      const front = (u0 >= u + r - 0.02 && v1 > v - r) || (v0 >= v + r - 0.02 && u1 > u - r);
      if (front && c.style.display !== "none") { before = c; break; }
    }
    things.insertBefore(el, before);
  }
  // a moving figure: its pose groups (data-p), its place in the frame, its facing
  function figure(el, kind) {
    const F = { el, u: 0, v: 0, mir: false, pose: null,
      place(u, v) { F.u = u; F.v = v; const [x, y] = at(u, v); el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); resort(el, u, v); },
      face(m) { F.mir = m; $(".mir", el).setAttribute("transform", m ? "scale(-1 1)" : ""); },
      show(p) { if (F.pose === p) return; F.pose = p; $$(`.${kind}`, el).forEach((g) => g.setAttribute("visibility", g.dataset.p === p ? "visible" : "hidden")); },
      on(b) { el.style.display = b ? "" : "none"; } };
    return F;
  }
  const gor = figure($("#mGor"), "gp"), dog = figure($("#mDog"), "dp");
  const deskGor = $("#deskGor"), bedDog = $("#bedDog");
  // walking along the floor grid: one straight leg at a time, the walk frames swapping by distance (step)
  async function walkTo(F, pts, frames, speed, job, step = 0.22) {
    for (const [u, v] of pts) {
      if (job && job.dead) return;
      const du = u - F.u, dv = v - F.v, len = Math.hypot(du, dv); if (len < 1e-3) continue;
      // the sprite faces screen right; it turns for a leg that runs left on the screen (a pure diagonal keeps its facing)
      if (Math.abs(du - dv) > 1e-3) F.face(du - dv < 0);
      const o = { u: F.u, v: F.v }, start = [F.u, F.v];
      await tween(o, { u, v }, { job, duration: len * speed, onUpdate: () => { F.place(o.u, o.v); const d = Math.hypot(o.u - start[0], o.v - start[1]); F.show(frames[Math.floor(d / step) % frames.length]); } });
      if (job && job.dead) return;
      F.place(u, v);
    }
  }
  const CFG = __CFG__, SEAT_OFF = CFG.seat, DOOR_SPOT = [0.85, 2.75];
  let where = "desk", busy = false, job = null;
  const lock = async (fn) => { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } };
  async function standUp(j) { if (where !== "desk") return; deskGor.style.display = "none"; gor.on(true); gor.face(false); gor.show("idle"); gor.place(...SEAT_OFF); where = "floor"; await wait(250, j); }
  async function sitDown(j) { await walkTo(gor, [SEAT_OFF], ["walk1", "walk2"], 650, j); if (j && j.dead) return; gor.show("idle"); await wait(200, j); if (j && j.dead) return; gor.on(false); deskGor.style.display = ""; where = "desk"; }
  const snapDesk = () => { gor.on(false); deskGor.style.display = ""; where = "desk"; };
  const toDoor = async () => { await standUp(); if (where === "door") return; await walkTo(gor, [[1.7, SEAT_OFF[1]], [1.7, DOOR_SPOT[1]], DOOR_SPOT], ["walk1", "walk2"], 650); gor.face(true); gor.show("idle"); where = "door"; };
  const fromDoor = async () => { await walkTo(gor, [[1.7, DOOR_SPOT[1]], [1.7, SEAT_OFF[1]], SEAT_OFF], ["walk1", "walk2"], 650); await sitDown(); };

  /* ---- a way across the floor: round the furniture (a grid search over the things' footprints, pulled straight) ---- */
  const BLOCK = ["desk", "bookcase", "stove", "bed", "lamp", "plant", "stool"];
  function route(from, to) {
    const rects = BLOCK.map((id) => $(`.l-things > [data-id="${id}"]`, room)).filter(Boolean).map((g) => g.dataset.fb.split(" ").map(Number));
    const H = 0.1, R = 0.27, U0 = 0.2, U1 = 4.85, V0 = 0.2, V1 = 3.85, NU = Math.round((U1 - U0) / H) + 1, NV = Math.round((V1 - V0) / H) + 1;
    const near = (u, v, p) => Math.hypot(u - p[0], v - p[1]) < 0.45;
    const free = (u, v) => near(u, v, from) || near(u, v, to) || (u >= U0 && u <= U1 && v >= V0 && v <= V1 && !rects.some(([a, b, c, d]) => u > a - R && u < c + R && v > b - R && v < d + R));
    const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.04); for (let i = 0; i <= n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
    if (clear(from, to)) return [to];
    const cell = (p) => [Math.max(0, Math.min(NU - 1, Math.round((p[0] - U0) / H))), Math.max(0, Math.min(NV - 1, Math.round((p[1] - V0) / H)))];
    const pos = (i, k) => [U0 + i * H, V0 + k * H], key = (i, k) => i * NV + k;
    const [si, sk] = cell(from), [gi, gk] = cell(to), g = new Map([[key(si, sk), 0]]), prev = new Map(), open = [[0, si, sk]], done = new Set();
    let found = false;
    while (open.length) {
      open.sort((a, b) => a[0] - b[0]); const [, i, k] = open.shift(), kk = key(i, k);
      if (done.has(kk)) continue; done.add(kk);
      if (i === gi && k === gk) { found = true; break; }
      for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const a = i + di, b = k + dk; if (a < 0 || b < 0 || a >= NU || b >= NV) continue;
        const [pu, pv] = pos(a, b); if (!free(pu, pv)) continue;
        const c = g.get(kk) + Math.hypot(di, dk); if (c >= (g.get(key(a, b)) ?? 1e9)) continue;
        g.set(key(a, b), c); prev.set(key(a, b), kk); open.push([c + Math.hypot(a - gi, b - gk), a, b]);
      }
    }
    if (!found) return [to];
    const pts = []; for (let n = key(gi, gk); n !== undefined; n = prev.get(n)) pts.unshift(pos(Math.floor(n / NV), n % NV));
    pts[0] = from; pts[pts.length - 1] = to;
    const out = [], at0 = [0]; let a = 0;                      // pull the string straight: the farthest point still in sight
    while (a < pts.length - 1) { let b = pts.length - 1; while (b > a + 1 && !clear(pts[a], pts[b])) b--; out.push(pts[b]); a = b; }
    return out;
  }

  /* ---- the door: a flipbook of its leaf every 7.5 degrees ---- */
  const dfs = $$(".df", room);
  let doorA = 0;
  const showDoor = (a) => { const k = Math.round(a / 7.5); dfs.forEach((g, i) => g.setAttribute("visibility", i === k ? "visible" : "hidden")); };
  async function door(open) { const o = { a: doorA }; await tween(o, { a: open ? 90 : 0 }, { duration: 900, ease: "inOutSine", onUpdate: () => showDoor(o.a) }); doorA = open ? 90 : 0; showDoor(doorA); press("door", open); $("#door").textContent = open ? "Close the door" : "Open the door"; }

  /* ---- the pet: wakes, runs to the door, sits by the gorilla; again, it goes back to bed ---- */
  const BED = [3.9, 1.55];
  let dogOut = false;
  async function greet() {
    if (!dogOut) {
      await toDoor(); if (doorA < 90) await door(true);
      bedDog.style.display = "none"; dog.on(true); dog.face(true); dog.show("sit"); dog.place(...BED); await wait(300);
      await walkTo(dog, [[BED[0], 2.3], [2.55, 2.3], [2.55, 2.95]], ["runA", "runC", "runB", "runD"], 260, null, 0.12); dog.face(true);
      dog.face(true); dog.show("sit"); gor.face(false); gor.show("greet"); dogOut = true; await wait(900); gor.show("idle");
    } else {
      await walkTo(dog, [[2.55, 2.3], [BED[0], 2.3], BED], ["runA", "runC", "runB", "runD"], 330, null, 0.12);
      dog.on(false); bedDog.style.display = ""; dogOut = false;
    }
  }
  async function stretch() {
    const back = where === "desk";
    await standUp(); gor.show("stretch"); await wait(1500); gor.show("idle"); await wait(250);
    if (back) await sitDown();
  }


  /* ---- small movements ---- */
  // typing: the hands take turns on the keys
  const taps = $$(".tap", room);
  const tapO = { t: 0 };
  loop(tapO, { t: 1 }, { duration: 900, onUpdate: () => { const k = [0, 1, 0, 2, 1, 0, 2, 0][Math.floor(tapO.t * 8) % 8]; taps.forEach((g, i) => g.setAttribute("visibility", i === k ? "visible" : "hidden")); }, rest: () => taps.forEach((g, i) => g.setAttribute("visibility", i ? "hidden" : "visible")) });
  // the cursor blinks
  const cur = $("#cursor"), curO = { t: 0 };
  loop(curO, { t: 1 }, { duration: 1060, onUpdate: () => cur && cur.setAttribute("visibility", curO.t < 0.5 ? "visible" : "hidden"), rest: () => cur && cur.setAttribute("visibility", "visible") });
  // the dog breathes in its sleep
  const breath = $(".dog-breath", room), brO = { s: 0 };
  loop(brO, { s: 1 }, { duration: 1700, ease: "inOutSine", alternate: true, onUpdate: () => breath && breath.setAttribute("transform", `scale(1 ${(1 + brO.s * 0.045).toFixed(4)})`), rest: () => breath && breath.removeAttribute("transform") });
  // firelight: the flames and their pools flicker
  const flick = [...$$(".flicker", room), ...$$(".flame", room)], flO = { t: 0 };
  loop(flO, { t: 1 }, { duration: 2400, onUpdate: () => { const T = flO.t * 6.283; flick.forEach((e, i) => e.style.opacity = (0.82 + 0.1 * Math.sin(T * 3 + i) + 0.08 * Math.sin(T * 7.3 + i * 2)).toFixed(3)); }, rest: () => flick.forEach((e) => (e.style.opacity = "")) });
  // the string lights twinkle a little
  const tw = $$(".twinkle", room), twO = { t: 0 };
  loop(twO, { t: 1 }, { duration: 5200, onUpdate: () => { const T = twO.t * 6.283; tw.forEach((e, i) => e.style.opacity = (0.86 + 0.14 * Math.sin(T * 2 + i * 1.7)).toFixed(3)); }, rest: () => tw.forEach((e) => (e.style.opacity = "")) });
  // outside: chimney smoke rises and thins
  const smoke = $(".smoke", yard), smO = { t: 0 };
  loop(smO, { t: 1 }, { duration: 3600, ease: "inOutSine", alternate: true, onUpdate: () => smoke && smoke.setAttribute("transform", `translate(${(smO.t * 3).toFixed(1)} ${(-smO.t * 6).toFixed(1)})`), rest: () => smoke && smoke.removeAttribute("transform") });
  // the flag waves
  const flag = $(".flag", yard), [fx, fy] = flag.dataset.at.split(" ").map(Number), cloth = $(".flag-cloth", flag), band = $(".flag-band", flag), fgO = { p: 0 };
  function flagD(ph) {
    const L = 0.95 * OS, H = 0.55 * OS, w = (t) => Math.sin(t * 3.2 + ph) * 0.07 * OS * t, top = [], bot = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; top.push([fx + L * t, fy - H + w(t) + t * 0.06 * OS]); bot.push([fx + L * t * 0.97, fy + w(t) + t * 0.02 * OS]); }
    const P = (p) => p.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L");
    return [`M${P([...top, ...bot.reverse()])}Z`, `M${P(top.map(([x, y]) => [x, y + H * 0.36]))}`];
  }
  loop(fgO, { p: 6.2832 }, { duration: 1600, onUpdate: () => { const [a, b] = flagD(-fgO.p); cloth.setAttribute("d", a); band.setAttribute("d", b); }, rest: () => { const [a, b] = flagD(0); cloth.setAttribute("d", a); band.setAttribute("d", b); } });
  // leaves fall from the trees, one at a time, and drift
  const leaves = $$(".leaf", yard);
  leaves.forEach((e, i) => {
    const x0 = +e.dataset.x, y0 = +e.dataset.y, g = +e.dataset.g, o = { t: 0 };
    loop(o, { t: 1 }, { duration: 6000 + i * 700, onUpdate: () => { const t = (o.t + i * 0.37) % 1; if (t > 0.8) { e.setAttribute("visibility", "hidden"); return; } const k = t / 0.8; e.setAttribute("visibility", "visible"); e.setAttribute("transform", `translate(${(x0 + Math.sin(k * 9 + i) * 0.35 * OS + k * 0.5 * OS).toFixed(1)} ${(y0 + (g - y0 + 0.2 * OS) * k).toFixed(1)}) rotate(${(Math.sin(k * 7 + i) * 60).toFixed(0)})`); }, rest: () => e.setAttribute("visibility", "hidden") });
  });
  const startAll = () => loops.forEach((l) => l.start()), stopAll = () => { loops.forEach((l) => l.stop()); for (const a of RUN) a.pause(); RUN.clear(); };

  /* ---- the switches: the gorilla goes to each one, reaches it, and the thing changes as the hand lands ---- */
  const on = { lamp: false, radio: false, fire: false, lights: false };
  function setSwitch(s, v) { on[s] = v; click(v); setCls("s-" + s, v); press("s-" + s, v); if (s === "fire") fireSound(v && !muted); if (s === "radio") radioSound(v && !muted); }
  const newJob = () => { const j = { dead: false, tweens: new Set(), phase: "", applied: false, apply: null,
    cancel() { j.dead = true; for (const t of [...j.tweens]) { t.a.pause(); RUN.delete(t.a); t.res(); } j.tweens.clear(); },
    finish() { if (!j.applied) { j.applied = true; j.apply && j.apply(); } } }; return j; };
  window.sceneJob = () => (job ? job.phase : "");
  async function operate(s) {
    const flip = () => setSwitch(s, !on[s]);
    if (reduced) { flip(); return; }                      // reduced motion: it changes at once, the gorilla stays at the desk
    if (job) { const old = job; job = null; old.cancel(); old.finish(); }   // a second press: the pending change lands now, the new one starts from here
    else if (busy) { flip(); return; }                    // another move holds the gorilla: the switch just changes
    const j = newJob(); job = j; busy = true; j.apply = flip;
    const cfg = CFG.sw[s], gone = () => j.dead;
    try {
      if (where === "desk") { j.phase = "up"; await standUp(j); if (gone()) return; }
      j.phase = "walk"; gor.show("walk1");
      await walkTo(gor, route([gor.u, gor.v], cfg.spot), ["walk1", "walk2"], 650, j); if (gone()) return;
      gor.face(cfg.mir); gor.show("idle"); await wait(160, j); if (gone()) return;
      j.phase = "reach";
      gor.show(`r-${s}-0`); await wait(240, j); if (gone()) return;
      gor.show(`r-${s}-1`); await wait(100, j); if (gone()) return;
      j.phase = "touch"; j.finish();                       // the hand is on it: the thing changes now, with its click
      await wait(560, j); if (gone()) return;
      gor.show(`r-${s}-0`); await wait(200, j); if (gone()) return;
      gor.show("idle"); await wait(160, j); if (gone()) return;
      j.phase = "back"; gor.show("walk1");
      await walkTo(gor, route([gor.u, gor.v], SEAT_OFF), ["walk1", "walk2"], 650, j); if (gone()) return;
      j.phase = "sit"; await sitDown(j);
    } finally { if (job === j) { job = null; busy = false; j.phase = ""; } }
  }

  /* ---- a fade between times of day: a still copy of what was there fades out over the new look ---- */
  const dropGhosts = () => $$(".ghost").forEach((g) => g.parentNode.removeChild(g));
  function crossfade() {
    if (reduced) return;
    dropGhosts();
    const ghosts = svgs.map((sv) => {
      const w = document.createElement("div");
      w.innerHTML = sv.outerHTML.replace(/\bid="([^"]+)"/g, 'id="$1-g"').replace(/url\(#([^)]+)\)/g, "url(#$1-g)");
      const g = w.firstElementChild; g.classList.add("ghost"); g.removeAttribute("role"); g.setAttribute("aria-hidden", "true");
      sv.parentNode.appendChild(g); return g;
    });
    const o = { t: 1 };
    tween(o, { t: 0 }, { duration: 600, ease: "inOutSine", onUpdate: () => ghosts.forEach((g) => (g.style.opacity = o.t.toFixed(3))) }).then(() => ghosts.forEach((g) => g.parentNode && g.parentNode.removeChild(g)));
  }

  /* ---- buttons ---- */
  const go = (id, fn) => document.getElementById(id).addEventListener("click", () => { audio(); fn(); });
  go("walk", () => lock(async () => { click(); if (where === "door") await fromDoor(); else await toDoor(); }));
  go("stretch", () => lock(async () => { click(); await stretch(); }));
  go("door", () => lock(async () => { click(); await door(doorA < 45); }));
  go("greet", () => lock(async () => { click(); await greet(); }));
  for (const t of ["day", "dusk", "night"]) go("t-" + t, () => { click(); if (!svgs[0].classList.contains("t-" + t)) crossfade(); ["day", "dusk", "night"].forEach((x) => { setCls("t-" + x, x === t); press("t-" + x, x === t); }); setCls("s-porch", t !== "day"); });
  for (const s of Object.keys(on)) go("s-" + s, () => operate(s));
  go("mute", () => { muted = !muted; press("mute", muted); master.gain.value = muted ? 0 : 0.5; if (muted) { fireSound(false); radioSound(false); } else { fireSound(on.fire); radioSound(on.radio); } });
  const setReduced = (r) => {
    reduced = r; press("reduce", r);
    if (r) { if (job) { const j = job; job = null; j.cancel(); j.finish(); busy = false; snapDesk(); } dropGhosts(); stopAll(); } else startAll();
  };
  document.getElementById("reduce").addEventListener("click", () => setReduced(!reduced));
  media.addEventListener("change", () => setReduced(media.matches));
  const setTheme = (dark) => { document.body.classList.toggle("dark", dark); svgs.forEach((s) => { s.classList.toggle("m-dark", dark); s.classList.toggle("m-light", !dark); }); press("theme", dark); };
  document.getElementById("theme").addEventListener("click", () => setTheme(!document.body.classList.contains("dark")));
  setTheme(matchMedia("(prefers-color-scheme: dark)").matches);
  if (reduced) press("reduce", true); else startAll();
  window.scene = { walk: () => $("#walk").click(), stopAll, startAll };
})();
