/* An adult's things that were put aside for a child's place (room-move.js)
   and never put back: the browser has no line saying that a child's place
   exists, or a new one was made since. Nothing here acts by itself. The
   person is told in a sentence, and a press puts them back.

   What is in the browser now is copied into the same database first, and
   kept there. Where both have something, the older things win and the newer
   are joined to them: profiles as an import joins them (profiles.js
   importJson), lists by their entries. The adult's things were behind a
   lock, so where an account was signed in, that account is asked for. */

import { adultsOnly, childsPlace, readRoom } from "./room.js";
import { asideNames, dropAside, keysNow, put, readAside, writeAside } from "./room-move.js";

const SESSION = "tt:session.v1", PROFILES = "tt:profiles", ACTIVE = "tt:active-profile", OFFERED = "gt:put-back-offered";
export const KEPT = "Some of your things were put away in this browser and not put back.";
/* Whatever fails, everything is as it was. */
const NO_ROOM = "Not saved: this browser has no room left for it.";
const parse = (s) => { try { return JSON.parse(s); } catch { return undefined; } };

/* Whether there may be any, without making the database to find out. */
export async function mayHave() {
  if (childsPlace()) return false;
  try { return !indexedDB.databases || (await indexedDB.databases()).some((d) => d.name === "gt-rooms"); } catch { return false; }
}
/* The next to offer, the oldest first: { room, keys, user, handle, how }:
   where they are, the things, whose, and what whose() says. One that
   belongs to an account that is not signed in is passed over for one that
   can be opened, and one of another account is not spoken of. */
export async function strayThings() {
  const all = [];
  for (const t of await everyStray()) all.push({ ...t, how: await whose(t) });
  return all.find((t) => t.how === "open") || all.find((t) => t.how === "sign-in") || null;
}
async function everyStray() {
  if (!(await mayHave())) return [];
  const out = [], names = (await asideNames().catch(() => [])).map(String).filter((n) => n.startsWith("stray")).sort();
  for (const room of readRoom() ? names : [...names, "own"]) {
    const a = await readAside(room).catch(() => null);
    if (!a || !a.keys || !a.keys[PROFILES]) continue;
    const who = (parse(a.keys[SESSION]) || {}).user || {};
    out.push({ room, keys: a.keys, user: who.id || null, handle: who.handle || "" });
  }
  return out;
}
/* "open": the person may have them; "sign-in"; "other": another account is signed in. */
export async function whose(things) {
  if (!things.user) return "open";
  const { bootAccount, getAccount } = await import("./account.js");
  const how = await bootAccount(), me = getAccount() && getAccount().user;
  if (!me) return "sign-in";
  if (me.id !== things.user) return "other";
  /* Read from this browser alone it proves nothing. */
  return how && how.offline ? "sign-in" : "open";
}

/* All but the one every browser makes for itself and nobody has touched
   (sync/reconcile.js decides that for an account, and here too). */
const kept = (empty) => (p) => p && typeof p === "object" && (!empty(p) || p.nameAt || (p.name && p.name !== "Default") || (p.sync && p.sync.mode === "account"));
const idOf = (x) => (x && typeof x === "object" && (x.id || x.slug) ? String(x.id || x.slug) : JSON.stringify(x));
/* One key that both have: lists and maps are joined, and the older wins. */
export function join(older, newer) {
  const a = parse(older), b = parse(newer);
  if (Array.isArray(a) && Array.isArray(b)) { const have = new Set(a.map(idOf)); return JSON.stringify([...a, ...b.filter((x) => !have.has(idOf(x)))]); }
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) return JSON.stringify({ ...b, ...a });
  return older;
}
export function joined(older, now) {
  const out = { ...now, ...older };
  for (const k of Object.keys(older)) if (k in now && k !== PROFILES && k !== ACTIVE && older[k] !== now[k]) out[k] = join(older[k], now[k]);
  /* Who is signed in is what is true now. */
  if (SESSION in now) out[SESSION] = now[SESSION]; else delete out[SESSION];
  return out;
}

const alone = (fn) => (navigator.locks && navigator.locks.request ? navigator.locks.request("gt-rooms", fn) : fn());
export function putBack() {
  return alone(async () => {
    adultsOnly();
    const { importJson, runningProfileId } = await import("./profiles.js");
    if (runningProfileId()) throw new Error("A run is going on in another tab. Finish it first.");
    const things = await strayThings();
    if (!things) return false;
    if (things.how !== "open") throw new Error("Sign in");
    const now = keysNow(), copy = `since-${Date.now()}`;
    await writeAside(copy, { keys: now });
    const back = await readAside(copy);
    if (!back || JSON.stringify(back.keys) !== JSON.stringify(now)) throw new Error(NO_ROOM);
    adultsOnly();
    try {
      if (!put(joined(things.keys, now))) throw new Error("full");
      const mine = (parse(now[PROFILES]) || []).filter(kept((await import("./sync/reconcile.js")).isEmptyProfile));
      if (mine.length) await importJson(new File([JSON.stringify({ profiles: mine })], "since.json", { type: "application/json" }));
    } catch {
      put(now);
      throw new Error(NO_ROOM);
    }
    await dropAside(things.room);
    /* Another may wait behind them, and is offered in its turn. */
    try { sessionStorage.removeItem(OFFERED); } catch {}
    return true;
  });
}

/* Once in a tab, wherever the person is; Who is typing? shows it for good. */
export async function offer() {
  try { if (location.pathname === "/who/" || sessionStorage.getItem(OFFERED)) return; } catch { return; }
  const things = await strayThings();
  if (!things) return;
  const how = things.how;
  const { toast } = await import("./util/dom.js");
  try { sessionStorage.setItem(OFFERED, "1"); } catch {}
  toast(KEPT, "bad", { action: how === "open"
    ? { label: "Put them back", run: async () => { try { if (await putBack()) location.reload(); } catch (e) { toast(e.message, "bad"); } } }
    : { label: "Sign in", run: () => location.assign("/you/account/?from=/who/") } });
}
