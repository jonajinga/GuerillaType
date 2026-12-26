/* A person's look: everything a picture of them shows, as one short
   value, and the one call that draws it (plans/avatar-engine.md,
   section 7; the owner, December 13 and 25, 2026).

     l1~<picture>~<body>~<worn>~<flag>
     l1~m:head:grin:teal:chimpanzee~b2:oak:kkkkk:moss:sand:shaggy:-:proud~head-boonie,face-aviators~fr
     l1~m:head:original:own~-~-~-

   <picture> is a picture's id (picture.js), or "-" for none.
   <body>    is a body's value (body-record.js), whole and unread here, or
             "-" for the plain body. Only parseBody reads it, so a later
             version of a body passes through a look untouched.
   <worn>    is what the picture wears, ids joined by commas in the order
             they were put on, or "-". A country flag is not among them.
   <flag>    is the country flag flown, two letters, or "-".

   It holds choices only. What is earned (a rank, ribbons) is not
   written by the person, and the plate, the keyboard, and the room are
   drawn by their own modules; each joins this value as a part of its
   own when the one call draws it, and the version says which parts a
   value has. A value this build cannot read gives null, and the site
   draws what it drew before.

   Nothing here says what a person may wear: the account service keeps
   only what an account holds (workers/api/src/social/worn.ts), and a
   browser keeps what a profile holds (social/my-outfit.js).

   Plain ESM and nothing of the browser. The drawings of worn things are
   not loaded here: the caller hands `artOf`, an item's id to its
   drawing, as outfit-core.js takes it.

   This file is light on purpose: every page that shows a person loads it.
   It draws the round picture. The person's own body and the figure of the
   games are drawn by look-figure.js, which has the same call and loads
   the body's modules. */
import { parsePicture, markLabel, coatIn, coatSvg } from "./picture.js";
import { outfitSvgWith } from "./outfit-core.js";
import { flagCode, flagItemId } from "./flags.js";

export const LOOK_VERSION = "l1";
export const LOOK_MAX = 900;
export const LOOK_WORN_MAX = 24;
const SEP = "~";
/* The shape of a body's value, whatever its version (body-record.js reads
   what is in it; picture.js, coatIn, reads its coat). */
const BODY_SHAPE = /^b[1-9]:[a-z0-9:-]{5,61}$/;
const ITEM_RE = /^[a-z0-9-]{1,64}$/;
const CC_RE = /^[a-z]{2}$/;
export const NO_LOOK = Object.freeze({ pic: "", body: "", worn: Object.freeze([]), flag: "" });

const cleanWorn = (list) => {
  const out = [];
  for (const id of Array.isArray(list) ? list : []) {
    if (typeof id !== "string" || !ITEM_RE.test(id) || flagCode(id) || out.includes(id)) continue;
    out.push(id);
    if (out.length === LOOK_WORN_MAX) break;
  }
  return out;
};

/* Parts, however they came, as a look: each part kept only if it reads. */
export function lookOf(parts) {
  const p = parts && typeof parts === "object" ? parts : {};
  return {
    pic: typeof p.pic === "string" && parsePicture(p.pic) ? p.pic : "",
    body: typeof p.body === "string" && BODY_SHAPE.test(p.body) ? p.body : "",
    worn: cleanWorn(p.worn),
    flag: typeof p.flag === "string" && CC_RE.test(p.flag) ? p.flag : "",
  };
}

/* Write a look as its value. */
export function lookId(parts) {
  const l = lookOf(parts);
  return [LOOK_VERSION, l.pic || "-", l.body || "-", l.worn.join(",") || "-", l.flag || "-"].join(SEP);
}

/* Read a value: the look, or null for anything not written here. A part
   that does not read makes the whole value unread, so a look is never
   half of what somebody chose. */
