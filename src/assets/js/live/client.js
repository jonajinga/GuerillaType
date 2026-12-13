/* The browser's end of a live race's socket (plans/duels-and-live-races.md,
   B5 to B7, B12; release 479, L2).

   createLiveClient({ code, url }) opens the room's socket and speaks the
   messages of live/messages.js: one typed sender for each message a
   browser may send (ready, start, position, done, say, mute, again, away, snap,
   leave) and one handler for each the room may send, set with `on`.
   What arrives is checked against messages.js first; anything that does
   not fit is dropped, since a room is another person's browser at one
   remove and its words are never trusted.

   The clock (B5). After the room's first answer, and again when
   `syncNow()` is called (the page calls it as the countdown is called),
   the client asks the room for its clock three times and keeps the answer
   that came back fastest. `offset` is the room's clock minus this
   browser's (Date.now), and `localTime(roomMs)` turns a time on the
   room's clock into this browser's own. A start is a time, not an
   arrival.

   Dropped connections (B6). The run is the page's own and never waits on
   this. A socket that closes without a reason to stay closed is opened
   again after 0.5, 1, 2 and 4 seconds and then every 5, for 30 seconds,
   with the seat token the room gave (`you.token`); the room sends the
   whole state on return. After the 30 seconds the status is "lost".

   Background tabs (B7). `away(true)` and `away(false)` follow the tab's
   visibility, set by the page; a hidden tab sends nothing else, since
   positions are sent from the page's frame loop, which a hidden tab
   does not run.

   Status, through `on("status", fn)`: "connecting", "open",
   "reconnecting", "lost" (30 seconds gone), or "closed" (the room closed
   it, or `close()` was called). Nothing here touches the page. */

import { PROTOCOL, isServerMessage } from "./messages.js";

export const BACKOFF = Object.freeze([500, 1000, 2000, 4000, 5000]);
export const RECONNECT_FOR_MS = 30_000;
const SYNC_ROUNDS = 3;
/* hello and the three questions must leave room under the room's 4 a second. */
const SYNC_GAP_MS = 600;
/* The room allows 4 messages a second; positions are held to 3 of them. */
const POSITION_PER_SECOND = 3;
/* Close codes after which the socket is not opened again: not open, too
   many bad messages, too big, a bad message, and a clean leave. */
const FINAL = new Set([1000, 4400, 4403, 4404, 4408, 4413]);
/* What the room says before it closes a socket for good. */
const FINAL_ERR = new Set(["not_open", "lobby_timeout", "closed", "too_many_bad", "too_big", "blocked", "full", "no_watch"]);

