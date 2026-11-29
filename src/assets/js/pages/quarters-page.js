/* Your quarters, /you/quarters/ (src/you-quarters.njk; plans/quarters.md,
   phases Q1 and Q2). Both builds.

   The room at your step, drawn by the approved drawings' own code
   (assets/js/quarters/art, written by scripts/quarters-art.mjs from
   art/quarters), with the things you placed in it, your own picture on
   the wall from the Hut up, as many trophies as your step holds and you
   have earned, and the desk lamp lit on a day you typed. Then what the
   next step needs and Build, the nine places of the room, each a row
   that opens a sheet of what you own for it, the path of five, and your
   quarters from outside with the rows that choose them (Q2): the kind
   you live in, a step's style, and the Door, Roof and Yard places.
   Drawn again after every save of the profile (a run in another tab, a
   sync). */

import { getActive } from "../profiles.js";
import { STEPS, PLACES, OUTSIDE, KINDS as KIND_LIST, STYLES as STYLE_LIST, NEED_NAMES, PRICES, PREFIX, priceOfKey, stepOf, nextOf, placesOf, ownedThings, thingById, typedOn, kindOf, styleOf, ownsKind, ownsStyle } from "../engine/quarters.js";
import { myLedger, myWorn } from "../social/my-outfit.js";
import { buildNext, placeThing, myKeyboards, buyQuartersLook, chooseKind, chooseStyle, QUARTERS_EVENT } from "../social/my-quarters.js";
import { itemById } from "../engine/depot.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { localDayIso } from "../util/format.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { wireOpens } from "../util/opens.js";
import { roomBody } from "../quarters/art/room.js";
import { atTier } from "../quarters/art/kit.js";
import { KINDS as KIND_ART, STYLES as STYLE_ART, sceneBody } from "../quarters/art/kinds.js";

wireOpens();

const root = document.querySelector("[data-quarters]");
const q = (sel) => root.querySelector(sel);
const n = (v) => Number(v).toLocaleString("en-US");
const status = document.getElementById("quarters-status");
const say = (t) => { status.textContent = t; status.hidden = !t; };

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

function drawRoom(p, kind, step, places) {
  const box = q("[data-quarters-art]");
  const w = Math.round(box.getBoundingClientRect().width) || 360;
  const ach = Array.isArray(p.achievements) ? p.achievements.filter((x) => typeof x === "string").length : 0;
  const st = STEPS[Math.max(1, step) - 1];
  const o = { ...artKind(kind.id).room, step: Math.max(1, step), places, trophies: Math.min(st.trophies, ach), lamp: typedOn(p, localDayIso(new Date())) ? 1 : 0, band: bandOf(p), w, picture: step >= 2 ? pictureSvg(p, 32 * w / 400) : null };
  /* The detail ladder (art/STANDARD.md, section 4): under 400 px wide
     the highlights drop, as on a profile. */
  const body = w < 400 ? atTier(1, () => roomBody(o)) : roomBody(o);
  box.innerHTML = `<svg class="quarters-room__svg" viewBox="0 0 400 250" role="img" aria-label="${htmlEscape(roomLabel(kind, step, places))}">${body}</svg>`;
}

/* Outside: the kind at your step, or the step's style, with the
   things of the Door, Roof and Yard places. */
