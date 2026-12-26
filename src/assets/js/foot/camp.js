/* The camp at the foot of the page (plans/footer.md; the owner, December
   23, 2026: "the camp, but i want it world class/best in class/sky is the
   limit there"). Asked for by assets/js/main.js when the footer comes within 600 px of
   the window, and never before, so it costs a page nothing at the start.

   The light follows this device's clock; the weather and the visitor of
   the day are chosen by the date, the same for everybody, and are never
   the weather outside, which the site does not know. The fire is laid
   until the person has typed today, lit after a run, and high once they
   meet their goal, or ten minutes where they have set none. It reads the
   day this browser already holds, and sends nothing.

   It moves only in view, on a page that is shown, with motion on
   (foot.css), and on a device that keeps up (watch, below). */
import { getActive } from "../profiles.js";
import { dayTotals, goalToday } from "../engine/daily-goal.js";
import { KEY_ACTIVE } from "../storage.js";
import { defaultBand, defaultPicture } from "../util/default-picture.js";
import { reducedMotion, onMotionChange } from "../util/motion.js";
import { campLight, seasonOf, weatherOf, windOf, inSouth, dayNo } from "./light.js";
import { campScene, campPaint, faceOf, guestOf, feastOf } from "./scene.js";
import { kindle } from "./fire.js";
import { footLog } from "./log.js";
import { matesKept } from "./mates.js";

const foot = document.querySelector(".site-footer"), root = document.documentElement;
const FED = "gt:foot-fed", STILL = "gt:foot-still", WARM_MINUTES = 10;
const CUE = [
  "Type this to light the fire.",
  "Type this to feed the fire.",
  "The fire is high.",
];
const kept = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const keep = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* this page only */ } };
const today = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/* A rest between two pieces of work, in which the browser may answer. */
const rest = () => new Promise((go) => setTimeout(go));
/* The turn of a day in a list, for a clock set to any year. */
const turn = (n, of) => ((n % of) + of) % of;
/* The moment. A gate may set it (data-foot-now), as a person's clock does. */
const moment = () => (foot.dataset.footNow ? new Date(foot.dataset.footNow) : new Date());
/* 0 laid, 1 lit, 2 high. A log typed on this visit counts for one. */
function fireNow(now) {
  let n = 0;
  try {
    const p = getActive(), day = dayTotals(p), goal = goalToday(p);
    if (day.runs > 0) n = (goal ? goal.met : day.minutes >= WARM_MINUTES) ? 2 : 1;
  } catch { /* a camp for somebody new */ }
  return Math.min(2, n + (kept(FED) === today(now) ? 1 : 0));
}

/* The color of the bandana in the picture a person has until they choose one,
   once this browser has stored them, as social/my-picture.js has it. */
function bandNow(bands) {
  try { const p = getActive(); return typeof (p.preferences || {}).picture === "string" || beganNew() || !JSON.parse(localStorage.getItem(KEY_ACTIVE) || "null") ? "" : (bands || {})[defaultBand(p.id)] || ""; } catch { return ""; }
}
/* A page that began with nothing stored keeps the picture it began with
   (html[data-you-new], social/my-picture.js). */
const beganNew = () => document.documentElement.hasAttribute("data-you-new");
/* The picture the open profile shows, as social/my-picture.js has it,
   worked out here so that nothing is loaded to know it: the one chosen
   ("" for none), or the one the profile's id draws once this browser has
   stored it (util/default-picture.js), or "" before that. */
function shownNow(p) {
  try {
    const id = ((p && p.preferences) || {}).picture;
    if (typeof id === "string") return id;
    return beganNew() || !JSON.parse(localStorage.getItem(KEY_ACTIVE) || "null") ? "" : defaultPicture(p.id);
  } catch { return ""; }
}
/* Whether a picture is the camp's own gorilla as the scene draws him: no
   picture, or the gorilla's head with the original face, whose bandana
   bandNow gives. Anybody else is drawn by foot/mine.js. */
const campsOwn = (id) => !id || /^m:head:original:[a-z0-9-]+$/.test(id);

