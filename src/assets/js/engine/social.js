/* Social-lite (M9), the browser half: result tags, settings presets,
   favourite quotes and their ratings.

   Everything here lives in the profile and syncs with it; the server
   never sees any of it except as part of a compressed sync copy it
   cannot read. Follows and blocks are the only social things the
   server keeps, and they are on the Account card, not here.

   One rule shapes every list in this file: NOTHING A PERSON TYPES. The
   owner decided that the site carries no free text from people, not on
   public pages and not in what syncs either, unless a design says so.
   So a tag is one of a fixed list of words, a preset is named by its
   slot letter or by what it is for, a favourite is a quote id from the
   site's own corpus, and a rating is a number. Every reader below
   checks the value against the fixed list or the id shape before it is
   used, and sync/merge.js runs the same checks before it folds another
   device's copy in, so a hand-edited backup or an old build cannot
   smuggle words into the fold.

   This module is pure (no storage, no DOM) so that sync/merge.js, the
   pages, and the node gate can all import it. The writers that save
   into the profile are in ../personal.js. */

/* ---------------- result tags ---------------- */

/* Twenty-four words for the circumstances of a run, the things that
   explain a slow day or a fast one. Ids are slugs so they can sit in a
   URL or a CSV cell without escaping; labels are what the card shows.
   Order is the order every list shows them in. Adding a word later is
   safe (an older build drops a tag it does not know, which only loses
   the tag on that build); renaming or removing an id is not, because
   runs already tagged with it would lose the tag on every device. */
export const TAGS = [
  { id: "warm-up", label: "warm-up" },
  { id: "cool-down", label: "cool-down" },
  { id: "focused", label: "focused" },
  { id: "distracted", label: "distracted" },
  { id: "tired", label: "tired" },
  { id: "fresh", label: "fresh" },
  { id: "relaxed", label: "relaxed" },
  { id: "rushed", label: "rushed" },
  { id: "new-keyboard", label: "new keyboard" },
  { id: "new-layout", label: "new layout" },
  { id: "laptop", label: "laptop" },
  { id: "desktop", label: "desktop" },
  { id: "phone", label: "phone" },
  { id: "tablet", label: "tablet" },
  { id: "standing", label: "standing" },
  { id: "travel", label: "travel" },
  { id: "morning", label: "morning" },
  { id: "evening", label: "evening" },
  { id: "late-night", label: "late night" },
  { id: "coffee", label: "after coffee" },
  { id: "music", label: "music on" },
  { id: "noisy", label: "noisy room" },
  { id: "cold-hands", label: "cold hands" },
  { id: "unwell", label: "unwell" },
];
export const TAG_IDS = TAGS.map((t) => t.id);
const TAG_SET = new Set(TAG_IDS);
export const isTagId = (id) => typeof id === "string" && TAG_SET.has(id);

/* Your own tags (the owner, December 13, 2026): a person may write a
   tag of their own, up to sixteen characters. It is the one exception
   to the rule above, and it holds because an own tag is private: it is
   kept in the profile on this device and in the account's sync copy,
   which the service cannot read, and it is never shown to anybody
   else, so it needs no word filter and no moderation.

   On a run, an own tag is kept as "~" and its words ("~left hand"), so
   it can never be read as one of the fixed ids, which are slugs. An
   older build drops it (cleanTags there knows only the fixed ids),
   which only loses the tag on that build. The words are trimmed, their
   inner spaces made one, and anything that is not a letter, a mark, a
   number, a space or common punctuation is refused. */
