/* The kit under the trials of plans/new-games.md. A trial is one page:
   index.html, kit.css, this file, and the game's own file. None of it is
   site code, and none of it is in the build.

   It gives a game: a painted stage that keeps to the screen's ratio, keys
   from a keyboard and from a keyboard on the page (standing in for the
   site's own), low sounds with a switch, a typist to stand in for another
   person, and the start and end cards. */
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
export function rng(seed = 1) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], clamp(t))).toString(16).padStart(2, "0")).join(""); };
export const alpha = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
const Q = new URLSearchParams(location.search);
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
export const dark = () => { const d = document.documentElement.dataset.theme; return d ? d === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; };

/* ---------- The stage: a canvas painted every frame, as sharp as the
   screen up to 2. paint(c, w, h, t, dt) works in CSS pixels. */
export function stage(canvas, paint) {
  const c = canvas.getContext("2d"); let w = 0, h = 0, t0 = performance.now(), last = t0, on = true;
  const fit = () => { const r = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); w = Math.max(1, r.width); h = Math.max(1, r.height); canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); c.setTransform(k, 0, 0, k, 0, 0); };
  new ResizeObserver(fit).observe(canvas); fit();
  const frame = (now) => { if (!on) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; paint(c, w, h, (now - t0) / 1000, dt); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  return { stop() { on = false; }, get w() { return w; }, get h() { return h; } };
}

/* ---------- Keys. onKey gets one character, or "Backspace", or "Enter". */
export function keys(onKey) {
  const h = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && /^(SELECT|BUTTON|A)$/.test(e.target.tagName) && (e.key === "Enter" || e.key === " ")) return;
    if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") { e.preventDefault(); onKey(e.key); }
  };
  addEventListener("keydown", h); return () => removeEventListener("keydown", h);
}
/* The keyboard on the page, for a tap. rows: "letters" | "marks" | "digits". */
const ROWS = {
  letters: ["qwertyuiop", "asdfghjkl", "zxcvbnm"],
  marks: ["()[]{}<>", "\"'`.,;:", "!?-_/=+*"],
  digits: ["1234567890"],
};
export function board(el, onKey, { sets = ["letters"], enter = true, caps = false } = {}) {
  el.textContent = ""; el.className = "kb"; let set = 0, up = false;
  const draw = () => {
    el.textContent = "";
    const rows = ROWS[sets[set]].slice();
    rows.forEach((r, i) => {
      const row = document.createElement("div"); row.className = "kb__row";
      if (i === rows.length - 1 && caps && sets[set] === "letters") row.append(key("Shift", "shift", up));
      for (const ch of r) row.append(key(up ? ch.toUpperCase() : ch, ch));
      if (i === rows.length - 1) row.append(key("Back", "Backspace"));
      el.append(row);
    });
    const foot = document.createElement("div"); foot.className = "kb__row";
    if (sets.length > 1) foot.append(key(sets[(set + 1) % sets.length] === "letters" ? "abc" : sets[(set + 1) % sets.length] === "marks" ? "( ) ;" : "123", "set"));
    foot.append(key("space", " ", false, "kb__space")); if (enter) foot.append(key("Enter", "Enter"));
    el.append(foot);
  };
  const key = (label, v, lit = false, cls = "") => { const b = document.createElement("button"); b.type = "button"; b.className = "kb__key " + cls + (label.length > 1 ? " kb__key--wide" : "") + (lit ? " is-on" : ""); b.textContent = label; b.dataset.v = v; b.tabIndex = -1; return b; };
  el.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".kb__key"); if (!b) return; e.preventDefault(); const v = b.dataset.v;
    if (v === "set") { set = (set + 1) % sets.length; draw(); return; }
    if (v === "shift") { up = !up; draw(); return; }
    onKey(up && v.length === 1 ? v.toUpperCase() : v); if (up) { up = false; draw(); }
  });
  draw();
}

/* ---------- Sound: made here, low, on at the start, with a switch. A sound
   is never the only sign of anything. */
