/* Your quarters, /you/quarters/ (src/you-quarters.njk; plans/quarters.md,
   phases Q1, Q2 and QW1). Both builds.

   The scene is the page (QW1; the owner, November 29, 2026): your
   quarters from outside, full width, drawn by the approved drawings'
   own code (assets/js/quarters/art), with a button over the way in (the
   door, the flap or the hatch) that takes the view through it into the
   room, and Step outside (or the browser's Back, since inside is
   #inside) that brings it out again. Over the room, a button for each
   of the nine places; outside, the Door, Roof and Yard, the Kind and the
   step's style; each opens its choices beside it (a popover on a
   computer, a sheet on a phone). The next step stands outside as
   scaffolding, its planks laid as its coins and practice add up, and
   opens what it needs and Build. The buttons are placed from
   quarters/spots.js in the drawings' own units, so they scale with the
   picture. List view (remembered in this browser) shows the same
   choices as plain lists. Everything is bought in the Supply Depot,
   beside the gear (the owner, November 29, 2026), except a step, which
   is built here. Drawn again after every save of the profile (a run in
   another tab, a sync). */

import { getActive } from "../profiles.js";
import { STEPS, PLACES, OUTSIDE, KINDS as KIND_LIST, STYLES as STYLE_LIST, NEED_NAMES, PREFIX, priceOfKey, stepOf, nextOf, placesOf, ownedThings, thingById, typedOn, kindOf, styleOf, ownsKind, ownsStyle } from "../engine/quarters.js";
import { myLedger, myWorn } from "../social/my-outfit.js";
import { buildNext, placeThing, myKeyboards, chooseKind, chooseStyle, QUARTERS_EVENT } from "../social/my-quarters.js";
import { itemById, countryWorn, ownedIds } from "../engine/depot.js";
import { flagOfText } from "../engine/countries.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { localDayIso } from "../util/format.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { wireOpens } from "../util/opens.js";
import { roomBody, PLACE_FROM } from "../quarters/art/room.js";
import { atTier, VARS } from "../quarters/art/kit.js";
import { KINDS as KIND_ART, STYLES as STYLE_ART, sceneBody, countryFlagAt } from "../quarters/art/kinds.js";
import { ROOM, OUTSIDE as OUT_BOX, roomSpots, outsideSpots, scaffoldSvg } from "../quarters/spots.js";
import { livingSky, clockFrom } from "../quarters/sky.js";

wireOpens();

const root = document.querySelector("[data-quarters]");
const q = (sel) => root.querySelector(sel);
const n = (v) => Number(v).toLocaleString("en-US");
/* What just happened (a thing placed, a step built): said politely to a
   screen reader, and shown for a moment as a toast with the scene, in
   the site's toast pattern (components/toast.css), so the words appear
   where the change is, not above the page (the owner, November 30,
   2026). In List view the scene is hidden, so the toast stands at the
   foot of the window, as the site's own does. */
const status = document.getElementById("quarters-status");
const toastEl = document.querySelector("[data-quarters-toast]");
let toastT = 0;
const say = (t) => {
  status.textContent = "";
  status.textContent = t;
  if (!toastEl || !t) return;
  const host = root.classList.contains("is-list") ? root : q(".qscene__stage");
  if (toastEl.parentElement !== host) host.append(toastEl);
  toastEl.querySelector(".toast__text").textContent = t;
  toastEl.hidden = false;
  requestAnimationFrame(() => { toastEl.dataset.show = "true"; });
  clearTimeout(toastT);
  toastT = setTimeout(() => { toastEl.dataset.show = "false"; setTimeout(() => { if (toastEl.dataset.show !== "true") toastEl.hidden = true; }, 240); }, 2800);
};

/* With accounts, once the Trading Post keeps this account's coins, they
   are the account service's, and a step, a kind or a style is bought
   through it (plans/quarters.md, Q2b; social/trade-sync.js), as the
   Depot's things and gear are. Without accounts, or before, all is
   counted here. The service's count is asked for on load and whenever
   the page comes back into view. */
let purse = null, sync = null;
const loadSync = () => (sync ||= import("../social/trade-sync.js"));
if (document.querySelector('meta[name="gt-api"]')) {
  const refresh = () => loadSync().then(async (m) => { await m.refreshFromService(); purse = m.keptPurse(); paint(); }).catch(() => {});
  loadSync().then((m) => { purse = m.keptPurse(); if (purse) paint(); }).catch(() => {});
  refresh();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
}
const balanceNow = () => (purse ? purse.coins : (myLedger() || { balance: 0 }).balance);
let busy = false;

/* Each kind's room is its own drawing's (art/quarters/kinds.mjs: its
   walls, floor, window, view, and its first step's shelter). */
