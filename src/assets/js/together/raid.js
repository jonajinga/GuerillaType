/* Boss raid, as Play together's page holds it (pages/play-together-page.js). */
import game from "../games/boss.js";
import { HEARTS } from "../games/boss-rules.js";
import { SEATS } from "../games/raid-rules.js";
import { raidSeat } from "./raid-seat.js";

export default {
  id: "raid", key: "raid", title: "Boss raid", pace: true, sounds: game.sounds, wordsFrom: "boss",
  /* "rally" is English in every language. */
  needed: "abcdefghijklmnopqrstuvwxyz",
  rule: "Hit the boss together. Type rally to bring back a friend.",
  sizes: Array.from({ length: SEATS[1] - SEATS[0] + 1 }, (_, i) => ({ v: SEATS[0] + i, label: `${SEATS[0] + i} seats` })),
  hud: [["hearts", "Hearts"], ["boss", "Boss"], ["combo", "Combo"], ["rally", "Rallies"]],
  get sayStart() { return `${this.title}. ${game.startSay("battle")}`; },

  /* `room` is a room in this browser or the service's; `who(n)` names a seat. */
  async start({ api, size, room, who, say, seatArt }) {
    const seat = raidSeat({
      n: room.n, seed: room.seed, order: room.order, now: room.now, send: room.send, who,
      tell(what, name) {
        if (what === "down") say("You are down. Wait for someone to bring you back.");
        if (what === "back") say("You are back, with one heart.");
        if (what === "fallen") say(`${name} is down. Type rally to bring them back.`);
        if (what === "rallied") say(`You brought back ${name}.`);
      },
    });
    /* Who stands before the beast: each seat's picture and mark. */
    if (seatArt) seat.party = { me: room.n, seats: Array.from({ length: size }, (_, n) => seatArt(n)) };
    const round = await game.create(api, "battle", seat);
    return {
      round,
      hear(st) { seat.hear(st, round.battle, round); round.room(st); api.hud("rally", st.rallies); },
      snapshot: () => ({ ...round.snapshot(), rally: seat.rally() }),
    };
  },
  /* The strip of seats above the stage: hearts, or Down. */
  party: (st, size, who) => (st ? st.seats : Array.from({ length: size }, () => [HEARTS])).map((x, n) => ({ n, name: who(n), out: x[0] <= 0, hearts: x[0], text: x[0] <= 0 ? "Down" : "" })),
  result(st, { won, quit, who }, round) {
    const all = st ? st.seats.reduce((a, x) => a + x[6], 0) || 1 : 1, beaten = round.battle.s.beaten;
    return {
      title: quit ? "You left the raid" : won ? "The raid is won" : "The party is down", big: `${beaten} of 5 bosses`, count: beaten,
      caption: "The party", head: ["Seat", "Damage", "Counters", "Guards", "Rallies"],
      rows: st ? st.seats.map((x, n) => ({ n, name: who(n), game: !!x[1], cells: [`${Math.round((100 * x[6]) / all)}%`, x[2], x[3], x[4]] })) : [],
    };
  },
};
