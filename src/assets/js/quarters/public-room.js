/* Your quarters on a public page (plans/quarters.md, Q2b; quarters
   board 1, decision 10), drawn for a visitor from the summary's
   quarters part (engine/quarters-public.js, checked again by the account
   service): the room at its step, 320 px wide, with what stands in each
   place, as many trophies as the step holds and the person has
   achievements, their picture on the wall from the Hut up (no gear: the
   summary carries the picture alone), and the desk lamp lit when the
   last day they typed is today. Loaded by pages/u-boot.js only when the
   part is there. */

import { roomBody } from "./art/room.js";
import { atTier } from "./art/kit.js";
import { KINDS as KIND_ART } from "./art/kinds.js";
import { STEPS, PLACES, kindById, thingById } from "../engine/quarters.js";
import { parsePicture } from "../og/picture.js";
import { outfitSvgWith } from "../og/outfit-core.js";
import { localDayIso } from "../util/format.js";

const W = 320;
const artKind = (id) => KIND_ART.find((k) => k.id === id) || KIND_ART[0];
const stepName = (kind, n) => (kind.steps && kind.steps[n - 1]) || STEPS[n - 1].name;

function picture(pic, px) {
  const p = parsePicture(pic);
  const w = p && p.kind === "mark" ? { who: p.who, face: p.face, band: p.band } : { who: "gorilla", face: "original", band: "own" };
  const svg = outfitSvgWith(() => undefined, { ...w, cut: "head", worn: [], size: Math.max(16, Math.round(px)), seed: "qpublic", tight: true });
  return svg.replace(/ width="[\d.]+" height="[\d.]+"/, "").replace("<svg ", '<svg x="133" y="66" width="32" height="32" ');
}
const bandOf = (pic) => { const p = parsePicture(pic); return p && p.kind === "mark" && p.band && p.band !== "own" ? p.band : "teal"; };

/* { svg, caption } for the part, or null when it cannot be drawn. */
export function publicRoom(q, { achievements = 0, pic = "", handle = "", now = new Date() } = {}) {
  const kind = q && kindById(q.kind);
  const step = q && Number.isInteger(q.step) && q.step >= 1 && q.step <= 5 ? q.step : 0;
  if (!kind || !step) return null;
  const places = {};
  for (const [place, id] of Object.entries(q.places || {})) if (typeof id === "string") places[place] = id;
  const st = STEPS[step - 1];
  const o = {
    ...artKind(kind.id).room, step, places, w: W,
    trophies: Math.min(st.trophies, Math.max(0, achievements | 0)),
    lamp: q.day === localDayIso(now) ? 1 : 0,
    band: bandOf(pic),
    picture: step >= 2 && pic ? picture(pic, 32 * W / 400) : null,
  };
  const name = stepName(kind, step);
  const things = PLACES.map((pl) => thingById(places[pl.id])).filter(Boolean).map((t) => t.name.replace(/^./, (c) => c.toLowerCase()));
  const label = `${handle ? `${handle}'s quarters` : "Quarters"}, the ${name}${kind.id === "field" ? "" : `, ${kind.name}`}.${things.length ? ` In it: ${things.join(", ")}.` : ""}`;
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const svg = `<svg class="quarters-room__svg" viewBox="0 0 400 250" role="img" aria-label="${esc(label)}">${atTier(1, () => roomBody(o))}</svg>`;
  return { svg, name };
}