const artKind = (id) => KIND_ART.find((k) => k.id === id) || KIND_ART[0];
const stepName = (kind, n) => (kind.steps && kind.steps[n - 1]) || STEPS[n - 1].name;
const FIELD_LINES = {
  1: "A canvas tent with a crate for a desk.",
  2: "A hut with a window, a shelf of trophies and a shelf of books.",
  3: "A bungalow with a desk, a rug and a low bookcase.",
  4: "A lodge with a bookcase and room on the wall.",
  5: "Field headquarters, the whole bookcase and eight trophies.",
};

/* Your own picture, drawn by the site's code (lib/og/outfit.js), with
   the gear you wear: the gorilla when your picture is not a character. */
function pictureSvg(p, px) {
  const pic = parsePicture(p && p.preferences && p.preferences.picture);
  const w = pic && pic.kind === "mark" ? { who: pic.who, face: pic.face, band: pic.band } : { who: "gorilla", face: "original", band: "own" };
  const svg = outfitSvgLoaded({ ...w, cut: "head", worn: myWorn(p), size: Math.max(16, Math.round(px)), seed: "qroom", tight: true });
  return svg.replace(/ width="[\d.]+" height="[\d.]+"/, "").replace("<svg ", '<svg x="133" y="66" width="32" height="32" ');
}
const bandOf = (p) => { const pic = parsePicture(p && p.preferences && p.preferences.picture); return pic && pic.kind === "mark" && pic.band && pic.band !== "own" ? pic.band : "teal"; };

function roomLabel(kind, step, places) {
  const n = Math.max(1, step);
  const things = PLACES.filter((pl) => places[pl.id]).map((pl) => nameOf(pl.id, places[pl.id]).replace(/^./, (c) => c.toLowerCase()));
  const what = kind.id === "field" ? ` ${FIELD_LINES[n]}` : ` ${kind.name}, step ${n} of 5.`;
  return `Your quarters, the ${stepName(kind, n)}.${what}${things.length ? ` In it: ${things.join(", ")}.` : ""}`;
}

/* ---- the scene ----
   The sky over it follows the viewer's clock (QW2, quarters/sky.js):
   set up once the page starts, and it dresses each drawing as it is
   drawn again. */
let sky = null;
const scene = q("[data-quarters-scene]");
const outView = q("[data-quarters-outside]"), inView = q("[data-quarters-room]");
const outBtn = q("[data-quarters-out]");
const pct = (v, of) => `${Math.round((v / of) * 10000) / 100}%`;
const lower = (t) => t.replace(/^./, (c) => c.toLowerCase());
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/* A spot: a real button over its place in the drawing, its center and
   size in the drawing's units (quarters/spots.js), at least 44 px. Its
   words are its name ("Desk: nothing yet"), shown as a tag beside it on
   hover and focus; the way in keeps its tag in view. */
function spotHtml(sp, of, label, attrs, cls = "") {
  const edge = sp.cx / of.w < 0.22 ? " data-edge=\"l\"" : sp.cx / of.w > 0.78 ? " data-edge=\"r\"" : "";
  const up = sp.cy / of.h > 0.8 ? " data-up" : "";
  return `<button type="button" class="qspot${cls}" style="--x:${pct(sp.cx, of.w)};--y:${pct(sp.cy, of.h)};--w:${pct(sp.w, of.w)};--h:${pct(sp.h, of.h)}" data-cx="${sp.cx}" data-cy="${sp.cy}" data-spot="${htmlEscape(sp.id)}"${edge}${up} ${attrs}><span class="qspot__tag">${htmlEscape(label)}</span></button>`;
}
/* Keep the focus on the spot it was on when the spots are drawn again. */
function redraw(box, html) {
  const at = document.activeElement, key = at && box.contains(at) ? at.dataset.spot : null;
  box.innerHTML = html;
  if (key) { const b = box.querySelector(`[data-spot="${key}"]`); if (b) b.focus({ preventScroll: true }); }
}

function drawRoom(p, kind, step, places, values) {
  const box = q("[data-quarters-art]");
  const w = Math.round(scene.getBoundingClientRect().width) || 360;
  const ach = Array.isArray(p.achievements) ? p.achievements.filter((x) => typeof x === "string").length : 0;
  const st = STEPS[Math.max(1, step) - 1];
  const o = { ...artKind(kind.id).room, step: Math.max(1, step), places, trophies: Math.min(st.trophies, ach), lamp: typedOn(p, localDayIso(new Date())) ? 1 : 0, band: bandOf(p), w, picture: step >= 2 ? pictureSvg(p, 32 * w / 400) : null };
  /* The detail ladder (art/STANDARD.md, section 4): under 400 px wide
     the highlights drop, as on a profile. */
  const body = w < 400 ? atTier(1, () => roomBody(o)) : roomBody(o);
  box.innerHTML = `<svg class="quarters-room__svg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid meet" data-view="${htmlEscape(o.view || "")}" role="img" aria-label="${htmlEscape(roomLabel(kind, step, places))}">${body}</svg>`;
  const name = `Inside the ${stepName(kind, Math.max(1, step))}`;
  inView.setAttribute("aria-label", name);
  redraw(q("[data-quarters-spots]"), roomSpots(step, places).map((sp) => {
    const pl = PLACES.find((x) => x.id === sp.id);
    return spotHtml(sp, ROOM, `${pl.name}: ${values[sp.id]}`, `data-place="${sp.id}" data-opens="quarters-sheet" aria-haspopup="dialog"`);
  }).join(""));
}

