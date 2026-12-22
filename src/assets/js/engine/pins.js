/* Pinned (release 43; TODO.md, item 43; plans/boards.md, release 43).

   Anything a person can start can be pinned: a test as it is set up, a
   ranked run, a board, a lesson, a drill, a challenge, a game with its
   mode, dictation, endurance, a book at its place, a quote collection
   and a list of the library. A pin is an ADDRESS on this site and the
   name the page gave it, never words a person typed: pressing Pin keeps
   where you are, and opening the pin goes back there. It shows in one
   row at the top of the test's mode sheet on a phone and of Options in
   the test bar on a tablet or a computer, and in full under You, then
   Pinned.

   The rules, all of them here so the pages, sync/merge.js and the gate
   read the same ones:

   - At most PINS_CAP (12) pins. Pinning a thirteenth is refused.
   - profile.pins is a map of records by id, each { at, kind, url,
     label, order } (and `values`, below), or { at, deleted: true } once
     unpinned. An id is made from the address, so the same thing pinned
     on two devices is one pin. The fold is LAST WRITER PER PIN, as a
     preset's slot was: an unpin is a stamp that beats the older pin on
     every device. `order` sorts them; moving a pin restamps the two
     that swap places.
   - A pin of one of your own texts (one of your texts, a chapter of
     one, or one of your word lists) stays on the device: toBlob leaves
     it out, as it leaves out the words of your texts. So does Recent.
   - A quote collection's pin keeps no label: the collection's own name
     is read from the profile each time it is shown.
   - The eight lettered presets of Settings (engine/social.js, M9) are
     pins now. A live preset in slot X shows as the pin "preset-X", for
     its test, unless a record of that id is as new or newer (it was
     moved or unpinned since). Moving one writes the record, with the
     preset's values in `values`; opening one puts those values back,
     as Apply did, then opens its test. Nothing is migrated in storage,
     so a device on an older build keeps its presets as they were.

   Recent is the last RECENT_CAP (5) things started (a run begun, a
   game's round), newest first, kept in this browser only, per profile,
   and shown after the pins with a dashed edge. The writers and Recent's
   storage are in ../pins.js; this module is pure, for the merge and the
   node gate. */

import { presetsOf, practiceUrl, presetValues, PRESET_SLOTS } from "./social.js";

export const PINS_CAP = 12;
export const RECENT_CAP = 5;
/* The longest address and name a pin keeps. */
const URL_MAX = 1000;   // 400 until release 616: a mix names up to ten lists
/* 200 since release 228, from 80, which cut the longest names (a test
   with its word list and modifiers) short with an ellipsis; the menu
   wraps a name instead (the owner, November 29 and 30, 2026). */
const LABEL_MAX = 200;

/* What can be pinned, by its address. */
export const PIN_KINDS = Object.freeze(["test", "ranked", "board", "lesson", "drill", "challenge", "game", "dictation", "endurance", "book", "library", "text", "collection", "list"]);

const LIST_PATH = /^\/(library|quotes|poetry|idioms|parables|stories|speeches|plays|songs|rhymes|tongue-twisters|self-talk|facts|authors|first-lines|last-lines|lessons|drills|challenges|wordlists|shelves\/[a-z0-9-]{1,60}|drills\/[a-z]{2})\/$/;
const GAME_PATH = /^\/practice\/(game|race|boss|storm)\/$/;
const PLAIN_MODES = new Set(["time", "words", "quote", "dialogue", "dictionary", "zen", "adaptive", "letters", "tape", "tape-zen"]);

/* The address, as a pin keeps it: the path and the query of a page of
   this site, with no fragment; null for anything else. A list's search
   (?q=) is words a person typed, so a pinned list keeps its filters and
   its sort and leaves the search out, and the quotes' "fill this
   collection" view (?collect=) is not a list of its own. */
