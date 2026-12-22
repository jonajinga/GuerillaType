/* Your word lists, in the sense of the ones you use: the lists you made
   a favorite, newest first, then the five you typed last
   (plans/word-lists.md, section 6). A favorite is kept with the poems'
   and the idioms' (engine/social.js, itemFavoritesOf), as
   "wordlist:<id>". Pure, but for the profile it is handed. */
import { itemFavoritesOf } from "./social.js";

const TEST_MODES = new Set(["time", "words", "zen", "adaptive"]);
export const RECENT_LISTS = 5;
const PREFIX = "wordlist:";
export const favoriteLists = (profile) => itemFavoritesOf(profile).filter((f) => f.id.startsWith(PREFIX)).map((f) => f.id.slice(PREFIX.length));
/* The list a run was typed on, or null: a lesson's, a drill's or a
   challenge's text was not the list's. */
export function listOfRun(s) {
  const l = (s && s.link) || {};
  if (!s || !TEST_MODES.has(s.mode) || l.challengeId || l.drillId || l.lessonId != null) return null;
  return l.lang || s.lang || null;
}
export function recentLists(profile, n = RECENT_LISTS) {
  /* A mix is not a list: the ones you named have a place of their own. */
  const seen = new Set();
  const runs = Array.isArray(profile && profile.sessions) ? [...profile.sessions] : [];
  runs.sort((a, b) => (Date.parse(b && b.at) || 0) - (Date.parse(a && a.at) || 0));
  for (const s of runs) {
    const id = listOfRun(s);
    if (id && id !== "missed" && !id.startsWith("mix.")) seen.add(id);
    if (seen.size >= n + 20) break;
  }
  return [...seen];
}
/* [{ id, favorite }]: favorites first, then recent ones not among them. */
export function yourLists(profile) {
  const favs = favoriteLists(profile);
  const recent = recentLists(profile).filter((id) => !favs.includes(id)).slice(0, RECENT_LISTS);
  return [...favs.map((id) => ({ id, favorite: true })), ...recent.map((id) => ({ id, favorite: false }))];
}