/* Outside: the kind at your step, or the step's style, with the things
   of the Door, Roof and Yard places, the way in, and the next step's
   scaffolding. */
function drawOutside(p, kind, step, places, values, nx, bal) {
  const box = q("[data-quarters-outside-art]");
  const sn = Math.max(1, step), style = styleOf(p, sn);
  const art = style ? STYLE_ART.find((s) => s.id === style.id) : artKind(kind.id);
  const out = { door: places.door, roof: places.roof, yard: places.yard, flag: places.flag };
  const cc = places.flag ? countryWorn(p) : "";
  const names = OUTSIDE.filter((pl) => places[pl.id] && (pl.id !== "flag" || countryFlagAt(art, sn))).map((pl) => lower(nameOf(pl.id, places[pl.id])));
  const here = style ? style.name : stepName(kind, sn);
  const hour = sky ? `, ${sky.words((artKind(kind.id).scene || {}).ground)}` : "";
  const label = `Your quarters from outside: the ${here}${names.length ? `, with ${names.join(", ")}` : ""}${nx ? `, and scaffolding for the ${stepName(kind, nx.step.n)} beside it` : ""}${hour}.`;
  const band = bandOf(p);
  const geo = outsideSpots(art, sn, { band, places: out, flag: cc });
  const fill = nx ? ((nx.coins ? Math.min(1, bal / nx.coins) : 1) + nx.needs.filter((x) => x.done).length) / (1 + nx.needs.length) : 0;
  box.innerHTML = `<svg class="quarters-outside__svg" viewBox="0 0 240 150" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${htmlEscape(label)}">${atTier(1, () => sceneBody(art, sn, { band, places: out, flag: cc }))}${nx ? scaffoldSvg(geo.scaffold, fill) : ""}</svg>`;
  outView.setAttribute("aria-label", `Outside the ${here}`);
  const sp = geo.spots.map((s) => {
    if (s.id === "enter") return spotHtml(s, OUT_BOX, `Go inside the ${here}`, "data-quarters-in", " qspot--door");
    const pl = OUTSIDE.find((x) => x.id === s.id);
    return spotHtml(s, OUT_BOX, `${pl.name}: ${values[s.id]}`, `data-place="${s.id}" data-opens="quarters-sheet" aria-haspopup="dialog"`);
  });
  if (nx) {
    const sc = geo.scaffold, nm = stepName(kind, nx.step.n);
    const needs = nx.needs.map((x) => `${lower(x.name)} ${x.done ? "earned" : "to earn"}`);
    const words = [`${n(Math.min(bal, nx.coins))} of ${n(nx.coins)} coins`, ...needs].join(", ");
    sp.push(spotHtml({ id: "next", cx: sc.x + sc.w / 2, cy: sc.y + sc.h / 2, w: sc.w, h: sc.h }, OUT_BOX, `${nm}: ${words}`, `data-opens="quarters-next-sheet" aria-haspopup="dialog" data-quarters-scaffold`, " qspot--next"));
  }
  /* Read left to right, as the picture is. */
  redraw(q("[data-quarters-outside-spots]"), sp.map((h, i) => [h, geo.spots[i] ? geo.spots[i].cx : (geo.scaffold.x + geo.scaffold.w / 2)]).sort((a, b) => a[1] - b[1]).map((x) => x[0]).join(""));
}

/* The worn gear's drawings load on their own (og/outfit-lazy.js), so the
   page never loads the whole catalog's; the wall's picture is drawn
   again once they are here. */