const TYPED_PARAMS = ["q", "collect"];
export function cleanAddress(raw) {
  if (typeof raw !== "string" || !raw || raw.length > URL_MAX) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || /[\s\\<>"`]/.test(raw)) return null;
  let u;
  try { u = new URL(raw, "https://pin.invalid"); } catch { return null; }
  if (u.origin !== "https://pin.invalid") return null;
  if (LIST_PATH.test(u.pathname)) for (const k of TYPED_PARAMS) u.searchParams.delete(k);
  const out = u.pathname + u.search;
  return out.length <= URL_MAX && kindOfUrl(out) ? out : null;
}

/* What an address starts, or null when it is nothing a pin can hold
   (a duel, which is one run between two people, or any other page). */
export function kindOfUrl(url) {
  let u;
  try { u = new URL(String(url || ""), "https://pin.invalid"); } catch { return null; }
  if (u.origin !== "https://pin.invalid") return null;
  const path = u.pathname;
  const q = u.searchParams;
  if (GAME_PATH.test(path)) return "game";
  if (path === "/leaderboards/") return "board";
  if (LIST_PATH.test(path)) return "list";
  if (path !== "/practice/" && path !== "/") return null;
  if (q.has("duel")) return null;
  const book = q.get("book") || "";
  if (q.get("custom") || book.startsWith("custom:") || /^(?:mix\..*)?\bown-/.test(q.get("lang") || "")) return "text";
  if (q.get("ranked")) return "ranked";
  if (q.get("dictation") === "1") return "dictation";
  if (q.get("endurance") === "1") return "endurance";
  if (q.get("lesson")) return "lesson";
  if (q.get("drill")) return "drill";
  if (q.get("challenge")) return "challenge";
  if (book) return "book";
  if (q.get("collection")) return "collection";
  if (q.get("qid") || q.get("did") || q.get("wid") || q.get("pid") || q.get("iid") || ["idiom", "poem", "parable"].includes(q.get("mode"))) return "library";
  if (!q.has("mode") || PLAIN_MODES.has(q.get("mode"))) return "test";
  return null;
}

/* A pin of your own text stays on this device. */
export const deviceOnly = (kindOrPin) => (typeof kindOrPin === "string" ? kindOrPin : kindOrPin && kindOrPin.kind) === "text";

/* One id per address: "p-" and a hash of it (FNV-1a, 32 bits, twice
   with two seeds, so two addresses almost never share an id). */
function fnv(s, seed) {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(36);
}
export function pinIdFor(url) {
  const a = cleanAddress(url);
  return a ? `p-${fnv(a, 2166136261)}${fnv(a, 374761393)}` : null;
}
const PIN_ID = /^(p-[a-z0-9]{2,16}|preset-[A-H])$/;
export const isPinId = (id) => typeof id === "string" && PIN_ID.test(id);

/* A name the page gave a pin: one line, at most 200 characters, and no
   markup. A longer one ends at the last whole word that fits, with no
   ellipsis. */
export function cleanLabel(raw) {
  if (typeof raw !== "string") return "";
  const s = raw.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim();
  if (s.length <= LABEL_MAX) return s;
  const cut = s.slice(0, LABEL_MAX);
  const at = cut.lastIndexOf(" ");
  return (at > LABEL_MAX / 2 ? cut.slice(0, at) : cut).replace(/[\s,;:]+$/, "");
}

/* One stored pin, cleaned, or null. An unpinned one is a stamp. */
export function cleanPin(p) {
  if (!p || typeof p !== "object" || typeof p.at !== "string" || !p.at || p.at.length > 40) return null;
  if (p.deleted === true) return { at: p.at, deleted: true };
  const url = cleanAddress(p.url);
  if (!url) return null;
  const kind = kindOfUrl(url);
  const out = { at: p.at, kind, url, order: Number.isFinite(p.order) ? Math.round(p.order * 1000) / 1000 : 0 };
  const label = kind === "collection" ? "" : cleanLabel(p.label);
  if (label) out.label = label;
  if (p.values && typeof p.values === "object" && kind === "test") {
    const v = presetValues(p.values);
    if (Object.keys(v.settings).length || Object.keys(v.preferences).length) out.values = v;
  }
  return out;
}

/* The records of a profile, cleaned and keyed by id. */
export function pinRecords(profile) {
  const raw = profile && profile.pins;
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const id of Object.keys(raw)) {
    if (!isPinId(id)) continue;
    const r = cleanPin(raw[id]);
    if (r) out[id] = r;
  }
  return out;
}

