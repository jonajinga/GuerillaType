/* The messages of a live race (plans/duels-and-live-races.md, B12).

   Shared, unchanged, by the account service (workers/api, which imports
   this file by relative path, as it does engine/ranked.js) and, from L2,
   the browser's live code. It must stay pure: no DOM, no fetch, no
   Worker-only import.

   Every message is JSON with a `t` and only the keys listed. A message
   with another key, a wrong type or a number out of range is refused, so
   no message has a field a person can write in: a phrase is a number in
   social/phrases.js, never words, and the one other string a browser sends
   is the seat's token, which the room made. Nothing here reads the
   network: a validator takes text or an object and answers. */

import { PHRASES } from "../social/phrases.js";

export const PROTOCOL = 1;

/* B12's two lists, in the plan's order. The gate (scripts/check-live.mjs)
   pins both against the plan. */
export const CLIENT_TYPES = Object.freeze(["hello", "sync", "ready", "start", "p", "done", "say", "mute", "again", "away", "snap", "leave", "watch", "sit"]);
export const SERVER_TYPES = Object.freeze(["room", "sync", "seat", "start", "p", "say", "fin", "result", "again", "watching", "err", "wait", "look", "no"]);

/* Why a socket is about to close, or why a message was refused (B8, B12). */
export const ERR_CODES = Object.freeze([
  "bad_message", "too_big", "rate", "too_many_bad", "version", "not_open", "full", "closed",
  "watching", "not_racing", "taken_over", "lobby_timeout", "not_counted", "blocked", "busy", "not_maker", "too_few",
  "no_watch", "no_seat", "locked", "idle",
]);

export const KINDS = Object.freeze(["duel", "group"]);
export const STATES = Object.freeze(["lobby", "countdown", "racing", "finished"]);
export const RESULT_STATES = Object.freeze(["counted", "not counted", "did not finish"]);

/* The largest numbers a message may carry: a position in characters, a
   time on a person's run clock, a count of mistakes. Wide enough for the
   longest text a race can have; the room checks the rest against the
   race itself. */
export const MAX_SEAT = 7;
export const MAX_CHARS = 20_000;
export const MAX_MS = 3_600_000;
const TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;

const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const isBool = (v) => v === true || v === false;