function drawOutside(p, kind, step, places) {
  const box = q("[data-quarters-outside-art]");
  const n = Math.max(1, step), style = styleOf(p, n);
  const art = style ? STYLE_ART.find((s) => s.id === style.id) : artKind(kind.id);
  const out = { door: places.door, roof: places.roof, yard: places.yard };
  const names = OUTSIDE.filter((pl) => places[pl.id]).map((pl) => thingById(places[pl.id]).name.replace(/^./, (c) => c.toLowerCase()));
  const label = `Your quarters from outside: the ${style ? style.name : stepName(kind, n)}${names.length ? `, with ${names.join(", ")}` : ""}.`;
  box.innerHTML = `<svg class="quarters-outside__svg" viewBox="0 0 240 150" role="img" aria-label="${htmlEscape(label)}">${atTier(1, () => sceneBody(art, n, { band: bandOf(p), places: out }))}</svg>`;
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
  const places = placesOf(p, keys);
  const kind = kindOf(p);
  drawRoom(p, kind, step, places);
  drawOutside(p, kind, step, places);
  const st = STEPS[Math.max(1, step) - 1];
  q("[data-quarters-step]").textContent = step ? `Step ${st.n} of 5: ${stepName(kind, st.n)}` : "Your tent goes up after your first run";
  q("[data-quarters-balance]").textContent = `${n(l.balance)} GuerillaCoin`;

  /* The next step: its coins and its practice, one row each, and Build. */
  const nx = nextOf(p, l.balance);
  const nextBox = q("[data-quarters-next]");
  nextBox.hidden = !nx;
  if (nx) {
    q("[data-quarters-next-title]").textContent = `Next: ${stepName(kind, nx.step.n)}`;
    const row = (label, value, done) => `<li class="glist__row quarters-need${done ? " is-done" : ""}"><span class="glist__label">${htmlEscape(label)}</span><span class="glist__value">${done ? `${icon("check")}<span>${value}</span>` : htmlEscape(value)}</span></li>`;
    const rows = [row(`${n(nx.coins)} GuerillaCoin`, nx.enoughCoins ? "Enough" : `You have ${n(l.balance)}`, nx.enoughCoins)]
      .concat(nx.needs.map((x) => row(x.name, x.done ? "Earned" : "Not yet", x.done)));
    rows.push(`<li class="glist__row quarters-build"><button type="button" class="btn btn--primary" data-quarters-build${nx.ready ? "" : " disabled"}>Build the ${htmlEscape(stepName(kind, nx.step.n))}</button></li>`);
    q("[data-quarters-needs]").innerHTML = rows.join("");
    q("[data-quarters-next-note]").textContent = nx.ready
      ? `Building spends ${n(nx.coins)} GuerillaCoin, once. No step is ever lost.`
      : "Coins and practice together: a missed day never takes a step away.";
  }

  /* The places. */
  const owned = new Set(ownedThings(p));
  q("[data-quarters-places]").innerHTML = PLACES.map((pl) => {
    const id = places[pl.id];
    const count = pl.id === "keyboard" ? keys.length : [...owned].filter((x) => thingById(x).place === pl.id).length;
    const value = id ? nameOf(pl.id, id) : count ? "Nothing" : "Nothing yet";
    return `<li><button type="button" class="glist__row" data-opens="quarters-sheet" data-place="${pl.id}" aria-label="${htmlEscape(`${pl.name}: ${value}`)}">`
      + `<span class="glist__label">${htmlEscape(pl.name)}</span><span class="glist__value">${htmlEscape(value)}</span>`
      + `<span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li>`;
  }).join("");

  /* The path of five, in the kind's own names. */
  q("[data-quarters-path]").innerHTML = STEPS.map((s) => {
    const v = s.n <= step ? "Built" : s.n === step + 1 && step ? "Next" : s.coins ? `${n(s.coins)} coins` : "First run";
    return `<li class="glist__row${s.n <= step ? " is-built" : ""}"><span class="glist__label">${s.n}. ${htmlEscape(stepName(kind, s.n))}</span><span class="glist__value">${v}</span></li>`;
  }).join("");

  /* Outside (Q2): after the first run, the kind, the step's style (the
     field quarters only) and the three places outside. */
  const outBox = q("[data-quarters-outside-rows]");
  outBox.hidden = !step;
  if (step) {
    const style = styleOf(p, step);
    const row = (attrs, label, value) => `<li><button type="button" class="glist__row" ${attrs} aria-label="${htmlEscape(`${label}: ${value}`)}"><span class="glist__label">${htmlEscape(label)}</span><span class="glist__value">${htmlEscape(value)}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li>`;
    const rows = [row('data-opens="quarters-look" data-look="kind"', "Kind", kind.name)];
    if (kind.id === "field" && STYLE_LIST.some((x) => x.step === step)) rows.push(row('data-opens="quarters-look" data-look="style"', "Outside", style ? style.name : "As built"));
    for (const pl of OUTSIDE) {
      const id = places[pl.id], count = [...owned].filter((x) => thingById(x).place === pl.id).length;
      rows.push(row(`data-opens="quarters-sheet" data-place="${pl.id}"`, pl.name, id ? thingById(id).name : count ? "Nothing" : "Nothing yet"));
    }
    q("[data-quarters-outside-list]").innerHTML = rows.join("");
  }
  if (sheet.open && sheetPlace) paintSheet(sheetPlace);
  if (look.open && lookWhat) paintLook(lookWhat);
}

/* A thing's name: a quarters thing's, or a keyboard's from the Depot. */
const nameOf = (place, id) => (place === "keyboard" ? ((itemById(id) || {}).name || "A keyboard") : thingById(id).name);