/* A preset as the pin it now is (see the top of this file). */
const PRESET_ORDER = 1000;
function presetPin(preset) {
  return {
    at: preset.at,
    kind: "test",
    url: practiceUrl(preset.practice),
    label: preset.auto ? capital(preset.name) : preset.name,
    order: PRESET_ORDER + PRESET_SLOTS.indexOf(preset.slot),
    values: { settings: preset.settings || {}, preferences: preset.preferences || {} },
    preset: preset.slot,
  };
}
const capital = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);

/* The name a pin shows. */
export function pinLabel(pin, profile) {
  if (!pin) return "";
  if (pin.kind === "collection") {
    let id = "";
    try { id = new URL(pin.url, "https://pin.invalid").searchParams.get("collection") || ""; } catch {}
    const list = profile && Array.isArray(profile.collections) ? profile.collections : [];
    const c = list.find((x) => x && x.id === id);
    return c && c.name ? `Collection: ${cleanLabel(c.name)}` : "A quote collection";
  }
  return pin.label || "Pinned";
}

/* Every live pin, presets included, in their order, at most PINS_CAP:
   [{ id, kind, url, label, order, at, values?, preset? }]. */
export function pinsOf(profile) {
  const recs = pinRecords(profile);
  const all = [];
  for (const [id, r] of Object.entries(recs)) if (!r.deleted) all.push({ id, ...r });
  for (const p of presetsOf(profile)) {
    const id = "preset-" + p.slot;
    const r = recs[id];
    if (r && r.at >= p.at) continue;
    all.push({ id, ...presetPin(p) });
  }
  all.sort((a, b) => a.order - b.order || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0) || (a.id < b.id ? -1 : 1));
  return all.slice(0, PINS_CAP).map((p) => ({ ...p, label: pinLabel(p, profile) }));
}

/* The live pin for an address, or null. */
export function pinFor(profile, url) {
  const a = cleanAddress(url);
  if (!a) return null;
  return pinsOf(profile).find((p) => p.url === a) || null;
}

/* The next order for a new pin: after every pin there is. */
export function nextOrder(profile) {
  const list = pinsOf(profile);
  return list.length ? Math.floor(list[list.length - 1].order) + 1 : 1;
}

/* The record to store for a pin as it shows (a preset's included), so
   a move or an unpin can be written over it. */
export function recordOf(pin, at) {
  const r = { at, kind: pin.kind, url: pin.url, order: pin.order };
  if (pin.kind !== "collection" && pin.label) r.label = pin.label;
  if (pin.values) r.values = pin.values;
  return cleanPin(r);
}

/* What toBlob uploads: every record but those of your own texts. */
export function sharedPins(map) {
  const out = {};
  const raw = map && typeof map === "object" && !Array.isArray(map) ? map : {};
  for (const id of Object.keys(raw)) {
    const r = raw[id];
    if (r && typeof r === "object" && !r.deleted && kindOfUrl(r.url) === "text") continue;
    out[id] = r;
  }
  return out;
}

/* Recent, as kept (../pins.js): [{ url, label, at }], cleaned, newest
   first, one per address, at most RECENT_CAP. */
export function cleanRecent(list) {
  const out = [];
  const seen = new Set();
  for (const e of Array.isArray(list) ? list : []) {
    if (!e || typeof e !== "object") continue;
    const url = cleanAddress(e.url);
    if (!url || seen.has(url) || typeof e.at !== "string") continue;
    seen.add(url);
    out.push({ url, kind: kindOfUrl(url), label: cleanLabel(e.label) || "Recent", at: e.at });
    if (out.length >= RECENT_CAP) break;
  }
  return out;
}
export function addRecent(list, entry) {
  const url = cleanAddress(entry && entry.url);
  if (!url) return cleanRecent(list);
  return cleanRecent([{ url, label: entry.label, at: entry.at }, ...cleanRecent(list).filter((e) => e.url !== url)]);
}
