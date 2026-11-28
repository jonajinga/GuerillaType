/* Your quarters, /you/quarters/ (src/you-quarters.njk; plans/quarters.md,
   phase Q1). Both builds.

   The room at your step, drawn by the approved drawings' own code
   (assets/js/quarters/art, written by scripts/quarters-art.mjs from
   art/quarters), with the things you placed in it, your own picture on
   the wall from the Hut up, as many trophies as your step holds and you
   have earned, and the desk lamp lit on a day you typed. Then what the
   next step needs and Build, the nine places of the room, each a row
   that opens a sheet of what you own for it, the path of five, and the
   field quarters from outside. Drawn again after every save of the
   profile (a run in another tab, a sync). */

import { getActive } from "../profiles.js";
import { STEPS, PLACES, stepOf, nextOf, placesOf, ownedThings, thingById, typedOn } from "../engine/quarters.js";
import { myLedger, myWorn } from "../social/my-outfit.js";
import { buildNext, placeThing, myKeyboards, QUARTERS_EVENT } from "../social/my-quarters.js";
import { itemById } from "../engine/depot.js";
import { parsePicture } from "../og/picture.js";
import { outfitSvg } from "../og/outfit.js";
import { localDayIso } from "../util/format.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { wireOpens } from "../util/opens.js";
import { roomBody } from "../quarters/art/room.js";
import { atTier } from "../quarters/art/kit.js";

wireOpens();

const root = document.querySelector("[data-quarters]");
const q = (sel) => root.querySelector(sel);
const n = (v) => Number(v).toLocaleString("en-US");
const status = document.getElementById("quarters-status");
const say = (t) => { status.textContent = t; status.hidden = !t; };

/* The field quarters' room (art/quarters/kinds.mjs, FIELD.room): log
   walls, wide planks, a square window on the jungle, and a canvas tent
   at the first step. The kinds of board 2 come in a later phase. */
const FIELD_ROOM = { wall: "wall-logs", floor: "floor-planks", win: "square", view: "view-jungle", shelter: "tent" };
const STEP_LINES = {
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
  const svg = outfitSvg({ ...w, cut: "head", worn: myWorn(p), size: Math.max(16, Math.round(px)), seed: "qroom", tight: true });
  return svg.replace(/ width="[\d.]+" height="[\d.]+"/, "").replace("<svg ", '<svg x="133" y="66" width="32" height="32" ');
}
const bandOf = (p) => { const pic = parsePicture(p && p.preferences && p.preferences.picture); return pic && pic.kind === "mark" && pic.band && pic.band !== "own" ? pic.band : "teal"; };

function roomLabel(step, places) {
  const st = STEPS[Math.max(1, step) - 1];
  const things = PLACES.filter((pl) => places[pl.id]).map((pl) => nameOf(pl.id, places[pl.id]).replace(/^./, (c) => c.toLowerCase()));
  return `Your quarters, the ${st.name}. ${STEP_LINES[st.n]}${things.length ? ` In it: ${things.join(", ")}.` : ""}`;
}

function drawRoom(p, step, places) {
  const box = q("[data-quarters-art]");
  const w = Math.round(box.getBoundingClientRect().width) || 360;
  const ach = Array.isArray(p.achievements) ? p.achievements.filter((x) => typeof x === "string").length : 0;
  const st = STEPS[Math.max(1, step) - 1];
  const o = { ...FIELD_ROOM, step: Math.max(1, step), places, trophies: Math.min(st.trophies, ach), lamp: typedOn(p, localDayIso(new Date())) ? 1 : 0, band: bandOf(p), w, picture: step >= 2 ? pictureSvg(p, 32 * w / 400) : null };
  /* The detail ladder (art/STANDARD.md, section 4): under 400 px wide
     the highlights drop, as on a profile. */
  const body = w < 400 ? atTier(1, () => roomBody(o)) : roomBody(o);
  box.innerHTML = `<svg class="quarters-room__svg" viewBox="0 0 400 250" role="img" aria-label="${htmlEscape(roomLabel(step, places))}">${body}</svg>`;
}

async function drawOutside(step) {
  const box = q("[data-quarters-outside-art]");
  const { KINDS, sceneBody } = await import("../quarters/art/kinds.js");
  const field = KINDS.find((k) => k.id === "field");
  const st = STEPS[Math.max(1, step) - 1];
  box.innerHTML = `<svg class="quarters-outside__svg" viewBox="0 0 240 150" role="img" aria-label="${htmlEscape(`Your quarters from outside: the ${st.name}.`)}">${atTier(1, () => sceneBody(field, Math.max(1, step), { band: bandOf(getActive()) }))}</svg>`;
}