let wornHere = "";
function paint() {
  const p = getActive();
  if (!p) return;
  const worn = myWorn(p), wornKey = JSON.stringify(worn);
  if (wornKey !== wornHere) loadDepotItems(Array.isArray(worn) ? worn : Object.values(worn || {})).then(() => { if (wornHere !== wornKey) { wornHere = wornKey; paint(); } }).catch(() => {});
  const l = { balance: balanceNow() };
  const step = stepOf(p);
  const keys = myKeyboards(p);
  const country = countryWorn(p);
  const places = placesOf(p, keys, country);
  const kind = kindOf(p);
  const nx = nextOf(p, l.balance);
  const owned = new Set(ownedThings(p));
  /* What stands in each place, in words, for its spot and its row. */
  const values = {};
  for (const pl of [...PLACES, ...OUTSIDE]) {
    const id = places[pl.id];
    const count = pl.id === "keyboard" ? keys.length : pl.id === "flag" ? (country ? 1 : 0) : [...owned].filter((x) => thingById(x).place === pl.id).length;
    values[pl.id] = id ? (pl.id === "keyboard" ? nameOf(pl.id, id) : lower(nameOf(pl.id, id))) : count ? "nothing" : "nothing yet";
  }
  const cap = (t) => t.replace(/^./, (c) => c.toUpperCase());
  drawRoom(p, kind, step, places, values);
  drawOutside(p, kind, step, places, values, nx, l.balance);
  if (sky) sky.redraw();
  const st = STEPS[Math.max(1, step) - 1];
  q("[data-quarters-step]").textContent = step ? `Step ${st.n} of 5: ${stepName(kind, st.n)}` : "Your tent goes up after your first run";
  q("[data-quarters-balance]").textContent = `${n(l.balance)} GuerillaCoin`;

  /* Under the outside: the Kind and the step's style. The Supply Depot
     is a link in each place's choices, and a row in List view. */
  const style = step ? styleOf(p, step) : null;
  const tools = [];
  if (step) {
    tools.push(`<button type="button" class="btn btn--small" data-opens="quarters-look" data-look="kind" aria-haspopup="dialog" data-spot="kind">Kind: ${htmlEscape(kind.name)}</button>`);
    if (kind.id === "field" && STYLE_LIST.some((x) => x.step === step)) tools.push(`<button type="button" class="btn btn--small" data-opens="quarters-look" data-look="style" aria-haspopup="dialog" data-spot="style">Style: ${htmlEscape(style ? style.name : "As built")}</button>`);
  }
  redraw(q("[data-quarters-tools]"), tools.join(""));

  /* The next step: its coins and its practice, one row each, and Build,
     in List view and in the scaffolding's popover alike. */
  const nextBox = q("[data-quarters-next]");
  nextBox.hidden = !nx;
  if (nx) {
    const nm = stepName(kind, nx.step.n);
    q("[data-quarters-next-title]").textContent = `Next: ${nm}`;
    document.getElementById("quarters-next-sheet-title").textContent = `Next: the ${nm}`;
    const row = (label, value, done) => `<li class="glist__row quarters-need${done ? " is-done" : ""}"><span class="glist__label">${htmlEscape(label)}</span><span class="glist__value">${done ? `${icon("check")}<span>${value}</span>` : htmlEscape(value)}</span></li>`;
    const rows = [row(`${n(nx.coins)} GuerillaCoin`, nx.enoughCoins ? "Enough" : `You have ${n(l.balance)}`, nx.enoughCoins)]
      .concat(nx.needs.map((x) => row(x.name, x.done ? "Earned" : "Not yet", x.done)));
    rows.push(`<li class="glist__row quarters-build"><button type="button" class="btn btn--primary" data-quarters-build${nx.ready ? "" : " disabled"}>Build the ${htmlEscape(nm)}</button></li>`);
    const note = nx.ready
      ? `Building spends ${n(nx.coins)} GuerillaCoin, once. No step is ever lost.`
      : "Coins and practice together: a missed day never takes a step away.";
    q("[data-quarters-needs]").innerHTML = rows.join("");
    q("[data-quarters-next-note]").textContent = note;
    const pop = q("[data-quarters-needs-pop]"), had = pop.contains(document.activeElement);
    pop.innerHTML = rows.join("");
    if (had) { const b = pop.querySelector("[data-quarters-build]"); if (b) b.focus(); }
    q("[data-quarters-next-pop-note]").textContent = note;
  } else if (nextSheet.open) nextSheet.close();

  /* The places, as rows (List view). */
  q("[data-quarters-places]").innerHTML = PLACES.map((pl) => {
    const value = cap(values[pl.id]);
    return `<li><button type="button" class="glist__row" data-opens="quarters-sheet" data-place="${pl.id}" aria-label="${htmlEscape(`${pl.name}: ${value}`)}">`
      + `<span class="glist__label">${htmlEscape(pl.name)}</span><span class="glist__value">${htmlEscape(value)}</span>`
      + `<span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li>`;
  }).join("");

  /* The path of five, in the kind's own names. */
  q("[data-quarters-path]").innerHTML = STEPS.map((s) => {
    const v = s.n <= step ? "Built" : s.n === step + 1 && step ? "Next" : s.coins ? `${n(s.coins)} coins` : "First run";
    return `<li class="glist__row${s.n <= step ? " is-built" : ""}"><span class="glist__label">${s.n}. ${htmlEscape(stepName(kind, s.n))}</span><span class="glist__value">${v}</span></li>`;
  }).join("");

  /* Outside (Q2), as rows: after the first run, the kind, the step's
     style (the field quarters only) and the three places outside. */
  const outBox = q("[data-quarters-outside-rows]");
  outBox.hidden = !step;
  if (step) {
    const row = (attrs, label, value) => `<li><button type="button" class="glist__row" ${attrs} aria-label="${htmlEscape(`${label}: ${value}`)}"><span class="glist__label">${htmlEscape(label)}</span><span class="glist__value">${htmlEscape(value)}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li>`;
    const rows = [row('data-opens="quarters-look" data-look="kind"', "Kind", kind.name)];
    if (kind.id === "field" && STYLE_LIST.some((x) => x.step === step)) rows.push(row('data-opens="quarters-look" data-look="style"', "Style", style ? style.name : "As built"));
    for (const pl of OUTSIDE) rows.push(row(`data-opens="quarters-sheet" data-place="${pl.id}"`, pl.name, cap(values[pl.id])));
    q("[data-quarters-outside-list]").innerHTML = rows.join("");
  }
  if (sheet.open && sheetPlace) paintSheet(sheetPlace);
  if (look.open && lookWhat) paintLook(lookWhat);
}