/* What each key must be. `?` marks a key that may be left out. */
const CLIENT = {
  hello: { v: (v) => v === PROTOCOL, "seat?": (v) => v === null || (typeof v === "string" && TOKEN_RE.test(v)) },
  sync: { c: (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1e15 },
  ready: { on: isBool },
  start: {},
  p: { i: (v) => isInt(v, 0, MAX_CHARS), ms: (v) => isInt(v, 0, MAX_MS), e: (v) => isInt(v, 0, MAX_CHARS) },
  done: { ms: (v) => isInt(v, 0, MAX_MS) },
  say: { k: (v) => isInt(v, 0, PHRASES.length - 1) },
  mute: { n: (v) => isInt(v, 0, MAX_SEAT), on: isBool },
  again: {},
  away: { on: isBool },
  snap: {},
  leave: {},
  /* L5 (watching): the maker's Open to watch switch, and a watcher's ask
     for a free seat. */
  watch: { on: isBool },
  sit: {},
};

const seatRow = (v) => !!v && typeof v === "object" && exact(v, {
  n: (x) => isInt(x, 0, MAX_SEAT), handle: (x) => typeof x === "string" && x.length > 0 && x.length <= 40,
  pic: (x) => x === null || (typeof x === "string" && x.length <= 80), rank: (x) => x === null || isInt(x, 0, 99),
  guest: isBool, ready: isBool, here: isBool, away: isBool,
});
const lookRow = (v) => !!v && typeof v === "object" && exact(v, {
  handle: (x) => typeof x === "string" && x.length > 0 && x.length <= 40, pic: (x) => x === null || (typeof x === "string" && x.length <= 80),
  "worn?": (x) => Array.isArray(x) && x.length <= 24 && x.every((id) => typeof id === "string" && /^[a-z0-9-]{1,64}$/.test(id)),
  "flagCc?": (x) => typeof x === "string" && /^[a-z]{2}$/.test(x),
  /* A person's body, the coat and the rest of their own character
     (og/body-record.js reads it; here only its shape). */
  "body?": (x) => typeof x === "string" && /^b[1-9]:[a-z0-9:-]{5,61}$/.test(x),
});
const resultRow = (v) => !!v && typeof v === "object" && exact(v, {
  n: (x) => isInt(x, 0, MAX_SEAT), place: (x) => isInt(x, 0, MAX_SEAT + 1), wpm: (x) => typeof x === "number" && x >= 0 && x < 1000,
  acc: (x) => typeof x === "number" && x >= 0 && x <= 100, ms: (x) => isInt(x, 0, MAX_MS * 4), state: (x) => RESULT_STATES.includes(x),
});

/* The room to a browser. `seat` carries `n` and any of what changed. */
const SERVER = {
  room: {
    kind: (v) => KINDS.includes(v), state: (v) => STATES.includes(v),
    you: (v) => v === null || (!!v && typeof v === "object" && exact(v, { n: (x) => isInt(x, 0, MAX_SEAT), token: (x) => typeof x === "string" && TOKEN_RE.test(x) })),
    seats: (v) => Array.isArray(v) && v.length <= MAX_SEAT + 1 && v.every(seatRow),
    "maker?": (v) => isInt(v, 0, MAX_SEAT),
    watching: (v) => isInt(v, 0, 1000), board: (v) => typeof v === "string" && v.length <= 40,
    /* L5: whether the race is open to watch; and, for a race already under
       way, the text's seed and the start time on the room's clock, so a
       person who arrives late can draw it (the start message, again). */
    "watch?": isBool, "seed?": (v) => isInt(v, 0, 4294967295), "at?": (v) => typeof v === "number" && Number.isFinite(v),
    /* Race now (release 540): when the room starts by itself, on its clock. */
    "startsAt?": (v) => typeof v === "number" && Number.isFinite(v),
  },
  /* What the pictures of the people named wear, and the flags they fly,
     sent just before the room or the arrival it is about (social/worn.js). */
  look: { list: (v) => Array.isArray(v) && v.length <= MAX_SEAT + 1 && v.every(lookRow) },
  sync: { c: (v) => typeof v === "number" && Number.isFinite(v), s: (v) => typeof v === "number" && Number.isFinite(v) },
  seat: { n: (v) => isInt(v, 0, MAX_SEAT), "join?": seatRow, "ready?": isBool, "here?": isBool, "away?": isBool, "left?": (v) => v === true, "maker?": (v) => v === true },
  start: { board: (v) => typeof v === "string" && v.length <= 40, seed: (v) => isInt(v, 0, 4294967295), at: (v) => typeof v === "number" && Number.isFinite(v) },
  p: { n: (v) => isInt(v, 0, MAX_SEAT), i: (v) => isInt(v, 0, MAX_CHARS), ms: (v) => isInt(v, 0, MAX_MS), e: (v) => isInt(v, 0, MAX_CHARS) },
  say: { n: (v) => isInt(v, 0, MAX_SEAT), k: (v) => isInt(v, 0, PHRASES.length - 1) },
  fin: { n: (v) => isInt(v, 0, MAX_SEAT), ms: (v) => isInt(v, 0, MAX_MS) },
  result: { list: (v) => Array.isArray(v) && v.length <= MAX_SEAT + 1 && v.every(resultRow) },
  again: { n: (v) => isInt(v, 0, MAX_SEAT) },
  watching: { count: (v) => isInt(v, 0, 1000) },
  /* Wait longer (release 552): a Race now's new start, on the room's
     clock, and whether it can be put off again. */
  wait: { startsAt: (v) => typeof v === "number" && Number.isFinite(v), more: isBool },
  err: { code: (v) => ERR_CODES.includes(v) },
  /* The one asked to this race said Not now (Asking): who, and no more. */
  no: { handle: (v) => typeof v === "string" && v.length > 0 && v.length <= 40 },
};

/* Does `obj` hold exactly the keys of `spec` (a `?` key may be missing),
   each passing its test? */
function exact(obj, spec) {
  const keys = Object.keys(obj);
  for (const k of keys) if (!(k in spec) && !((k + "?") in spec)) return false;
  for (const [name, test] of Object.entries(spec)) {
    const optional = name.endsWith("?");
    const key = optional ? name.slice(0, -1) : name;
    if (!(key in obj)) { if (optional) continue; return false; }
    if (!test(obj[key])) return false;
  }
  return true;
}

function shapeOf(table, msg) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) return false;
  if (typeof msg.t !== "string" || !Object.prototype.hasOwnProperty.call(table, msg.t)) return false;
  const { t, ...rest } = msg;
  return exact(rest, table[t]);
}

/* A browser's message, as text: { ok: true, msg } or { ok: false, why }.
   `why` is "too_big" for a frame over `max` bytes, else "bad_message". */
export function parseClient(text, max = 256) {
  if (typeof text !== "string") return { ok: false, why: "bad_message" };
  if (new TextEncoder().encode(text).length > max) return { ok: false, why: "too_big" };
  let msg;
  try { msg = JSON.parse(text); } catch { return { ok: false, why: "bad_message" }; }
  return shapeOf(CLIENT, msg) ? { ok: true, msg } : { ok: false, why: "bad_message" };
}

export const isClientMessage = (msg) => shapeOf(CLIENT, msg);
export const isServerMessage = (msg) => shapeOf(SERVER, msg);

/* The Worker's own check on the way out, in tests and in the gate. */
export const clientShapes = () => Object.fromEntries(Object.entries(CLIENT).map(([t, s]) => [t, Object.keys(s).map((k) => k.replace(/\?$/, ""))]));
export const serverShapes = () => Object.fromEntries(Object.entries(SERVER).map(([t, s]) => [t, Object.keys(s).map((k) => k.replace(/\?$/, ""))]));