export function createLiveClient({ code, url, WebSocketImpl, storage = null }) {
  const Sock = WebSocketImpl || WebSocket;
  const handlers = new Map();
  const emit = (name, arg) => { for (const fn of handlers.get(name) || []) { try { fn(arg); } catch (e) { console.warn("[live]", e); } } };
  const seatKey = `gt-live-seat:${code}`;
  let ws = null;
  let status = "connecting";
  let wanted = true;
  let tries = 0;
  let timer = 0;
  let downSince = 0;
  let token = null;
  let seated = false;
  let everOpen = false;
  let best = null;
  let syncing = 0;
  const sentP = [];

  try { if (storage) token = storage.getItem(seatKey) || null; } catch { token = null; }

  const setStatus = (s) => { if (s !== status) { status = s; emit("status", s); } };
  const write = (msg) => {
    if (!ws || ws.readyState !== 1) return false;
    try { ws.send(JSON.stringify(msg)); return true; } catch { return false; }
  };

  /* Three questions, the fastest answer kept. */
  function syncNow() {
    clearTimeout(syncing);
    best = null;
    let n = 0;
    const ask = () => {
      if (n++ >= SYNC_ROUNDS || !ws || ws.readyState !== 1) return;
      write({ t: "sync", c: Date.now() });
      syncing = setTimeout(ask, SYNC_GAP_MS);
    };
    ask();
  }

  function onSync(m) {
    const back = Date.now();
    const rtt = back - m.c;
    if (!(rtt >= 0) || rtt > 10_000) return;
    if (!best || rtt < best.rtt) {
      best = { rtt, offset: m.s + rtt / 2 - back };
      emit("clock", { offset: best.offset, rtt });
    }
  }

  function open() {
    clearTimeout(timer);
    if (!wanted) return;
    let s;
    try { s = new Sock(url); } catch { return retry(); }
    ws = s;
    s.onopen = () => {
      if (ws !== s) return;
      write({ t: "hello", v: PROTOCOL, seat: token });
    };
    s.onmessage = (e) => {
      if (ws !== s || typeof e.data !== "string") return;
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (!isServerMessage(m)) return;
      if (m.t === "room") {
        tries = 0;
        downSince = 0;
        everOpen = true;
        seated = !!m.you;
        if (m.you) {
          token = m.you.token;
          try { if (storage) storage.setItem(seatKey, token); } catch { /* the seat is kept in memory */ }
        }
        setStatus("open");
        if (!best) syncNow();
      } else if (m.t === "sync") { onSync(m); return; }
      else if (m.t === "err" && FINAL_ERR.has(m.code)) wanted = false;
      emit(m.t, m);
    };
    s.onclose = (e) => {
      if (ws !== s) return;
      ws = null;
      clearTimeout(syncing);
      if (!wanted || FINAL.has(e.code)) { wanted = false; setStatus("closed"); emit("closed", { code: e.code, seated }); return; }
      retry();
    };
    s.onerror = () => { /* onclose follows */ };
  }

  function retry() {
    if (!wanted) return;
    if (!downSince) downSince = Date.now();
    /* A socket that never opened is a refusal, not a drop: two tries. */
    if ((!everOpen && tries >= 2) || Date.now() - downSince > RECONNECT_FOR_MS) { wanted = false; setStatus("lost"); emit("closed", { code: 0, seated }); return; }
    setStatus(status === "connecting" && !seated ? "connecting" : "reconnecting");
    timer = setTimeout(open, BACKOFF[Math.min(tries++, BACKOFF.length - 1)]);
  }

  const api = {
    on(name, fn) { if (!handlers.has(name)) handlers.set(name, []); handlers.get(name).push(fn); return api; },
    connect() { wanted = true; open(); return api; },
    get status() { return status; },
    get token() { return token; },
    get offset() { return best ? best.offset : 0; },
    get synced() { return !!best; },
    localTime: (roomMs) => roomMs - (best ? best.offset : 0),
    roomTime: () => Date.now() + (best ? best.offset : 0),
    syncNow,
    /* The typed senders, one for each message of B12 a browser may send. */
    ready: (on) => write({ t: "ready", on: !!on }),
    start: () => write({ t: "start" }),
    position(i, ms, e) {
      const now = Date.now();
      while (sentP.length && now - sentP[0] > 1000) sentP.shift();
      if (sentP.length >= POSITION_PER_SECOND) return false;
      const ok = write({ t: "p", i: Math.max(0, Math.floor(i)), ms: Math.max(0, Math.floor(ms)), e: Math.max(0, Math.floor(e)) });
      if (ok) sentP.push(now);
      return ok;
    },
    done: (ms) => write({ t: "done", ms: Math.max(0, Math.floor(ms)) }),
    say: (k) => write({ t: "say", k }),
    mute: (n, on) => write({ t: "mute", n, on: !!on }),
    again: () => write({ t: "again" }),
    away: (on) => write({ t: "away", on: !!on }),
    snap: () => write({ t: "snap" }),
    /* L5: the maker's Open to watch switch, and a watcher's ask for a seat. */
    watch: (on) => write({ t: "watch", on: !!on }),
    sit: () => write({ t: "sit" }),
    leave() {
      write({ t: "leave" });
      api.close();
    },
    forgetSeat() { token = null; try { if (storage) storage.removeItem(seatKey); } catch { /* nothing kept */ } },
    close() {
      wanted = false;
      clearTimeout(timer);
      clearTimeout(syncing);
      if (ws) { const s = ws; ws = null; try { s.close(1000); } catch { /* gone */ } }
      setStatus("closed");
    },
  };
  return api;
}
