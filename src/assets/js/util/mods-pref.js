/* Saving the test modifiers: one way, for the two places that change
   them, the Modifiers dialog beside the test (pages/practice-mods.js)
   and the Modifiers group in Settings (pages/settings-mods.js), so the
   two cannot disagree.

   What the profile holds (preferences):
     modifiers       a map of switches, one per modifier, { backward:
                     true, mirror: false }. A map, so sync settles each
                     switch on its own, newest first, as it does the
                     auto-advance switches (sync/merge.js, lwwFields).
     modLayouts      the layouts layout cycling goes through, in order;
     modLayoutEvery  every how many words it moves on, 0 for once a run;
     modLists        the word lists Mixed languages draws from;
     modAhead        how many words Next words hidden still shows;
     modReadAhead    how many words Read ahead hides;
     modLetter       the letter A letter held back leaves out.
   Defaults: engine/modifiers.js, OPTION_DEFAULTS, which profiles.js
   copies into a new profile. */

import { getActive, updateActive } from "../profiles.js";
import { Analytics } from "../analytics.js";
import { LAYOUT_LIST } from "../engine/layouts.js";
import { dirForList } from "../engine/text-direction.js";
import { THEMES } from "../engine/themed-lists.js";
import { setFromPrefs, turnOn, SLOTS } from "../engine/modifiers.js";

const isMap = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/* The layouts and word lists that exist, so that nothing unknown in a
   profile, an address or a link reaches the engine. The lists are read
   from the page's own word list picker (the practice page's, or the
   one in Settings), which the registry fills. */
let knownCache = null;
export function knownIds() {
  if (knownCache) return knownCache;
  const layouts = new Set(LAYOUT_LIST.filter((l) => l.id !== "numpad").map((l) => l.id));
  const lists = new Set();
  try {
    for (const o of document.querySelectorAll("#tt-wordlist option, #set-language option")) if (o.value) lists.add(o.value);
  } catch {}
  /* The themed lists are not in the picker (engine/themed-lists.js). */
  if (lists.size) for (const [slug, [, , langs, deep]] of Object.entries(THEMES)) {
    for (const l of langs ? langs.split(" ") : [""]) lists.add(l ? `${l}-${slug}` : slug);
    for (const l of deep ? deep.split(" ") : []) lists.add(`${l}-${slug}-top`);
  }
  knownCache = { layouts, lists: lists.size ? lists : undefined };
  return knownCache;
}

/* The active profile's modifiers, as a set (engine/modifiers.js). */
export function profileMods(profile) {
  const p = profile || getActive() || {};
  return setFromPrefs(p.preferences || {}, knownIds());
}

/* Turn one modifier on or off. Turning one on turns off any it cannot
   go with; the ids turned off are returned, for the page to say so. */
export function writeModifier(id, on) {
  const cur = profileMods().on;
  const res = on ? turnOn(cur, id) : { on: cur.filter((x) => x !== id), off: [] };
  updateActive((p) => {
    p.preferences = p.preferences || {};
    const map = { ...(isMap(p.preferences.modifiers) ? p.preferences.modifiers : {}) };
    map[id] = !!on;
    for (const x of res.off) map[x] = false;
    p.preferences.modifiers = map;
    return p;
  });
  Analytics.prefToggled({ key: `modifier-${id}`, value: !!on });
  return res.off;
}

/* One choice. A layout or list slot is written into its list at its
   place (slot 1 to SLOTS), and the list is kept without gaps or
   repeats; the rest are numbers, or the letter. */
export function writeModOption(name, value) {
  const slot = /^(modLayout|modList)(\d)$/.exec(name || "");
  updateActive((p) => {
    p.preferences = p.preferences || {};
    if (slot) {
      const key = slot[1] === "modLayout" ? "modLayouts" : "modLists";
      const set = profileMods(p);
      const cur = slotValues(key === "modLayouts" ? set.layouts : set.lists);
      cur[Number(slot[2]) - 1] = String(value || "");
      const out = [];
      for (const v of cur) if (v && !out.includes(v)) out.push(v);
      p.preferences[key] = out;
    } else if (name === "modLetter") {
      p.preferences.modLetter = String(value || "e");
    } else if (name === "modLayoutEvery" || name === "modAhead" || name === "modReadAhead") {
      p.preferences[name] = Number(value) || 0;
    }
    return p;
  });
  Analytics.prefToggled({ key: name, value: String(value) });
}

/* A list of ids as SLOTS values, "" where nothing is chosen. */
export function slotValues(list) {
  const out = (Array.isArray(list) ? list : []).slice(0, SLOTS);
  while (out.length < SLOTS) out.push("");
  return out;
}

/* Fill a slot select with the choices it offers: the word lists (copied
   from the page's own list picker, groups and all) or the layouts. A
   third or fourth slot also offers None. Once only. */
export function fillSlotSelect(sel) {
  if (!sel || sel.options.length) return;
  if (sel.hasAttribute("data-none")) sel.add(new Option("None", ""));
  if (sel.dataset.fill === "layouts") {
    for (const l of LAYOUT_LIST) if (l.id !== "numpad") sel.add(new Option(l.name, l.id));
    return;
  }
  const src = document.querySelector("#tt-wordlist, #set-language");
  if (!src) return;
  for (const child of src.children) {
    const copy = child.cloneNode(true);
    /* A list written right to left cannot share a line with one written
       left to right, so Mixed languages does not offer it. */
    /* Find a list opens a search, and is no list. */
    if (copy.tagName === "OPTION" && copy.hasAttribute("data-find")) continue;
    if (copy.tagName === "OPTION" && dirForList(copy.value) === "rtl") continue;
    for (const o of copy.querySelectorAll ? [...copy.querySelectorAll("option")] : []) if (dirForList(o.value) === "rtl") o.remove();
    for (const o of copy.querySelectorAll ? copy.querySelectorAll("option") : []) o.removeAttribute("selected");
    if (copy.tagName === "OPTION") copy.removeAttribute("selected");
    sel.appendChild(copy);
  }
}

/* Store a whole set as the person's own: every switch, and every
   choice. For the first change made while the address's modifiers are
   in force, so the change is made to what the test showed. */
export function writeWholeSet(set) {
  if (!set) return;
  updateActive((p) => {
    p.preferences = p.preferences || {};
    const map = { ...(isMap(p.preferences.modifiers) ? p.preferences.modifiers : {}) };
    for (const k of Object.keys(map)) map[k] = false;
    for (const id of set.on) map[id] = true;
    p.preferences.modifiers = map;
    p.preferences.modLayouts = set.layouts.slice();
    p.preferences.modLayoutEvery = set.every;
    p.preferences.modLists = set.lists.slice();
    p.preferences.modAhead = set.ahead;
    p.preferences.modReadAhead = set.hidden;
    p.preferences.modLetter = set.letter;
    return p;
  });
}
