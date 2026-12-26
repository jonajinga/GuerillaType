/* The messages of a game room (plans/games.md, section 7): what a
   browser may send, and what the room answers. Shared, unchanged, by the
   account service (workers/api/src/play) and the page, as live/messages.js
   is for the races. Pure: no page, no network.

   Every message is JSON with a `t` and only the keys listed. Another key,
   a wrong type or a number out of range is refused, so no message has a
   field a person can write in: a phrase is a number in SAYS, and the one
   string a browser sends is the seat's token, which the room made. */
import { PACE } from "../games/pace.js";

export const PROTOCOL = 1;
export const MAX_SEATS = 8;
/* A game: the sizes it is played at, its seats and their sides. A game
   whose round is long also says `counts`: how many rounds one of its own
   is counted as against the day (workers/api/src/play/limits.ts). */
export const GAMES = Object.freeze({
  raid: { sizes: [2, 3, 4], seats: (size) => size, side: () => 0 },
  tug: { sizes: [1, 2, 3, 4], seats: (size) => size * 2, side: (n, size) => (n < size ? 0 : 1) },
  /* Keep the Fire, one fire side by side: a night is over four minutes, so it counts as two. */
  fire: { sizes: [2, 3, 4], seats: (size) => size, side: () => 0, counts: 2 },
});
/* What a person can say in a room, by its place here. The order never
   changes once released; a new one goes at the end. */
export const SAYS = Object.freeze([
  "Ready when you are.", "Good luck.", "Well hit.", "Guard.", "I am down.", "In step.", "That was close.", "Good game.", "Again?", "Thank you.",
  "Help in the ring.", "Use the flare.",
]);
export const ERR_CODES = Object.freeze(["bad_message", "too_big", "rate", "too_many_bad", "not_open", "full", "closed", "taken_over", "lobby_timeout", "busy", "not_maker", "no_seat", "spent", "broke"]);
/* The day's rounds are used up, by the service's own count or by all it may
   do in a day (workers/api/src/play/limits.ts). Playing alone needs no room. */
export const NO_MORE = "There are no more rounds with friends today. Try again tomorrow. You can still play alone.";

const TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;
const int = (lo, hi) => (v) => Number.isInteger(v) && v >= lo && v <= hi;
const num = (lo, hi) => (v) => typeof v === "number" && v >= lo && v <= hi;
const bool = (v) => v === true || v === false;
const text = (n) => (v) => typeof v === "string" && v.length <= n;

const CLIENT = {
  hello: { v: (v) => v === PROTOCOL, seat: (v) => v === null || (typeof v === "string" && TOKEN_RE.test(v)), pace: int(PACE.min, PACE.max) },
  sync: { c: num(0, 1e15) },
  ready: { on: bool },
  pace: { p: int(PACE.min, PACE.max) },
  move: { n: int(0, MAX_SEATS - 1) },
  start: {},
  say: { k: int(0, SAYS.length - 1) },
  away: { on: bool },
  leave: {},
  /* Boss raid: damage gathered, safe from a strike, a pause the Slow Key
     punished, and a rally. */
  hit: { b: int(0, 9), p: num(0, 1e5), h: int(0, 500) },
  safe: { b: int(0, 9), n: int(0, 500), c: bool },
  paused: { b: int(0, 9) },
  rally: { b: int(0, 9), w: int(0, MAX_SEATS - 1) },
  /* Tug of War: one heave. */
  heave: { p: int(0, 9), h: int(0, 60), g: int(0, 2), k: int(0, 255), w: int(0, 1e6), ms: int(0, 1e6) },
  /* Keep the Fire: a creature's word begun, one typed to its end, and the
     flare. `i` is the creature's place in the night as it was laid out. */
  mine: { i: int(0, 4095) },
  word: { i: int(0, 4095) },
  flare: {},
  /* A card of the rest between waves, by its place among the three: begun, and taken. */
  pick: { c: int(0, 2) },
  card: { c: int(0, 2) },
};
/* The ones that play, and the game each belongs to. */
export const PLAYS = Object.freeze({ hit: "raid", safe: "raid", paused: "raid", rally: "raid", heave: "tug", mine: "fire", word: "fire", flare: "fire", pick: "fire", card: "fire" });