let lastStep = -1;
function paint() {
  const p = getActive();
  if (!p) return;
  const l = myLedger() || { balance: 0 };
  const step = stepOf(p);
  const keys = myKeyboards(p);
  const places = placesOf(p, keys);
  drawRoom(p, step, places);
  if (step !== lastStep) { lastStep = step; drawOutside(step).catch(() => {}); }
  const st = STEPS[Math.max(1, step) - 1];
  q("[data-quarters-step]").textContent = step ? `Step ${st.n} of 5: ${st.name}` : "Your tent goes up after your first run";
  q("[data-quarters-balance]").textContent = `${n(l.balance)} GuerillaCoin`;

  /* The next step: its coins and its practice, one row each, and Build. */
  const nx = nextOf(p, l.balance);
  const nextBox = q("[data-quarters-next]");
  nextBox.hidden = !nx;
  if (nx) {
    q("[data-quarters-next-title]").textContent = `Next: ${nx.step.name}`;
    const row = (label, value, done) => `<li class="glist__row quarters-need${done ? " is-done" : ""}"><span class="glist__label">${htmlEscape(label)}</span><span class="glist__value">${done ? `${icon("check")}<span>${value}</span>` : htmlEscape(value)}</span></li>`;
    const rows = [row(`${n(nx.coins)} GuerillaCoin`, nx.enoughCoins ? "Enough" : `You have ${n(l.balance)}`, nx.enoughCoins)]
      .concat(nx.needs.map((x) => row(x.name, x.done ? "Earned" : "Not yet", x.done)));
    rows.push(`<li class="glist__row quarters-build"><button type="button" class="btn btn--primary" data-quarters-build${nx.ready ? "" : " disabled"}>Build the ${htmlEscape(nx.step.name)}</button></li>`);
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

  /* The path of five. */
  q("[data-quarters-path]").innerHTML = STEPS.map((s) => {
    const v = s.n <= step ? "Built" : s.n === step + 1 && step ? "Next" : s.coins ? `${n(s.coins)} coins` : "First run";
    return `<li class="glist__row${s.n <= step ? " is-built" : ""}"><span class="glist__label">${s.n}. ${htmlEscape(s.name)}</span><span class="glist__value">${v}</span></li>`;
  }).join("");
  if (sheet.open && sheetPlace) paintSheet(sheetPlace);
}

/* A thing's name: a quarters thing's, or a keyboard's from the Depot. */
const nameOf = (place, id) => (place === "keyboard" ? ((itemById(id) || {}).name || "A keyboard") : thingById(id).name);

/* ---- the sheet of a place ---- */
const sheet = document.getElementById("quarters-sheet");
let sheetPlace = "";
function paintSheet(place) {
  const p = getActive();
  const pl = PLACES.find((x) => x.id === place);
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
  if (build && !build.disabled) {
    const r = buildNext();
    if (r.ok) say(`Built: the ${r.step.name}. ${n(r.balance)} GuerillaCoin left.`);
    else if (r.reason === "short") say("Not enough coins for that yet. Missions and supply drops earn more.");
    else if (r.reason === "needs") say("That step still needs practice first.");
    else say("This browser could not save that, so nothing was spent. Try again.");
    paint();
    const f = q("[data-quarters-build]") || q("[data-quarters-places] button");
    if (f) f.focus();
  }
});
sheet.addEventListener("change", (e) => {
  const r = e.target.closest("input[type=radio]");
  if (!r || !sheetPlace) return;
  const ok = placeThing(sheetPlace, r.value || null);
  const pl = PLACES.find((x) => x.id === sheetPlace);
  const msg = !ok ? "This browser could not save that. Try again." : r.value ? `${nameOf(sheetPlace, r.value)} stands in the ${pl.name.toLowerCase()} place.` : `The ${pl.name.toLowerCase()} place is empty.`;
  say(msg);
  sheet.querySelector("[data-quarters-sheet-note]").textContent = msg;
  paint();
});

if (root) {
  paint();
  let raf = 0;
  const again = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  for (const ev of ["gt:synced", "storage", "gt:picture", QUARTERS_EVENT]) window.addEventListener(ev, again);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") again(); });
  let width = 0;
  new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (Math.abs(w - width) > 24) { width = w; again(); } }).observe(q("[data-quarters-art]"));
}