let ac = null, master = null, soundOn = Q.get("sound") !== "off";
const PENTA = [0, 2, 4, 7, 9];
export const sound = {
  get on() { return soundOn; },
  set(v) { soundOn = v; if (master) master.gain.value = v ? 0.5 : 0; },
  wake() { if (ac || !soundOn) { if (ac && ac.state === "suspended") ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.5; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination); } catch { ac = null; } },
  /* A step of a five-note scale over root (Hz): notes that agree, so that
     quick typing is music and not noise. */
  step(i, root = 220) { const o = Math.floor(i / 5), s = ((i % 5) + 5) % 5; return root * Math.pow(2, o + PENTA[s] / 12); },
  tone(f, { dur = 0.18, type = "sine", gain = 0.12, at = 0, glide = 0, attack = 0.005 } = {}) {
    if (!ac || !soundOn) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * glide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise({ dur = 0.2, f = 1200, q = 1, gain = 0.08, at = 0, type = "bandpass", sweep = 0 } = {}) {
    if (!ac || !soundOn) return; const t = ac.currentTime + at, n = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; fl.type = type; fl.frequency.setValueAtTime(f, t); if (sweep) fl.frequency.exponentialRampToValueAtTime(Math.max(40, f * sweep), t + dur); fl.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t);
  },
  /* A low ground under the place: two soft notes that breathe. Returns stop. */
  ground(root = 110, fifth = 1.5, gain = 0.035) {
    if (!ac || !soundOn) return () => {}; const g = ac.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(gain, ac.currentTime + 2); g.connect(master);
    const os = [root, root * fifth, root * 2.005].map((f, i) => { const o = ac.createOscillator(); o.type = i === 2 ? "triangle" : "sine"; o.frequency.value = f; const og = ac.createGain(); og.gain.value = i === 2 ? 0.25 : 0.6; o.connect(og); og.connect(g); o.start(); return o; });
    const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 0.11; lg.gain.value = gain * 0.4; l.connect(lg); lg.connect(g.gain); l.start();
    return () => { try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.linearRampToValueAtTime(0, ac.currentTime + 0.8); setTimeout(() => { os.forEach((o) => o.stop()); l.stop(); }, 900); } catch {} };
  },
};

/* ---------- A typist to stand in for a person: keys near one speed and
   never quite even, a slip now and then, a breath before a word. */
export function typist({ wpm = 60, slip = 0.02, seed = 7 } = {}) {
  const r = rng(seed), base = 60000 / (wpm * 5);
  return {
    wpm,
    /* ms until the next key; `first` is the first key of a word. */
    gap(first = false) { const u = 0.7 + r() * 0.6; return base * u * (first ? 1.5 : 1) + (r() < 0.04 ? base * 1.5 : 0); },
    slips() { return r() < slip; },
    /* How long a whole word takes, in ms. */
    word(n) { let t = 0; for (let i = 0; i < n; i++) t += this.gap(i === 0) + (this.slips() ? base * 2.2 : 0); return t; },
  };
}

/* ---------- The page: a head, the stage, the line, the keyboard, and the
   start and end cards over the stage. One filled button at a time. */
export function shell({ title, rule, paces = null, pace = 60, more = "" }) {
  const root = document.getElementById("game");
  root.innerHTML = `
  <header class="head"><h1>${title}</h1>
    <div class="head__tools">
      <span class="hud" id="hud" aria-live="off"></span>
      <button type="button" class="quiet" id="snd" aria-pressed="true">Sound</button>
    </div></header>
  <div class="stagebox"><canvas id="stage" aria-hidden="true"></canvas>
    <div class="over" id="over" aria-hidden="true"></div>
    <div class="card" id="start"><p class="card__rule">${rule}</p>
      ${paces ? `<label class="pick">Your pace <select id="pace">${paces.map((p) => `<option value="${p}"${p === pace ? " selected" : ""}>${p} wpm</option>`).join("")}</select></label>` : ""}
      ${more}
      <button type="button" class="go" id="go">Start</button></div>
    <div class="card" id="end" hidden><div id="endbody"></div><button type="button" class="go" id="again">Again</button></div>
  </div>
  <div class="line" id="line" aria-live="polite"></div>
  <div id="kb"></div>
  <p class="sr" id="say" aria-live="assertive"></p>`;
  const $ = (id) => document.getElementById(id), snd = $("snd");
  const mark = () => { snd.setAttribute("aria-pressed", String(sound.on)); snd.textContent = sound.on ? "Sound on" : "Sound off"; };
  snd.onclick = () => { sound.set(!sound.on); if (sound.on) sound.wake(); mark(); }; mark();
  return {
    canvas: $("stage"), over: $("over"), line: $("line"), hud: $("hud"), kb: $("kb"), start: $("start"), end: $("end"), endbody: $("endbody"), say: (s) => { $("say").textContent = s; },
    pace: () => Number(Q.get("pace")) || (paces ? Number($("pace").value) : pace),
    onStart(fn) { const go = () => { sound.wake(); $("start").hidden = true; $("end").hidden = true; fn(); }; $("go").onclick = go; $("again").onclick = go; this.go = go; },
    finish(html) { $("endbody").innerHTML = html; $("end").hidden = false; setTimeout(() => $("again").focus({ preventScroll: true }), 700); },
  };
}

