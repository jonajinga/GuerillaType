/* What a partner keyboard on the desk lends to a build (release K9,
   "Partner builds"; plans/keyboards.md, "Partner keyboards").

   A keyboard made with a partner is a whole build: besides its form and its
   look it names a voice, lights (a mode, colors, brightness and speed), an
   underglow color and legends, every one an id or value from the site's own
   lists (art/keyboards/schema.json). Nothing a partner writes runs or draws
   but its name on the card and the plate.

   When a person owns one and has put it on the desk of their quarters, those
   become the defaults of their builds, in the order K5 set: what a build
   sets, the build wins; what it leaves unset follows the keyboard on the
   desk; and with none on the desk, the plain keyboard (keyboards/build.js
   resolveBuild, keyboards/voice.js voiceOf). "Use the plain keyboard" in
   Settings turns it off with the colors.

   A voice or a sold light (Ripple, Wave, Color cycle) that a partner keyboard
   names plays with the keyboard without buying it separately, since the
   keyboard itself was bought. Afterglow is earned and no keyboard gives it:
   it still plays only where it is owned.

   Pure but for the profile it reads and, in knowDeskPartner, one fetch of
   the partners' list in a build with accounts (the same list the Depot
   reads, net/partner-keyboards.js). Imports no drawing code. */

import { getActive } from "../profiles.js";
import { ownedIds, itemById, countryWorn } from "../engine/depot.js";
import { placesOf } from "../engine/quarters.js";
import { partnerDef, isPartnerKeyboard } from "../engine/partner-keyboards.js";
import { LIGHT_MODES, LIGHT_COLORS, BRIGHTNESS, SPEEDS, LEGEND_SIZES, LEGEND_POSITIONS } from "./build.js";

/* The voices a keyboard may name (keyboards/parts.js lists them as parts). */
export const DESK_VOICES = ["deep", "quiet", "typewriter"];

const the = (list, v) => (list.includes(v) ? v : undefined);

/* The id of the partner keyboard on the desk, or "": the place holds one,
   the person owns it, and the quarters show it there (as skin.js
   deskKeyboardId asks of any keyboard). */
export function deskPartnerId(p = getActive()) {
  const raw = p && p.preferences && p.preferences.quarters && p.preferences.quarters.places && p.preferences.quarters.places.keyboard;
  if (typeof raw !== "string" || !isPartnerKeyboard(raw)) return "";
  const mine = ownedIds(p).filter((id) => (itemById(id) || {}).slot === "keyboard");
  return placesOf(p, mine, countryWorn(p)).keyboard === raw ? raw : "";
}

/* What that keyboard lends, or null: { id, name, voice?, lights?, underglow?,
   legend? }, each value checked against the site's lists here, so a
   definition that names anything else lends nothing of it. */
export function deskBuildOf(p = getActive()) {
  const prefs = p && p.preferences;
  if (!prefs || prefs.plainKeyboard === true) return null;
  const id = deskPartnerId(p), d = id && partnerDef(id);
  if (!d) return null;
  const out = { id, name: String(d.name || "") };
  const voice = the(DESK_VOICES, d.voice); if (voice) out.voice = voice;
  const li = d.lights && typeof d.lights === "object" ? d.lights : null;
  const mode = li && the(LIGHT_MODES, li.mode);
  if (mode) {
    out.lights = { mode };
    for (const [k, list] of [["color", LIGHT_COLORS], ["color2", LIGHT_COLORS], ["brightness", BRIGHTNESS], ["speed", SPEEDS]]) { const v = the(list, li[k]); if (v) out.lights[k] = v; }
  }
  const glow = d.case && the(LIGHT_COLORS, d.case.glow); if (glow) out.underglow = glow;
  const lg = d.legend && typeof d.legend === "object" ? d.legend : null;
  if (lg) {
    const legend = {};
    const size = the(LEGEND_SIZES, lg.size); if (size) legend.size = size;
    const position = the(LEGEND_POSITIONS, lg.position); if (position) legend.position = position;
    if (typeof lg.shifted === "boolean") legend.shifted = lg.shifted;
    if (Object.keys(legend).length) out.legend = legend;
  }
  return out.voice || out.lights || out.underglow || out.legend ? out : null;
}

/* The words for what a build takes from the desk: "voice and lights". */
export function lentWords(desk, settings, worn) {
  const s = settings || {}, w = (worn && worn.ids) || {}, out = [];
  if (desk && desk.voice && !w.voice) out.push("voice");
  if (desk && desk.lights && !(s.light && s.light.mode)) out.push("lights");
  if (desk && desk.underglow && !s.underglow) out.push("underglow");
  if (desk && desk.legend && !s.legend) out.push("legends");
  return out;
}
export const joinWords = (list) => (list.length < 3 ? list.join(" and ") : `${list.slice(0, -1).join(", ")}, and ${list[list.length - 1]}`);

/* A page that has not read the partners' list (the typing page, the
   workbench) asks once when the desk holds a keyboard it does not know, in a
   build with accounts. Resolves to true when that made the desk keyboard
   known, so the page draws again. Nothing is fetched with no accounts or
   when the desk holds none of a partner's. */
export async function knowDeskPartner(p = getActive()) {
  if (typeof document === "undefined" || !document.querySelector('meta[name="gt-api"]')) return false;
  const raw = p && p.preferences && p.preferences.quarters && p.preferences.quarters.places && p.preferences.quarters.places.keyboard;
  if (typeof raw !== "string" || !raw || isPartnerKeyboard(raw) || itemById(raw)) return false;
  try { await (await import("../net/partner-keyboards.js")).loadPartnerKeyboards(); } catch { return false; }
  return isPartnerKeyboard(raw);
}