export const OWN_TAG_MAX = 16;
export const OWN_TAGS_CAP = 16;
const OWN_WORDS = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '.&+#/-]*$/u;
export function cleanOwnWords(s) {
  if (typeof s !== "string") return "";
  const t = s.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!t || [...t].length > OWN_TAG_MAX || !OWN_WORDS.test(t)) return "";
  return t;
}
export const isOwnTag = (id) => typeof id === "string" && id.length > 1 && id.startsWith("~") && cleanOwnWords(id.slice(1)) === id.slice(1);
export const ownTagId = (words) => { const w = cleanOwnWords(words); return w ? "~" + w : ""; };
export const isRunTag = (id) => isTagId(id) || isOwnTag(id);
export const tagLabel = (id) => (isOwnTag(id) ? id.slice(1) : (TAGS.find((t) => t.id === id) || { label: id }).label);

/* profile.preferences.ownTags: the own tags a person has written, as
   ids ("~left hand"), in the order written, each once (a tag that
   differs only in capitals is the same tag), at most sixteen. */
export function ownTagsOf(profile) {
  const raw = profile && profile.preferences && profile.preferences.ownTags;
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const id of raw) {
    if (!isOwnTag(id) || seen.has(id.toLowerCase())) continue;
    seen.add(id.toLowerCase());
    out.push(id);
    if (out.length >= OWN_TAGS_CAP) break;
  }
  return out;
}

/* profile.preferences.runTags: the tags chosen before a test, which go
   on every run finished until they are turned off. Fixed ids and own
   tags, cleaned as a run's are. */
export const runTagsOf = (profile) => cleanTags(profile && profile.preferences && profile.preferences.runTags);

/* How many tags can be switched on in Settings, and how many one run
   can carry. Sixteen keeps the row on a results card to two lines on a
   phone; eight per run is more than anyone tags a run with, and keeps
   a session record (uploaded whole by sync, a thousand times over)
   from growing past a few bytes for its tags. */
export const TAGS_MAX_ENABLED = 16;
export const TAGS_PER_RUN = 8;

/* The tags a profile shows before anybody has chosen. Without a
   starting set the row on the results card would be empty until the
   person found the switch in Settings, which is the opposite of
   useful. A default is not written into the profile: the profile only
   ever records a CHOICE (profile.tagDefs[id] = { on, at }), so a
   profile that never chose stays exactly as it was and syncs nothing
   for it. */
export const TAGS_DEFAULT_ON = ["warm-up", "focused", "tired", "distracted", "new-keyboard", "standing", "travel", "late-night"];
const DEFAULT_SET = new Set(TAGS_DEFAULT_ON);

/* profile.tagDefs, cleaned: { id: { on: boolean, at: iso } } for known
   ids only. */
export function tagDefsOf(profile) {
  const raw = profile && profile.tagDefs;
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const id of Object.keys(raw)) {
    const d = raw[id];
    if (!isTagId(id) || !d || typeof d !== "object") continue;
    out[id] = { on: d.on === true, at: typeof d.at === "string" ? d.at : "" };
  }
  return out;
}

/* The tags switched on, in list order, never more than sixteen.

   Sixteen is enforced where a tag is switched on, but two devices can
   each switch on different tags while apart, and the fold that joins
   them keeps every choice (it settles each tag on its own; it does not
   know about the cap and should not have to). So the cap is applied
   here too, when reading: the most recently chosen win, then the
   defaults, then list order, which is the same answer on every device
   because it depends only on the merged choices. */
export function enabledTags(profile) {
  const defs = tagDefsOf(profile);
  const on = TAG_IDS.filter((id) => (id in defs ? defs[id].on : DEFAULT_SET.has(id)));
  if (on.length <= TAGS_MAX_ENABLED) return on;
  const rank = (id) => (defs[id] ? defs[id].at : "");
  const keep = new Set(on.slice().sort((a, b) => (rank(b) > rank(a) ? 1 : rank(b) < rank(a) ? -1 : TAG_IDS.indexOf(a) - TAG_IDS.indexOf(b))).slice(0, TAGS_MAX_ENABLED));
  return TAG_IDS.filter((id) => keep.has(id));
}

/* A run's tags, cleaned: known ids in list order, then own tags in the
   order given, each once, at most eight. */
