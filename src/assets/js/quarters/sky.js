/* The living sky of your quarters (plans/quarters.md, QW2; the owner,
   November 29, 2026: "night sky should twinkle, shooting stars, move the
   moon in time"). Both builds.

   The hour is the viewer's own clock. Sunrise and sunset come from the
   date alone, never from a place: the day's length at a middle latitude
   (40 degrees, or 30 where the clock keeps no summer time), north or
   south by which half of the year the clock moves forward, and noon at
   12:00 on standard time (13:00 while summer time is on). Dawn and dusk
   are the 45 minutes either side of sunrise and sunset, and the colors
   blend across them.

   The moon is the true one for the date: its age from a known new moon
   (January 6, 2000, 18:14 UTC) and the mean synodic month (29.530588853
   days). It rises about six hours before it stands highest, which comes
   about 50 minutes later each day after new moon (noon at new moon,
   midnight at full), so it crosses the sky at the right rough place for
   the hour. It shows at dawn, dusk and night, never by day.

   Drawn in code: the sky behind the outside's drawing is a layer of its
   own (a gradient, the sun, the moon, a few dozen stars), and the
   window's view gets the hour's sky laid over it through the drawing's
   own hook (data-window-sky). The room's materials dim toward night and
   warm at dawn and dusk; the lights keep their own light and glow
   larger at night. Only opacity and transforms move. The moon and the
   sun glide to the minute's place over a minute. A shooting star now
   and then (a minute apart at least) at night. Everything stops while
   the page is hidden or the scene is off screen, and with less motion
   asked for the frame is still: the right hour and the right moon, and
   nothing moves.

   For testing, ?qtime=21:30 and ?qdate=2026-12-25 set the clock this
   page reads. They do nothing else. */

export const SYNODIC = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const DAY = 864e5;
const EDGE = 45;
const PHASE_NAMES = ["new moon", "waxing crescent", "first quarter", "waxing gibbous", "full moon", "waning gibbous", "last quarter", "waning crescent"];

/* ---- the clock ---- */
export function clockFrom(search = "", now = new Date()) {
  const q = new URLSearchParams(search);
  const t = /^(\d{1,2}):(\d{2})$/.exec(q.get("qtime") || "");
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(q.get("qdate") || "");
  if (!t && !d) return null;
  const base = d ? new Date(+d[1], +d[2] - 1, +d[3], now.getHours(), now.getMinutes()) : new Date(now);
  if (t) base.setHours(Math.min(23, +t[1]), Math.min(59, +t[2]), 0, 0);
  return isNaN(base) ? null : base;
}