export function parseLook(id) {
  if (typeof id !== "string" || !id || id.length > LOOK_MAX) return null;
  const f = id.split(SEP);
  if (f.length !== 5 || f[0] !== LOOK_VERSION) return null;
  const [, pic, body, worn, flag] = f, list = worn === "-" ? [] : worn.split(",");
  const l = lookOf({ pic: pic === "-" ? "" : pic, body: body === "-" ? "" : body, worn: list, flag: flag === "-" ? "" : flag });
  return lookId(l) === id ? l : null;
}

/* What a look is, in words, for a screen reader: the picture's own name
   (picture.js, markLabel), then each thing worn by the name `nameOf`
   gives it, as a list and never a sentence. A thing with no name is
   left out. */
export function lookLabel(look, nameOf = () => "") {
  const l = lookOf(look), p = parsePicture(l.pic);
  if (!p || p.kind !== "mark") return "";
  return [markLabel(p), ...l.worn.map((id) => String(nameOf(id) || "").trim())].filter(Boolean).join(", ");
}

/* The surfaces a look is drawn on. Each says which parts it shows.
     picture  the round picture: the head with what it wears, in the coat
              the body has. Drawn here.
     body     the person's own body, standing (look-figure.js).
     figure   the body that acts in the games (look-figure.js). */
export const SURFACES = Object.freeze({
  picture: Object.freeze({ parts: ["pic", "worn", "flag", "body"] }),
  body: Object.freeze({ parts: ["pic", "worn", "flag", "body"] }),
  figure: Object.freeze({ parts: ["pic", "worn", "flag"] }),
});

/* A look as it is drawn: the look, its picture read, and what it wears,
   with the country flag where the page asks for it. Null with no mark for
   a picture. For this file and look-figure.js. */
export function lookParts(look, flag = false) {
  const l = typeof look === "string" ? parseLook(look) : lookOf(look);
  const p = l && parsePicture(l.pic);
  if (!p || p.kind !== "mark") return null;
  const cc = flag && l.flag ? flagItemId(l.flag) : "";
  return { look: l, mark: { who: p.who, face: p.face, band: p.band }, cut: p.cut, worn: cc ? [...l.worn, cc] : l.worn };
}

/* Draw a look as the round picture.

     drawLook(artOf, look, { size, flag, coatInk, ...the picture's own options })

   look:    a look, or its value.
   flag:    true to fly the look's country flag in the drawing. A page
            that flies it on a pole beside the picture leaves it out.
   coatInk: how the coat is given. Left out, the drawing is marked with
            its coat (picture.js, coatSvg) and the page's styles give the
            fur for the ground it has, so the drawing is the same in every
            theme. A drawing that stands where no page's styles reach (a
            file, an address of its own) hands a function, a coat's id to
            its fur as a color, and the head is drawn in that ink.

   It returns { svg, box, points }, as look-figure.js does: `box` and
   `points` are null for a picture. With no mark for a picture (none, a
   background, a cover) it returns null, and the page shows what it shows
   today. The picture's own options pass through as they are: size, rank,
   label, seed, ink, paper, tight; and `cut: "head"` draws the head of a
   person whose picture is the whole mark, as a try-on does. */
export function drawLook(artOf, look, opts = {}) {
  const { surface = "picture", flag = false, coatInk = null, ...rest } = opts;
  if (surface !== "picture") return null;
  const d = lookParts(look, flag);
  if (!d) return null;
  const coat = coatIn(d.look.body, d.mark.who), fur = coat && typeof coatInk === "function" ? coatInk(coat) : "";
  /* `cut: "head"` draws the head of a person whose picture is the whole mark, for a try-on. */
  const svg = outfitSvgWith(artOf, { ...rest, ...(fur ? { ink: fur } : {}), ...d.mark, cut: rest.cut === "head" ? "head" : d.cut, worn: d.worn });
  return { svg: coat && !fur && typeof coatInk !== "function" ? coatSvg(svg, coat) : svg, box: null, points: null };
}
