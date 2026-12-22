/* The small part of engine/skill.js that every page needs: which track
   a run belongs to, which track a profile shows, and what a level
   stands for. Kept apart so the menu (nav.js), on every page, reads a
   level without loading the whole model. skill.js re-exports all of it. */

/* A level is a band of this many wpm of effective speed. */
export const LEVEL_STEP = 5;

export const INPUTS = ["keyboard", "touch"];

/* The alphabets a track can be typed in besides the Latin one, each
   with the language its reference is read in until a list of its own is
   typed (notes/xp-all-lists.md). Latin text, code, numbers and every
   other list share the layout's own track; a run mostly in Cyrillic or
   Greek letters has a track of its own beside it, because its keys are
   other keys and its speed is another skill. */
export const SCRIPTS = { cyrl: { name: "Cyrillic", lang: "ru" }, grek: { name: "Greek", lang: "el" } };
/* The alphabet of each language the site has a list for, where it is
   not the Latin one. */
export const LANG_SCRIPT = { ru: "cyrl", uk: "cyrl", bg: "cyrl", mk: "cyrl", be: "cyrl", sr: "cyrl", el: "grek" };
export const langScript = (lang) => (Object.hasOwn(LANG_SCRIPT, String(lang)) ? LANG_SCRIPT[lang] : "latn");
const isScript = (s) => typeof s === "string" && Object.hasOwn(SCRIPTS, s);

/* One table, and one level, per keyboard layout, kind of input and
   alphabet: "qwerty|keyboard", "qwerty|touch", "qwerty|keyboard|cyrl".
   The Latin alphabet is the two-part id every track had before. */
export const trackId = (layout, input = "keyboard", script = "latn") => `${typeof layout === "string" && /^[a-z0-9-]{1,24}$/.test(layout) ? layout : "qwerty"}|${input === "touch" ? "touch" : "keyboard"}${isScript(script) ? "|" + script : ""}`;
export function parseTrackId(id) {
  const m = /^([a-z0-9-]{1,24})\|(keyboard|touch)(?:\|(cyrl|grek))?$/.exec(String(id || ""));
  return m ? { layout: m[1], input: m[2], script: m[3] || "latn" } : null;
}

/* The language a track is read in: the one typed most on it, or, for a
   track that has typed no list yet, its alphabet's (English for Latin). */
export const trackLang = (tid, t) => {
  if (t && typeof t.lang === "string" && t.lang) return t.lang;
  const p = parseTrackId(tid);
  return p && isScript(p.script) ? SCRIPTS[p.script].lang : "en";
};

/* The band a level stands for: level 13 is 60 up to 65 wpm. */
export const levelBand = (level) => [(Math.max(1, level) - 1) * LEVEL_STEP, Math.max(1, level) * LEVEL_STEP];
/* The mastery target (the owner's decision 7): the next level's floor. */
export const masteryTarget = (level) => Math.max(1, level) * LEVEL_STEP;

/* The track of a stored run: its layout, whether it was typed on a
   touch screen (session-recorder.js marks those `tch: 1`) and its
   alphabet when that was not the Latin one (`scr: "cyrl"`). */
export const runTrack = (s) => trackId(s && s.layout, s && s.tch ? "touch" : "keyboard", s && s.scr);

/* The track shown in the menu and on a public profile: the one with a
   level that was used most in the last 30 days (the owner's decision
   4); between equals, or with no runs in that time, the one measured
   last. Null when no track has a level yet. */
export function mainTrack(profile, now = Date.now()) {
  const sk = profile && profile.skill && typeof profile.skill === "object" ? profile.skill : {};
  const tracks = sk.tracks && typeof sk.tracks === "object" ? sk.tracks : {};
  const measured = Object.keys(tracks).filter((id) => parseTrackId(id) && tracks[id] && tracks[id].cur && tracks[id].cur.l >= 1);
  if (!measured.length) return null;
  const since = now - 30 * 86400000;
  const count = {};
  for (const s of Array.isArray(profile.sessions) ? profile.sessions : []) {
    if (!s || s.suspect || !(Date.parse(s.at) >= since)) continue;
    const id = runTrack(s);
    count[id] = (count[id] || 0) + 1;
  }
  measured.sort((a, b) => ((count[b] || 0) - (count[a] || 0)) || ((tracks[b].cur.at || 0) - (tracks[a].cur.at || 0)) || (a < b ? -1 : 1));
  return measured[0];
}

/* How many days ago a reading was taken (`at` in minutes), by the local
   calendar: a reading from last night is "yesterday", not "today". */
export function daysSince(atMin, now = Date.now()) {
  const day = (ms) => { const d = new Date(ms); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  return Math.max(0, Math.round((day(now) - day((Number(atMin) || 0) * 60000)) / 86400000));
}