/* ---- the moon ---- */
export function moonAge(date) {
  const d = (date.getTime() - NEW_MOON) / DAY;
  return ((d % SYNODIC) + SYNODIC) % SYNODIC;
}
export function moonPhase(date) {
  const age = moonAge(date);
  const lit = (1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2;
  return { age, lit, waxing: age < SYNODIC / 2, name: PHASE_NAMES[Math.round(age / (SYNODIC / 8)) % 8] };
}

/* ---- the sun ---- */
const offsetOn = (y, m) => new Date(y, m, 1).getTimezoneOffset();
export function hemisphere(year) {
  const jan = offsetOn(year, 0), jul = offsetOn(year, 6);
  return jul < jan ? "north" : jul > jan ? "south" : "even";
}
export function sunTimes(date) {
  const y = date.getFullYear(), hemi = hemisphere(y);
  const standard = Math.max(offsetOn(y, 0), offsetOn(y, 6));
  const noon = 720 + (date.getTimezoneOffset() < standard ? 60 : 0);
  const lat = (hemi === "south" ? -40 : hemi === "north" ? 40 : 30) * Math.PI / 180;
  const doy = Math.round((Date.UTC(y, date.getMonth(), date.getDate()) - Date.UTC(y, 0, 0)) / DAY);
  const dec = 23.44 * Math.PI / 180 * Math.sin((2 * Math.PI * (doy - 81)) / 365);
  const len = (24 / Math.PI) * Math.acos(Math.max(-1, Math.min(1, -Math.tan(lat) * Math.tan(dec)))) * 60;
  return { rise: noon - len / 2, set: noon + len / 2, noon, hemi };
}
export function seasonOf(date, hemi) {
  const m = (date.getMonth() + (hemi === "south" ? 6 : 0)) % 12;
  return m === 11 || m <= 1 ? "winter" : m <= 4 ? "spring" : m <= 7 ? "summer" : "autumn";
}

/* ---- the colors of the hour ---- */
const PAL = {
  night: { top: "#0B1330", low: "#22325A", cloud: "#3A4767", tint: "#0B1226", tintA: 0.42 },
  dawn: { top: "#4C5F92", low: "#F1B48C", cloud: "#F6D2C2", tint: "#E9A27A", tintA: 0.14 },
  day: { top: "#6CADD8", low: "#CFE6F0", cloud: "#F8FBFC", tint: "#FFFFFF", tintA: 0 },
  dusk: { top: "#3A3E74", low: "#E98A5C", cloud: "#F0B7A0", tint: "#D2704A", tintA: 0.2 },
};
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHx = (a) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const mixHex = (a, b, t) => { const A = hx(a), B = hx(b); return toHx(A.map((v, i) => v + (B[i] - v) * t)); };
const ease = (t) => t * t * (3 - 2 * t);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* Everything the frame needs for one minute: the phase, the blends, the
   sun's and the moon's places (in the outside drawing's units, 240 by
   150, below 112 hidden by the hills), and the colors. */
export function skyAt(date) {
  const { rise, set, noon, hemi } = sunTimes(date);
  const m = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  const keys = [[-1, "night"], [rise - EDGE, "night"], [rise, "dawn"], [rise + EDGE, "day"], [set - EDGE, "day"], [set, "dusk"], [set + EDGE, "night"], [1441, "night"]];
  let i = 0; while (i < keys.length - 2 && m >= keys[i + 1][0]) i++;
  const [m0, a] = keys[i], [m1, b] = keys[i + 1];
  const t = m1 > m0 ? ease(clamp((m - m0) / (m1 - m0))) : 0;
  const pick = (k) => (typeof PAL[a][k] === "number" ? PAL[a][k] + (PAL[b][k] - PAL[a][k]) * t : mixHex(PAL[a][k], PAL[b][k], t));
  const phase = m < rise - EDGE || m >= set + EDGE ? "night" : m < rise + EDGE ? "dawn" : m < set - EDGE ? "day" : "dusk";
  const light = m <= rise - EDGE || m >= set + EDGE ? 0 : m >= rise + EDGE && m <= set - EDGE ? 1 : m < noon ? ease((m - rise + EDGE) / (2 * EDGE)) : ease((set + EDGE - m) / (2 * EDGE));
  const arc = (u, top) => ({ x: -6 + u * 252, y: 112 - Math.sin(u * Math.PI) * (112 - top) });
  const sunU = (m - rise) / (set - rise);
  const sun = { up: sunU > -0.02 && sunU < 1.02, ...arc(clamp(sunU, -0.02, 1.02), 22) };
  const moon = moonPhase(date);
  const transit = noon + (moon.age / SYNODIC) * 1440;
  const h = ((((m - transit) % 1440) + 2160) % 1440 - 720) / 60;
  const moonU = (h + 6.2) / 12.4;
  const moonUp = Math.abs(h) < 6.2;
  return {
    date, phase, light, night: 1 - light, hemi, rise, set, minute: m, season: seasonOf(date, hemi),
    top: pick("top"), low: pick("low"), cloud: pick("cloud"), tint: pick("tint"), tintA: pick("tintA"),
    sun: { ...sun, show: sun.up ? clamp(light * 1.4) : 0 },
    moon: { ...moon, up: moonUp, ...arc(clamp(moonU), 26), show: moonUp ? clamp((1 - light) * 1.25) : 0 },
  };
}

/* The moon's face, lit as it is tonight: the dark of it faint, the lit
   part bounded by the limb and the terminator. North of the equator a
   waxing moon is lit on the right. */
export function moonSvg(phase, hemi, r = 9) {
  const c = r + 1, k = Math.cos((2 * Math.PI * phase.age) / SYNODIC);
  const rx = Math.abs(k) * r;
  const lit = phase.lit < 0.005 ? "" : phase.lit > 0.995
    ? `<circle cx="${c}" cy="${c}" r="${r}" fill="#F5EFD9"/>`
    : `<path d="M${c},${c - r}A${r},${r} 0 0 1 ${c},${c + r}A${rx.toFixed(2)},${r} 0 0 ${k > 0 ? 0 : 1} ${c},${c - r}Z" fill="#F5EFD9"/>`;
  const flip = (phase.waxing ? 1 : -1) * (hemi === "south" ? -1 : 1) < 0;
  return `<svg viewBox="0 0 ${2 * c} ${2 * c}" focusable="false"><circle cx="${c}" cy="${c}" r="${r}" fill="#F5EFD9" fill-opacity=".1"/>${flip ? `<g transform="translate(${2 * c} 0) scale(-1 1)">${lit}</g>` : lit}<circle cx="${c - r * 0.3}" cy="${c - r * 0.2}" r="${r * 0.18}" fill="#000" fill-opacity="${(0.08 * phase.lit).toFixed(3)}"/><circle cx="${c + r * 0.25}" cy="${c + r * 0.35}" r="${r * 0.12}" fill="#000" fill-opacity="${(0.07 * phase.lit).toFixed(3)}"/></svg>`;
}

/* A few dozen stars, the same every night, each with a slow rhythm of
   its own. */
function seeded(n) { let s = n; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const STARS = (() => { const r = seeded(20261129); return Array.from({ length: 38 }, (_, i) => ({ x: 3 + r() * 234, y: 2 + Math.pow(r(), 1.3) * 92, s: i % 7 === 0 ? 1.9 : 0.9 + r() * 0.8, d: 2.6 + r() * 4.4, dl: r() * 6 })); })();
const WIN_STARS = (() => { const r = seeded(7731); return Array.from({ length: 10 }, (_, i) => ({ x: 36 + r() * 68, y: 47 + r() * 38, s: i % 4 === 0 ? 1.1 : 0.55 + r() * 0.35, d: 2.8 + r() * 4, dl: r() * 5 })); })();
/* Views with a sky of their own that the hour leaves alone: the night
   sky, the city at night, the deep, behind the falls. */
const OWN_SKY = new Set(["view-stars", "view-city", "view-deep", "view-falls"]);

/* The dimmable materials, from the drawings' light tokens (kit.js's
   VARS.light): every --vb- material, not the lights, the sky (drawn
   here), or a face's eyes. */
export const materialsOf = (light) => Object.keys(light).filter((k) => k.startsWith("vb-") && /^#[0-9a-f]{6}$/i.test(light[k]) && !/^vb-(lit|campSky|sun|disc|flat|eye|star|glow)/.test(k));

const reducedNow = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const pct = (v, of) => `${(Math.round((v / of) * 10000) / 100)}%`;
const paperMix = (hex, p) => `color-mix(in srgb, ${hex}, var(--q-paper) ${p}%)`;

export function livingSky({ scene, outView, inView, tokens: light = {}, clock = null, onChange = null }) {
  const MATS = materialsOf(light);
  const fixed = clock;
  const now = () => (fixed ? new Date(fixed) : new Date());
  let st = skyAt(now());
  const still = new Set();
  let timer = 0, shootTimer = 0, lastShoot = 0;

  /* The sky layer, behind the outside's drawing. */
  const layer = document.createElement("div");
  layer.className = "qsky";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `<div class="qsky__stars">${STARS.map((s) => `<span class="qsky__star" style="left:${pct(s.x, 240)};top:${pct(s.y, 150)};--s:${s.s};animation-duration:${s.d.toFixed(2)}s;animation-delay:-${s.dl.toFixed(2)}s"></span>`).join("")}</div>`
    + `<div class="qsky__track" data-sky-sun><span class="qsky__sun"></span></div>`
    + `<div class="qsky__track" data-sky-moon><span class="qsky__moon"></span></div>`;
  outView.insertBefore(layer, outView.firstChild);
  const starsEl = layer.querySelector(".qsky__stars"), sunT = layer.querySelector("[data-sky-sun]"), moonT = layer.querySelector("[data-sky-moon]");
  const moonEl = layer.querySelector(".qsky__moon");
  let moonKey = "";

  /* The theme's own material colors, read where the drawings take them,
     then drawn toward the hour's light. */
  function tokens(view, amount, tint, extra = {}) {
    const svg = view.querySelector(".qscene__art svg");
    if (!svg) return;
    const cs = getComputedStyle(view);
    const dark = MATS.length && (() => { const p = cs.getPropertyValue("--vb-paper").trim(); return /^#/.test(p) && hx(p).reduce((a, v) => a + v, 0) < 300; })();
    const k = amount * (dark ? 0.6 : 1);
    const base = (n) => cs.getPropertyValue(`--${n}`).trim();
    /* Every color is read first and written after: a write to the drawing between two reads makes the browser work out the
       styles again for each read, and in the full-window page (pages/world.css) the view sits in a size container, so each of
       those is a style and layout pass over the whole drawing. The view's own values do not change with the drawing's. */
    const out = MATS.map((n) => {
      let v = extra[n] ? extra[n](base) : base(n);
      if (!/^#[0-9a-f]{6}$/i.test(v)) return [n, null];
      if (k > 0.004) v = mixHex(v, tint, k);
      return [n, k > 0.004 || extra[n] ? v : null];
    });
    for (const [n, v] of out) { if (v) svg.style.setProperty(`--${n}`, v); else svg.style.removeProperty(`--${n}`); }
  }
  /* Seasons outside: snow on the ground in winter, the leaves turned in
     autumn, from the theme's own snow and pumpkin. */
  function seasonal(season) {
    const out = {};
    const tone = (n) => (n.endsWith("-hi") ? "-hi" : n.endsWith("-lo") ? "-lo" : "");
    if (season === "winter") {
      for (const n of MATS.filter((x) => /^vb-grass(-hi|-lo)?$/.test(x))) out[n] = (b) => b(`vb-snow${tone(n)}`);
      for (const n of MATS.filter((x) => /^vb-leaf(-hi|-lo)?$/.test(x))) out[n] = (b) => mixHex(b(n), b(`vb-stone${tone(n)}`), 0.4);
    } else if (season === "autumn") {
      for (const n of MATS.filter((x) => /^vb-leaf(-hi|-lo)?$/.test(x))) out[n] = (b) => mixHex(b(n), b(`vb-pumpkin${tone(n)}`), 0.55);
      for (const n of MATS.filter((x) => /^vb-grass(-hi|-lo)?$/.test(x))) out[n] = (b) => mixHex(b(n), b(`vb-straw${tone(n)}`), 0.25);
    }
    for (const n of Object.keys(out)) { const f = out[n]; out[n] = (b) => { const v = f(b); return /^#[0-9a-f]{6}$/i.test(v) ? v : b(n); }; }
    return out;
  }

  /* the colors the window is filled with beside the outside's drawing, and, inside, around a room smaller than the window */
  function setGround(top, low) {
    for (const v of [outView, inView]) {
      if (!v) continue;
      if (top) { v.style.setProperty("--q-sky", top); v.style.setProperty("--q-sky-low", low); } else { v.style.removeProperty("--q-sky"); v.style.removeProperty("--q-sky-low"); }
    }
  }
  function paintOutside() {
    const svg = outView.querySelector(".qscene__art svg");
    const live = !!(svg && svg.querySelector("[data-sky]"));
    layer.hidden = !live;
    if (!svg) return;
    /* the window is not the drawing's shape (pages/world.css): what lies beside or above and below the drawing is its own sky, so
       a drawing with a sky of its own gives it as the colors the page fills the rest with */
    if (!live) {
      const own = getComputedStyle(svg.querySelector("g.ox") || svg).getPropertyValue("--vb-campSky").trim();
      if (/^#[0-9a-f]{6}$/i.test(own)) { setGround(own, own); } else setGround(null);
    }
    if (live) {
      svg.style.setProperty("--vb-campSky", "transparent");
      svg.style.setProperty("--vb-campSky-hi", paperMix(st.cloud, st.night > 0.5 ? 12 : 22));
    }
    /* Lit windows from dusk to dawn, the lamps' own light; glass by
       day, in the theme's own glass (a dark theme's drawings lit them
       always, when its sky stood for night). */
    const lit = st.night > 0.5;
    for (const [n, v, g] of [["--q-win", "#F2C25A", "glass"], ["--q-win-hi", "#FFE7A0", "glass-hi"], ["--q-win-lo", "#C98A2E", "glass-lo"]]) svg.style.setProperty(n, lit ? v : `var(--vb-${g})`);
    svg.style.setProperty("--qs-glow", (0.85 + st.night * 0.5).toFixed(2));
    tokens(outView, st.tintA, st.tint, seasonal(st.season));
  }
  function paintRoom() {
    const svg = inView.querySelector(".qscene__art svg");
    if (!svg) return;
    tokens(inView, st.tintA * 0.62, st.tint);
    svg.style.setProperty("--qs-glow", (0.85 + st.night * 0.5).toFixed(2));
    svg.style.setProperty("--qs-day", st.light.toFixed(2));
    const hook = svg.querySelector("[data-window-sky]");
    if (!hook) return;
    if (OWN_SKY.has(svg.dataset.view)) { hook.innerHTML = ""; return; }
    const a = clamp(st.night * 0.9 + (st.phase === "dawn" || st.phase === "dusk" ? 0.25 : 0), 0, 0.9);
    if (a < 0.02) { hook.innerHTML = ""; return; }
    const id = "qs-win-g";
    let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${paperMix(st.top, 10)}"/><stop offset="1" style="stop-color:${paperMix(st.low, 10)}"/></linearGradient></defs>`
      + `<rect x="20" y="36" width="100" height="92" fill="url(#${id})" opacity="${a.toFixed(2)}"/>`;
    if (st.night > 0.3) s += `<g opacity="${clamp((st.night - 0.3) / 0.7).toFixed(2)}">${WIN_STARS.map((w) => `<circle class="qsky__twinkle" cx="${w.x.toFixed(1)}" cy="${w.y.toFixed(1)}" r="${w.s.toFixed(2)}" fill="#FFF7E0" style="animation-duration:${w.d.toFixed(2)}s;animation-delay:-${w.dl.toFixed(2)}s"/>`).join("")}</g>`;
    if (st.moon.show > 0.05 && st.moon.lit > 0.02) {
      const mx = 36 + (st.moon.x / 240) * 68, my = 46 + (st.moon.y / 112) * 64;
      if (mx > 30 && mx < 110 && my < 108) s += `<g data-window-moon transform="translate(${(mx - 5).toFixed(1)} ${(my - 5).toFixed(1)}) scale(.5)" opacity="${st.moon.show.toFixed(2)}">${moonSvg(st.moon, st.hemi).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>`;
    }
    hook.innerHTML = s;
  }
  function paintLayer(first) {
    const smooth = !first && !reducedNow() && !fixed;
    layer.classList.toggle("is-gliding", smooth);
    const topC = paperMix(st.top, st.night > 0.5 ? 8 : 18), lowC = paperMix(st.low, st.night > 0.5 ? 10 : 20);
    layer.style.background = `linear-gradient(180deg, ${topC} 0%, ${lowC} 82%)`;
    if (!layer.hidden) setGround(topC, lowC);
    starsEl.style.opacity = Math.pow(st.night, 1.6).toFixed(3);
    /* By day the stars are out of sight, so they rest. */
    layer.classList.toggle("is-day", st.night < 0.03);
    sunT.style.opacity = st.sun.show.toFixed(2);
    sunT.style.transform = `translate(${pct(st.sun.x, 240)}, ${pct(st.sun.y, 150)})`;
    moonT.style.opacity = st.moon.show.toFixed(2);
    moonT.style.transform = `translate(${pct(st.moon.x, 240)}, ${pct(st.moon.y, 150)})`;
    const key = `${st.moon.age.toFixed(1)}:${st.hemi}`;
    if (key !== moonKey) { moonKey = key; moonEl.innerHTML = moonSvg(st.moon, st.hemi); }
    scene.dataset.sky = st.phase;
    scene.dataset.season = st.season;
    scene.dataset.moon = st.moon.name;
    scene.dataset.moonLit = st.moon.lit.toFixed(3);
    scene.dataset.moonUp = st.moon.show > 0.05 ? "1" : "0";
  }
  let said = "";
  function frame(first = false) {
    st = skyAt(now());
    const words = `${st.phase}:${st.moon.name}:${st.moon.show > 0.3}:${st.season}`;
    if (!first && words !== said && onChange) onChange();
    said = words;
    paintLayer(first);
    paintOutside();
    paintRoom();
  }

  /* A shooting star now and then: at night, a minute apart at least. */
  function shoot() {
    shootTimer = 0;
    if (still.size || reducedNow() || st.night < 0.8 || layer.hidden || outView.hidden) return plan();
    const el = document.createElement("span");
    el.className = "qsky__shoot";
    const left = Math.random() < 0.5;
    const x = 20 + Math.random() * 60, y = 4 + Math.random() * 30, ang = (left ? 180 - 24 : 24) + (Math.random() * 14 - 7);
    el.style.left = `${x}%`; el.style.top = `${y}%`;
    el.style.transform = `rotate(${ang}deg)`;
    layer.appendChild(el);
    lastShoot = Date.now();
    const run = el.animate([
      { transform: `rotate(${ang}deg) translateX(0) scaleX(.2)`, opacity: 0 },
      { transform: `rotate(${ang}deg) translateX(60%) scaleX(1)`, opacity: 1, offset: 0.3 },
      { transform: `rotate(${ang}deg) translateX(220%) scaleX(.6)`, opacity: 0 },
    ], { duration: 650 + Math.random() * 350, easing: "ease-out" });
    const end = () => el.remove();
    run.finished.then(end, end);
    plan();
  }
  function plan(first = false) {
    clearTimeout(shootTimer);
    if (reducedNow()) { shootTimer = 0; return; }
    const wait = first ? 9000 + Math.random() * 16000 : 60000 + Math.random() * 60000;
    shootTimer = setTimeout(shoot, Math.max(wait, lastShoot ? 60000 - (Date.now() - lastShoot) : 0));
  }

  /* Each minute, the frame of the minute; paused with the scene. */
  function tick() { clearTimeout(timer); timer = setTimeout(() => { if (!still.size) frame(); tick(); }, reducedNow() ? 600000 : 60000 - (Date.now() % 60000) + 50); }
  function hold(why, on) {
    const was = still.size;
    if (on) still.add(why); else still.delete(why);
    scene.classList.toggle("is-still", still.size > 0);
    if (was && !still.size) { frame(); plan(!lastShoot); }
    if (still.size) { clearTimeout(shootTimer); shootTimer = 0; for (const s of layer.querySelectorAll(".qsky__shoot")) s.getAnimations().forEach((a) => a.pause()); }
  }
  const vis = () => hold("hidden", document.visibilityState === "hidden");
  document.addEventListener("visibilitychange", vis);
  vis();
  if (typeof IntersectionObserver === "function") new IntersectionObserver(([e]) => hold("away", !e.isIntersecting), { threshold: 0 }).observe(scene);
  /* A new theme changes the materials' colors: draw the hour again. */
  new MutationObserver(() => frame()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (typeof matchMedia === "function") {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.addEventListener) mq.addEventListener("change", () => { frame(true); plan(true); });
  }
  frame(true);
  tick();
  plan(true);

  return {
    /* After the scene is drawn again: dress the new drawings. */
    redraw() { paintOutside(); paintRoom(); },
    /* The hour in words, for the outside's name. ground: the kind's
       ground (grass when it has none of its own), since only grass
       takes the snow and only its trees turn. */
    words(ground) {
      const when = { dawn: "at dawn", day: "by day", dusk: "at dusk", night: "at night" }[st.phase];
      const moon = st.phase !== "day" && st.moon.show > 0.3 && st.moon.lit > 0.03 ? `, under a ${st.moon.name}` : "";
      const grass = !ground || ground === "grass";
      const snow = !grass ? "" : st.season === "winter" ? ", with snow on the ground" : st.season === "autumn" ? ", the leaves turning" : "";
      return `${when}${moon}${snow}`;
    },
    state: () => st,
  };
}
