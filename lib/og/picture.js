/* A person's picture, drawn from the site's mark (release 38,
   plans/boards.md, A1 to A10).

   A picture is a small choice, never an upload. It is stored as one
   short string, the picture's id:

     m:<cut>:<face>:<bandana>   the mark, e.g. "m:head:grin:teal"
     m:head:<face>:<bandana>:<character>
                                another character's head, e.g.
                                "m:head:grin:teal:chimpanzee"; with no
                                fifth field it is the gorilla, so every
                                id made before the characters means
                                what it always meant
     bg:<background id>         a background picture or a book cover,
                                e.g. "bg:twilight", "bg:cover:moby-dick"
     ""                         none: the person keeps the letter disc (A7)

   This file draws the mark's choices and reads and writes the id. It is
   plain ESM with no imports and nothing of the browser, so the same
   drawing serves the site (copied to /assets/js/og/picture.js by
   eleventy.config.js), the share cards (lib/og/card.js), the build (the
   mascot shortcode) and the gates. A background or a cover is drawn by
   the site from its own lists (social/picture-view.js); here it is only
   an id of the right shape.

   The drawing is src/assets/img/mark/mark.svg, the redraw the owner
   approved on 14 November 2026, at every size: its layers head, bandana,
   face and keyboard are written out below, path for path, and
   scripts/check-pictures.mjs fails if one drifts from the file. A face is
   that drawing with only its expression lines changed (the eye, the
   mouth and the lip); a bandana is only the fill of the band and its two
   tails, and a colored bandana keeps its paper band line (owner, 14
   November).

   Colors (CLAUDE.md; plans/boards.md, A4): ink and paper follow the
   viewer's theme, and only the bandana keeps its color. In the page,
   ink and paper are the theme's own custom properties; a share card,
   which has no theme, passes the colors it draws in. */

import { patchBody, PATCH_SHARE, PATCH_MIN_PX } from "./rank-art.js";
import { CHARACTER_ART, WARM, characterEyes } from "./characters.js";

/* The characters (plans/guerrilla-theme.md, "Characters"; plans/boards.md,
   "Characters"): the mark's gorilla, the default, and the heads drawn
   beside it in art/primates/ (lib/og/characters.js). Every one is free,
   chosen as a face and a bandana are. Each wears the mark's bandana path
   for path and takes every one of the ten faces. Only the gorilla has
   the whole mark (the gorilla carrying the keyboard): another character
   is always the head, and an id with another cut is none. Ink and paper
   follow the viewer's theme; the orangutans' hair is WARM, a fixed color
   like a bandana's. */
export const CHARACTERS = [
  { id: "gorilla", name: "Gorilla" },
  { id: "female", name: "Female gorilla" },
  { id: "female-tuft", name: "Female gorilla with a tuft" },
  { id: "orangutan", name: "Orangutan" },
  { id: "orangutan-pads", name: "Orangutan with cheek pads" },
  { id: "chimpanzee", name: "Chimpanzee" },
];
export { WARM };

/* The orangutans keep pale skin around the mouth on the dark page, with a
   dark smile and dark mouth lines, as their body drawings do
   (art/avatars/apes.mjs; owner, 5 December 2026). Swapped, the pale
   muzzle would turn black and the smile light, which reads as an open
   scream. So the muzzle and the lines on it have two fixed tones that
   replace paper and ink on a dark page only; on a light page they are
   paper and ink as before. Ink and paper in the page are custom
   properties, so there the choice is left to the page's color scheme
   (light-dark); a card, which passes real colors, is decided here. */
