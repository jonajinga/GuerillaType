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
  ["body", "ink", "M191.25,162.31 C204.75,160.02 218.25,157.68 231.75,155.38 C239.63,154.03 248.58,155.56 255.38,151.38 C262.26,147.14 266.99,139.5 270,131.98 C272.66,125.32 275.36,118.66 278.01,112 C284,97.06 291.02,81.58 302.76,70.6 C310.01,63.81 321.39,62.41 331.29,62.14 C338.04,61.96 344.56,65.69 350.33,69.21 C356.58,73.03 361.76,78.43 366.75,83.79 C375.03,92.74 385.74,100.57 390.02,112 C392,117.36 396,128.02 396,128.02 C396,128.02 400.1,131.22 401.67,133.24 C403.29,135.27 405.23,137.43 405.5,139.99 C405.81,143.32 406.17,146.65 406.49,149.98 C406.98,155.33 407.52,160.64 408.02,166 C408.87,175.09 415.31,183.37 415.04,192.51 C414.72,202.72 411.84,213.34 406.31,221.94 C401.18,229.86 393.12,236.29 384.39,239.89 C375.3,243.63 355.01,243 355.01,243 L354.02,247.99 C354.02,247.99 382.95,259.33 392.67,270.67 C402.3,281.92 409.01,297.18 409.01,311.98 C409.01,348.66 409.01,385.33 409.01,422.01 C409.01,429.12 406.98,436.86 402.35,442.26 C398.25,447.07 391.37,450 385.02,450 C375.35,450 365.67,450 356,450 C351.86,450 347.31,448.42 344.39,445.5 C341.51,442.62 340.02,438.12 340.02,434.02 C340.02,431.68 340.02,429.34 340.02,427 C340.02,424.93 341.42,422.81 343.13,421.69 C345.38,420.25 351,419.98 351,419.98 L323.01,386.01 L251.01,386.01 L251.01,423.99 C251.01,423.99 259.34,425.25 263.07,427.05 C266.49,428.71 270.04,430.87 272.07,434.11 C274.09,437.35 275.94,441.76 274.59,445.31 C273.42,448.38 269.24,450 266,450 C248.67,450 231.34,450 214.02,450 C211.01,450 207.81,448.69 205.61,446.62 C203.22,444.42 202.14,441.04 201.02,437.98 C200.03,435.33 199.26,432.58 198,430.02 C191.34,416.34 178.02,389.02 178.02,389.02 L153,423.99 C153,423.99 160.88,426.24 163.62,428.98 C166.5,431.86 169.02,435.91 169.02,440.01 C169.02,443.34 169.02,450 169.02,450 C169.02,450 139.01,450 124.02,450 C117.36,450 110.12,447.34 105.39,442.62 C100.67,437.89 98.01,430.65 98.01,423.99 C98.01,357.97 98.01,292 98.01,225.99 C98.01,218.88 98.82,211.41 101.79,204.93 C104.35,199.3 108.81,194.4 113.98,191.02 C124.65,184 135.32,177.03 145.98,170.01 C158.76,161.59 176.18,164.88 191.25,162.31 Z M142.02,373.99 C142.02,373.99 138.02,381.33 135.99,385.02 C129.11,397.62 120.02,425.02 120.02,425.02 C120.02,425.02 122.36,429.07 124.38,429.25 C126.54,429.48 128.83,427.86 130.01,426.01 C138.69,412.33 156.02,385.02 156.02,385.02 C156.02,385.02 151.16,381.6 148.82,379.75 C146.48,377.91 142.02,373.99 142.02,373.99 Z M365,373.99 C365,373.99 361.35,378.13 359.24,379.89 C356.99,381.82 351.99,385.02 351.99,385.02 C351.99,385.02 370.67,413.01 379.98,427 C381.11,428.71 383.49,430.24 385.52,429.79 C387.45,429.39 388.98,425.02 388.98,425.02 C388.98,425.02 374.36,392.35 367.02,376.02 C366.84,375.56 366.35,375.34 365.99,374.98 C365.67,374.67 365,373.99 365,373.99 Z"],
  ["ear", "paper", "M315,140.98 C315,140.98 312.16,138.55 310.46,137.92 C309.33,137.52 307.84,137.43 306.81,138.01 C305.37,138.82 303.8,140.17 303.66,141.83 C303.16,147.23 305.01,157.99 305.01,157.99 C305.01,157.99 299.07,152.86 298.17,149.26 C297,144.63 296.19,138.69 299.16,134.91 C301.77,131.62 307.58,130.95 311.49,132.43 C314.37,133.56 315,140.98 315,140.98 Z"],
];
export const MARK_BANDANA = [
  ["tail-upper", "band", "M280.98,110.02 C280.98,110.02 259.88,111.55 251.46,106.29 C243.32,101.2 235.98,81.99 235.98,81.99 C235.98,81.99 254.16,86.49 262.66,90.35 C266.85,92.25 270.27,95.62 273.42,99 C276.44,102.24 280.98,110.02 280.98,110.02 Z"],
  ["tail-lower", "band", "M280.98,112.99 C280.98,112.99 268.16,127.75 259.7,132.12 C254.88,134.64 248.76,133.29 243.36,132.48 C239.63,131.89 233.01,128.02 233.01,128.02 C233.01,128.02 243.68,120.01 248.99,116.01 C252.72,113.22 258.12,113.85 262.76,113.4 C268.78,112.81 280.98,112.99 280.98,112.99 Z"],
  ["band", "band", "M277.88,108.13 C282.06,105.39 287.01,103.5 292.01,103 C318.69,100.35 345.33,97.65 372.02,94.99 C374.54,94.72 376.97,96.34 378.99,97.87 C381.11,99.45 382.86,101.6 383.99,103.99 C387.31,111.01 394.02,125.01 394.02,125.01 C394.02,125.01 369.36,120.96 356.94,120.01 C338,118.62 318.96,119.02 300.02,117.98 C294.03,117.67 288,117.31 282.02,117 C279.72,116.86 276.98,115.69 275.99,113.58 C275.17,111.82 276.26,109.21 277.88,108.13 Z"],
  ["band-line", "band-line", "M300.02,106.02 L373.01,98.01 L383,121 C383,121 361.08,117.67 350.01,117 C336.69,116.14 310.01,114.52 310.01,114.52 L345.02,111.51 C345.02,111.51 335.07,108.9 329.99,108.49 C320,107.68 300.02,106.02 300.02,106.02 Z"],
];
export const MARK_FACE = [
  ["brow", "paper", "M337.01,155.02 C337.01,155.02 336.74,146.11 338.54,142.2 C340.92,136.98 344.12,131.39 349.11,128.65 C353.3,126.36 358.83,127.17 363.42,128.47 C368.82,130.05 378,137.02 378,137.02 C378,137.02 384.3,135.54 387.54,135.54 C390.42,135.54 396,137.02 396,137.02 C396,137.02 397.4,140.94 397.76,143.01 C398.07,144.98 397.98,148.99 397.98,148.99 L392,144.98 C392,144.98 389.25,146.2 387.99,147.01 C387,147.69 385.02,148.99 385.02,148.99 L382.01,147.01 L378,148.99 C378,148.99 375.35,147.69 374,147.01 C367.61,143.82 360.36,141.43 353.21,141.66 C348.89,141.79 345.24,145.3 341.91,148.05 C339.71,149.85 337.01,155.02 337.01,155.02 Z"],
  ["cheek", "paper", "M333,164.02 C333,164.02 342.45,160.78 347.4,160.38 C353.7,159.83 366.3,161.27 366.3,161.27 C366.3,161.27 362.75,162.45 360.9,162.85 C359.28,163.21 356,163.52 356,163.52 C356,163.52 349.11,163.66 345.65,163.75 C341.42,163.84 333,164.02 333,164.02 Z"],
  ["muzzle", "paper", "M339.35,173.29 C344.07,168.52 356,162 356,162 C356,162 361.31,161.19 364.01,161.01 C368.69,160.69 378,160.02 378,160.02 L383.99,163.48 C383.99,163.48 387.95,162 390.02,162 C392.36,162 396.99,162 396.99,162 C396.99,162 399.51,165.69 400.14,167.76 C400.86,170.1 401,175 401,175 C401,175 405.68,183.46 405.72,188.09 C405.81,195.21 405.18,202.95 401.45,208.98 C396.72,216.67 389.79,223.78 381.51,227.38 C375.21,230.13 367.47,228.73 360.95,226.62 C354.96,224.64 349.83,220.23 345.51,215.64 C341.55,211.41 338.81,206.09 336.65,200.74 C335.25,197.32 335.25,193.5 335.03,189.85 C334.89,187.51 334.89,185.08 335.48,182.79 C336.33,179.5 336.96,175.72 339.35,173.29 Z"],
  ["eye", "paper", "M382.73,158.35 C382.73,158.35 385.61,154.12 387.68,152.73 C389.43,151.51 391.64,150.97 393.75,150.79 C395.06,150.66 397.58,151.87 397.58,151.87 C397.58,151.87 395.96,155.47 394.43,156.64 C392.72,157.95 390.47,158.57 388.35,158.89 C386.51,159.16 382.73,158.35 382.73,158.35 Z"],
  ["iris", "ink", "M389.84,154.75 A2.79,2.79 0 1 0 395.42,154.75 A2.79,2.79 0 1 0 389.84,154.75 Z"],
  ["pupil", "pupil", "M391.51,154.88 A1.34,1.34 0 1 0 394.18,154.88 A1.34,1.34 0 1 0 391.51,154.88 Z"],
  ["glint", "glint", "M390.38,153.67 A1.17,1.17 0 1 0 392.72,153.67 A1.17,1.17 0 1 0 390.38,153.67 Z"],
  ["nose", "ink", "M365.99,157.99 L370.98,160.02 C370.98,160.02 369.05,166.09 369.41,169.2 C369.77,172.35 373.01,178.02 373.01,178.02 L368.01,178.02 C368.01,178.02 363.6,171.67 363.24,167.98 C362.88,164.56 365.99,157.99 365.99,157.99 Z"],
  ["nostril-left", "ink", "M374,166.99 C374.18,165.64 376.38,165.28 377.73,165.37 C379.62,165.46 381.6,166.18 383,167.49 C384.35,168.75 385.61,170.68 385.38,172.53 C385.25,173.74 383.45,174.42 382.23,174.28 C380.25,174.06 378.41,172.93 376.92,171.63 C375.57,170.41 373.77,168.79 374,166.99 Z"],
  ["nostril-right", "ink", "M390.02,169.02 C389.93,167.76 391.23,166.41 392.45,166.09 C394.02,165.69 395.87,166.32 397.22,167.22 C398.56,168.12 399.47,169.6 400.01,171.13 C400.46,172.35 400.01,175 400.01,175 C400.01,175 398.97,174.69 398.43,174.51 C396.59,173.92 394.47,173.83 392.85,172.75 C391.55,171.9 390.11,170.59 390.02,169.02 Z"],
  ["crease", "ink", "M388.98,180 L391.5,180 L395.01,189.99 L392.99,189.99 L388.98,180 Z"],
  ["smile", "ink", "M342,187.02 C342,187.02 344.03,182.16 345.69,180.13 C347.36,178.11 351.81,175.09 351.81,175.09 L355.14,177.07 C355.14,177.07 351.09,181.57 352.08,183.82 C353.52,187.11 357.71,188.46 360.9,190.12 C364.59,192.01 368.51,193.72 372.6,194.35 C377.64,195.16 382.86,195.16 387.9,194.35 C394.16,193.36 406.13,189.04 406.13,189.04 L407.97,194.08 C407.97,194.08 395.96,198.36 389.7,199.39 C383.76,200.38 377.64,201.01 371.7,200.2 C366.48,199.48 361.44,197.46 356.85,194.89 C353.93,193.27 352.62,189.45 349.65,187.87 C347.4,186.66 342,187.02 342,187.02 Z"],
  ["lip", "ink", "M372.02,207.49 C372.02,207.49 382.91,205.65 388.31,204.48 C392.9,203.49 401.99,201.01 401.99,201.01 C401.99,201.01 393.66,207.04 388.8,208.08 C383.31,209.25 372.02,207.49 372.02,207.49 Z"],
];
export const MARK_KEYBOARD = [
  ["keyboard", "paper", "M149,202 C149,192.6,156.6,185,166,185 H250 C289,186,323.5,215,323.5,242 Q323.5,249,316.5,249 H269 A5,5 0 0 0 264,254 V284 A5,5 0 0 0 269,289 H349 A10,10 0 0 1 359,299 V354 C359,363.4,351.4,371,342,371 H166 C156.6,371,149,363.4,149,354 Z"],
  ["keys", "ink", "M323.5,242 Q323.5,249 316.5,249 H269 A5,5 0 0 0 264,254 V284 A5,5 0 0 0 269,289 H349 A10,10 0 0 1 359,299 V250 H323.5 Z"],
];
/* The keyboard's keys, [x, y, width, height]; each has 3 px corners. */
export const MARK_KEYS = [
  [160,214,24,24], [195,214,24,24], [230,214,24,24], [266,214,24,24], [160,249,38,24], [210,249,24,24], [160,284,57,24], [228,284,32,24], [160,319,24,24], [195,318,119,25],
];
/* The second eye for each face (scripts/gen-mark.mjs): drawn where the
   picture is large enough for two eyes to read (markSvg, TWO_EYES_PX). */
