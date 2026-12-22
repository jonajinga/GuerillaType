/* Your board, under your hands (release 306, WQ7;
   plans/keyboards.md, "Where the keyboard shows").

   The board of the build a person types on (keyboards/parts.js) skins the
   on-screen keyboard under the typing text. It is a skin of colors and
   not a second drawing: the live keyboard (viz/live-keyboard.js) keeps
   its own caps, in the layout the person types on (every layout, shape
   and key count the site offers), and the skin names the colors those
   caps wear, as custom properties on the keyboard's box (--kbs-*,
   live-aids.css). So the keys light, mistakes show, the home bumps and
   the flash guard work exactly as on the plain board, and a keypress
   costs nothing more.

   What is worked out here, once, from the same definition the desk
   draws (keyboards/art):

     - the case (the box around the keys) and the ink for the words on it;
     - for each kind of key (letters a, modifiers m, Enter x, space s)
       the cap and the legend on it, in light and in dark, written as
       light-dark() so the theme needs no second pass;
     - the same again for when the finger colors are on: the finger's
       tint is mixed into the cap (as live-aids.css mixes it into the
       plain cap), and the legend is the one that reads on the cap and
       on every tint at once. A cap on which none reads falls back to the
       plain board's own cap for the finger colors, so they still read.

   Every legend is held to 4.6:1 here (the page's rule is 4.5:1) and the
   gates measure it again in the browser. The Stats key map takes the
   caps and the case only (stats/viz-keyboard.js): its colors are data.

   The result is kept (tt:kb-skin) so the next visit paints the box in
   its colors from the first frame, before any module has loaded. The art
   code itself loads only when the skin has to be worked out. */

import { getActive } from "../profiles.js";
import { keyboardInfo, isKeyboardId } from "./draw.js";
import { keepsPlain, resolveBuild, ALIVE_KINDS } from "./build.js";
import { wornFor } from "./parts.js";

export const SKIN_KEY = "tt:kb-skin";
const VERSION = 3;
const MIN = 4.6;
const INKS = ["#161616", "#FAFAF7"];
/* The ten finger tints of live-aids.css, mixed 22% into the cap. */
export const FINGER_TINTS = ["#c1413c", "#e58060", "#e3b873", "#b58900", "#859900", "#6ba9b3", "#6c71c4", "#d33682", "#b88930"];

/* WHAT THE KEYBOARD UNDER THE TYPING TEXT WEARS (release K5). Three
   things lay colors on it, and the nearer one wins: the parts the active
   build wears (keycaps, a case, an artisan key; keyboards/parts.js, only
   while they are owned), then the build's board, then the
   plain keyboard. "Use the plain keyboard" in Settings turns
   all of it off. A build that chose ink and paper keeps the desk's colors
   off, but still wears its parts. The profile is a part too, but it is
   drawn with the keys (viz/live-keyboard.js), not worn as colors. */

/* Does this person use the plain keyboard: Settings, Keyboard says so, or
   the active build chose ink and paper and wears no part that shows
   (keyboards/build.js, keepsPlain)? Where a build sets the keycaps, the
   build wins. */
export function wantsPlain(p) {
  const prefs = p && p.preferences;
  if (!prefs) return false;
  if (prefs.plainKeyboard === true) return true;
  return keepsPlain(prefs) && !wearsLook(p);
}
const wearsLook = (p, build) => { const v = wornFor(p, build).values; return !!(v.keycaps || v.case || v.artisan || (v.profile && v.profile !== "low")); };

/* What is worn now, or null for the plain keyboard: the board (or "" for
   the plain one), the parts that show as colors or a drawing, and an id
   for the pair that is short enough for the first paint's check. */
export function wearPlan(p = getActive(), build) {
  const prefs = (p && p.preferences) || {};
  if (prefs.plainKeyboard === true) return null;
  const v = wornFor(p, build).values;
  const ink = resolveBuild(prefs, build).keycaps === "ink" && !v.keycaps;
  const deskId = ink || !isKeyboardId(v.board) ? "" : v.board;
  const look = { keycaps: v.keycaps || "", case: v.case || "", artisan: v.artisan || "" };
  if (!deskId && !look.keycaps && !look.case && !look.artisan) return null;
  const id = [deskId || "plain", look.keycaps, look.case, look.artisan].filter(Boolean).join("-");
  return { id, deskId, look };
}

/* The board of a build (the active one by default): the id of a keyboard
   the person owns, or "". */
export function boardIdOf(p = getActive(), build) {
  const id = wornFor(p, build).ids.board;
  return id && isKeyboardId(id) ? id : "";
}

