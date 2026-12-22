/* Boss raid, as Play together's page holds it (pages/together-page.js). */
import game from "../games/boss.js";
import { bossOrder, HEARTS } from "../games/boss-rules.js";
import { makeRaid, raidState, SEATS } from "../games/raid-rules.js";
import { seeded } from "../games/ciphers-rules.js";
import { localRoom } from "./local-room.js";
import { raidSeat } from "./raid-seat.js";

/* What a message does, to the raid. The service's room uses it too. */
export function act(raid, n, m, t) {
  if (m.t === "hit") return raid.hit(n, { at: m.b, points: m.p, heal: m.h }, t);
  if (m.t === "safe") return raid.safe(n, { at: m.b, n: m.n, counter: m.c }, t);
  if (m.t === "paused") return raid.paused(n, { at: m.b }, t);
  if (m.t === "rally") return raid.rally(n, { who: m.w }, t);
  return false;
}
const nameOf = (n) => (n === 0 ? "You" : `Seat\u00a0${n + 1}`);

export default {
  id: "raid", key: "raid", title: "Boss raid", pace: true, sounds: game.sounds, needed: game.needed,
  rule: "Hit the boss together. Type rally to bring back a friend.",
  sizes: Array.from({ length: SEATS[1] - SEATS[0] + 1 }, (_, i) => ({ v: SEATS[0] + i, label: `${SEATS[0] + i} seats` })),
  seats: (size) => Array.from({ length: size }, (_, n) => ({ n, name: nameOf(n), side: 0 })),
  hud: [["hearts", "Hearts"], ["boss", "Boss"], ["combo", "Combo"], ["rally", "Rallies"]],
  sayStart: "Boss raid. Type words to hit the boss. When it winds up, finish your word or type the guard word.",

  async start({ api, size, pace, wins, say }) {
    let order = null;
    const room = localRoom({
      act, state: raidState,
      make(seed, start) { order = bossOrder(seeded(seed), wins > 0); return makeRaid({ seed, order, start, seats: Array.from({ length: size }, (_, i) => ({ pace, game: i > 0 })) }); },
    });
    const seat = raidSeat({
      n: room.n, seed: room.seed, order, now: room.now, send: room.send, names: Array.from({ length: size }, (_, i) => nameOf(i)),
      tell(what, who) {
        if (what === "down") say("You are down. Wait for someone to bring you back.");
        if (what === "back") say("You are back, with one heart.");
        if (what === "fallen") say(`${who} is down. Type rally to bring them back.`);
        if (what === "rallied") say(`You brought back ${who}.`);
      },
    });
    const round = await game.create(api, "battle", seat);
    return {
      room, round,
      hear(st) { seat.hear(st, round.battle, round); api.hud("rally", st.rallies); },
      snapshot: () => ({ ...round.snapshot(), rally: seat.rally() }),
    };
  },
  /* The strip of seats above the stage: hearts, or Down. */
  party: (st, size) => (st ? st.seats : Array.from({ length: size }, () => [HEARTS])).map((x, n) => ({ n, name: nameOf(n), out: x[0] <= 0, hearts: x[0], text: x[0] <= 0 ? "Down" : "" })),
  result(st, { won, quit }, round) {
    const all = st ? st.seats.reduce((a, x) => a + x[6], 0) || 1 : 1, beaten = round.battle.s.beaten;
    return {
      title: quit ? "You left the raid" : won ? "The raid is won" : "The party is down", big: `${beaten} of 5 bosses`, count: beaten,
      caption: "The party", head: ["Seat", "Damage", "Counters", "Guards", "Rallies"],
      rows: st ? st.seats.map((x, n) => ({ name: nameOf(n), game: n > 0, cells: [`${Math.round((100 * x[6]) / all)}%`, x[2], x[3], x[4]] })) : [],
    };
  },
};
