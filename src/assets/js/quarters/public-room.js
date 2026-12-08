/* Your quarters on a public page (plans/quarters.md, Q2b; quarters
   board 1, decision 10), drawn for a visitor from the summary's
   quarters part (engine/quarters-public.js, checked again by the account
   service): the room at its step, 320 px wide, with what stands in each
   place, as many trophies as the step holds and the person has
   achievements, their picture on the wall from the Hut up (no gear: the
   summary carries the picture alone), and the desk lamp lit when the
   last day they typed is today. Loaded by pages/u-boot.js only when the
   part is there. Since release 234 the outside comes first, larger,
   and the room is a press away (publicOutside). */

import { roomBody, calendarName, PET_FROM } from "./art/room.js";
import { atTier } from "./art/kit.js";
import { KINDS as KIND_ART, STYLES as STYLE_ART, sceneBody } from "./art/kinds.js";
import { outsideSpots, OUTSIDE as OUT_BOX } from "./spots.js";
import { STEPS, PLACES, OUTSIDE, kindById, styleById, thingById } from "../engine/quarters.js";
import { parsePicture } from "../og/picture.js";
import { outfitSvgWith } from "../og/outfit-core.js";
import { localDayIso } from "../util/format.js";
import { kindOrder } from "../engine/test-rules.js";
import { ruleText } from "../util/speed-unit.js";
import { flagOfText } from "../engine/countries.js";

const W = 320;
const pl_isPet = (pl) => pl.id === "pet";
const artKind = (id) => KIND_ART.find((k) => k.id === id) || KIND_ART[0];
const stepName = (kind, n) => (kind.steps && kind.steps[n - 1]) || STEPS[n - 1].name;

function picture(pic, px) {
  const p = parsePicture(pic);
  const w = p && p.kind === "mark" ? { who: p.who, face: p.face, band: p.band } : { who: "gorilla", face: "original", band: "own" };
  const svg = outfitSvgWith(() => undefined, { ...w, cut: "head", worn: [], size: Math.max(16, Math.round(px)), seed: "qpublic", tight: true });
  return svg.replace(/ width="[\d.]+" height="[\d.]+"/, "").replace("<svg ", '<svg x="133" y="66" width="32" height="32" ');
}
const bandOf = (pic) => { const p = parsePicture(pic); return p && p.kind === "mark" && p.band && p.band !== "own" ? p.band : "teal"; };

/* { svg, caption } for the part, or null when it cannot be drawn.
   `art` (release 253): the Art place's piece up now, { piece, href,
   frame, label }, worked out by the page (pages/u-boot.js, from
   engine/quarters-art.js, loaded only when the part has art); none, no
   painting, as when the account service is older than the Art place. */
export function publicRoom(q, opts = {}) {
  const made = prepare(q, opts);
  if (!made) return null;
  const { kind, step, o } = made, w = opts.w === undefined ? W : opts.w;
  const label = roomWords(made, opts);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  /* The detail ladder (art/STANDARD.md, section 4): under 400 px wide
     the highlights drop, as in Your quarters. */
  const body = w < 400 ? atTier(1, () => roomBody(o)) : roomBody(o);
  const svg = `<svg class="quarters-room__svg" viewBox="0 0 400 250" role="img" aria-label="${esc(label)}">${body}</svg>`;
  return { svg, name: stepName(kind, step) };
}

/* What both drawings of the room are made from: the kind, the step, the
   places and the room's own options (the practice it shows), or null. */
