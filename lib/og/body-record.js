/* A person's body, as one short value (plans/gorilla-body.md, section 4):

     b1:<build>:<shape>:<coat>:<second>:<own>:<stance>
     b1:oak:kkkkk:ink:-:-:ready
     b2:<build>:<shape>:<coat>:<second>:<hair>:<own>:<stance>
     b2:oak:kkkkk:moss:sand:shaggy:-:proud

   b1 and b2 are versions. b2 has one part more, the hair ("short" or
   "shaggy"); a body with plain hair is still written as b1, so every
   value made before means what it always meant. <build> is one of six words. <shape> is five letters,
   one for each slider (height, shoulders, belly, arms, legs), "a" to "u"
   for 21 steps, "k" the middle. <coat> and <second> are words from the
   list of coats, or "ink" and "-". <own> is the kind's own choice or "-".
   <stance> is one of four words.

   The kind of ape is not in it: it is the character of the picture's own
   id, so the two can never disagree. Clothing is not in it either.

   Plain ESM with no imports beyond body.js and nothing of the browser. A
   value that does not read gives null, and the site then draws the plain
   body: the person's own kind in Oak. */
import { BUILD_IDS, COATS, STANCE3, SLIDERS, KINDS } from "./body.js";

export const BODY_MAX = 64;
export const BODY_RE = /^(?:b1:[a-z]{2,12}:[a-u]{5}:[a-z]{2,12}:(?:[a-z]{2,12}|-):(?:[a-z]{2,12}|-):[a-z]{2,12}|b2:[a-z]{2,12}:[a-u]{5}:[a-z]{2,12}:(?:[a-z]{2,12}|-):(?:[a-z]{2,12}|-):(?:[a-z]{2,12}|-):[a-z]{2,12})$/;
export const HAIR = Object.freeze(["short", "shaggy"]);
export const SLIDER_IDS = Object.freeze(Object.keys(SLIDERS));
export const OWN = Object.freeze({ saddle: ["saddle", "broad"], hair: ["short", "long", "longest"] });
export const DEFAULT_BODY = Object.freeze({ build: "oak", shape: Object.freeze({ height: 0, shoulders: 0, belly: 0, arms: 0, legs: 0 }), coat: "ink", second: "", hair: "", own: "", stance: "ready" });

const letter = (v) => String.fromCharCode(107 + Math.max(-10, Math.min(10, Math.round((Number(v) || 0) * 10))));
/* Which of a kind's own choices a character may carry. */
export const ownFor = (who) => { const k = KINDS[who] || KINDS.gorilla; return k.saddle ? OWN.saddle : k.hair ? OWN.hair : []; };

/* Read a value. A part that is not on its list is put back to its plain
   choice, so a value made by a newer version still draws. */
export function parseBody(id) {
  if (typeof id !== "string" || id.length > BODY_MAX || !BODY_RE.test(id)) return null;
  const parts = id.split(":"), two = parts[0] === "b2", [, build, shape, coat, second] = parts, hair = two ? parts[5] : "-", own = parts[two ? 6 : 5], stance = parts[two ? 7 : 6];
  const out = { hair: HAIR.includes(hair) ? hair : "", build: BUILD_IDS.includes(build) ? build : "oak", shape: {}, coat: coat === "ink" || COATS[coat] ? coat : "ink", second: COATS[second] ? second : "", own: [...OWN.saddle, ...OWN.hair].includes(own) ? own : "", stance: STANCE3[stance] ? stance : "ready" };
  SLIDER_IDS.forEach((k, i) => { out.shape[k] = (shape.charCodeAt(i) - 107) / 10; });
  return out;
}
/* Write a value. */
export function bodyId(b) {
  const o = { ...DEFAULT_BODY, ...(b || {}) }, sh = o.shape || {};
  const hair = HAIR.includes(o.hair) ? o.hair : "";
  return [hair ? "b2" : "b1", BUILD_IDS.includes(o.build) ? o.build : "oak", SLIDER_IDS.map((k) => letter(sh[k])).join(""), o.coat === "ink" || COATS[o.coat] ? o.coat : "ink", COATS[o.second] ? o.second : "-", ...(hair ? [hair] : []), o.own || "-", STANCE3[o.stance] ? o.stance : "ready"].join(":");
}
/* What body() is given for a character: the kind's own choice is dropped
   where it does not belong, so changing character never fails. */
export function bodyOptions(b, who) {
  const o = b || DEFAULT_BODY, mine = ownFor(who), own = mine.includes(o.own) ? o.own : "";
  return { kind: who, shape: o.shape, own: { ...(own && mine === OWN.saddle ? { saddle: own } : {}), ...(own && mine === OWN.hair ? { hair: own } : {}), ...(o.second ? { second: o.second } : {}), ...(o.hair ? { shag: o.hair } : {}) } };
}

export { coatIn, coatSvg } from "./picture.js";