/* A thing's name: a quarters thing's, or a keyboard's from the Depot. */
const nameOf = (place, id) => (place === "keyboard" ? ((itemById(id) || {}).name || "A keyboard")
  : place === "flag" ? cap1(flagOfText(id.replace(/^flag-cc-/, "")) || "Your flag") : thingById(id).name);
const cap1 = (t) => t.replace(/^./, (c) => c.toUpperCase());
/* The control that opened a choice, wherever it is now: the spot in the
   scene, or the row in List view. */
const opener = (sel) => [...root.querySelectorAll(sel)].find((e) => e.offsetParent) || null;

/* ---- going in and out ----
   The door takes the view through it (a short zoom and fade, the site's
   own timing; at once when the device asks for less motion), and the
   address says #inside, so the browser's Back steps out again. */
let view = "outside";
function doorOrigin() {
  const d = q("[data-quarters-in]");
  return d ? `${d.style.getPropertyValue("--x")} ${d.style.getPropertyValue("--y")}` : "50% 70%";
}
let moving = null;
function setView(v, { animate = true, focus = true } = {}) {
  if (v === view) return;
  view = v;
  scene.dataset.view = v;
  const toIn = v === "inside", to = toIn ? inView : outView, from = toIn ? outView : inView;
  if (moving) { moving.forEach((a) => a.cancel()); moving = null; }
  to.hidden = false;
  outBtn.hidden = !toIn;
  q("[data-quarters-tools]").hidden = toIn;
  const done = () => {
    from.hidden = true;
    from.style.transformOrigin = to.style.transformOrigin = "";
    scene.classList.remove("is-moving");
    if (focus) {
      const f = toIn ? inView : q("[data-quarters-in]");
      if (f) f.focus({ preventScroll: true });
    }
  };
  if (!animate || reduced() || typeof to.animate !== "function") return done();
  const cs = getComputedStyle(document.documentElement);
  const ms = parseFloat(cs.getPropertyValue("--t-slow")) || 400;
  const easing = cs.getPropertyValue("--ease").trim() || "ease-out";
  const origin = doorOrigin();
  from.style.transformOrigin = to.style.transformOrigin = origin;
  scene.classList.add("is-moving");
  const far = [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(2.6)", opacity: 0 }];
  const near = [{ transform: "scale(.86)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }];
  const o = { duration: ms, easing, fill: "both" };
  moving = toIn
    ? [from.animate(far, o), to.animate(near, o)]
    : [from.animate([...near].reverse(), o), to.animate([...far].reverse(), o)];
  const mine = moving;
  Promise.all(mine.map((a) => a.finished)).then(() => { if (moving === mine) { mine.forEach((a) => a.cancel()); moving = null; done(); } }).catch(() => {});
}
const wantView = () => (location.hash === "#inside" ? "inside" : "outside");
function goIn() {
  if (location.hash !== "#inside") history.pushState({ quartersInside: 1 }, "", "#inside");
  setView("inside");
}
function goOut() {
  if (history.state && history.state.quartersInside) { history.back(); return; }
  history.replaceState(null, "", location.pathname + location.search);
  setView("outside");
}
window.addEventListener("popstate", () => setView(wantView()));
window.addEventListener("hashchange", () => setView(wantView()));
outBtn.addEventListener("click", goOut);
inView.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); goOut(); } });

/* ---- List view: the same choices as plain lists, remembered here ---- */
const LIST_KEY = "tt:quarters-view";
const listBtn = q("[data-quarters-listview]");
function setList(on) {
  root.classList.toggle("is-list", on);
  scene.hidden = on;
  q("[data-quarters-list]").hidden = !on;
  listBtn.setAttribute("aria-pressed", on ? "true" : "false");
}
let listOn = false;
try { listOn = localStorage.getItem(LIST_KEY) === "list"; } catch {}
listBtn.addEventListener("click", () => {
  listOn = !listOn;
  setList(listOn);
  try { if (listOn) localStorage.setItem(LIST_KEY, "list"); else localStorage.removeItem(LIST_KEY); } catch {}
});