export const FAR_EYES = Object.freeze({
  "original": [
    ["eye-far", "paper", "M356.18,158.03 C356.18,158.03 358.8,154.19 360.68,152.92 C362.28,151.81 364.28,151.32 366.2,151.16 C367.39,151.04 369.68,152.14 369.68,152.14 C369.68,152.14 368.21,155.41 366.82,156.48 C365.27,157.67 363.22,158.23 361.29,158.52 C359.62,158.77 356.18,158.03 356.18,158.03 Z"],
    ["iris-far", "ink", "M362.65,154.76 A2.54,2.54 0 1 0 367.72,154.76 A2.54,2.54 0 1 0 362.65,154.76 Z"],
    ["pupil-far", "pupil", "M364.17,154.88 A1.22,1.22 0 1 0 366.59,154.88 A1.22,1.22 0 1 0 364.17,154.88 Z"],
    ["glint-far", "glint", "M363.14,153.78 A1.06,1.06 0 1 0 365.27,153.78 A1.06,1.06 0 1 0 363.14,153.78 Z"],
  ],
  "determined": [
    ["eye-far", "paper", "M356.34,155.44 C359.98,154.08 364.52,152.26 369.07,150.89 C368.61,153.62 365.43,156.35 360.43,157.26 C358.61,157.53 357.25,156.8 356.34,155.44 Z"],
  ],
  "surprised": [
    ["eye-far", "paper", "M359.98,154.62 C359.98,152.62 361.61,150.99 363.61,150.99 C365.61,150.99 367.25,152.62 367.25,154.62 C367.25,156.62 365.61,158.26 363.61,158.26 C361.61,158.26 359.98,156.62 359.98,154.62 Z"],
  ],
  "wink": [
    ["eye-far", "paper", "M356.18,158.03 C356.18,158.03 358.8,154.19 360.68,152.92 C362.28,151.81 364.28,151.32 366.2,151.16 C367.39,151.04 369.68,152.14 369.68,152.14 C369.68,152.14 368.21,155.41 366.82,156.48 C365.27,157.67 363.22,158.23 361.29,158.52 C359.62,158.77 356.18,158.03 356.18,158.03 Z"],
    ["iris-far", "ink", "M362.65,154.76 A2.54,2.54 0 1 0 367.72,154.76 A2.54,2.54 0 1 0 362.65,154.76 Z"],
    ["pupil-far", "pupil", "M364.17,154.88 A1.22,1.22 0 1 0 366.59,154.88 A1.22,1.22 0 1 0 364.17,154.88 Z"],
    ["glint-far", "glint", "M363.14,153.78 A1.06,1.06 0 1 0 365.27,153.78 A1.06,1.06 0 1 0 363.14,153.78 Z"],
  ],
  "calm": [
    ["eye-far", "paper", "M356.34,153.62 C359.98,156.08 364.52,156.44 369.07,154.08 L369.61,156.08 C364.52,158.62 359.61,158.26 356.34,155.71 Z"],
  ],
  "grin": [
    ["eye-far", "paper", "M357,158.03 C357,158.03 359.62,154.19 361.5,152.92 C363.09,151.81 365.1,151.32 367.02,151.16 C368.21,151.04 370.5,152.14 370.5,152.14 C370.5,152.14 369.03,155.41 367.64,156.48 C366.08,157.67 364.04,158.23 362.11,158.52 C360.44,158.77 357,158.03 357,158.03 Z"],
  ],
  "sleepy": [
    ["eye-far", "paper", "M356.34,155.89 C360.88,156.99 365.43,156.71 369.43,154.99 L369.79,156.8 C365.43,158.62 360.52,158.8 356.34,157.71 Z"],
  ],
  "skeptical": [
    ["eye-far", "paper", "M356.7,154.62 L369.43,153.17 C368.7,156.44 365.07,158.44 360.88,158.44 C358.7,158.26 357.25,156.8 356.7,154.62 Z"],
  ],
  "proud": [
    ["eye-far", "paper", "M356.34,157.17 C359.61,153.17 364.34,151.71 369.43,153.35 L369.07,155.53 C364.88,154.26 360.88,155.53 357.98,158.62 Z"],
  ],
  "tired": [
    ["eye-far", "paper", "M357.25,155.71 L369.43,154.44 C368.16,157.53 364.88,158.99 361.43,158.8 C359.43,158.62 357.98,157.53 357.25,155.71 Z"],
  ],
});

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

