/* One person's seat in a Boss raid: between their own battle
   (games/boss.js, which draws it) and the room, which decides.

   The person's keys are drawn at once and never wait. What they do goes
   to the room in small messages: damage gathered for most of a second,
   a guard, a counter, a pause or a rally at once. What the room says
   comes back as one whole state, and the seat is set right by it: the
   boss's health, who is down, and when a boss falls.

   Times. The room's clock is `now()`. A fight's start and every strike
   are worked out from what everyone was told, so no message says "now",
   and a slow connection moves nothing. */
import { ARRIVE_MS, FALL_MS, HEARTS } from "../games/boss-rules.js";
import { strikeAt, RALLY } from "../games/raid-rules.js";

const GATHER_MS = 900;
/* A fallen friend is offered after this, so nobody types a rally the
   room would refuse. */
const OFFER_MS = 1200;

export function raidSeat({ n, seed, order, now, send, who, tell = () => {} }) {
  let st = null, points = 0, heals = 0, sentAt = 0, typed = 0, dirty = false, downAt = {};
  let shownDown = false, sentFor = -1;
  const mine = () => st && st.seats[n];
  const flush = () => {
    if (!points && !heals) return;
    send({ t: "hit", b: st ? st.at : 0, p: Math.round(points * 10) / 10, h: heals });
    points = 0; heals = 0; sentAt = now();
  };
  const fallen = () => {
    if (!st || !st.rallies || !mine() || mine()[0] <= 0 || st.phase !== "fight") return -1;
    return st.seats.findIndex((x, i) => i !== n && x[0] <= 0 && now() - (downAt[i] || 0) > OFFER_MS);
  };
  const seat = {
    order,
    raid: { strikes: (boss, i) => strikeAt(seed, boss, i) },
    get state() { return st; },
    /* From the room. */
    hear(next, battle, round) {
      const was = st;
      if (was && next.v < was.v) return;
      st = next;
      next.seats.forEach((x, i) => { if (x[0] <= 0 && !(was && was.seats[i][0] <= 0)) downAt[i] = now(); });
      if (!battle) return;
      const s = battle.s;
      /* Late to the raid, or back after a long silence. */
      if (!next.over && (next.at > s.at + 1 || (!was && (next.at || next.strike)))) battle.come(next.at, next.strike, next.seats[n][0]);
      if (s.phase === "fight" && next.at === s.at) {
        if (next.phase === "fall" || next.over === "won") { points = 0; heals = 0; battle.fall(); }
        else battle.health(Math.max(0, next.hp - points), next.max);
        if (next.stagger > now() && !(was && was.stagger === next.stagger)) { battle.stagger(); s.stagger = next.stagger - now(); }
      }
      /* Hearts: a strike is shown as it lands and settled a moment later.
         Until the room has settled as many as this seat has seen, the
         seat's own count stands. */
      const h = next.seats[n][0];
      if (next.at === s.at && next.strike >= s.strikeNo && h !== s.hearts) battle.hearts(h);
      if (h > 0 && s.hearts <= 0 && was && was.seats[n][0] <= 0) battle.hearts(h);
      const down = s.hearts <= 0 && !next.over;
      if (down !== shownDown && round) { shownDown = down; round.tell("down", { up: !down }); tell(down ? "down" : "back"); }
      if (next.over && round && !seat.ended) { seat.ended = true; round.tell("over", { won: next.over === "won" }); }
      dirty = true;
    },
    ended: false,
    /* From the battle. */
    on(name, d, battle) {
      const s = battle.s;
      if (name === "hit") {
        points += d.points;
        if (d.counter) { flush(); send({ t: "safe", b: s.at, n: s.strikeNo, c: true }); sentFor = s.strikeNo; }
      } else if (name === "guard") { flush(); send({ t: "safe", b: s.at, n: s.strikeNo, c: false }); sentFor = s.strikeNo; }
      else if (name === "heal") heals++;
      else if (name === "strike" && d.why === "pause") send({ t: "paused", b: s.at });
      else if (name === "arrive") { typed = 0; sentFor = -1; }
    },
    /* Before each step: this seat's clocks are the room's. */
    before(battle) {
      if (!st) return;
      const s = battle.s, t = now();
      if (s.phase === "arrive" && st.at === s.at) s.left = Math.max(1, st.since + ARRIVE_MS - t);
      if (s.phase === "fight" && st.at === s.at) {
        const clock = t - st.since - ARRIVE_MS;
        if (st.phase !== "fall" && Math.abs(clock - s.clock) > 40) s.clock = Math.max(0, clock);
      }
      if (s.phase === "fall") {
        /* The next boss walks in for everyone at once. */
        const next = st.at > s.at || (st.phase === "fall" && st.at === s.at && t >= st.since + FALL_MS && s.at < order.length - 1);
        if (next) battle.next();
      }
      if (st.at > s.at && s.phase === "fight") battle.fall();
      if (t - sentAt >= GATHER_MS) flush();
      if (typed && fallen() < 0) { typed = 0; dirty = true; }
      const f = fallen();
      if (f !== seat.lastFallen) { seat.lastFallen = f; dirty = true; if (f >= 0) tell("fallen", who(f)); }
    },
    lastFallen: -1,
    changed() { const d = dirty; dirty = false; return d; },
    /* The word that brings a friend back, in the guard word's place. */
    rally() { const f = fallen(); return f < 0 ? null : { word: RALLY, typed, who: f }; },
    /* A key for the rally, or null when it is not one. The word in hand
       comes first: only a key it does not ask for can begin a rally. */
    key(ch, battle) {
      const s = battle.s, f = fallen();
      if (f < 0 || s.wind || s.target === "guard") { typed = 0; return null; }
      const wanted = [...s.word][s.typed] || "";
      if (!typed && (ch !== RALLY[0] || wanted.toLowerCase() === ch)) return null;
      if (ch !== RALLY[typed]) return typed ? "bad" : null;
      s.idle = 0; s.right++;
      typed++;
      if (typed < RALLY.length) return "ok";
      typed = 0;
      send({ t: "rally", b: s.at, w: f });
      tell("rallied", who(f));
      return "done";
    },
    /* Backspace in a rally takes back the rally's letter. */
    back(all) { if (!typed) return false; typed = all ? 0 : typed - 1; return true; },
    flush,
    get safeFor() { return sentFor; },
    HEARTS,
  };
  return seat;
}