/* How the active build's board is drawn ("75", "split"), or "" for the plain
   keyboard. */
export const boardFormOf = (p = getActive()) => wornFor(p).form || "";

/* What is alive in the board (release K8): "daylight", "carriage" or
   "rhythm", or "" for none. It follows the board as its colors do, and "Use
   the plain keyboard" turns it off with them. */
export function aliveOf(p = getActive(), build) {
  const prefs = p && p.preferences;
  if (!prefs || prefs.plainKeyboard === true) return "";
  const id = boardIdOf(p, build), info = id && keyboardInfo(id), a = info && info.def && info.def.alive;
  return ALIVE_KINDS.includes(a) ? a : "";
}

/* ---- colors, in the browser's own arithmetic ---------------------------
   CSS color-mix(in oklab) is what the finger tints use, so the contrast
   is worked out on the same mix. */
const h2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const delin = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055);
const toLab = (h) => {
  const [r, g, b] = h2(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const fromLab = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(1, delin(v))) * 255).toString(16).padStart(2, "0")).join("");
};
/* `tint` mixed `pct` percent into `base`, as color-mix(in oklab, tint pct%, base). */
export const mixOklab = (tint, base, pct) => { const A = toLab(tint), B = toLab(base); return fromLab(A.map((v, i) => B[i] + (v - B[i]) * (pct / 100))); };

/* The ink that reads on every one of `bgs`: `want` when it does, else
   black or white, else the better of the two. */
function inkOn(want, bgs, contrast) {
  const worst = (c) => Math.min(...bgs.map((b) => contrast(c, b)));
  for (const c of [want, ...INKS]) if (c && worst(c) >= MIN) return c;
  return worst(INKS[0]) >= worst(INKS[1]) ? INKS[0] : INKS[1];
}

/* The colors of one keyboard for one theme. `kit` is keyboards/art/kit.js
   and `tok` quarters/art/art-tokens.js, loaded by the caller. */
export function skinFor(def, th, kit, tok) {
  const C = kit.colorsOf(def, th), t = C.t, contrast = tok.contrast;
  const out = { caps: {} };
  for (const k of ["a", "m", "x", "s"]) {
    let cap = C.two ? t.ink : C[k][1];
    let plain = inkOn(C.two ? t.paper : C.legend[k], [cap], contrast);
    /* A middle tone that neither black nor white reads on (a teal or a
       red accent) is moved toward the one that reads better, by steps,
       until a legend does: the same hue, a little deeper or lighter. */
    if (contrast(plain, cap) < MIN) {
      const toward = contrast(INKS[1], cap) >= contrast(INKS[0], cap) ? "#000000" : "#FFFFFF";
      for (let step = 1; step <= 20 && contrast(plain, cap) < MIN; step++) { cap = tok.mix(C[k][1], toward, step * 0.03); plain = inkOn(null, [cap], contrast); }
    }
    /* the finger colors: the cap with each tint in it */
    const tinted = [cap, ...FINGER_TINTS.map((f) => mixOklab(f, cap, 22))];
    const ink = inkOn(plain, tinted, contrast);
    const fits = Math.min(...tinted.map((b) => contrast(ink, b))) >= MIN;
    out.caps[k] = { cap, ink: plain, fingerBase: fits ? cap : null, fingerInk: fits ? ink : null };
  }
  /* the case: the frame around the keys; acrylic shows the page through it */
  const caseTone = C.case[1];
  const bg = C.caseKind === "acrylic" ? tok.mix(caseTone, t.ground, 0.4) : caseTone;
  out.case = bg;
  out.edge = C.two && bg === t.paper ? tok.mix(t.paper, t.ink, 0.25) : C.case[2];
  out.caseInk = inkOn(null, [bg], contrast);
  /* Ink caps in a paper case: a ring in the case's ink cannot be told from the
     cap, so the next key is turned over, paper with its letter in ink. */
  out.next = C.two ? { cap: out.caps.a.ink, ink: out.caps.a.cap } : null;
  return out;
}