/* The eye's own parts beside the almond: drawn only with the mark's eye. */
const IRIS_IDS = new Set(["iris", "pupil", "glint"]);
/* Every part of an eye, near and far. */
export const EYE_PART_IDS = new Set(["eye", "iris", "pupil", "glint", "eye-far", "iris-far", "pupil-far", "glint-far"]);

/* Two eyes or one (the owner, November 28, 2026: the mark has two eyes,
   L2; art/STANDARD.md, the ladder, keeps one where two cannot both read).
   The second eye is drawn on a head from TWO_EYES_PX.head and on the whole
   mark from TWO_EYES_PX.whole: where it is two pixels wide or more. */
export const TWO_EYES_PX = Object.freeze({ head: 32, whole: 96 });
export const farEyeParts = (face) => FAR_EYES[face] || FAR_EYES.original;

/* The pupil and the catchlight: the darker and the lighter of ink and
   paper, so the eye reads in both themes (built for dark, E1). With the
   theme's colors that is light-dark(), with a plain fill before it for a
   browser without it; with given colors (a share card), they are compared. */
const lumOf = (c) => {
  const m = /^#([0-9a-f]{6})$/i.exec(String(c));
  if (!m) return null;
  const n = parseInt(m[1], 16), lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
export function eyePaint(cls, ink, paper) {
  const li = lumOf(ink), lp = lumOf(paper);
  const [dark, light] = li !== null && lp !== null ? (li <= lp ? [ink, paper] : [paper, ink]) : [null, null];
  if (cls === "pupil") return dark ? `fill="${dark}"` : `fill="${ink}" style="fill:light-dark(${ink},${paper})"`;
  return light ? `fill="${light}"` : `fill="${paper}" style="fill:light-dark(${paper},${ink})"`;
}
const paintOf = (fill, ink, paper) => (cls) => (cls === "pupil" || cls === "glint" ? eyePaint(cls, ink, paper) : `fill="${fill(cls)}"`);

/* The face layer for one face: [id, class, d] in drawing order. */
export function faceParts(face) {
  const f = FACE_PARTS[face] || FACE_PARTS.original;
  const out = [];
  for (const [id, cls, d] of MARK_FACE) {
    /* A face with an eye of its own has no iris, pupil or catchlight. */
    if (Object.hasOwn(f, "eye") && IRIS_IDS.has(id)) continue;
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
function characterParts(art, face, seed, ink, paper, bandFill, twoEyes = false) {
  const hair = art.warm ? WARM : ink;
  const fill = (cls) => (cls === "ink" || cls === "skin" ? ink : cls === "hair" ? hair : cls === "paper" || cls === "band-line" ? paper : bandFill);
  const paint = paintOf(fill, ink, paper);
  const path = ([id, cls, d]) => `<path data-part="${id}" ${paint(cls)} d="${d}"/>`;
  const fp = faceParts(face);
  const eye = art.eyes
    ? `<g data-part="eyes">${characterEyes(art.eyes, faceById(face) ? face : "original", `pic-eye-${seed}`, { ink, paper })}</g>`
    : `<g data-part="eye-at" transform="${moveTo(EYE0, art.eyeAt)}">${[...fp.filter(([id]) => EYE_PART_IDS.has(id)), ...(twoEyes ? farEyeParts(faceById(face) ? face : "original") : [])].map(path).join("")}</g>`;
  const mouth = `<g data-part="mouth-at" transform="${moveTo(MOUTH0, art.mouthAt)}">${fp.filter(([id]) => MOUTH_IDS.has(id)).map(path).join("")}</g>`;
  /* On the orangutan's warm hair a colored bandana would melt into it
     (red, orange, gold and pink above all), so its band and tails get an
     ink edge there; on an ink head the hair itself is that edge. */
  const edge = art.warm && bandFill !== ink
    ? `<g data-part="band-edge" fill="none" stroke="${ink}" stroke-width="5" stroke-linejoin="round">${MARK_BANDANA.filter(([, cls]) => cls === "band").map(([, , d]) => `<path d="${d}"/>`).join("")}</g>`
    : "";
  return [...art.head.map(path), edge, ...MARK_BANDANA.map(path), ...art.face.map(path), eye, mouth];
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
  const paint = paintOf(fill, ink, paper);
  const path = ([id, cls, d]) => `<path data-part="${id}" ${paint(cls)} d="${d}"/>`;
  const n = art || disc ? ++uid : 0;
  const twoEyes = size >= TWO_EYES_PX[cut];
  const face = faceById(opts.face) ? opts.face : "original";
  const parts = art ? characterParts(art, opts.face, `${opts.idSeed || ""}${n}`, ink, paper, bandFill, twoEyes)
    : [...MARK_HEAD.map(path), ...MARK_BANDANA.map(path), ...faceParts(opts.face).map(path), ...(twoEyes ? farEyeParts(face).map(path) : [])];
  if (cut === "whole") {
    parts.push(...MARK_KEYBOARD.map(path));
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
  const paint = paintOf(fill, ink, paper);
  const path = ([id, cls, d]) => `<path data-part="${id}" ${paint(cls)} d="${d}"/>`;
  const { cx, cy, r } = OWNER_FRAME;
  const n = ++uid;
  const twoEyes = (Number(opts.size) || 40) >= TWO_EYES_PX.head;
  const oface = b && faceById(b.face) ? b.face : "original";
  const head = art ? characterParts(art, b.face, `${opts.idSeed || ""}o${n}`, ink, paper, bandFill, twoEyes).join("")
    : [...MARK_HEAD, ...MARK_BANDANA, ...faceParts(oface), ...(twoEyes ? farEyeParts(oface) : [])].map(path).join("");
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