export function cleanTags(list) {
  if (!Array.isArray(list)) return [];
  const have = new Set(list.filter(isTagId));
  const own = [];
  const seen = new Set();
  for (const id of list) {
    if (!isOwnTag(id) || seen.has(id.toLowerCase())) continue;
    seen.add(id.toLowerCase());
    own.push(id);
  }
  return [...TAG_IDS.filter((id) => have.has(id)), ...own].slice(0, TAGS_PER_RUN);
}

/* ---------------- settings presets ---------------- */

/* Eight slots, named by letter. A preset has no name a person types:
   it is "Preset A", or, if the person picked "name it for what it
   is", the practice it opens ("time 60s"). */
export const PRESET_SLOTS = ["A", "B", "C", "D", "E", "F", "G", "H"];
export const isPresetSlot = (s) => typeof s === "string" && PRESET_SLOTS.includes(s);

/* What a preset can open. A preset is a set of settings AND the test it
   is for, because "my 60-second settings" and "my quote settings" is
   how people actually use them. Fixed choices, so the auto-name is
   always one of these words. */
export const PRESET_PRACTICE = [
  { id: "time-15", mode: "time", len: 15 },
  { id: "time-30", mode: "time", len: 30 },
  { id: "time-60", mode: "time", len: 60 },
  { id: "time-120", mode: "time", len: 120 },
  { id: "words-10", mode: "words", len: 10 },
  { id: "words-25", mode: "words", len: 25 },
  { id: "words-50", mode: "words", len: 50 },
  { id: "words-100", mode: "words", len: 100 },
  { id: "quote", mode: "quote", len: null },
  { id: "adaptive", mode: "adaptive", len: null },
  { id: "zen", mode: "zen", len: null },
];
export const practiceById = (id) => PRESET_PRACTICE.find((p) => p.id === id) || null;
export function practiceLabel(id) {
  const p = practiceById(id);
  if (!p) return "";
  if (p.mode === "time") return `time ${p.len}s`;
  if (p.mode === "words") return `${p.len} words`;
  return p.mode;
}
export function practiceUrl(id) {
  const p = practiceById(id);
  if (!p) return "/practice/";
  if (p.mode === "time") return `/practice/?mode=time&duration=${p.len}`;
  if (p.mode === "words") return `/practice/?mode=words&words=${p.len}`;
  return `/practice/?mode=${p.mode}`;
}

/* The settings a preset captures: the Practice card, How the text
   looks, Typing assists and Test behaviour, and the on-screen
   keyboard's mode and size, the things that change what a test is
   like. Not the
   keyboard layout and not a locally installed font (they describe the
   machine, DEVICE_SETTINGS in sync/merge.js), not the theme or the
   sounds (how the site looks is not part of "my 60-second settings"),
   and not auto-advance or the visual aids. */
export const PRESET_SETTINGS = ["language", "caret", "freedom", "showLiveWPM", "smoothCaret", "punctuation", "numbers"];
export const PRESET_PREFERENCES = [
  "stopOnError", "forgiveErrors", "spaceSkipsWords", "ignoreCapitalization", "skipPunctuation",
  "typingFont", "fontSize", "maxLineWidth", "showLiveAccuracy", "showLiveBurst", "timerStyle",
  "caretSmoothSpeed", "paceCaret", "paceCaretWpm",
  "difficulty", "minWpm", "minAcc", "minBurst", "confidenceMode", "lazyMode", "strictSpace", "strictMatching",
  "blindMode", "indicateTypos", "quickRestart", "paragraphRestart", "repeatQuotes",
  /* The small settings of 1 November 2026 (plans/options.md, section 1),
     every one of them part of what a test is like: the readouts, what
     the pace cursor races, how the text looks, and what the on-screen
     keyboard lights and its size (only applied, so it never travels on
     its own: see DEVICE_PREFERENCES in sync/merge.js). */
  "capsLockWarning", "liveStyle", "showAverage",
  /* How often the live speed and accuracy refresh: part of the live
     numbers, which the sentence on the Presets card names. */
  "reportFrequency",
  "paceCaretTag", "paceRepeat",
  "smoothLines", "highlightWord", "flipColors", "colorfulWords", "typedEffect", "showAllLines",
  "keyboardMode", "keyboardSize",
  /* The cursor (util/cursor-look.js, 2 November 2026): the Presets card
     says a preset keeps the cursor, and these are the rest of it. */
  "cursorColor", "cursorColorCustom", "cursorBlink", "cursorThickness", "cursorHeight",
  "cursorLetter", "cursorShowsErrors", "cursorTrail", "tapeMargin", "paceCaretStyle",
  /* How the text looks: what a finished word does (engine/word-effects.js). */
  "wordEffect", "wordEffectOn",
  /* The input extras (plans/options.md, section 6): what counts as a
     wrong key, what a wrong key does, and how an English list is
     spelled, each part of what a test is like. */
  "oppositeShift", "deleteOnError", "britishSpelling",
];