export const APE_PALE = "#BEBCB6", APE_DARK = "#1B1B1B";
const APE_MUZZLE_IDS = new Set(["muzzle", "nostril-left", "nostril-right"]);
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const hexLum = (hex) => {
  const h = hex.slice(1), f6 = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  return f6.match(/../g).map((v) => parseInt(v, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
};
function apeTones(ink, paper) {
  if (HEX.test(ink) && HEX.test(paper)) return hexLum(paper) < hexLum(ink) ? { pale: APE_PALE, dark: APE_DARK } : { pale: paper, dark: ink };
  return { pale: `light-dark(${paper}, ${APE_PALE})`, dark: `light-dark(${ink}, ${APE_DARK})` };
}

/* The cuts (A6): the head, where pictures are small, and the whole
   mark, the gorilla carrying the keyboard that makes the G. */
export const CUTS = [
  { id: "head", name: "Head" },
  { id: "whole", name: "Whole mark" },
];

/* The ten faces (A2): the six the owner approved on 9 November 2026,
   then four the mascot uses. */
export const FACES = [
  { id: "original", name: "Original" },
  { id: "determined", name: "Determined" },
  { id: "surprised", name: "Surprised" },
  { id: "wink", name: "Wink" },
  { id: "calm", name: "Calm" },
  { id: "grin", name: "Grin" },
  { id: "sleepy", name: "Sleepy" },
  { id: "skeptical", name: "Skeptical" },
  { id: "proud", name: "Proud" },
  { id: "tired", name: "Tired" },
];

/* The bandanas (A3): the mark's own (an ink band) and eight colors.
   Each color stands apart from the ink of the light and the dark theme
   (scripts/check-pictures.mjs measures it).

   Season tiers (release 37) add bandanas of their own here: an entry
   with `tier` set to the tier's id is offered only to somebody who
   holds that tier (the picture page asks `bandanasFor`), and is drawn
   like any other. None exists yet. */
export const BANDANAS = [
  { id: "own", name: "The mark's own", color: null },
  { id: "red", name: "Red", color: "#C8372D" },
  { id: "orange", name: "Orange", color: "#C9661C" },
  { id: "gold", name: "Gold", color: "#B08A12" },
  { id: "green", name: "Green", color: "#3E8E4F" },
  { id: "teal", name: "Teal", color: "#1F8585" },
  { id: "blue", name: "Blue", color: "#2F6FD0" },
  { id: "purple", name: "Purple", color: "#8350C8" },
  { id: "pink", name: "Pink", color: "#C94C78" },
];

/* The bandanas somebody may choose: every one without a tier, and those
   of the tiers they hold (a list of tier ids; none until release 37). */
export function bandanasFor(tiers = []) {
  const held = new Set(Array.isArray(tiers) ? tiers : []);
  return BANDANAS.filter((b) => !b.tier || held.has(b.tier));
}

const byId = (list, id) => list.find((x) => x.id === id) || null;
export const faceById = (id) => byId(FACES, id);
export const bandanaById = (id) => byId(BANDANAS, id);
export const cutById = (id) => byId(CUTS, id);
export const characterById = (id) => byId(CHARACTERS, id);

/* The first choice on the picture page, before anything is chosen. */
export const DEFAULT_MARK = { cut: "head", face: "original", band: "own", who: "gorilla" };

/* The shape of an id. A background or cover id is checked against the
   site's lists where it is drawn; here only its characters. */
const MARK_RE = /^m:([a-z]{2,12}):([a-z]{2,16}):([a-z0-9-]{2,24})(?::([a-z0-9-]{2,24}))?$/;
const BG_RE = /^bg:([A-Za-z0-9_-]{1,80}(?::[A-Za-z0-9_-]{1,80})?)$/;
export const PICTURE_MAX = 100;

/* An id -> { kind: "mark", cut, face, band, who } or { kind: "bg", id },
   or null for none or anything not made here. A mark whose face,
   bandana or character this build does not know (a tier's bandana from
   a newer build, say) is null too, so the person shows as the letter
   disc rather than as a drawing they did not choose. With no fifth field
   the character is the gorilla; "gorilla" written out is not made here
   (one id for one picture), nor another character's whole mark. */
export function parsePicture(id) {
  const s = typeof id === "string" ? id : "";
  if (!s || s.length > PICTURE_MAX) return null;
  const m = MARK_RE.exec(s);
  if (m) {
    if (!cutById(m[1]) || !faceById(m[2]) || !bandanaById(m[3])) return null;
    const who = m[4] || "gorilla";
    if (m[4] === "gorilla" || !characterById(who) || (who !== "gorilla" && m[1] !== "head")) return null;
    return { kind: "mark", cut: m[1], face: m[2], band: m[3], who };
  }
  const b = BG_RE.exec(s);
  if (b) return { kind: "bg", id: b[1] };
  return null;
}

/* { kind, ... } -> the id, or "" for anything not valid. */
export function pictureId(p) {
  if (!p || typeof p !== "object") return "";
  const who = p.who && p.who !== "gorilla" ? `:${p.who}` : "";
  const id = p.kind === "bg" ? `bg:${p.id}` : `m:${p.cut}:${p.face}:${p.band}${who}`;
  return parsePicture(id) ? id : "";
}

/* "Grin, teal": what a picture is, in words, for the You row and a
   screen reader; another character is named first ("Chimpanzee, grin,
   teal"). A background's words come from the site's list. */
export function markLabel(p) {
  if (!p || p.kind !== "mark") return "";
  const face = faceById(p.face), band = bandanaById(p.band);
  const who = p.who && p.who !== "gorilla" ? characterById(p.who) : null;
  const bits = who ? [who.name, face ? face.name.toLowerCase() : ""] : [face ? face.name : ""];
  if (band && band.color) bits.push(band.name.toLowerCase());
  if (p.cut === "whole") bits.push("whole mark");
  return bits.filter(Boolean).join(", ");
}

/* ---------------------------------------------------------------- *
 * The drawing: src/assets/img/mark/mark.svg, layer by layer.        *
 * ---------------------------------------------------------------- */

/* Each part is [id, class, d]; class is ink, paper, band or band-line. */
export const MARK_HEAD = [
  ["body", "ink", "M156,166 H238 C250,158 262,146 270,132 L278,112 C285,98 290,86 296,78 C303,68 314,62 328,62 C342,62 353,70 362,79 C372,89 384,101 390,112 L396,128 C400,131 404,135 405.5,140 L406.5,150 L408,166 C410,176 413,184 415,192 C416,202 414,209 411,215 C404,226 396,236 384,240 C374,243 362,243 355,243 L354,248 C372,254 390,264 400,280 C406,290 409,300 409,312 V422 C409,439 399,450 385,450 H356 C346,450 340,443 340,434 V427 C340,422 345,420 351,420 L323,386 H251 V424 C262,425 272,430 275,440 C276,447 272,450 266,450 H214 C207,450 203,445 201,438 L198,430 L178,389 L153,424 C161,425 168,431 169,440 V450 H124 C109,450 98,439 98,424 V226 C98,208 103,199 114,191 L146,170 C149,167 152,166 156,166 Z M142,374 C146,378 152,382 156,385 L130,426 C127,431 121,430 120,425 L136,385 Z M365,374 C362,378 357,382 352,385 L380,427 C383,432 389,430 389,425 L367,376 Z"],
  ["ear", "paper", "M315,141 C316,135 312,131 306,131 C300,131 297,137 297,143 C297,149 300,154 305,158 C303,151 302,145 304,141 C306,137 310,136 315,141 Z"],
];
export const MARK_BANDANA = [
  ["tail-upper", "band", "M281,110 C276,101 270,94 262,90 C254,86 245,84 236,82 C239,92 244,101 251,106 C257,110 264,111 281,111 Z"],
  ["tail-lower", "band", "M281,113 C268,113 256,113 249,116 L233,128 C240,133 252,135 260,132 C266,129 271,124 279,115 Z"],
  ["band", "band", "M276,111 C278,106 284,104 292,103 L372,95 C378,96 381,99 384,104 L394,125 C380,121 340,118 300,118 L282,117 C277,116 275,114 276,111 Z"],
  ["band-line", "band-line", "M300,106 L373,98 L383,121 L350,117 L310,114.5 L345,111.5 L330,108.5 Z"],
];
export const MARK_FACE = [
  ["brow", "paper", "M337,155 C336,142 343,128 355,127 C364,127 371,132 378,137 C384,136 392,134 396,137 C398,141 398,145 398,149 L392,145 L388,147 L385,149 L382,147 L378,149 L374,147 C366,142 358,140 352,142 C345,144 339,150 337,155 Z"],
  ["cheek", "paper", "M333,164 C337,160 342,155 350,153 C357,153 362,155 367,157 C362,159 359,160 356,162 C350,162.5 342,163 333,164 Z"],
  ["muzzle", "paper", "M336,180 C337,176 339,173 341,172 C346,168 352,166 356,162 L364,161 L378,160 L384,163.5 L390,162 L397,162 C400,165 401,170 401,175 C404,180 406,186 406,192 C406,206 396,222 380,228 C375,229.5 367,229.5 362,227 C348,222 337,208 335,194 C335,189 335,184 336,180 Z"],
  ["eye", "paper", "M383,157.5 C386,155 390,153 395,152.5 C392,156 388,158 383,157.5 Z"],
  ["nose", "ink", "M366,158 C362,164 362,172 368,178 L373,178 C369,172 368,166 371,160 Z"],
  ["nostril-left", "ink", "M374,167 C375,164.5 380,165 383,167.5 C386,170 386,174 384,174.5 C381,174.5 377,172 375,170 C374,169 374,168 374,167 Z"],
  ["nostril-right", "ink", "M390,169 C390,166 393,165.5 396,166.5 C399,168 401,171 400,175 C397,174 393,173 391,172 C390,171 390,170 390,169 Z"],
  ["crease", "ink", "M389,180 L391.5,180 L395,190 L393,190 Z"],
  ["smile", "ink", "M342,187 C344,182 347,177 352,175 L355,177 C352,179 351,182 352,184 C358,190 366,194 378,195.5 C390,195 400,191 406,189 L408,194 C400,197 390,200 378,200.5 C366,201 356,196 352,190 C350,187 346,186 342,187 Z"],
  ["lip", "ink", "M372,207.5 C384,206 394,203 402,201 C398,205 392,208.5 384,208.5 C380,208.5 376,208 372,207.5 Z"],
];
export const MARK_KEYBOARD = [
  ["keyboard", "paper", "M149,202 C149,192.6 156.6,185 166,185 H250 C289,186 323.5,215 323.5,250 H359 V354 C359,363.4 351.4,371 342,371 H166 C156.6,371 149,363.4 149,354 Z"],
  ["keys", "ink", "M267,249 H360 V289 H267 C265,289 264,288 264,286 V252 C264,250 265,249 267,249 Z"],
];
/* The keyboard's keys, [x, y, width, height]; each has 3 px corners. */
export const MARK_KEYS = [
  [177, 214, 24, 24], [212, 214, 24, 24], [247, 214, 24, 24], [283, 214, 24, 24],
  [177, 249, 38, 24], [227, 249, 24, 24], [177, 284, 57, 24], [247, 284, 32, 24],
  [177, 319, 24, 24], [212, 318, 119, 25],
];

/* The faces: what each changes in the face layer. A part named here is
   drawn with this path instead (or left out, for null); `add` is drawn
   after the face, in order. Only the eye, the mouth and the lip change:
   the brow, the nose and the muzzle are the mark's own, so every face
   is the same gorilla. The eye is paper on the ink between the brow
   and the muzzle; the mouth and lip are ink on the paper muzzle. */
const SMILE = MARK_FACE.find((p) => p[0] === "smile")[2];
const FACE_PARTS = {
  original: {},
  /* Eyes narrowed toward the nose, the mouth one firm line. */
  determined: {
    eye: "M382,155.5 C386,154 391,152 396,150.5 C395.5,153.5 392,156.5 386.5,157.5 C384.5,157.8 383,157 382,155.5 Z",
    smile: "M349,193 C360,195.5 372,196.5 384,196 C392,195.6 399,194.5 405,192.5 L406,196.5 C399,198.6 392,199.8 384,200.2 C371,200.6 359,199.6 348,197 Z",
    lip: "M374,207 C383,206.4 391,205 398,203.5 C395,206.5 390,208.3 384,208.4 C380,208.4 377,208 374,207 Z",
  },
  /* The eye wide and round, the mouth an O. */
  surprised: {
    eye: "M386,154.6 C386,152.4 387.8,150.6 390,150.6 C392.2,150.6 394,152.4 394,154.6 C394,156.8 392.2,158.6 390,158.6 C387.8,158.6 386,156.8 386,154.6 Z",
    smile: null,
    lip: null,
    add: [["mouth", "ink", "M368.5,203 C368.5,196 372,191.5 376.5,191.5 C381,191.5 384.5,196 384.5,203 C384.5,210 381,214.5 376.5,214.5 C372,214.5 368.5,210 368.5,203 Z"]],
  },
  /* The eye shut tight, the smile pulled up on the eye's side. */
  wink: {
    eye: "M396.6,150.6 L383,154.4 L396.6,158.2 L396.9,156 L388.6,154.4 L396.9,152.8 Z",
    smile: "M342,187 C344,182 347,177 352,175 L355,177 C352,179 351,182 352,184 C358,190 366,194 378,195 C391,194 401,188 407,182 L410,186 C403,194 391,199.5 378,200 C366,200.5 356,196 352,190 C350,187 346,186 342,187 Z",
  },
  /* The eye closed and at rest, a small smile. */
  calm: {
    eye: "M382,153.5 C386,156.2 391,156.6 396,154 L396.6,156.2 C391,159 385.6,158.6 382,155.8 Z",
    smile: "M356,190 C365,195.5 380,197.2 397,192.4 L398.2,196.2 C380,201.4 364,199.8 354.4,193.8 Z",
  },
  /* The mouth open in a wide grin, the teeth a paper band. */
  grin: {
    smile: null,
    lip: null,
    add: [
      ["mouth", "ink", "M342,187 C344,182 347,177 352,175 L355,177 C352,179 351,182 352,184 C358,190 366,194 378,195.5 C390,195 400,191 406,189 L408,194 C404,205 393,214 378,214 C363,214 352,203 349,192 C347,189 345,187.5 342,187 Z"],
      ["teeth", "paper", "M355.5,194.6 C362,198.6 369.6,200.8 378,201.2 C388.8,201 397.4,198.6 404,195.6 C402.6,199.2 400.6,201.8 398,204 C392,205.8 385.6,206.6 378,206.6 C369.4,206.2 362.6,203.8 358,200.4 C356.8,198.6 356,196.6 355.5,194.6 Z"],
    ],
  },
  /* The eye a drooping line, the mouth a small yawn. */
  sleepy: {
    eye: "M382,156 C387,157.2 392,156.9 396.4,155 L396.8,157 C392,159 386.6,159.2 382,158 Z",
    smile: null,
    lip: null,
    add: [["mouth", "ink", "M370,200.5 C370,196.4 372.4,193.6 375.6,193.6 C378.8,193.6 381.2,196.4 381.2,200.5 C381.2,204.6 378.8,207.4 375.6,207.4 C372.4,207.4 370,204.6 370,200.5 Z"]],
  },
  /* The eye half shut under a flat lid, the mouth a crooked line. */
  skeptical: {
    eye: "M382.4,154.6 L396.4,153 C395.6,156.6 391.6,158.8 387,158.8 C384.6,158.6 383,157 382.4,154.6 Z",
    smile: "M352,196.5 C366,196.8 386,192.4 405.4,184.2 L407.4,188 C387.6,197.6 366.4,201.8 351.6,200.8 Z",
    lip: null,
  },
  /* The eye closed in a happy curve, the smile closed and sure. */
  proud: {
    eye: "M382,157.4 C385.6,153 390.8,151.4 396.4,153.2 L396,155.6 C391.4,154.2 387,155.6 383.8,159 Z",
    smile: "M356,192.6 C366,196 382,196 398.4,188.4 L400.8,192 C384,200.6 366,200.8 354.6,196.6 Z",
  },
  /* The eye heavy-lidded, the mouth sagging. */
  tired: {
    eye: "M383,155.8 L396.4,154.4 C395,157.8 391.4,159.4 387.6,159.2 C385.4,159 383.8,157.8 383,155.8 Z",
    smile: "M353,200 C363,194.8 383,192.6 403,197.4 L402,201.2 C383,196.6 365,198.6 355,203.6 Z",
    lip: null,
  },
};
export { SMILE as MARK_SMILE };

/* The face layer for one face: [id, class, d] in drawing order. */
export function faceParts(face) {
  const f = FACE_PARTS[face] || FACE_PARTS.original;
  const out = [];
  for (const [id, cls, d] of MARK_FACE) {
    if (Object.hasOwn(f, id)) { if (f[id]) out.push([id, cls, f[id]]); }
    else out.push([id, cls, d]);
  }
  for (const a of f.add || []) out.push(a);
  return out;
}

/* Where each cut sits in the mark's 512 box: a circle's center and
   radius. The head is a bust: the head, the bandana and the face, with
   the shoulders under them and no keyboard. */
const FRAME = {
  head: { cx: 338, cy: 158, r: 88 },
  whole: { cx: 256, cy: 256, r: 240 },
};

/* A rank's patch (plans/guerrilla-theme.md, "Approvals of 22 November
   2026": "the patch at the lower left of a picture"), in a frame's own
   units: PATCH_SHARE of its width, its lower left corner at the box's. */
function rankPatch(rank, fr, size, ink, paper) {
  if (!rank || size < PATCH_MIN_PX) return "";
  const body = patchBody(rank, { ink, paper });
  if (!body) return "";
  const w = Math.round(fr.r * 2 * PATCH_SHARE * 100) / 100, h = Math.round(w * 34 / 30 * 100) / 100;
  return `<svg x="${fr.cx - fr.r}" y="${Math.round((fr.cy + fr.r - h) * 100) / 100}" width="${w}" height="${h}" viewBox="0 0 30 34" data-rank-patch="">${body}</svg>`;
}

/* Another character's head, bandana and face (lib/og/characters.js), in
   the mark's layers and order: the head, the mark's bandana, the face,
   then the eyes and the mouth for the face chosen. A head drawn with
   its own eyes draws them for that face; any other takes the mark's eye,
   moved onto it. The mouth is always the mark's, moved onto the head. */
const EYE0 = [389, 155], MOUTH0 = [376, 196];
const r2 = (x) => Math.round(x * 100) / 100;
const moveTo = ([x0, y0], [dx, dy, k]) => `translate(${r2(x0 + dx)} ${r2(y0 + dy)}) scale(${k}) translate(${-x0} ${-y0})`;
const MOUTH_IDS = new Set(["smile", "lip", "mouth", "teeth"]);
function characterParts(art, face, seed, ink, paper, bandFill) {
  const hair = art.warm ? WARM : ink;
  const fill = (cls) => (cls === "ink" || cls === "skin" ? ink : cls === "hair" ? hair : cls === "paper" || cls === "band-line" ? paper : bandFill);
  const tone = art.pale ? apeTones(ink, paper) : null;
  /* the muzzle and its lines take the fixed tones; so does the mouth, whose
     lines are ink and whose teeth and lip are paper */
  const toneOf = (id, cls, mouth) => (!tone ? null : mouth ? (cls === "ink" ? tone.dark : cls === "paper" ? tone.pale : null)
    : id === "muzzle" ? tone.pale : APE_MUZZLE_IDS.has(id) || id.startsWith("groove-") ? tone.dark : null);
  const path = ([id, cls, d], mouth) => `<path data-part="${id}" fill="${toneOf(id, cls, mouth) ?? fill(cls)}" d="${d}"/>`;
  const fp = faceParts(face);
  const eye = art.eyes
    ? `<g data-part="eyes">${characterEyes(art.eyes, faceById(face) ? face : "original", `pic-eye-${seed}`, { ink, paper })}</g>`
    : `<g data-part="eye-at" transform="${moveTo(EYE0, art.eyeAt)}">${fp.filter(([id]) => id === "eye").map((p) => path(p)).join("")}</g>`;
  const mouth = `<g data-part="mouth-at" transform="${moveTo(MOUTH0, art.mouthAt)}">${fp.filter(([id]) => MOUTH_IDS.has(id)).map((p) => path(p, true)).join("")}</g>`;
  /* On the orangutan's warm hair a colored bandana would melt into it
     (red, orange, gold and pink above all), so its band and tails get an
     ink edge there; on an ink head the hair itself is that edge. */
  const edge = art.warm && bandFill !== ink
    ? `<g data-part="band-edge" fill="none" stroke="${ink}" stroke-width="5" stroke-linejoin="round">${MARK_BANDANA.filter(([, cls]) => cls === "band").map(([, , d]) => `<path d="${d}"/>`).join("")}</g>`
    : "";
  return [...art.head.map((p) => path(p)), edge, ...MARK_BANDANA.map((p) => path(p)), ...art.face.map((p) => path(p)), eye, mouth];
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let uid = 0;

/* The mark as an SVG string.

   options:
     cut, face, band   the choices (unknown ones fall back to the mark's)
     who               the character (CHARACTERS; the gorilla by default,
                       and for an unknown one); any but the gorilla is
                       the head, whatever the cut
     size              the width and height in px (default 40)
     ink, paper        colors; by default the theme's, through custom
                       properties the page sets (--pic-ink, --pic-paper,
                       components/picture.css), or #111 and #fff
     disc              true (the default) for a picture in a circle of
                       paper; false for the mascot, drawn on the page
                       with nothing around it
     label             words for a screen reader; without them the
                       drawing is hidden from one (aria-hidden), as a
                       picture beside a codename is
     rank              a rank's number, 1 to 12 (lib/og/rank-art.js): its
                       patch at the lower left, in the picture's own ink
                       and paper, outside the circle's clip so it may
                       break the circle, on a picture of 32 px or more */
export function markSvg(opts = {}) {
  const art = opts.who && opts.who !== "gorilla" ? CHARACTER_ART[opts.who] || null : null;
  const cut = art ? "head" : cutById(opts.cut) ? opts.cut : "head";
  const band = bandanaById(opts.band) || BANDANAS[0];
  const size = Math.max(8, Math.round(Number(opts.size) || 40));
  const ink = opts.ink || "var(--pic-ink, #111)";
  const paper = opts.paper || "var(--pic-paper, #fff)";
  const bandFill = band.color || ink;
  const disc = opts.disc !== false;
  const fr = FRAME[cut];
  const fill = (cls) => (cls === "ink" ? ink : cls === "paper" || cls === "band-line" ? paper : bandFill);
  const path = ([id, cls, d]) => `<path data-part="${id}" fill="${fill(cls)}" d="${d}"/>`;
  const n = art || disc ? ++uid : 0;
  const parts = art ? characterParts(art, opts.face, `${opts.idSeed || ""}${n}`, ink, paper, bandFill)
    : [...MARK_HEAD.map(path), ...MARK_BANDANA.map(path), ...faceParts(opts.face).map(path)];
  if (cut === "whole") {
    parts.push(path(MARK_KEYBOARD[0]), path(MARK_KEYBOARD[1]));
    parts.push(MARK_KEYS.map(([x, y, w, h]) => `<rect fill="${ink}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join(""));
  }
  /* The whole mark with no disc is cut to its own edges. */
  const vb = !disc && cut === "whole" ? "92 56 328 400" : `${fr.cx - fr.r} ${fr.cy - fr.r} ${fr.r * 2} ${fr.r * 2}`;
  const [, , vw, vh] = vb.split(" ").map(Number);
  const w = vw >= vh ? size : Math.round(size * vw / vh);
  const a11y = opts.label ? `role="img" aria-label="${esc(opts.label)}"` : `aria-hidden="true" focusable="false"`;
  let body = parts.join("");
  if (disc) {
    const id = `pic-clip-${(opts.idSeed || "") + n}`;
    body = `<clipPath id="${id}"><circle cx="${fr.cx}" cy="${fr.cy}" r="${fr.r}"/></clipPath>`
      + `<g clip-path="url(#${id})"><rect fill="${paper}" x="${fr.cx - fr.r}" y="${fr.cy - fr.r}" width="${fr.r * 2}" height="${fr.r * 2}"/>${body}</g>`
      + rankPatch(opts.rank, fr, size, ink, paper);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${size}" ${a11y}>${body}</svg>`;
}

/* ---------------------------------------------------------------- *
 * The owner's picture (22 November 2026).                           *
 * ---------------------------------------------------------------- */

/* The owner: "Can you make a one of a kind gorilla icon just for me so
   people can see that it's me and include it on my profile and in my
   onboarding message?", and of the three drawings, "go with the beret".
   It is the mark's head with the original face and the mark's own
   bandana, and a red beret with a gold star on top (CLAUDE.md: ink and
   paper follow the theme; the bandana's color and the owner's red and
   gold are the only fixed colors).

   It belongs to one account. Nobody chooses it and nobody can send it:
   it is in no list here (CUTS, FACES, BANDANAS), parsePicture refuses
   its id, so a picture in a run's link, a profile or the picture page
   can never be it, and the account service refuses it in PUT
   /me/picture (workers/api/src/social/common.ts, PICTURE_RE). The
   account service alone hands out the id, for the account in
   OWNER_ACCOUNT, wherever it sends that account's picture
   (workers/api/src/social/owner-picture.ts); parseServedPicture reads an
   id that came from it. */
export const OWNER_PICTURE = "owner";
export const OWNER_COLORS = Object.freeze({ red: "#B8282E", gold: "#E2B227" });
export const OWNER_FRAME = Object.freeze({ cx: 336, cy: 146, r: 100 });
export const OWNER_BERET = [
  ["beret-nub", "red", "M318,52 C318,44 322,40 327,40 C331,40 333,44 332,50 Z"],
  ["beret", "red", "M284,104 C276,90 280,70 298,58 C318,46 352,42 376,50 C398,58 410,74 406,88 C404,95 397,98 388,98 L373,96 L292,104 C289,104.5 286,104.6 284,104 Z"],
  ["beret-star", "gold", "M353.6,55.2 L359.7,65.1 L371.3,64.5 L363.7,73.4 L367.8,84.2 L357.1,79.7 L348.0,87.0 L349.0,75.4 L339.3,69.0 L350.6,66.4 Z"],
];

/* A picture id as the account service sent it: the owner's, or any
   picture parsePicture takes. Never use it on an id from a link, a
   profile or the browser's own store. */
export function parseServedPicture(id) {
  if (id === OWNER_PICTURE) return { kind: "owner" };
  /* The owner's beret over a head the owner chose (the owner, 23
     November 2026: "I'd still like to be able to customize my picture so
     maybe just make the hat mine"): "owner:" and a head's picture id,
     "owner:m:head:grin:teal:chimpanzee". Any other picture after it
     draws the beret on the mark's own head. */
  if (typeof id === "string" && id.startsWith(OWNER_PICTURE + ":")) {
    const base = parsePicture(id.slice(OWNER_PICTURE.length + 1));
    return base && base.kind === "mark" && base.cut === "head" ? { kind: "owner", base } : { kind: "owner" };
  }
  return parsePicture(id);
}

/* The id the account service sends for the owner: the beret over the
   head the owner chose, or the beret alone. */
export function ownerPictureId(pic) {
  const base = parsePicture(pic);
  return base && base.kind === "mark" && base.cut === "head" ? `${OWNER_PICTURE}:${pic}` : OWNER_PICTURE;
}

/* The owner's picture as an SVG string, in a disc. Options as markSvg:
   size, ink, paper, label, idSeed. */
export function ownerSvg(opts = {}) {
  const size = Math.max(8, Math.round(Number(opts.size) || 40));
  const ink = opts.ink || "var(--pic-ink, #111)";
  const paper = opts.paper || "var(--pic-paper, #fff)";
  /* The head under the beret: the one the owner chose (opts.base, from
     parseServedPicture), or the mark's own with the original face. */
  const b = opts.base && opts.base.kind === "mark" ? opts.base : null;
  const art = b && b.who && b.who !== "gorilla" ? CHARACTER_ART[b.who] || null : null;
  const band = (b && bandanaById(b.band)) || BANDANAS[0];
  const bandFill = band.color || ink;
  const fill = (cls) => (cls === "ink" ? ink : cls === "band" ? bandFill : cls === "red" ? OWNER_COLORS.red : cls === "gold" ? OWNER_COLORS.gold : paper);
  const path = ([id, cls, d]) => `<path data-part="${id}" fill="${fill(cls)}" d="${d}"/>`;
  const { cx, cy, r } = OWNER_FRAME;
  const n = ++uid;
  const head = art ? characterParts(art, b.face, `${opts.idSeed || ""}o${n}`, ink, paper, bandFill).join("")
    : [...MARK_HEAD, ...MARK_BANDANA, ...faceParts(b ? b.face : "original")].map(path).join("");
  const parts = head + OWNER_BERET.map(path).join("");
  const id = `pic-clip-${(opts.idSeed || "") + n}`;
  const a11y = opts.label ? `role="img" aria-label="${esc(opts.label)}"` : `aria-hidden="true" focusable="false"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cx - r} ${cy - r} ${r * 2} ${r * 2}" width="${size}" height="${size}" ${a11y} data-owner="">`
    + `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`
    + `<g clip-path="url(#${id})"><rect fill="${paper}" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}"/>${parts}</g>`
    + rankPatch(opts.rank, OWNER_FRAME, size, ink, paper) + `</svg>`;
}

/* The mascot (A8): the whole mark, with the mark's own bandana and the
   face its place calls for, drawn on the page with no disc around it.
   Still: nothing here moves. `size` is its height. */
export function mascotSvg(face, opts = {}) {
  return markSvg({ cut: "whole", face, band: "own", size: opts.size || 96, disc: false, ...opts });
}

/* ---------------------------------------------------------------- *
 * A camp's banner (plans/guerrilla-theme.md, item 7, "Camps").       *
 * ---------------------------------------------------------------- */

/* The bandana's own box in the mark's drawing (MARK_BANDANA): the band
   and its two tails, with a little room for the ink edge. */
export const BANNER_BOX = Object.freeze({ x: 228, y: 78, w: 172, h: 62 });

/* A camp's banner as an SVG string: the mark's bandana, alone, in the
   camp's color (a bandana id of BANDANAS with a color; any other is the
   first such, red). Ink and paper follow the theme, as a picture's do:
   the band's edge is the ink and its fold the paper; only the bandana
   keeps its color (CLAUDE.md). Options: band, width in px (default
   96), ink, paper, label (words for a screen reader; without them the
   drawing is hidden from one). */
export function bannerSvg(opts = {}) {
  const pick = bandanaById(opts.band);
  const band = pick && pick.color ? pick : BANDANAS.find((b) => b.color);
  const ink = opts.ink || "var(--pic-ink, #111)";
  const paper = opts.paper || "var(--pic-paper, #fff)";
  const w = Math.max(16, Math.round(Number(opts.width) || 96));
  const { x, y, w: bw, h: bh } = BANNER_BOX;
  const h = Math.round(w * bh / bw);
  const a11y = opts.label ? `role="img" aria-label="${esc(opts.label)}"` : `aria-hidden="true" focusable="false"`;
  const shapes = MARK_BANDANA.filter(([, cls]) => cls === "band");
  const edge = `<g data-part="banner-edge" fill="none" stroke="${ink}" stroke-width="5" stroke-linejoin="round">${shapes.map(([, , d]) => `<path d="${d}"/>`).join("")}</g>`;
  const body = MARK_BANDANA.map(([id, cls, d]) => `<path data-part="${id}" fill="${cls === "band" ? band.color : paper}" d="${d}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${bw} ${bh}" width="${w}" height="${h}" ${a11y} data-banner="${band.id}">${edge}${body}</svg>`;
}
