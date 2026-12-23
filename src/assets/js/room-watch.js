/* On every page of a browser that has a child's place (main.js loads this
   only then): finish a move that was cut short, leave when another tab
   changes rooms, put the adult's place away after half an hour, and tell
   the account service that it is, as soon as there is a connection. */

import { IDLE_MS, KEY_LAST, KEY_ROOM, readRoom } from "./room.js";

const _v = new URL(import.meta.url).search;
const move = () => import("./room-move.js" + _v);
const lastSeen = () => Number(localStorage.getItem(KEY_LAST)) || 0;

/* The page was drawn for one room. If another is open now, this page and
   anything it still holds must go before it can write or show anything. */
function follow(at) {
  const check = () => {
    const r = readRoom();
    if (!r ? at === "child" : r.at !== at || r.to || r.leave > Date.now() - 1e4) location.replace("/who/");
  };
  window.addEventListener("storage", (e) => { if (e.key === KEY_ROOM || e.key === null) check(); });
  window.addEventListener("pageshow", check);
  window.addEventListener("focus", check);
  document.addEventListener("resume", check);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
}

/* The service has not heard yet. The page needs nothing of the answer. */
export async function settleOwed() {
  const r = readRoom();
  if (!r || r.at !== "child" || !r.owed) return;
  const { putAway } = await import("./net/place-api.js" + _v);
  const { writeRoom } = await move();
  try {
    const { ref } = await putAway();
    writeRoom({ owed: undefined, ref });
  } catch (e) {
    /* The sign-in had ended already, so there is nothing to put away
       there: the way back is a sign-in that proves who it is. */
    if (e && e.status === 401) writeRoom({ owed: undefined, ref: undefined });
  }
}

/* `loaded`: the room this page was drawn for, when it is known: a page
   open before the first child's place was made was the adult's. */
export async function watchRoom(loaded) {
  const r = readRoom();
  if (!r) return;
  if (r.to) {
    let full = "";
    try { await (await move()).finishMove(); } catch { full = "?full=1"; if ((readRoom() || {}).to) return; }
    location.replace(`/who/${full}`);
    return;
  }
  const here = location.pathname === "/who/";
  if (!here && ((loaded && loaded !== r.at) || r.leave > Date.now() - 1e4)) { location.replace("/who/"); return; }
  if (r.at === "child") {
    if (!here) follow("child");
    settleOwed();
    window.addEventListener("online", settleOwed);
    return;
  }
  if (!here) follow("own");
  if (!r.kids.length || !r.who) return;
  const away = async () => {
    try { await (await move()).moveTo("child", { owed: true }); } catch { if (!here) location.replace("/who/?full=1"); return; }
    location.replace("/who/");
  };
  const now = Date.now(), last = lastSeen();
  if (last && now - last > IDLE_MS) { await away(); return; }
  let noted = 0;
  const note = () => {
    const t = Date.now();
    if (t - noted < 20e3) return;
    /* A page asleep for an hour wakes on this very press. */
    if (lastSeen() && t - lastSeen() > IDLE_MS) { away(); return; }
    noted = t;
    try { localStorage.setItem(KEY_LAST, String(t)); } catch {}
  };
  note();
  for (const type of ["keydown", "pointerdown", "scroll"]) window.addEventListener(type, note, { passive: true, capture: true });
  setInterval(() => { if (Date.now() - lastSeen() > IDLE_MS) away(); }, 30e3);
}