/* A setting's value as a preset may hold it: a switch, a number, an
   empty value, a short slug (a word-list id, a font id, a choice
   from a select), or a color like #e8590c. Anything else, a sentence
   included, is not a value any of these controls can produce and is
   dropped. */
const SLUG = /^[A-Za-z0-9-]{1,40}$/;
/* A color, as My cursor color holds it. */
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const presetValue = (v) => v === null || typeof v === "boolean" || (typeof v === "number" && isFinite(v)) || (typeof v === "string" && (SLUG.test(v) || HEX_COLOR.test(v)));
function pick(src, keys) {
  const out = {};
  if (!src || typeof src !== "object") return out;
  for (const k of keys) if (k in src && presetValue(src[k])) out[k] = src[k];
  return out;
}

/* One stored preset, cleaned, or null. A deleted preset is a stamp,
   { at, deleted: true }, kept so the deletion reaches other devices
   (see sync/merge.js); it reads as null here. */
export function cleanPreset(p) {
  if (!p || typeof p !== "object" || typeof p.at !== "string" || !p.at) return null;
  if (p.deleted === true) return { at: p.at, deleted: true };
  if (!practiceById(p.practice)) return null;
  return {
    at: p.at,
    practice: p.practice,
    auto: p.auto === true,
    settings: pick(p.settings, PRESET_SETTINGS),
    preferences: pick(p.preferences, PRESET_PREFERENCES),
  };
}

/* profile.presets as a list of live presets in slot order:
   [{ slot, name, practice, auto, settings, preferences, at }]. */
export function presetsOf(profile) {
  const raw = profile && profile.presets;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return [];
  const out = [];
  for (const slot of PRESET_SLOTS) {
    const p = cleanPreset(raw[slot]);
    if (!p || p.deleted) continue;
    out.push({ slot, name: presetName(slot, p), ...p });
  }
  return out;
}
export const presetName = (slot, p) => (p && p.auto ? practiceLabel(p.practice) : `Preset ${slot}`);

/* A preset's values alone, cleaned: what a pin made from a preset
   carries (engine/pins.js, release 43). */
export function presetValues(src) {
  const s = src && typeof src === "object" ? src : {};
  return { settings: pick(s.settings, PRESET_SETTINGS), preferences: pick(s.preferences, PRESET_PREFERENCES) };
}

/* What a preset would save right now from a profile. */
export function capturePreset(profile, practice, auto, at) {
  const p = profile || {};
  return cleanPreset({ at, practice, auto: !!auto, settings: pick(p.settings, PRESET_SETTINGS), preferences: pick(p.preferences, PRESET_PREFERENCES) });
}

/* ---------------- favourite quotes and ratings ---------------- */

/* Quote ids are slugs ("q-thousand-miles"); the same shape the practice
   page accepts in a link. */
const QUOTE_ID = /^[a-z0-9-]{1,80}$/;
export const isQuoteId = (id) => typeof id === "string" && QUOTE_ID.test(id);