/* ---- a choice beside its spot ----
   On a computer, the choices open beside the spot pressed, as a
   popover; on a phone, and from a row in List view, as the sheet. The
   popover stays inside the scene's picture (the owner, November 30,
   2026: the Library shelf's choices opened off the scene's right edge):
   to the spot's right, else its left, else below it or above, and where
   none fits, at the spot, held inside the scene; a scene shorter than
   the popover lends it the window's height, never more. */
const WIDE = "(min-width: 640px)";
function popAt(r, pw, ph, box, gap = 12) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const midY = clamp(r.top + r.height / 2 - ph / 2, box.t, box.b - ph), midX = clamp(r.left + r.width / 2 - pw / 2, box.l, box.r - pw);
  if (r.right + gap + pw <= box.r) return { x: r.right + gap, y: midY };
  if (r.left - gap - pw >= box.l) return { x: r.left - gap - pw, y: midY };
  if (r.bottom + gap + ph <= box.b) return { x: midX, y: r.bottom + gap };
  if (r.top - gap - ph >= box.t) return { x: midX, y: r.top - gap - ph };
  return { x: midX, y: midY };
}
function beside(d, from) {
  d.classList.remove("is-pop");
  for (const v of ["--pop-x", "--pop-y", "--pop-h"]) d.style.removeProperty(v);
  if (!from || !from.closest("[data-quarters-scene]") || !matchMedia(WIDE).matches) return;
  d.classList.add("is-pop");
  requestAnimationFrame(() => {
    if (!d.open) return;
    const gap = 12, vw = document.documentElement.clientWidth, vh = innerHeight;
    const st = from.closest(".qscene__stage") || scene, s = st.getBoundingClientRect();
    let box = { l: Math.max(gap, s.left + 8), r: Math.min(vw - gap, s.right - 8), t: Math.max(gap, s.top + 8), b: Math.min(vh - gap, s.bottom - 8) };
    if (box.r - box.l < d.offsetWidth) box = { ...box, l: gap, r: vw - gap };
    if (box.b - box.t < Math.min(d.offsetHeight, 320)) box = { ...box, t: gap, b: vh - gap };
    d.style.setProperty("--pop-h", `${Math.floor(box.b - box.t)}px`);
    const { x, y } = popAt(from.getBoundingClientRect(), d.offsetWidth, Math.min(d.offsetHeight, box.b - box.t), box, gap);
    d.style.setProperty("--pop-x", `${Math.round(x)}px`);
    d.style.setProperty("--pop-y", `${Math.round(y)}px`);
  });
}

/* ---- the sheet of a place ---- */
const sheet = document.getElementById("quarters-sheet");
const nextSheet = document.getElementById("quarters-next-sheet");
let sheetPlace = "";
function paintSheet(place) {
  const p = getActive();
  const pl = [...PLACES, ...OUTSIDE].find((x) => x.id === place);
  if (!pl) return;
  sheetPlace = place;
  const keys = myKeyboards(p), cc = countryWorn(p);
  const here = placesOf(p, keys, cc)[place] || "";
  const mine = place === "keyboard" ? keys : place === "flag" ? (cc ? [`flag-cc-${cc}`] : []) : ownedThings(p).filter((id) => thingById(id).place === place);
  document.getElementById("quarters-sheet-title").textContent = pl.name;
  sheet.querySelector("[data-quarters-sheet-legend]").textContent = `What stands in the ${pl.name.toLowerCase()} place`;
  const opt = (id, name) => `<label class="glist__row quarters-choice"><input type="radio" name="quarters-choice" value="${htmlEscape(id)}"${id === here ? " checked" : ""}><span class="glist__label">${htmlEscape(name)}</span></label>`;
  sheet.querySelector("[data-quarters-choices]").innerHTML = opt("", "Nothing") + mine.map((id) => opt(id, place === "flag" ? "Your flag" : nameOf(place, id))).join("");
  /* A place this step does not draw yet keeps its choice, and says when
     it shows (the Tent has no window). */
  const step = Math.max(1, stepOf(p)), from = PLACE_FROM[place] || 1, kind = kindOf(p);
  /* and outside, a place this kind does not draw at this step (a raft
     has no door, a boat no yard) */
  const outArt = styleOf(p, step) ? STYLE_ART.find((x) => x.id === styleOf(p, step).id) : artKind(kind.id);
  const lacks = ["door", "roof", "yard"].includes(place) && !outsideSpots(outArt, step).spots.some((x) => x.id === place);
  const later = step < from ? `The ${htmlEscape(stepName(kind, step))} has no ${place === "keyboard" ? "desk for a keyboard" : htmlEscape(pl.name.toLowerCase())} yet: what you choose shows from the ${htmlEscape(stepName(kind, from))}. `
    : lacks ? `The ${htmlEscape(stepName(kind, step))} has no ${place}: what you choose shows where your quarters have one. ` : "";
  /* The Country flag flies the country flag you wear in your picture:
     free, and up from the moment you wear one. */
  const flagNote = () => {
    const art = styleOf(p, step) ? STYLE_ART.find((x) => x.id === styleOf(p, step).id) : artKind(kind.id);
    const none = countryFlagAt(art, step) ? "" : ` The ${htmlEscape(stepName(kind, step))} has no ground for a flagpole, so it flies at the other kinds.`;
    if (cc) return `Your flag is ${htmlEscape(flagOfText(cc))}, the one you wear in your picture.${none}`;
    const have = ownedIds(p).some((id) => /^flag-cc-[a-z]{2}$/.test(id));
    return `Wear a country flag in your picture and it flies here. ${have ? `<a href="/you/cache/">Your cache</a> holds the flags you own.` : `<a href="/you/depot/#depot-sec-flag">The Supply Depot</a> sells them.`}${none}`;
  };
  sheet.querySelector("[data-quarters-sheet-note]").innerHTML = later + (place === "flag" ? flagNote() : place === "keyboard"
    ? (mine.length ? "Choose a keyboard you own to stand on the desk." : "You own no keyboard yet.")
    : mine.length
    ? `Choose one to stand here. <a href="/you/depot/#depot-sec-q-${place}">The Supply Depot</a> has more.`
    : `You own nothing for this place yet. <a href="/you/depot/#depot-sec-q-${place}">The Supply Depot</a> sells them.`);
}
/* The spots and rows are drawn again as you choose, so on closing, the
   place's own spot or row takes the focus back. */