async function boot() {
  const v = window.__cssVersion ? `?v=${window.__cssVersion}` : "", art = foot.querySelector(".foot-art"), camp = foot.querySelector(".foot-camp"), log = foot.querySelector(".foot-log");
  const json = (name) => fetch(`/assets/foot/${name}.json${v}`).then((r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.json(); });
  const day = dayNo(moment()), sets = Number(foot.dataset.lineSets) || 1, per = Number(foot.dataset.linesEach) || 1;
  /* The picture and the line come apart, so that one lost leaves the other. */
  const [parts, lines] = await Promise.all([json("parts").catch(() => null), json(`lines-${turn(Math.floor(day / per), sets)}`).catch(() => null)]);
  let face = "", was = "", seen = "", timer = 0, turnNo = 0, burning = null, moves = false, had = {}, planes = {}, mine = null, mineOf = "";

  async function paint() {
    if ((busy() || foot.hasAttribute("data-far")) && foot.hasAttribute("data-camp")) return;   // it is painted when they stop, or come near
    if (!parts) return;
    const now = moment(), css = getComputedStyle(root);
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone, south = inSouth(zone), dark = css.colorScheme.includes("dark");
    const month = now.getMonth() + 1, hour = Math.round((now.getHours() + now.getMinutes() / 60) * 6) / 6, fire = fireNow(now);
    const weather = foot.dataset.footWeather || weatherOf(now, seasonOf(month, south));
    const L = campLight({ hour, month, weather, dark, page: css.getPropertyValue("--bg-0").trim(), fire, south, date: now });
    for (const k in L.vars) foot.style.setProperty(`--c-${k}`, L.vars[k]);
    foot.toggleAttribute("data-edge", L.edge); foot.toggleAttribute("data-snow", L.snow);
    const wind = windOf(weather); for (const k in wind) foot.style.setProperty(k, wind[k]);
    const o = { fire, weather, dark, guest: guestOf(now, L.night), feast: feastOf(now), face: face || (hour < 5 || hour >= 23 ? "sleepy" : "calm") };
    o.mine = mine; o.tint = bandNow(parts.bands);
    /* What is painted, and for what room: a new face alone paints nothing. */
    const at = room(), sight = JSON.stringify([o.fire, weather, dark, o.guest, o.feast, hour, today(now), L.vars, at, !!(mine && mine.keyboard), !!(mine && mine.mates.length)]), key = sight + o.face + o.tint + (mine ? mine.as : "");
    if (key === was) return;
    was = key;
    const a = campScene(parts, L, o, at), fresh = sight !== seen, turnMine = ++turnNo;
    const hang = (box) => { for (const slot of box.querySelectorAll("[data-plane]")) if (planes[slot.dataset.plane]) slot.append(planes[slot.dataset.plane].cv); };
    /* The camp answers at once, on the ground it has, and the country
       follows when all of it is painted. */
    for (const [k, html] of Object.entries(a.camp)) {
      let box = camp.querySelector(`[data-part="${k}"]`);
      if (!box) { box = document.createElement("div"); box.dataset.part = k; camp.append(box); }
      /* A part that is as it was is left alone, so that nothing jumps. */
      if (had[k] === html) continue;
      had[k] = html; box.innerHTML = html; hang(box);
      if (k === "fire") light(at, L);
    }
    const looks = camp.querySelector(".him .face"); const him = mine && mine.him, look = him ? (o.face === "wink" ? "wink" : "rest") : o.face, is = look + (him ? mine.as : "");
    if (looks.is !== is) { looks.is = is; looks.innerHTML = him ? him[look] : faceOf(parts, look); }
    if (!fresh) return;
    const next = await campPaint(L, o, at, rest);
    if (turnMine !== turnNo && seen) return;
    planes = next; seen = sight;
    foot.style.setProperty("--cabin", `${1500 + at.cabin + 42}px`);
    art.innerHTML = `<div class="foot-heaven"></div>${a.back}${a.air}`;
    hang(art);
    for (const slot of camp.querySelectorAll("[data-plane]")) slot.replaceChildren(...(planes[slot.dataset.plane] ? [planes[slot.dataset.plane].cv] : []));
    light(at, L);
  }
  /* The fire, and the light it throws (foot/fire.js). One that burns goes
     on burning when only the light round it has changed. */
  function light(at, L) {
    const box = camp.querySelector(".foot-flames"), base = Number(L.vars.glow) || 0;
    if (!burning || burning.box !== box || burning.res !== at.near) {
      /* Put out once, and forgotten, before the new one: a canvas that has
         burned cannot be lit again, so another takes its place. */
      const old = burning; burning = null; if (old) old.out();
      if (old && box === old.box) { box.replaceWith(box.cloneNode()); camp.querySelector(".foot-glow").replaceWith(camp.querySelector(".foot-glow").cloneNode()); return light(at, L); }
      const now = camp.querySelector(".foot-flames"); burning = now ? Object.assign(kindle(now, camp.querySelector(".foot-glow"), Number(now.dataset.fire), at.near, base), { box: now, res: at.near }) : null;
    } else burning.tell({ light: base });
    burn();
  }
  const burn = () => { if (burning) burning.tell({ run: moves && !reducedMotion() && !foot.hasAttribute("data-still") }); };
  /* He blinks at uneven times, now and then twice. A blink takes the place
     of nothing: while he winks or nods he does not. */
  let eyes = 0;
  const lids = (k) => { for (const e of camp.querySelectorAll(".him .eye")) e.style.transform = k === 1 ? "" : `scaleY(${k})`; };
  function blink() {
    clearTimeout(eyes); lids(1);
    if (!moves || reducedMotion() || foot.hasAttribute("data-still")) return;
    /* Half shut, shut, half shut, open: four small drawings, not one for every frame. */
    const once = [[.45, 40], [.06, 90], [.45, 45], [1, 110]], steps = Math.random() < .16 ? [...once, ...once] : once;
    const play = (i) => { if (i >= steps.length || face) { blink(); return; } lids(steps[i][0]); eyes = setTimeout(() => play(i + 1), steps[i][1]); };
    eyes = setTimeout(() => play(0), 2400 + Math.random() * 5600);
  }
  function room() {
    size();
    const css = getComputedStyle(foot), at = getComputedStyle(art), num = (k, from = css) => parseFloat(from.getPropertyValue(k)) || 0, z = num("--z"), cz = num("--cz"), sharp = Math.min(devicePixelRatio || 1, 2);
    const box = foot.getBoundingClientRect(), him = camp.getBoundingClientRect(), mid = (him.left + him.width / 2 - box.left - box.width / 2) / z, narrow = box.width < 768;
    return { W: Math.ceil(box.width / z / 20) * 20 + 40, wide: Math.ceil(box.width / (num("--zs") || 1) / 20) * 20 + 40, res: sharp * z, near: sharp * cz, narrow, mid: Math.round(mid), sky: num("--zs") / z, fireAt: Math.round(mid + (122 * cz) / z), fireY: Math.round((num("--hz", at) - num("--foot", getComputedStyle(camp))) / z) - 8, cabin: Math.round(narrow ? 172 : mid + 214) };
  }
  /* Among its signs the camp is as large as the room between them. */
  function size() {
    if (!matchMedia("(min-width:1280px)").matches) { foot.style.removeProperty("--cz"); return; }
    const signs = foot.querySelectorAll(".site-footer__group");
    if (signs.length < 3) return;
    const room = signs[2].getBoundingClientRect().left - signs[1].getBoundingClientRect().right;
    foot.style.setProperty("--cz", Math.min(1, Math.max(.7, room / 600)).toFixed(3));
  }

  /* What is the person's own comes after the scene, and only for somebody
     who has any of it. */
  async function own() {
    let p = null; try { p = getActive(); } catch { return; }
    /* The picture is the one shown, not only one chosen: a person who
       never chose is the character their profile's id draws (release 977),
       and he is theirs to see at the fire too. */
    const prefs = (p && p.preferences) || {}, shown = shownNow(p), dark = !!prefs.body && getComputedStyle(root).colorScheme.includes("dark"), held = [prefs.outfit, ((prefs.quarters || {}).places || {}).keyboard, prefs.codenameFlag, matesKept(), prefs.keyboard, prefs.picture, p && p.id, shown, prefs.body, dark], as = JSON.stringify(held);
    if (as === mineOf) return;
    mineOf = as;
    const any = (Array.isArray(held[0]) && held[0].length) || held[1] || held[3].length || held[4] || held[5] || held[8] || !campsOwn(shown);
    try { const next = any ? await (await import("./mine.js")).drawMine(p, dark) : null; if (as !== mineOf) return; mine = next && { ...next, as }; } catch { mine = null; }
    paint();
  }

  const drawn = paint(); own();
  if (log && lines && lines.length) {
    const [text, by] = lines[turn(day, per) % lines.length];
    const bar = footLog(log, {
      text, by, cue: () => CUE[fireNow(moment())],
      onWord() { const him = !reducedMotion() && camp.querySelector(".him"); if (him) him.animate([{ translate: "0 0" }, { translate: "0 3px" }, { translate: "0 0" }], 150); },
      onDone() {
        keep(FED, today(moment()));
        if (!reducedMotion()) face = "wink";
        paint();
        if (burning && !reducedMotion()) burning.tell({ flare: true });
        clearTimeout(timer); timer = setTimeout(() => { face = ""; paint(); }, 1500);
      },
    });
    addEventListener("gt:profiles-saved", () => { paint(); own(); bar.refresh(); });
  } else if (log) log.hidden = true;

  /* The hour goes on, and so does the theme. */
  let inView = false;
  setInterval(() => { if (inView && !document.hidden) paint(); }, 60000);
  new MutationObserver(() => { paint(); own(); }).observe(root, { attributes: true, attributeFilter: ["data-theme", "style"] });
  let turned = 0;
  addEventListener("resize", () => { size(); clearTimeout(turned); turned = setTimeout(paint, 200); }, { passive: true });
  await drawn;
  watch((on) => { inView = moves = on; if (on) paint(); burn(); blink(); }, () => { burn(); blink(); }, paint);
  foot.setAttribute("data-camp", "");
}