/* ---- the sheet of a place ---- */
const sheet = document.getElementById("quarters-sheet");
let sheetPlace = "";
function paintSheet(place) {
  const p = getActive();
  const pl = [...PLACES, ...OUTSIDE].find((x) => x.id === place);
  if (!pl) return;
  sheetPlace = place;
  const keys = myKeyboards(p);
  const here = placesOf(p, keys)[place] || "";
  const mine = place === "keyboard" ? keys : ownedThings(p).filter((id) => thingById(id).place === place);
  document.getElementById("quarters-sheet-title").textContent = pl.name;
  sheet.querySelector("[data-quarters-sheet-legend]").textContent = `What stands in the ${pl.name.toLowerCase()} place`;
  const opt = (id, name) => `<label class="glist__row quarters-choice"><input type="radio" name="quarters-choice" value="${htmlEscape(id)}"${id === here ? " checked" : ""}><span class="glist__label">${htmlEscape(name)}</span></label>`;
  sheet.querySelector("[data-quarters-choices]").innerHTML = opt("", "Nothing") + mine.map((id) => opt(id, nameOf(place, id))).join("");
  sheet.querySelector("[data-quarters-sheet-note]").innerHTML = place === "keyboard"
    ? (mine.length ? "Choose a keyboard you own to stand on the desk." : "You own no keyboard yet.")
    : mine.length
    ? `Choose one to stand here. <a href="/you/depot/#quarters">The Supply Depot</a> has more.`
    : `You own nothing for this place yet. <a href="/you/depot/#quarters">The Supply Depot</a> sells them.`;
}
/* The rows are drawn again as you choose, so on closing, the place's
   own row takes the focus back. */
sheet.addEventListener("close", () => { const b = sheetPlace && q(`[data-place="${sheetPlace}"]`); if (b) b.focus(); });
root.addEventListener("click", (e) => {
  const b = e.target.closest("[data-place]");
  if (b) paintSheet(b.dataset.place);
  const build = e.target.closest("[data-quarters-build]");
  if (build && !build.disabled && !busy) doBuild();
});
async function doBuild() {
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
  if (r.ok) say(`Built: the ${stepName(kind, r.step.n)}. ${n(r.balance)} GuerillaCoin left.`);
  else if (r.reason === "short") say("Not enough coins for that yet. Missions, achievements, and supply drops earn more.");
  else if (r.reason === "needs") say("That step still needs practice first.");
  else if (r.reason === "service") say(`${r.text} Nothing was spent.`);
  else say("This browser could not save that, so nothing was spent. Try again.");
  paint();
  const f = q("[data-quarters-build]") || q("[data-quarters-places] button");
  if (f) f.focus();
}
sheet.addEventListener("change", (e) => {
  const r = e.target.closest("input[type=radio]");
  if (!r || !sheetPlace) return;
  const ok = placeThing(sheetPlace, r.value || null);
  const pl = [...PLACES, ...OUTSIDE].find((x) => x.id === sheetPlace);
  const msg = !ok ? "This browser could not save that. Try again." : r.value ? `${nameOf(sheetPlace, r.value)} stands in the ${pl.name.toLowerCase()} place.` : `The ${pl.name.toLowerCase()} place is empty.`;
  say(msg);
  sheet.querySelector("[data-quarters-sheet-note]").textContent = msg;
  paint();
});

/* ---- the sheet of the kind, or of the step's style (Q2) ----
   What you have, to choose with one press; what you do not, with its
   price and Buy, or the achievement that earns it (decision 54). */