let openedFrom = "";
sheet.addEventListener("close", () => { const b = sheetPlace && opener(`[data-place="${sheetPlace}"]${openedFrom}`); if (b) b.focus(); });
root.addEventListener("click", (e) => {
  const inn = e.target.closest("[data-quarters-in]");
  if (inn) { goIn(); return; }
  const b = e.target.closest("[data-place]");
  if (b) { openedFrom = b.classList.contains("qspot") ? ".qspot" : ".glist__row"; paintSheet(b.dataset.place); beside(sheet, b); }
  const sc = e.target.closest("[data-quarters-scaffold]");
  if (sc) beside(nextSheet, sc);
  const lk = e.target.closest("[data-look]");
  if (lk) beside(look, lk);
  const build = e.target.closest("[data-quarters-build]");
  if (build && !build.disabled && !busy) doBuild(build);
});
for (const d of [sheet, nextSheet]) d.addEventListener("close", () => d.classList.remove("is-pop"));
async function doBuild(from) {
  const inPop = !!from.closest("dialog");
  const p = getActive(), nx = p && nextOf(p, balanceNow());
  let r;
  if (purse && nx) {
    /* The service takes the coins; the practice is checked here. */
    if (!nx.needs.every((x) => x.done)) r = { ok: false, reason: "needs" };
    else {
      busy = true;
      const s = await (await loadSync()).buyQuartersHere(`${PREFIX}step-${nx.step.n}`);
      busy = false;
      purse = (await loadSync()).keptPurse();
      r = s.ok ? { ok: true, step: nx.step, balance: s.balance } : s;
    }
  } else r = buildNext();
  const kind = kindOf(getActive());
  let msg;
  if (r.ok) msg = `Built: the ${stepName(kind, r.step.n)}. ${n(r.balance)} GuerillaCoin left.`;
  else if (r.reason === "short") msg = "Not enough coins for that yet. Missions, achievements, and supply drops earn more.";
  else if (r.reason === "needs") msg = "That step still needs practice first.";
  else if (r.reason === "service") msg = `${r.text} Nothing was spent.`;
  else msg = "This browser could not save that, so nothing was spent. Try again.";
  say(msg);
  paint();
  if (inPop && nextSheet.open) {
    q("[data-quarters-next-pop-note]").textContent = msg;
    const f = nextSheet.querySelector("[data-quarters-build]") || nextSheet.querySelector("[data-closes]");
    if (f) f.focus();
    return;
  }
  if (inPop) { const d = q("[data-quarters-in]"); if (d) d.focus(); return; }
  const f = q("[data-quarters-next] [data-quarters-build]") || q("[data-quarters-places] button");
  if (f) f.focus();
}
sheet.addEventListener("change", (e) => {
  const r = e.target.closest("input[type=radio]");
  if (!r || !sheetPlace) return;
  const ok = placeThing(sheetPlace, r.value || null);
  const pl = [...PLACES, ...OUTSIDE].find((x) => x.id === sheetPlace);
  const msg = !ok ? "This browser could not save that. Try again." : r.value ? (sheetPlace === "flag" ? `${nameOf(sheetPlace, r.value)} flies beside your quarters.` : `${nameOf(sheetPlace, r.value)} stands in the ${pl.name.toLowerCase()} place.`) : `The ${pl.name.toLowerCase()} place is empty.`;
  say(msg);
  sheet.querySelector("[data-quarters-sheet-note]").textContent = msg;
  paint();
});

