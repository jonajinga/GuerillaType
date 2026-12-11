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
function roomWords({ kind, step, st, o }, { handle = "", art = null, keyboard = null, pet = null } = {}) {
  const name = stepName(kind, step);
  const things = PLACES.map((pl) => ({ pl, t: thingById(o.places[pl.id]) })).filter((x) => x.t && !(pl_isPet(x.pl) && o.pet)).map(({ pl, t }) => t.name.replace(/^./, (c) => c.toLowerCase()) + (pl.id === "wallpaper" ? " on the walls" : pl.id === "flooring" ? " on the floor" : ""));
  const hung = o.art && step >= 2 && art.label ? ` On the wall: ${art.label}.` : "";
  const petNow = o.pet && step >= (PET_FROM[o.pet.slot] || 1) && pet.name ? ` ${pet.name}, the ${pet.kind}, is ${pet.asleep ? "asleep" : "awake"}.` : "";
  const onDesk = o.keyboard && step >= 3 && keyboard.name ? ` On the desk: ${keyboard.name.replace(/^./, (c) => c.toLowerCase())}.` : "";
  const bestsDrawn = o.bests && o.bests.length && step >= 2 ? o.bests.slice(0, Math.max(0, st.trophies - o.trophies)).map((b) => b.line).join(" ") : "";
  return `${handle ? `${handle}'s quarters` : "Quarters"}, the ${name}${kind.id === "field" ? "" : `, ${kind.name}`}.${things.length ? ` In it: ${things.join(", ")}.` : ""}${petNow}${hung}${onDesk}${o.calendar ? ` ${calendarName(o.calendar)}` : ""}${bestsDrawn ? ` ${bestsDrawn}` : ""}`;
}

/* What the summary carries for the room beyond its places, made whole again here, for the profile (pages/u-boot.js): the
   Art place's piece up now, in its frame (release 253); the keyboard on the desk while Show my keyboard is on, with the build
   the summary carries (releases 303 and K7); and the pet in its bed or home (release 308). Each is null when the summary has
   none, or when its drawing will not load. s: the summary; sh: the parts shown. */
export async function publicParts(s, sh) {
  const q = s && s.quarters && typeof s.quarters === "object" ? s.quarters : null;
  if (!q) return { art: null, keyboard: null, pet: null };
  /* The pictures' list loads only when the part has art, and an account service older than the Art place sends none. */
  let art = null;
  const raw = q.places && typeof q.places === "object" ? q.places.art : null;
  if (raw && typeof raw === "object" && Array.isArray(raw.pieces) && raw.pieces.length) {
    try {
      const A = await import("../engine/quarters-art.js");
      const { frameById } = await import("../engine/quarters.js");
      const clean = A.cleanArt(raw), piece = A.pieceNow(clean, new Date());
      if (piece) art = { piece, href: A.pieceThumb(piece), frame: clean.frame, label: `${A.pieceLabel(piece)}, in the ${frameById(clean.frame).name.replace(/^./, (c) => c.toLowerCase())}` };
    } catch { art = null; }
  }
  /* The desk draws the build the summary carries, small, on the keyboard chosen for the desk or, with none, on the site's own
     board; its light is Steady. */
  let keyboard = null;
  const chosen = sh.keyboard && q.places && typeof q.places.keyboard === "string" ? q.places.keyboard : "";
  const hasBuild = sh.keyboard && s.build && typeof s.build === "object" && !Array.isArray(s.build);
  if (chosen || hasBuild) {
    try {
      const K = await import("../keyboards/draw.js");
      await K.loadKeyboardArt();
      await K.knowPartnerKeyboards();
      let worn = null, pub = null;
      if (hasBuild) {
        const [P, B] = await Promise.all([import("../keyboards/parts.js"), import("../keyboards/public-build.js")]);
        pub = B.cleanPublicBuild(s.build, P.partOf);
        if (pub) worn = P.wornOf(B.buildOfPublic(pub), new Set(pub.parts)).values;
      }
      const kid = chosen || (pub ? K.PLAIN_ID : "");
      const info = kid && (kid === K.PLAIN_ID ? { name: `A keyboard, the ${pub.name} build` } : K.keyboardInfo(kid));
      if (info) keyboard = { markup: K.keyboardMarkup(kid, "desk", { layout: "qwerty", worn }), name: info.name };
    } catch { keyboard = null; }
  }
  /* The pet: its looks are ids of the site's own lists, each made whole here again, and its drawing loads with the room. */
  let pet = null;
  const pid = q.places && typeof q.places.pet === "string" ? q.places.pet : "";
  if (pid) {
    try {
      const { petOfThing, petLook } = await import("../engine/quarters.js");
      const a = petOfThing(pid), D = await import("../pets/draw.js");
      if (a) { await D.loadPetArt(); const look = petLook(q.pet, a.id); const part = D.roomPet(a.id, look, new Date()); if (part) pet = { part, name: look.name, kind: a.name.replace(/^./, (c) => c.toLowerCase()), asleep: D.petAsleepNow(a.id) }; }
    } catch { pet = null; }
  }
  return { art, keyboard, pet };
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