/* Somebody is typing a run, or a game covers the page. A phone's keyboard
   leaves so short a window that the foot counts as in view behind it, and
   the scene would be drawn where nobody sees it, at the keys' expense. */
const busy = () => root.classList.contains("gx-lock") || document.body.hasAttribute("data-running");

/* When the camp may move. It looks at one frame in about eight, 20 times;
   when more than a quarter come late, the scene stands still. The visit
   remembers either answer, so the next page does not ask again. It must look seldom: the scene asks nothing of the page's
   own thread, so a look at every frame was itself the load it found, and a
   slow phone was kept from a scene it could show. */
function watch(seen, stilled, close) {
  let inView = false, moving = null, raf = 0, wait = 0, n = 0, late = 0, judged = kept(STILL) !== null;
  foot.toggleAttribute("data-still", kept(STILL) === "1");
  const look = () => { raf = requestAnimationFrame((a) => { raf = requestAnimationFrame((b) => {
    if (++n > 4 && b - a > 36) late++;
    if (n < 24) { wait = setTimeout(look, 120); return; }
    judged = true;
    keep(STILL, late > 5 ? "1" : "0");
    if (late > 5) { foot.setAttribute("data-still", ""); stilled(); }
  }); }); };
  const set = () => {
    const on = inView && !document.hidden && !busy();
    if (on === moving) return;
    moving = on; seen(on);
    foot.toggleAttribute("data-away", !on); cancelAnimationFrame(raf); clearTimeout(wait);
    if (on && !judged && !reducedMotion()) { n = late = 0; look(); }
  };
  /* Where it is not drawn at all (foot.css, data-far): more than a screen away, or anywhere out of view while a
     run is on. At rest it still held some sixty layers, which the browser carried through every frame of a page
     where somebody types. It is drawn again a screen before it is seen. */
  let near = true;
  const far = () => { if (!foot.toggleAttribute("data-far", !near || (busy() && !inView))) close(); };
  new IntersectionObserver((all) => { near = all.at(-1).isIntersecting; far(); }, { rootMargin: "100% 0px" }).observe(foot);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; far(); set(); }).observe(foot);
  const busier = new MutationObserver(() => { far(); set(); });
  busier.observe(root, { attributes: true, attributeFilter: ["class"] });
  busier.observe(document.body, { attributes: true, attributeFilter: ["data-running"] });
  document.addEventListener("visibilitychange", set);
  onMotionChange(() => { moving = null; set(); });
}

if (foot && !foot.hasAttribute("data-camp")) boot().catch(() => {});