/* ---------- The painter's helpers, in the hand of the site's stages: a
   place has a far, a middle, and a near, an hour, and one source of light. */
export function sky(c, w, h, stops, y0 = 0, y1 = h) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, k]) => g.addColorStop(p, k)); c.fillStyle = g; c.fillRect(0, y0, w, y1 - y0); }
export function glow(c, x, y, r, k, a = 0.5) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(k, a)); g.addColorStop(1, alpha(k, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
/* A ridge of hills from x = 0 to w: base is its foot, amp its height. */
export function ridge(c, w, base, amp, seed, k, { step = 24, rough = 0.5, foot = base + 400 } = {}) {
  const r = rng(seed); c.fillStyle = k; c.beginPath(); c.moveTo(0, foot); let a = r() * TAU, b = r() * TAU;
  for (let x = 0; x <= w + step; x += step) { const y = base - amp * (0.5 + 0.32 * Math.sin(x * 0.006 + a) + 0.18 * Math.sin(x * 0.017 + b) + rough * 0.1 * Math.sin(x * 0.05 + a * 2)); c.lineTo(x, y); }
  c.lineTo(w, foot); c.closePath(); c.fill();
}
export function stars(c, w, h, seed, n = 90, a = 0.9, t = 0) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = r() * 1.3 + 0.3, tw = 0.6 + 0.4 * Math.sin(t * (0.5 + r()) + r() * TAU); c.fillStyle = `rgba(255,250,235,${a * tw * (0.4 + r() * 0.6)})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } }
/* A conifer and a broadleaf, from a few numbers. */
export function fir(c, x, y, s, k, lit = null) { c.fillStyle = k; for (let i = 0; i < 4; i++) { const yy = y - s * (0.25 + i * 0.22), ww = s * (0.36 - i * 0.07); c.beginPath(); c.moveTo(x - ww, yy); c.lineTo(x, yy - s * 0.34); c.lineTo(x + ww, yy); c.closePath(); c.fill(); } c.fillRect(x - s * 0.03, y - s * 0.26, s * 0.06, s * 0.26); if (lit) { c.fillStyle = lit; for (let i = 0; i < 4; i++) { const yy = y - s * (0.25 + i * 0.22), ww = s * (0.36 - i * 0.07); c.beginPath(); c.moveTo(x, yy - s * 0.34); c.lineTo(x + ww, yy); c.lineTo(x + ww * 0.35, yy); c.closePath(); c.fill(); } } }
export function leaf(c, x, y, s, k, lit = null, trunk = "#4a3526") { c.fillStyle = trunk; c.fillRect(x - s * 0.04, y - s * 0.45, s * 0.08, s * 0.45); c.fillStyle = k; for (const [dx, dy, r] of [[0, -0.66, 0.3], [-0.2, -0.52, 0.22], [0.2, -0.54, 0.23], [0.02, -0.86, 0.2]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill(); } if (lit) { c.fillStyle = lit; for (const [dx, dy, r] of [[0.1, -0.74, 0.17], [0.26, -0.58, 0.12]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill(); } } }
/* Water from y to y + hh: bands, and a path of light under (lx). */
export function water(c, w, y, hh, t, top, deep, { lx = null, light = "#ffe9b0", seed = 3, calm = false } = {}) {
  sky(c, w, 0, [[0, top], [1, deep]], y, y + hh); const r = rng(seed);
  for (let i = 0; i < 46; i++) { const d = r(), yy = y + d * d * hh, len = (14 + r() * 60) * (0.4 + d), xx = ((r() * (w + 200) + (calm ? 0 : t * (6 + d * 14))) % (w + 200)) - 100; c.strokeStyle = alpha("#ffffff", 0.05 + d * 0.1); c.lineWidth = 1 + d; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + len, yy); c.stroke(); }
  if (lx !== null) for (let i = 0; i < 70; i++) { const d = i / 70, yy = y + d * hh, ww = (5 + d * 54) * (0.55 + 0.45 * Math.sin(i * 2.3 + (calm ? 0 : t * 1.1))); c.fillStyle = alpha(light, 0.42 * (1 - d * 0.8)); c.beginPath(); c.ellipse(lx + Math.sin(i * 1.7 + (calm ? 0 : t * 0.7)) * 9 * d, yy, Math.max(2, ww / 2), 0.8 + d * 1.4, 0, 0, TAU); c.fill(); }
}
/* A plate with a word on it: the word comes first, 4.5 to 1 in any place.
   done letters are dimmed; `mark` underlines the plate (a sign that is not
   color alone). Returns the plate's box. */
export function plate(c, x, y, text, { done = 0, size = 18, ink = "#14161a", paper = "#fbf7ee", dim = "#7a7f88", wrong = false, mark = "", align = "center", pad = 7, hot = false, font = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace" } = {}) {
  c.font = `600 ${size}px ${font}`; const tw = c.measureText(text).width, w = tw + pad * 2, h = size + pad * 1.5, x0 = align === "center" ? x - w / 2 : align === "right" ? x - w : x, y0 = y - h / 2;
  c.fillStyle = alpha("#000000", 0.25); rr(c, x0 + 1, y0 + 2.5, w, h, 6); c.fill();
  c.fillStyle = paper; rr(c, x0, y0, w, h, 6); c.fill();
  if (hot) { c.strokeStyle = ink; c.lineWidth = 2; rr(c, x0, y0, w, h, 6); c.stroke(); }
  c.textBaseline = "middle"; c.textAlign = "left"; const a = text.slice(0, done), b = text.slice(done);
  c.fillStyle = dim; c.fillText(a, x0 + pad, y + 1); c.fillStyle = ink; c.fillText(b, x0 + pad + c.measureText(a).width, y + 1);
  if (wrong) { c.fillStyle = ink; c.fillRect(x0 + pad + c.measureText(a).width, y0 + h - 4, c.measureText(b[0] || " ").width, 2.5); }
  if (mark) { c.font = `700 ${Math.round(size * 0.62)}px ${font}`; c.fillStyle = paper; const mw = c.measureText(mark).width + 8; rr(c, x0 + w - 4, y0 - 8, mw, size * 0.9, 4); c.fill(); c.fillStyle = ink; c.fillText(mark, x0 + w, y0 - 8 + size * 0.48); }
  return { x: x0, y: y0, w, h };
}
export function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/* The site's gorilla as a small figure for a trial: a stand-in, flat, in
   ink with a bandana. Faces right; s is its height. */
export function ape(c, x, y, s, { ink = "#22252b", band = "#c8452c", lean = 0, arm = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(lean); c.fillStyle = ink;
  c.beginPath(); c.ellipse(0, -s * 0.42, s * 0.3, s * 0.36, 0, 0, TAU); c.fill();                    // body
  c.beginPath(); c.arc(s * 0.1, -s * 0.84, s * 0.2, 0, TAU); c.fill();                                 // head
  c.fillRect(-s * 0.22, -s * 0.12, s * 0.16, s * 0.12); c.fillRect(s * 0.04, -s * 0.12, s * 0.16, s * 0.12); // feet
  c.save(); c.translate(s * 0.12, -s * 0.58); c.rotate(arm); c.fillRect(-s * 0.06, 0, s * 0.12, s * 0.42); c.restore();
  c.fillStyle = band; c.fillRect(-s * 0.1, -s * 0.97, s * 0.4, s * 0.075); c.beginPath(); c.moveTo(-s * 0.1, -s * 0.95); c.lineTo(-s * 0.26, -s * 0.86); c.lineTo(-s * 0.1, -s * 0.88); c.fill();
  c.fillStyle = "#e9e2d2"; c.beginPath(); c.arc(s * 0.19, -s * 0.84, s * 0.03, 0, TAU); c.fill();
  c.restore();
}
/* What a scripted player needs: the game sets `next` to a function that
   says what to type, and `state` to "start" | "play" | "end". */
export const hook = (window.__demo = { state: "start", next: () => "", info: {} });