function prepare(q, { achievements = 0, pic = "", handle = "", now = new Date(), w = W, art = null, activity = null, bests = null, keyboard = null, pet = null } = {}) {
  const kind = q && kindById(q.kind);
  const step = q && Number.isInteger(q.step) && q.step >= 1 && q.step <= 5 ? q.step : 0;
  if (!kind || !step) return null;
  const places = {};
  for (const [place, id] of Object.entries(q.places || {})) if (typeof id === "string") places[place] = id;
  const st = STEPS[step - 1];
  const o = {
    ...artKind(kind.id).room, step, places, w,
    trophies: Math.min(st.trophies, Math.max(0, achievements | 0)),
    lamp: q.day === localDayIso(now) ? 1 : 0,
    band: bandOf(pic),
    picture: step >= 2 && pic ? picture(pic, 32 * w / 400) : null,
  };
  /* The wall calendar (release 299): only when the person shows their
     activity, `activity` being the summary's { "YYYY-MM-DD": runs } and
     null when it is off. Today's mission is never shown to a visitor. */
  if (activity && typeof activity === "object") {
    const y = now.getFullYear(), m = now.getMonth(), length = new Date(y, m + 1, 0).getDate(), days = [];
    for (let d = 1; d <= Math.min(length, now.getDate()); d++) if (Number(activity[localDayIso(new Date(y, m, d))]) > 0) days.push(d);
    o.calendar = { first: (new Date(y, m, 1).getDay() + 6) % 7, length, days };
  }
  /* The bests on the trophy shelf (release 300): only when the profile
     shows its bests, `bests` being the summary's { "time:60": { wpm,
     acc } } and null when they are off. The reading ribbon and its
     link are never shown to a visitor. */
  if (bests && typeof bests === "object") {
    o.bests = Object.keys(bests).filter((k) => /^(time|words):\d{1,4}$/.test(k) && bests[k] && Number.isFinite(Number(bests[k].wpm))).sort(kindOrder).map((key) => {
      const [mode, len] = key.split(":"), length = Number(len), wpm = Number(bests[key].wpm);
      return { key, mode, length, wpm, line: `${handle ? `${handle}'s` : "Their"} best is ${ruleText(wpm)} in the ${mode === "time" ? `${length}-second` : `${length}-word`} test.` };
    });
  }
  if (art && art.piece && art.href) o.art = { frame: art.frame, pieces: [{ id: art.piece, href: art.href }] };
  /* The keyboard on the desk (release 303, WQ6): its drawing, made by
     keyboards/draw.js, for a profile that shows its keyboard; the room
     draws it from the Bungalow up. */
  if (keyboard && keyboard.markup) o.keyboard = keyboard.markup;
  /* The pet (release 308, WQ9): its drawing, made by pets/draw.js, asleep
     or awake by the visitor's own clock. */
  if (pet && pet.part) o.pet = pet.part;
  return { kind, step, st, places, o };
}

/* The room in words, for the picture's label: one sentence of what
   stands in it, whichever way it is drawn. */
function roomWords({ kind, step, st, o }, { handle = "", art = null, keyboard = null, pet = null, hide = {} } = {}) {
  const name = stepName(kind, step);
  const things = PLACES.map((pl) => ({ pl, t: thingById(o.places[pl.id]) })).filter((x) => x.t && !(pl_isPet(x.pl) && (o.pet || hide.pet))).map(({ pl, t }) => t.name.replace(/^./, (c) => c.toLowerCase()) + (pl.id === "wallpaper" ? " on the walls" : pl.id === "flooring" ? " on the floor" : ""));
  const hung = o.art && step >= 2 && art.label ? ` On the wall: ${art.label}.` : "";
  const petNow = o.pet && !hide.pet && step >= (PET_FROM[o.pet.slot] || 1) && pet.name ? ` ${pet.name}, the ${pet.kind}, is ${pet.asleep ? "asleep" : "awake"}.` : "";
  const onDesk = o.keyboard && !hide.keyboard && step >= 3 && keyboard.name ? ` On the desk: ${keyboard.name.replace(/^./, (c) => c.toLowerCase())}.` : "";
  const bestsDrawn = o.bests && o.bests.length && step >= 2 ? o.bests.slice(0, Math.max(0, st.trophies - o.trophies)).map((b) => b.line).join(" ") : "";
  return `${handle ? `${handle}'s quarters` : "Quarters"}, the ${name}${kind.id === "field" ? "" : `, ${kind.name}`}.${things.length ? ` In it: ${things.join(", ")}.` : ""}${petNow}${hung}${onDesk}${o.calendar ? ` ${calendarName(o.calendar)}` : ""}${bestsDrawn ? ` ${bestsDrawn}` : ""}`;
}

/* The same quarters as Your quarters' inside (plans/world.md, phase 2, part 6): the room on the world's canvas
   (world/room-page.js), where a visitor may walk and arrange nothing, with each thing where the person set it (the
   summary's layout, engine/layout-public.js) or, with none, where their places put it. host: the element it fills;
   helpAfter: the element its help line follows. `opts.house` carries the desk keyboard and the pet as for publicHouse.
   { room, name, label } or null; it throws if the room will not load, and the page then draws publicHouse. */
export async function publicWorld(host, q, opts = {}) {
  const made = prepare(q, opts);
  if (!made) return null;
  const { kind, step, places, o } = made, now = opts.now || new Date();
  const [{ mountRoom }, { layoutOfPublic }, { skyAt }, { petLook }] = await Promise.all([import("../world/room-page.js"), import("../engine/layout-public.js"), import("./sky.js"), import("../engine/quarters.js")]);
  const layout = layoutOfPublic(q.layout), phase = skyAt(now).phase, night = phase === "dusk" || phase === "night";
  const owned = [...new Set([...Object.values(places), ...((layout && layout.things) || []).map((e) => e.id)])];
  const paper = getComputedStyle(document.documentElement).getPropertyValue("--vb-paper").trim();
  const mode = /^#[0-9a-f]{6}$/i.test(paper) && [1, 3, 5].reduce((n, i) => n + parseInt(paper.slice(i, i + 2), 16), 0) < 300 ? "dark" : "light";
  const house = opts.house || {}, pet = house.pet || null;
  /* the room in words names what stands in it: with a layout, a place's thing the person has not set out is not there */
  const CHOSEN = new Set(["wallpaper", "flooring", "keyboard", "flag", "art"]);
  const words = (ids) => {
    const inRoom = new Set(ids), kept = Object.fromEntries(Object.entries(places).filter(([pl, id]) => CHOSEN.has(pl) || inRoom.has(id)));
    return roomWords({ ...made, o: { ...o, places: kept } }, { ...opts, hide: { pet: !pet, keyboard: !house.keyboard } });
  };
  const art = o.art && opts.art ? { frame: opts.art.frame, piece: opts.art.piece, href: opts.art.href, night } : null;
  const room = await mountRoom(host, {
    base: "/assets/world/baked/", kind: kind.id, step, name: stepName(kind, step), owned, places, layout, mode, label: words, readOnly: true,
    time: night ? phase : "day", helpAfter: opts.helpAfter || null,
    petOf: (id) => (pet && pet.animal && `animal-${pet.animal}` === id ? { animal: pet.animal, look: pet.look || petLook(q.pet, pet.animal), asleep: !!pet.asleep } : null),
    state: { trophies: o.trophies, books: made.st.books || 0, lampOn: !!o.lamp && phase === "night", picture: o.picture, calendar: o.calendar || null, mission: null, bests: o.bests || [], keyboard: house.keyboard || null, time: night ? phase : "day", art },
    save: () => false, say: () => {},
  });
  return { room, name: stepName(kind, step), label: words(room.layout.things.map((e) => e.id)) };
}

/* The keyboards and the pets of the house are chunks of their own (iso/keyboards.js, iso/pets.js), as on Your quarters. This
   fetches the ones wanted and returns { keyboards, pets } with the ones that loaded; a chunk that fails to load is left out,
   and the house is drawn without it. */
export async function houseChunks({ keyboard = false, pet = false } = {}) {
  const mods = {};
  await Promise.all([
    keyboard ? import("./iso/keyboards.js").then((m) => { mods.keyboards = m; }, () => {}) : null,
    pet ? import("./iso/pets.js").then((m) => { mods.pets = m; }, () => {}) : null,
  ]);
  return mods;
}

/* The same quarters as the isometric house (WQ10, plans/wq10-phase45.md,
   phase 5), now what a profile shows: view 0, framed whole, one picture
   with the same label and nothing to press. The house comes in through
   import(). `opts.house` carries the desk keyboard ({ id, def, glow, under }) and the pet ({ animal, look, asleep })
   to draw, and `opts.mods` the chunks that drew them (houseChunks); without a chunk its thing is not drawn, and
   the label names only what the house shows. { svg, name } or null; it throws if the house will not load, and the
   page then draws publicRoom, the flat picture. */
export async function publicHouse(q, opts = {}) {
  const made = prepare(q, opts);
  if (!made) return null;
  const { kind, step, places, o } = made, now = opts.now || new Date();
  const { buildHouse } = await import("./iso/house.js");
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const paper = typeof document !== "undefined" ? getComputedStyle(document.documentElement).getPropertyValue("--vb-paper").trim() : "";
  const mode = /^#[0-9a-f]{6}$/i.test(paper) && [1, 3, 5].reduce((n, i) => n + parseInt(paper.slice(i, i + 2), 16), 0) < 300 ? "dark" : "light";
  const h = buildHouse({ kind: kind.id, step, places, view: 0, time: now, mode, art: o.art || null, keyboard: (opts.house && opts.house.keyboard) || null, pet: (opts.house && opts.house.pet) || null,
    state: { lamp: o.lamp, trophies: o.trophies, books: made.st.books, band: o.band, picture: o.picture, calendar: o.calendar, bests: o.bests } }, opts.mods || {});
  /* the label names only what is drawn: a pet or a keyboard whose chunk is missing is not in the house */
  const shown = (place) => h.things.some((t) => t.place === place && t.shown);
  const label = roomWords(made, { ...opts, hide: { pet: !shown("pet"), keyboard: !shown("keyboard") } });
  /* the picture alone: the house's own drawing, no places to press, the label said once */
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="quarters-room__svg hs t-${h.time} m-${mode}" viewBox="${h.viewBox.join(" ")}" style="${h.vars}" role="img" aria-label="${esc(label)}"><style>${h.css}</style>${h.body}</svg>`;
  return { svg, name: stepName(kind, step) };
}

/* The same quarters from outside (release 234; the owner, November 30,
   2026: "let us make quarters larger and show outside with ability to go
   inside here"): the kind at its step, or the step's style, with what
   stands at the Door, on the Roof and in the Yard, drawn by the same
   code as Your quarters' outside, under the drawing's own daytime sky.
   `door` is the way in, in percent of the picture, for the page to lay
   a place to press over it. { svg, door } or null. */
export function publicOutside(q, { pic = "", handle = "" } = {}) {
  const kind = q && kindById(q.kind);
  const step = q && Number.isInteger(q.step) && q.step >= 1 && q.step <= 5 ? q.step : 0;
  if (!kind || !step) return null;
  const style = q.style ? styleById(q.style) : null;
  const art = style && style.step === step ? STYLE_ART.find((s) => s.id === style.id) : artKind(kind.id);
  if (!art) return null;
  const places = {};
  /* the Country flag (release 240): the flag the summary names, flown
     at every kind and step (art/kinds.js COUNTRY_FLAG, release 261) */
  const isFlag = (pl, id) => pl.id === "flag" && /^flag-cc-[a-z]{2}$/.test(id) && !!flagOfText(id.slice(8));
  for (const pl of OUTSIDE) { const id = q.places && q.places[pl.id]; if (typeof id === "string" && (isFlag(pl, id) || (thingById(id) && thingById(id).place === pl.id))) places[pl.id] = id; }
  const band = bandOf(pic);
  const here = style && style.step === step ? style.name : stepName(kind, step);
  const names = OUTSIDE.filter((pl) => places[pl.id]).map((pl) => (pl.id === "flag" ? flagOfText(places.flag.slice(8)) : thingById(places[pl.id]).name.replace(/^./, (c) => c.toLowerCase())));
  const label = `${handle ? `${handle}'s quarters` : "Quarters"} from outside: the ${here}${names.length ? `, with ${names.join(", ")}` : ""}.`;
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const geo = outsideSpots(art, step, { band, places });
  const e = geo.spots.find((x) => x.id === "enter");
  const pct = (v, of) => Math.round((v / of) * 10000) / 100;
  const door = e ? { x: pct(e.cx, OUT_BOX.w), y: pct(e.cy, OUT_BOX.h), w: pct(Math.max(e.w, 16), OUT_BOX.w), h: pct(Math.max(e.h, 20), OUT_BOX.h) } : null;
  const svg = `<svg class="quarters-outside__svg" viewBox="0 0 ${OUT_BOX.w} ${OUT_BOX.h}" role="img" aria-label="${esc(label)}">${atTier(1, () => sceneBody(art, step, { band, places }))}</svg>`;
  return { svg, door };
}
