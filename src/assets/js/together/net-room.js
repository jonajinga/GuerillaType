/* The browser's end of a game room (workers/api/src/play/room.ts). It
   follows the live races' client (live/client.js): what arrives is checked
   before it is believed, the room's clock is learned from the fastest of
   three answers, and a connection that drops is tried again for thirty
   seconds with the seat's token. Meanwhile the game plays the seat.

     const net = netRoom({ code, url, pace, storage })
     net.on("room" | "st" | "say" | "marks" | "err" | "status", fn)
     net.round()   the round under way, shaped as local-room.js's room is:
                   { seed, order, start, now, n, begin, send, leave }

   A round is never quiet for long, so a page that hears nothing asks, and
   if nothing answers it takes the connection for lost and tries again: a
   service that has stopped answering must not look like a slow game.

   net.on("marks", fn) hears who typed each seat, once a round is over.

   Status: "connecting", "open", "reconnecting", "lost", "closed". */
import { PROTOCOL, isServerMessage } from "./messages.js";

export const BACKOFF = Object.freeze([500, 1000, 2000, 4000, 5000]);
export const RETRY_FOR_MS = 30_000;
const SYNCS = 3, SYNC_GAP_MS = 400;
/* After these the room is done with us, and asking again would not help. */
const FINAL = new Set([1000, 4400, 4403, 4404, 4408, 4409, 4413, 4429]);
const QUIET_MS = 12_000, ANSWER_MS = 6000, LOOK_MS = 3000, OPEN_MS = 8000;

export function netRoom({ code, url, pace, storage = null, Sock = WebSocket }) {
  const key = `gt-play-seat:${code}`, fns = {};
  let ws = null, status = "connecting", wanted = true, tries = 0, down = 0, timer = 0, syncing = 0, token = null, best = null, info = null, st = null, why = "", hear = null, heardAt = 0, askedAt = 0, opening = 0;
  try { token = storage && storage.getItem(key); } catch { /* none kept */ }
  const fire = (name, x) => (fns[name] || []).forEach((fn) => fn(x));
  /* Where a person's look is remembered, asked for as the room is made, so
     it is there before the first message; in a page only, since the rules
     of a room are also run where there is no page. A page has these loaded
     already, for its own pictures. */
  const noting = typeof document === "undefined" ? null : Promise.all([import("../social/name-flags.js"), import("../social/worn.js")]);
  if (noting) noting.catch(() => {});
  const set = (s) => { if (s !== status) { status = s; fire("status", s); } };
  const write = (m) => { if (!ws || ws.readyState !== 1) return false; try { ws.send(JSON.stringify(m)); return true; } catch { return false; } };

  function sync() {
    clearTimeout(syncing);
    let n = 0, was = best;
    best = null;
    const ask = () => { if (n++ < SYNCS && write({ t: "sync", c: Date.now() })) syncing = setTimeout(ask, SYNC_GAP_MS); };
    ask();
    if (!best) best = was && { ...was, rtt: 1e6 };
  }
  function got(m) {
    if (m.t === "sync") {
      const back = Date.now(), rtt = back - m.c;
      if (rtt >= 0 && rtt < 10_000 && (!best || rtt < best.rtt)) best = { rtt, offset: m.s + rtt / 2 - back };
      return;
    }
    if (m.t === "look") {
      /* Remembered where every place reads a person's look (social/worn.js), so whoever draws a seat finds it there. */
      if (noting) noting.then(([flags, worn]) => { flags.noteFlags(m.list); worn.noteWorn(m.list); }).catch(() => { /* the seats show without them */ });
      fire("look", m);
      return;
    }
    if (m.t === "room") {
      const first = !info || status !== "open";
      info = m; token = m.you.token; tries = 0; down = 0;
      try { if (storage) storage.setItem(key, token); } catch { /* kept in memory */ }
      set("open");
      if (first) sync();
    } else if (m.t === "st") {
      if (st && m.r === st.r && m.s.v < st.s.v) return;
      st = m;
      if (hear && info && m.r === hear.round) hear.fn(m.s);
    } else if (m.t === "did") {
      if (hear && hear.did && info && m.r === hear.round) hear.did(m.n, m.at, m.d);
    } else if (m.t === "err") why = m.code;
    fire(m.t, m);
  }
  /* In mid-round only: a room that waits says nothing, and may sleep. */
  const looking = setInterval(() => {
    if (!wanted) { clearInterval(looking); return; }
    if (status !== "open" || !ws || !info || info.state !== "play" || Date.now() - heardAt < QUIET_MS) { askedAt = 0; return; }
    if (!askedAt) { askedAt = Date.now(); write({ t: "sync", c: askedAt }); return; }
    if (Date.now() - askedAt < ANSWER_MS) return;
    drop();
  }, LOOK_MS);
  function drop() {
    const s = ws;
    ws = null; askedAt = 0; clearTimeout(syncing);
    try { s.close(1000); } catch { /* gone */ }
    again();
  }
  function open() {
    if (!wanted) return;
    let s;
    try { s = new Sock(url); } catch { return again(); }
    ws = s;
    /* Opened or not, a room that has not answered by then will not. */
    clearTimeout(opening);
    opening = setTimeout(() => { if (ws === s && status !== "open") drop(); }, OPEN_MS);
    s.onopen = () => { if (ws === s) write({ t: "hello", v: PROTOCOL, seat: token, pace }); };
    s.onmessage = (e) => {
      if (ws !== s || typeof e.data !== "string") return;
      heardAt = Date.now(); askedAt = 0;
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (isServerMessage(m)) got(m);
    };
    s.onclose = (e) => {
      if (ws !== s) return;
      ws = null; clearTimeout(syncing);
      if (!wanted || FINAL.has(e.code)) { wanted = false; set("closed"); } else again();
    };
  }
  function again() {
    if (!down) down = Date.now();
    if ((!info && tries >= 2) || Date.now() - down > RETRY_FOR_MS) { wanted = false; set("lost"); return; }
    set(info ? "reconnecting" : "connecting");
    timer = setTimeout(open, BACKOFF[Math.min(tries++, BACKOFF.length - 1)]);
  }
  const now = () => Date.now() + (best ? best.offset : 0);
  open();
  return {
    code, now,
    on(name, fn) { (fns[name] = fns[name] || []).push(fn); return this; },
    get status() { return status; }, get info() { return info; }, get seat() { return token; }, get why() { return why; }, get state() { return st && info && st.r === info.round ? st.s : null; },
    send: write,
    round() {
      const r = info.round;
      return {
        seed: info.seed, order: info.order, start: info.at, n: info.you.n, now,
        /* `did(n, at, d)`, when given, hears what each seat did, in the room's order. */
        begin(fn, did = null) { hear = { fn, did, round: r }; if (st && st.r === r) fn(st.s); },
        send: write,
        leave() { hear = null; },
      };
    },
    leave() {
      write({ t: "leave" });
      wanted = false; clearTimeout(timer); clearTimeout(syncing); clearTimeout(opening); clearInterval(looking);
      try { if (storage) storage.removeItem(key); } catch { /* none kept */ }
      if (ws) { const s = ws; ws = null; try { s.close(1000); } catch { /* gone */ } }
      set("closed");
    },
  };
}
