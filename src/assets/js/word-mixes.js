/* Your mixes of word lists (release 616): a mix (engine/list-mix.js)
   saved under a name, chosen again from the top of Find a list
   (pages/wordlist-find.js), renamed, deleted, and shared as a link that
   holds its lists and never its name.

   profile.preferences.wordMixes: [{ name, id, at }], in the order saved.
   A list settled item by item when two devices meet
   (engine/keyed-lists.js), by the mix's id, so a mix has one name and a
   mix saved on the laptop and another saved on the phone both keep. A
   name is the person's own words; it is kept in the profile and in the
   account's copy of it, and shown to nobody else. */
import { getActive, updateActive } from "./profiles.js";
import { isMix, mixId, mixShort, mixWhole } from "./engine/list-mix.js";
import { themedName, themeOption } from "./engine/themed-lists.js";
import { getWordList } from "./engine/own-lists.js";
import { Analytics } from "./analytics.js";

export const MIX_NAME_MAX = 40;
export const MIXES_MAX = 50;

export const cleanMixName = (s) => (typeof s === "string" ? [...s.normalize("NFC").replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/g, " ").trim()].slice(0, MIX_NAME_MAX).join("").trim() : "");

export function mixesOf(profile) {
  const raw = profile && profile.preferences && profile.preferences.wordMixes;
  const out = [];
  for (const m of Array.isArray(raw) ? raw : []) {
    const name = cleanMixName(m && m.name);
    if (!name || !isMix(m.id) || out.some((x) => x.id === m.id)) continue;
    out.push({ name, id: m.id, at: typeof m.at === "string" ? m.at : "" });
    if (out.length >= MIXES_MAX) break;
  }
  return out;
}
const keep = (change) => updateActive((p) => {
  p.preferences = { ...(p.preferences || {}), wordMixes: change(mixesOf(p)) };
  return p;
});

/* Save some lists under a name. `was`: the id of the saved mix being
   changed, which keeps its place. Returns { mix } or { error }, a
   sentence that says why not. */
export function saveMix(words, ids, was = "") {
  const id = mixId(ids), name = cleanMixName(words);
  if (!isMix(id)) return { error: "A mix is two word lists or more. Check another list." };
  if (!name) return { error: "Give the mix a name first." };
  const cur = mixesOf(getActive());
  if (cur.some((m) => m.id !== id && m.id !== was && m.name.toLowerCase() === name.toLowerCase())) return { error: `You have a mix named ${name}. Choose another name.` };
  if (cur.length >= MIXES_MAX && !cur.some((m) => m.id === id || m.id === was)) return { error: `You have ${MIXES_MAX} mixes, the most that are kept. Delete one to make room.` };
  const mix = { name, id, at: new Date().toISOString() };
  const saved = keep((list) => {
    const at = list.findIndex((m) => m.id === (was || id));
    const rest = list.filter((m) => m.id !== id && m.id !== was);
    rest.splice(at < 0 ? rest.length : Math.min(at, rest.length), 0, mix);
    return rest;
  });
  if (!saved) return { error: "This browser would not save the mix. It may be out of room, or set to keep nothing." };
  return { mix };
}
export const deleteMix = (id) => keep((list) => list.filter((m) => m.id !== id));

/* The name of one list on this page: a theme's from its id, one of your
   own from this browser, any other from a word list menu, or from
   `names`, a map a page without one carries. */
export function oneListName(id, names = {}) {
  const own = getWordList(id);
  if (own) return own.name;
  const said = themedName(id) || names[id];
  if (said) return said;
  if (typeof document !== "undefined") for (const o of document.querySelectorAll("#tt-wordlist option, #set-language option")) if (o.value === id) return o.textContent.trim();
  return /^own-/.test(id) ? "one of your word lists" : id;
}
/* The name of a mix: the one you gave it, or its lists'. `whole` names
   every list, for a record of what was typed. */
export function mixName(id, { whole = false, names = {} } = {}) {
  if (!isMix(id)) return "";
  const saved = mixesOf(getActive()).find((m) => m.id === id);
  const all = mixWhole(id, (x) => oneListName(x, names));
  if (saved) return whole ? `${saved.name} (${all.charAt(0).toLowerCase()}${all.slice(1)})` : saved.name;
  return whole ? all : mixShort(id, (x) => oneListName(x, names));
}
/* A word list menu that must show the list in use: a theme or a mix gains
   its one option. True when the menu now offers `id`. */
export const listOption = (sel, id) => themeOption(sel, id, mixName(id));

/* Mixed languages, the modifier a mix took the place of: a person who
   had it on has its lists as their word list from now on, and the switch
   off, once. The switch is written off rather than taken away, so a
   device that still has it on hears of it. */
export function carryMixedLanguages() {
  const p = getActive();
  const pr = (p && p.preferences) || {};
  if (!pr.modifiers || pr.modifiers.mixed !== true) return false;
  const id = mixId(Array.isArray(pr.modLists) && pr.modLists.length ? pr.modLists : ["en-1k", "es-1k", "fr-1k", "de-1k"]);
  updateActive((q) => {
    q.preferences.modifiers = { ...q.preferences.modifiers, mixed: false };
    if (isMix(id)) q.settings = { ...(q.settings || {}), language: id };
    return q;
  });
  Analytics.prefToggled({ key: "mix-carried", value: true });
  return true;
}