/* The custom properties for both themes, as { "--kbs-a": "light-dark(#.., #..)" }. */
export function skinVars(def, kit, tok) {
  const L = skinFor(def, "light", kit, tok), D = skinFor(def, "dark", kit, tok);
  const both = (a, b) => `light-dark(${a}, ${b})`;
  const v = { "--kbs-case": both(L.case, D.case), "--kbs-edge": both(L.edge, D.edge), "--kbs-case-ink": both(L.caseInk, D.caseInk) };
  if (L.next && D.next) { v["--kbs-next"] = both(L.next.cap, D.next.cap); v["--kbs-next-ink"] = both(L.next.ink, D.next.ink); }
  for (const k of ["a", "m", "x", "s"]) {
    const l = L.caps[k], d = D.caps[k];
    v[`--kbs-${k}`] = both(l.cap, d.cap);
    v[`--kbs-${k}-ink`] = both(l.ink, d.ink);
    /* where a cap's tints do not read with any legend, the finger colors
       sit on the page's own cap, as they always did */
    v[`--kbs-${k}-f`] = l.fingerBase && d.fingerBase ? both(l.fingerBase, d.fingerBase) : "var(--bg-2)";
    v[`--kbs-${k}-fink`] = l.fingerInk && d.fingerInk ? both(l.fingerInk, d.fingerInk) : "var(--fg-1)";
  }
  return v;
}

/* ---- what is kept ---------------------------------------------------- */
const SAFE_NAME = /^--kbs-[a-z-]+$/;
const SAFE_VALUE = /^[#a-z0-9(),. -]+$/i;
function readKept() {
  try {
    const r = JSON.parse(localStorage.getItem(SKIN_KEY) || "null");
    if (!r || r.v !== VERSION || typeof r.id !== "string" || !r.vars || typeof r.vars !== "object") return null;
    if (r.artisan !== undefined && !/^[a-z]{3,12}$/.test(r.artisan)) return null;
    for (const [k, val] of Object.entries(r.vars)) if (!SAFE_NAME.test(k) || typeof val !== "string" || !SAFE_VALUE.test(val)) return null;
    return r;
  } catch { return null; }
}
function keep(rec) {
  try {
    if (rec) localStorage.setItem(SKIN_KEY, JSON.stringify(rec));
    else localStorage.removeItem(SKIN_KEY);
  } catch { /* no storage */ }
}

/* The skin to wear now, at once: { id, vars, artisan? } from what was kept,
   or null when the person wants the plain keyboard or wears nothing, or
   when it has not been worked out yet (then skinLater). */
export function skinNow(p = getActive()) {
  const plan = wearPlan(p);
  if (!plan) { keep(null); return null; }
  const rec = readKept();
  return rec && rec.id === plan.id ? rec : null;
}
/* The same, worked out when it has to be (loads the art code once). The
   colors are the desk keyboard's (or the plain board's) with the build's
   keycaps and case laid over them; a build that wears an artisan key or a
   profile alone sets no colors at all. */
export async function skinLater(p = getActive()) {
  const have = skinNow(p);
  if (have) return have;
  const rec = await skinOf(p);
  /* its form too, so the key map in Stats has it from its first drawing */
  if (rec) { rec.form = boardFormOf(p); keep(rec); }
  return rec;
}
/* What a build (the active one by default) wears, worked out and not kept:
   the workbench asks it of the build being made. */
export async function skinOf(p = getActive(), build) {
  const plan = wearPlan(p, build);
  return plan ? skinOfPlan(plan) : null;
}
/* The same from the parts alone, for a page that draws somebody else's build
   (release K7, the public page): `v` is parts.js wornOf().values, its board
   among them ("" where the build chose ink and paper). A partner's board
   must be known to the page first (keyboards/draw.js knowPartnerKeyboards). */
export function skinOfValues(v) {
  const look = { keycaps: (v && v.keycaps) || "", case: (v && v.case) || "", artisan: (v && v.artisan) || "" };
  const deskId = v && v.board && isKeyboardId(v.board) ? v.board : "";
  if (!deskId && !look.keycaps && !look.case && !look.artisan) return Promise.resolve(null);
  return skinOfPlan({ id: [deskId || "plain", look.keycaps, look.case, look.artisan].filter(Boolean).join("-"), deskId, look });
}
async function skinOfPlan(plan) {
  const info = plan.deskId && keyboardInfo(plan.deskId);
  if (plan.deskId && !info) return null;
  try {
    const rec = { v: VERSION, id: plan.id, vars: {} };
    if (plan.deskId || plan.look.keycaps || plan.look.case) {
      const [kit, tok] = await Promise.all([import("./art/kit.js"), import("../quarters/art/art-tokens.js")]);
      const def = info ? { ...info.def, id: plan.deskId } : { form: "60", keycaps: { colorway: null }, id: "plain" };
      if (plan.look.keycaps) def.keycaps = { colorway: plan.look.keycaps };
      if (plan.look.case) def.case = { material: plan.look.case };
      rec.vars = skinVars(def, kit, tok);
    }
    if (plan.look.artisan) rec.artisan = plan.look.artisan;
    return rec;
  } catch { return null; }
}
