/* People you have met (release 96): the handles of the people in your
   duels, races and groups, and whose runs you raced, in the last 30
   days, kept in this browser only (tt:met) and never sent anywhere. It
   gathers only handles you were already shown, so it finds nobody new;
   Friends lists them with Add friend. A leaderboard's rows are not
   "met": strangers on a board stay where they are. */

const KEY = "tt:met";
const DAYS = 30;
const MAX = 60;
const HANDLE = /^[A-Za-z][A-Za-z0-9-]{2,40}$/;

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => x && HANDLE.test(x.h) && typeof x.at === "number") : [];
  } catch { return []; }
}

/* Note `handle`, met through `where` ("duel", "race", "group", "run"). */
export function noteMet(handle, where) {
  if (!HANDLE.test(String(handle || ""))) return;
  try {
    const now = Date.now();
    const list = read().filter((x) => x.h !== handle && now - x.at < DAYS * 86400000);
    list.unshift({ h: handle, w: String(where || "").slice(0, 8), at: now });
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch { /* storage refused: nothing is kept, and nothing breaks */ }
}

/* The people met in the last 30 days, newest first, without `self`. */
export function metList(self = "") {
  const now = Date.now();
  return read().filter((x) => x.h !== self && now - x.at < DAYS * 86400000);
}