const seatRow = (v) => exact(v, {
  n: int(0, MAX_SEATS - 1), handle: text(40), pic: (x) => x === null || text(80)(x), rank: (x) => x === null || int(0, 99)(x),
  guest: bool, ready: bool, here: bool, away: bool, pace: int(PACE.min, PACE.max),
});
/* How a seat's person looks (workers/api/src/play/seats.ts, looks): a
   message of its own before the room, so the seat's row keeps its shape. A
   row names the person and their picture, and may add what the picture
   wears, a flag, and a body. */
const LOOK = {
  worn: (x) => Array.isArray(x) && x.length <= 24 && x.every((id) => typeof id === "string" && /^[a-z0-9-]{1,64}$/.test(id)),
  flagCc: (x) => typeof x === "string" && /^[a-z]{2}$/.test(x),
  body: (x) => typeof x === "string" && /^b[1-9]:[a-z0-9:-]{5,61}$/.test(x),
};
const lookRow = (v) => !!v && typeof v === "object" && !Array.isArray(v) && text(40)(v.handle) && (v.pic === null || text(80)(v.pic))
  && Object.keys(v).every((k) => k === "handle" || k === "pic" || (Object.hasOwn(LOOK, k) && LOOK[k](v[k])));
const SERVER = {
  look: { list: (v) => Array.isArray(v) && v.length <= MAX_SEATS && v.every(lookRow) },
  room: {
    game: (v) => Object.hasOwn(GAMES, v), size: int(1, 4), state: (v) => ["lobby", "play", "finished"].includes(v), maker: int(-1, MAX_SEATS - 1),
    you: (v) => exact(v, { n: int(0, MAX_SEATS - 1), token: (x) => typeof x === "string" && TOKEN_RE.test(x) }),
    seats: (v) => Array.isArray(v) && v.length <= MAX_SEATS && v.every(seatRow),
    round: int(0, 1e6), seed: int(0, 4294967295), at: num(0, 1e15),
    order: (v) => Array.isArray(v) && v.length <= 9 && v.every(int(0, 9)),
  },
  sync: { c: num(0, 1e15), s: num(0, 1e15) },
  /* The game's own state, whole (raidState, tugState). */
  st: { r: int(0, 1e6), s: (v) => !!v && typeof v === "object" && Number.isInteger(v.v) && Array.isArray(v.seats) && v.seats.length <= MAX_SEATS },
  say: { n: int(0, MAX_SEATS - 1), k: int(0, SAYS.length - 1) },
  /* What a seat did, as the room took it and at the room's time, sent to
     every seat, its own too: for a game whose seats must apply each
     other's keys in one order (acts.js, an `act` that answers with what
     to tell). */
  did: { r: int(0, 1e6), n: int(0, MAX_SEATS - 1), at: num(0, 1e15), d: (v) => flat(v) },
  /* Who typed each seat, once a round is over (T1): a number of TYPED
     (end-card.js) for each seat. */
  marks: { r: int(0, 1e6), m: (v) => Array.isArray(v) && v.length <= MAX_SEATS && v.every(int(0, 3)) },
  err: { code: (v) => ERR_CODES.includes(v) },
};

/* A small object of plain values: no object inside it, and no long text. */
function flat(v) {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const keys = Object.keys(v);
  return keys.length <= 8 && keys.every((k) => k.length <= 8 && (typeof v[k] === "number" ? Number.isFinite(v[k]) : typeof v[k] === "boolean" || (typeof v[k] === "string" && v[k].length <= 96)));
}
function exact(obj, spec) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;
  const keys = Object.keys(obj);
  return keys.length === Object.keys(spec).length && keys.every((k) => Object.hasOwn(spec, k) && spec[k](obj[k]));
}
function fits(table, msg) {
  if (!msg || typeof msg !== "object" || typeof msg.t !== "string" || !Object.hasOwn(table, msg.t)) return false;
  const { t, ...rest } = msg;
  return exact(rest, table[t]);
}
export const isClientMessage = (msg) => fits(CLIENT, msg);
export const isServerMessage = (msg) => fits(SERVER, msg);
/* A browser's message, as text: { ok, msg } or { ok: false, why }. */
export function parseClient(raw, max = 256) {
  if (new TextEncoder().encode(raw).length > max) return { ok: false, why: "too_big" };
  let msg;
  try { msg = JSON.parse(raw); } catch { return { ok: false, why: "bad_message" }; }
  return isClientMessage(msg) ? { ok: true, msg } : { ok: false, why: "bad_message" };
}
export const CLIENT_TYPES = Object.freeze(Object.keys(CLIENT));
export const SERVER_TYPES = Object.freeze(Object.keys(SERVER));