/* Five hundred favourites. The corpus has a few hundred quotes today;
   the cap is there so a list that only ever grows (favouriting is one
   press) cannot grow without end in a value that is uploaded whole. */
export const FAVORITES_CAP = 500;

/* profile.favorites: [{ id, at }], newest first. A list of records
   rather than of bare ids because a favourite has to know WHEN it was
   made: un-favouriting leaves a reset stamp ("fav:<id>", see
   profiles.js markReset), and a favourite made before that stamp is
   dropped by every device that folds it in, while one made after it is
   new and stays. */
export function favoritesOf(profile) {
  const raw = profile && profile.favorites;
  if (!Array.isArray(raw)) return [];
  return raw.filter((f) => f && isQuoteId(f.id) && typeof f.at === "string");
}
export const favoriteIds = (profile) => favoritesOf(profile).map((f) => f.id);
export const isFavorite = (profile, id) => favoritesOf(profile).some((f) => f.id === id);

/* profile.ratings: { id: { r: 0..5, at } }. 0 is "no rating", kept
   rather than deleted for the same reason a preset's deletion is a
   stamp: a cleared rating must win over the older rating another
   device still has. */
export function ratingOf(profile, id) {
  const raw = profile && profile.ratings;
  const e = raw && typeof raw === "object" && !Array.isArray(raw) ? raw[id] : null;
  const r = e && Number(e.r);
  return Number.isInteger(r) && r >= 1 && r <= 5 ? r : 0;
}
export const isRating = (r) => Number.isInteger(r) && r >= 0 && r <= 5;

/* ---------------- favourite poems, idioms, and parables, and ratings ----------------

   The owner's answer of 14 November 2026: a poem, an idiom, or a parable
   can be a favourite and be rated from its page's More, as a quote can.
   They are kept apart from the quotes' (profile.favorites and
   profile.ratings stay exactly as they were, quotes only), under two
   keys of their own, each entry named "<kind>:<id>":

     profile.itemFavorites: [{ id: "poem:p-blake-tyger", at }], newest first
     profile.itemRatings:   { "poem:p-blake-tyger": { r: 0..5, at } }

   They travel and fold by the quotes' rules (sync/merge.js): ratings by
   last writer per entry, favourites by union with resets, where
   un-favouriting leaves the note "fav:<kind>:<id>". A quote id holds no
   colon, so that note can never be read as a quote's. A device on an
   older build does not know these keys, keeps none of them and sends
   none, and a newer device keeps its own when it folds that device in.

   A dictionary entry joined them in release 214 (plans/dictionary.md,
   D1): the star on /library/dictionary/ keeps "dictionary:<id>" here,
   by the same rules. A word list joined them in release 614
   (engine/your-lists.js): Favorite on its page keeps "wordlist:<id>". */
export const ITEM_KINDS = Object.freeze(["poem", "idiom", "parable", "dictionary", "wordlist"]);
const ITEM_KEY = /^(poem|idiom|parable|dictionary|wordlist):[a-z0-9-]{1,80}$/;
export const isItemKey = (k) => typeof k === "string" && ITEM_KEY.test(k);
export const itemKey = (kind, id) => `${kind}:${id}`;

export function itemFavoritesOf(profile) {
  const raw = profile && profile.itemFavorites;
  if (!Array.isArray(raw)) return [];
  return raw.filter((f) => f && isItemKey(f.id) && typeof f.at === "string");
}
export const isItemFavorite = (profile, kind, id) => itemFavoritesOf(profile).some((f) => f.id === itemKey(kind, id));
export function itemRatingOf(profile, kind, id) {
  const raw = profile && profile.itemRatings;
  const e = raw && typeof raw === "object" && !Array.isArray(raw) ? raw[itemKey(kind, id)] : null;
  const r = e && Number(e.r);
  return Number.isInteger(r) && r >= 1 && r <= 5 ? r : 0;
}