/* ---- the sheet of the kind, or of the step's style (Q2) ----
   Every kind or style with a small drawing of it (art/quarters/kinds.mjs)
   and its whole name (the owner, November 29, 2026: "a nice preview of
   each and text should never get cut off"): what you have, to choose
   with one press; what you do not, with its grade and price, sold in
   the Supply Depot beside the gear, or the achievement that earns it
   (decision 54). */
const look = document.getElementById("quarters-look");
look.addEventListener("close", () => look.classList.remove("is-pop"));
let lookWhat = "";
const GRADE = { standard: "Standard", rare: "Rare", unique: "Unique", revolutionary: "Revolutionary" };
function lookArt(x, step, band) {
  const art = x.id ? (STYLE_ART.find((s) => s.id === x.id) || KIND_ART.find((k) => k.id === x.id)) : artKind("field");
  return `<span class="quarters-look__art qart" aria-hidden="true"><svg viewBox="0 0 240 150" width="96" height="60" focusable="false">${atTier(1, () => sceneBody(art, x.step || step, { band }))}</svg></span>`;
}
function paintLook(what) {
  const p = getActive();
  lookWhat = what;
  const step = Math.max(1, stepOf(p)), band = bandOf(p);
  const isKind = what === "kind";
  document.getElementById("quarters-look-title").textContent = isKind ? "Kind" : `Outside: the ${STEPS[step - 1].name}`;
  const list = isKind ? KIND_LIST : [{ id: "", name: "As built", grade: "free", step }, ...STYLE_LIST.filter((x) => x.step === step)];
  const here = isKind ? kindOf(p).id : (styleOf(p, step) || { id: "" }).id;
  const rows = list.map((x) => {
    const mine = isKind ? ownsKind(p, x.id) : !x.id || ownsStyle(p, x.id);
    const words = `<span class="quarters-look__words"><span class="glist__label">${htmlEscape(x.name)}</span>${isKind ? `<span class="quarters-look__line">${htmlEscape(stepName(x, step))} at your step</span>` : ""}`;
    const pic = lookArt(x, step, band);
    if (mine) return `<label class="glist__row quarters-choice quarters-look"><input type="radio" name="quarters-look" value="${htmlEscape(x.id)}"${x.id === here ? " checked" : ""}>${pic}${words}${x.grade === "free" ? "" : `<span class="quarters-look__line">Yours</span>`}</span></label>`;
    if (x.earn) return `<div class="glist__row quarters-look">${pic}${words}<span class="quarters-look__line">Earned with ${htmlEscape(NEED_NAMES[x.earn] || "an achievement")}</span></span></div>`;
    const key = isKind ? `kind-${x.id}` : x.id, price = priceOfKey(PREFIX + key);
    return `<div class="glist__row quarters-look">${pic}${words}<a class="quarters-look__buy" href="/you/depot/#depot-sec-q-${isKind ? "kind" : "style"}" aria-label="${htmlEscape(`${x.name}, ${GRADE[x.grade]}, ${n(price)} GuerillaCoin in the Supply Depot`)}">${GRADE[x.grade]}, ${n(price)} coins in the Supply Depot</a></span></div>`;
  });
  look.querySelector("[data-quarters-look-choices]").innerHTML = rows.join("");
  look.querySelector("[data-quarters-look-note]").textContent = isKind
    ? "A kind is how your quarters look; changing it keeps every step and every thing in its place. Each is had once, for all five steps."
    : "A style changes only the outside of this step. The look the step came with stays free to go back to.";
}
document.addEventListener("click", (e) => {
  const lk = e.target.closest("[data-look]");
  if (lk) paintLook(lk.dataset.look);
});
look.addEventListener("change", (e) => {
  const r = e.target.closest("input[type=radio]");
  if (!r) return;
  const p = getActive(), step = Math.max(1, stepOf(p));
  const ok = lookWhat === "kind" ? chooseKind(r.value) : chooseStyle(step, r.value || null);
  const name = lookWhat === "kind" ? (KIND_LIST.find((k) => k.id === r.value) || {}).name : r.value ? (STYLE_LIST.find((s) => s.id === r.value) || {}).name : "the look it came with";
  const msg = !ok ? "This browser could not save that. Try again." : lookWhat === "kind" ? `Your quarters are the ${name} now, every step kept.` : `Outside: ${name}.`;
  say(msg);
  look.querySelector("[data-quarters-look-note]").textContent = msg;
  paint();
});
look.addEventListener("close", () => { const b = lookWhat && opener(`[data-look="${lookWhat}"]`); if (b) b.focus(); });

if (root) {
  setList(listOn);
  let raf = 0;
  const again = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  sky = livingSky({ scene, outView, inView, tokens: VARS.light, clock: clockFrom(location.search), onChange: again });
  paint();
  setView(wantView(), { animate: false, focus: false });
  for (const ev of ["gt:synced", "storage", "gt:picture", QUARTERS_EVENT]) window.addEventListener(ev, again);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") again(); });
  let width = 0;
  new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (Math.abs(w - width) > 24) { width = w; again(); } }).observe(scene);
}