const look = document.getElementById("quarters-look");
const confirmDlg = document.getElementById("quarters-confirm");
let lookWhat = "", pendingKey = "";
const GRADE = { standard: "Standard", rare: "Rare", unique: "Unique", revolutionary: "Revolutionary" };
function paintLook(what) {
  const p = getActive();
  lookWhat = what;
  const step = Math.max(1, stepOf(p)), balance = balanceNow();
  const isKind = what === "kind";
  document.getElementById("quarters-look-title").textContent = isKind ? "Kind" : `Outside: the ${STEPS[step - 1].name}`;
  const list = isKind ? KIND_LIST : [{ id: "", name: "As built", grade: "free" }, ...STYLE_LIST.filter((x) => x.step === step)];
  const here = isKind ? kindOf(p).id : (styleOf(p, step) || { id: "" }).id;
  const rows = list.map((x) => {
    const mine = isKind ? ownsKind(p, x.id) : !x.id || ownsStyle(p, x.id);
    const label = isKind ? `${x.name}: the ${stepName(x, step)}` : x.name;
    if (mine) return `<label class="glist__row quarters-choice"><input type="radio" name="quarters-look" value="${htmlEscape(x.id)}"${x.id === here ? " checked" : ""}><span class="glist__label">${htmlEscape(label)}</span><span class="glist__value">${x.grade === "free" ? "" : "Yours"}</span></label>`;
    if (x.earn) return `<div class="glist__row"><span class="glist__label">${htmlEscape(label)}</span><span class="glist__value">Earned with ${htmlEscape(NEED_NAMES[x.earn] || "an achievement")}</span></div>`;
    const key = isKind ? `kind-${x.id}` : x.id, price = priceOfKey(PREFIX + key);
    return `<div class="glist__row"><span class="glist__label">${htmlEscape(label)}</span><button type="button" class="btn btn--small" data-buy-look="${htmlEscape(key)}" aria-label="Buy ${htmlEscape(x.name)} for ${n(price)} GuerillaCoin"${balance < price ? " data-short" : ""}>${GRADE[x.grade]}, ${n(price)}</button></div>`;
  });
  look.querySelector("[data-quarters-look-choices]").innerHTML = rows.join("");
  look.querySelector("[data-quarters-look-note]").textContent = isKind
    ? "A kind is how your quarters look; changing it keeps every step and every thing in its place. Each is had once, for all five steps."
    : "A style changes only the outside of this step. The look the step came with stays free to go back to.";
}
document.addEventListener("click", (e) => {
  const lk = e.target.closest("[data-look]");
  if (lk) paintLook(lk.dataset.look);
  const b = e.target.closest("[data-buy-look]");
  if (b) {
    pendingKey = b.dataset.buyLook;
    const isKind = pendingKey.startsWith("kind-"), item = isKind ? KIND_LIST.find((k) => `kind-${k.id}` === pendingKey) : STYLE_LIST.find((s) => s.id === pendingKey);
    const price = priceOfKey(PREFIX + pendingKey), balance = balanceNow(), short = balance < price;
    document.getElementById("quarters-confirm-title").textContent = short ? "Not enough coins yet" : `Buy ${item.name}?`;
    document.getElementById("quarters-confirm-text").textContent = short
      ? `${item.name} costs ${n(price)} GuerillaCoin. You have ${n(balance)}. Missions, achievements, and supply drops earn more.`
      : `${item.name} costs ${n(price)} GuerillaCoin. You have ${n(balance)}, and will have ${n(balance - price)} left.`;
    document.getElementById("quarters-confirm-buy").hidden = short;
    confirmDlg.showModal();
    document.getElementById(short ? "quarters-confirm-title" : "quarters-confirm-buy").focus();
  }
});
for (const c of confirmDlg.querySelectorAll("[data-quarters-cancel]")) c.addEventListener("click", () => confirmDlg.close());
document.getElementById("quarters-confirm-buy").addEventListener("click", async () => {
  if (busy) return;
  const key = pendingKey, isKind = key.startsWith("kind-");
  const item = isKind ? KIND_LIST.find((k) => `kind-${k.id}` === key) : STYLE_LIST.find((s) => s.id === key);
  let r;
  if (purse) {
    busy = true;
    r = await (await loadSync()).buyQuartersHere(PREFIX + key);
    busy = false;
    purse = (await loadSync()).keptPurse();
  } else r = buyQuartersLook(key);
  if (r.ok) { if (isKind) chooseKind(item.id); else chooseStyle(item.step, item.id); }
  const msg = r.ok ? `Bought: ${item.name}. ${n(r.balance != null ? r.balance : (myLedger() || {}).balance || 0)} GuerillaCoin left. Your quarters wear it now.`
    : r.reason === "short" ? "Not enough coins for that yet. Missions, achievements, and supply drops earn more."
    : r.reason === "service" ? `${r.text} Nothing was spent.` : "This browser could not save that, so nothing was spent. Try again.";
  say(msg);
  look.querySelector("[data-quarters-look-note]").textContent = msg;
  confirmDlg.close();
  paint();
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
look.addEventListener("close", () => { const b = lookWhat && root.querySelector(`[data-look="${lookWhat}"]`); if (b) b.focus(); });

if (root) {
  paint();
  let raf = 0;
  const again = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  for (const ev of ["gt:synced", "storage", "gt:picture", QUARTERS_EVENT]) window.addEventListener(ev, again);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") again(); });
  let width = 0;
  new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (Math.abs(w - width) > 24) { width = w; again(); } }).observe(q("[data-quarters-art]"));
}
