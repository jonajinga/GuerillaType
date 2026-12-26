/* A race with no room (release RR7; plans/race-results.md, section 7):
   Race now for someone who is not signed in, against recordings. It stands
   where the room and its routes stand, so the race page (pages/live-run.js)
   draws the race, its track, its result, the chart and the replay as it
   does any other, and there is one race page to keep right.

   askSolo(wpm, token) asks the service for a text, up to three recordings
     and a signed note, and keeps the answer in this tab for the page that
     types it. A day with very many races answers `challenge`: the Race page
     shows the check and asks again.
   createSolo(api) -> { api, client } for the race page: `api` is the real
     routes with the race's own in place of the room's, and `client` speaks
     as the room's socket does (live/client.js): the room, then the start,
     three seconds on, since nobody is waited for, then the result.

   Nothing is kept anywhere: the run goes to the service once, to be worked
   out, and the replay is played from what this tab holds. */
export const SOLO_HREF = "/practice/?race=now";
const KEY = "tt:solo-race", RACED = "tt:solo-raced";
const COUNT_MS = 3000;
/* A note is good for ten minutes, and a race takes some of them. */
const FRESH_MS = 6 * 60_000;

const get = (k) => { try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch { return null; } };
const put = (k, v) => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

export async function askSolo(wpm, token = "") {
  const { startGuestRace } = await import("../net/live-api.js");
  const raced = Array.isArray(get(RACED)) ? get(RACED) : [];
  const r = await startGuestRace({ wpm, not: raced, token });
  put(RACED, [...raced.filter((k) => k !== r.key), r.key].slice(-12));
  const race = { ...r, at: Date.now() };
  put(KEY, race);
  return race;
}
/* The race waiting in this tab, taken once, or a new one. */
async function takeSolo(wpm) {
  const r = get(KEY);
  put(KEY, null);
  if (r && Array.isArray(r.recs) && Date.now() - r.at < FRESH_MS) return r;
  const fresh = await askSolo(wpm);
  put(KEY, null);
  return fresh;
}

export async function createSolo(api, wpm) {
  const race = await takeSolo(wpm);
  const handlers = new Map();
  const fire = (name, x) => { for (const f of handlers.get(name) || []) f(x); };
  let mine = null, over = false;
  const client = {
    on(name, fn) { if (!handlers.has(name)) handlers.set(name, []); handlers.get(name).push(fn); return client; },
    connect() {
      const seat = { n: 0, handle: "You", pic: null, rank: null, guest: true, ready: true, here: true, away: false };
      setTimeout(() => {
        /* What the recordings' pictures wear, and their flags, as a room
           sends it before anyone is drawn. The answer that held it may
           have come to the Race page, not to this one. */
        fire("look", { t: "look", list: race.recs });
        fire("room", { t: "room", kind: "group", state: "lobby", you: { n: 0, token: "" }, seats: [seat], watching: 0, board: race.board, watch: false, startsAt: Date.now() + COUNT_MS });
        fire("start", { t: "start", board: race.board, seed: race.seed, at: Date.now() + COUNT_MS });
      }, 0);
      return client;
    },
    status: "open", token: "",
    localTime: (t) => t, roomTime: () => Date.now(), syncNow() {},
    leave() { over = true; }, close() { over = true; }, away() {},
    /* There is no one to tell. */
    ready() {}, start() {}, position: () => true, done() {}, say() {}, mute() {}, again() {}, watch() {}, sit() {},
  };
  const soloApi = {
    ...api,
    getLiveFacts: async () => ({ kind: "group", open: true, state: "lobby", seats: 1, cap: 1 + race.recs.length, startsAt: Date.now() + COUNT_MS }),
    getRaceNow: async () => ({ board: race.board, seed: race.seed, recs: race.recs }),
    async sendLiveRun(_code, log) {
      try {
        const out = await api.sendGuestRun(race.note, log);
        mine = { ...out, log };
        setTimeout(() => { if (!over) fire("result", { t: "result", list: [{ n: 0, place: out.place, wpm: out.wpm, acc: out.acc, ms: out.ms, state: "counted" }] }); }, 0);
        return out;
      } catch (e) {
        if (e && e.status === 422) setTimeout(() => { if (!over) fire("result", { t: "result", list: [{ n: 0, place: 1, wpm: 0, acc: 0, ms: 0, state: "not counted" }] }); }, 0);
        throw e;
      }
    },
    /* The replay and the chart, from what this tab holds, placed as the
       finish places them: with one person in it, nobody has a place. */
    async getLiveReplay() {
      if (!mine) throw Object.assign(new Error("There is no replay of this race."), { status: 404 });
      const { placeRace } = await import("../engine/places.js");
      const rows = placeRace([
        { handle: "You", pic: null, rank: null, guest: true, you: true, shown: true, wpm: mine.wpm, acc: mine.acc, ms: mine.ms, log: mine.log, counted: true },
        ...race.recs.map((r) => ({ handle: r.handle || "A racer", pic: r.handle ? r.pic : null, rank: null, guest: false, you: false, shown: true, rec: true, wpm: r.wpm, acc: r.acc, ms: r.ms, log: r.log, counted: true })),
      ]);
      return { round: 1, rounds: [{ round: 1 }], kind: "group", board: race.board, seed: race.seed, endedAt: new Date().toISOString(), racers: rows };
    },
  };
  return { api: soloApi, client };
}
