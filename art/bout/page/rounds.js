/* The rounds of the trial. Each runs the game as it is today, its own module
   and its own rules, on the small stage beside; the new stage hears the same
   round. So the two show one game, and nothing about the play is changed.

   The two shared games are played in a room in this browser, with the seats
   the game itself plays, as Play together does; the messages are the
   service's own (together/acts.js). */
import boss from "../../../src/assets/js/games/boss.js";
import tug from "../../../src/assets/js/together/tug.js";
import { raidSeat } from "../../../src/assets/js/together/raid-seat.js";
import { ACTS } from "../../../src/assets/js/together/acts.js";
import { GAMES } from "../../../src/assets/js/together/messages.js";
import { HEARTS } from "../../../src/assets/js/games/boss-rules.js";
import { lineAt, BEAT_MS, WARM, LINE } from "../../../src/assets/js/games/tug-rules.js";

/* A room in this browser, as together/local-room.js makes one, but for one
   boss, and open to the trial's buttons. */
export function room({ game, size, pace, order = [], leadMs = 2600, seed = Math.floor(Math.random() * 2 ** 32) }) {
  const { make, state, act } = ACTS[game], { seats, side } = GAMES[game];
  let base = performance.now(), run = 0, still = false; const now = () => { const p = performance.now(); if (!still) run += p - base; base = p; return run; };
  const start = now() + leadMs, rules = make({ seed, start, order, seats: Array.from({ length: seats(size) }, (_, n) => ({ side: side(n, size), pace, game: n > 0 })) });
  let hear = () => {}, told = -1, timer = 0; const say = () => { if (rules.s.version !== told) { told = rules.s.version; hear(state(rules)); } }, tick = () => { rules.to(now()); say(); if (!rules.s.over) timer = setTimeout(tick, 60); };
  return { seed, start, order, now, n: 0, rules, begin(fn) { hear = fn; told = -1; tick(); }, send(m) { if (rules.s.over) return false; const took = act(rules, 0, m, now()); say(); return took; }, leave() { clearTimeout(timer); hear = () => {}; }, hold(v) { now(); still = v; } };
}

const count = (w) => [...w].length;
/* What a boss round tells the new stage and its sound, for the player's own seat. */
function tellBoss({ stage: S, sound, end, raid }) {
  let over = false, since = 0, due = 0;
  S.onLand = (s) => { if (s.eaten) return; if (!s.last) { sound().hit(0.2, false); return; } if (s.p.i !== 0 && raid) sound().hit(0.1); else { sound().hit(s.big); if (s.counter) sound().counter(); sound().hurt(s.big); } };
  S.onBreak = () => sound().broke();
  return {
    done: () => over, since: () => since, finish(won) { if (over) return; over = true; end(won); },
    on(name, d, battle) {
      const s = battle.s; if (over) return;
      if (name === "arrive") { since = s.t; if (!raid && d.boss) { S.show(d.boss.id).then(() => { if (over) return; S.arrive(); sound(d.boss.id).arrive(); }); } else { S.arrive(); sound().arrive(); } }
      if (name === "wind") { due = s.t + d.ms + 700; S.wind(); sound().wind(d.ms / 1000); }
      if (name === "guard") { S.guard(0); sound().guard(); if (!raid) sound().roar(); }
      if (name === "hit") { const hp = Math.max(0, s.hp / s.hpMax); S.hit(0, { text: [...s.word], combo: d.combo, counter: d.counter, hp }); sound().word(count(s.word), d.combo); }
      if (name === "heal") { S.heal(); sound().heal(); }
      if (name === "bite") { const text = [...s.word].slice(0, s.typed + (d.eats ? 2 : 0)); if (d.eats) S.bite(0, text.join(""), 2); else S.snap(); if (d.eats || s.typed) sound().bite(d.eats); }
      if (name === "strike") { if (!raid) { S.strike(0); sound().roar(); } setTimeout(() => sound().heart(), 160); }
      if (name === "beaten") { S.settle(0); S.beaten(); sound().fall(); if (d.last || raid) { over = true; end(true); } else S.ready(battle.next()); }
      if (name === "over" && !d.won) { over = true; end(false); }
    },
    frame(battle) {
      const s = battle.s, hp = s.hp / s.hpMax, T = battle.times, id = battle.boss().id; if (over || !S.beast) return {};
      if (s.phase === "fight") { S.typed(0, s.word ? [...s.word].slice(0, s.typed).join("") : "", s.combo); if (s.guard) S.guarding(0, s.guarded / count(s.guard)); /* In a raid the strike falls on the others though you have guarded, so it stays wound up until then. */ if (!s.wind && !s.stagger && ["wind", "dazed"].includes(S.beast.pose) && !(raid && S.beast.pose === "wind" && s.t < due)) S.rest(); }
      const angry = Math.min(1, (1 - hp) * 1.15); sound().anger(angry);
      return { windAt: s.wind ? Math.min(1, s.winding / s.windMs) : 0, bite: id === "back" ? Math.min(1, s.bite / T.bite) : 0, idle: id === "slow" && s.phase === "fight" ? Math.min(1, s.idle / T.patience) : 0, clock: s.phase === "fight" ? Math.min(1, s.clock / s.span) : 0, angry };
    },
  };
}

const IDS = ["typo", "slow", "shift", "back", "dead"];
export async function soloRound({ api, stage, sound, end, from = 0 }) {
  const order = [0, 1, 2, 3, 4].slice(from); let tell = null; const seat = { order, raid: null, on: (n, d, b) => tell && tell.on(n, d, b), before() {}, changed: () => false, rally: () => null, key: () => null };
  const round = await boss.create(api, "battle", seat); tell = tellBoss({ stage, sound, end }); round.battle.next = () => IDS[order[round.battle.s.at + 1]]; tell.on("arrive", { boss: round.battle.boss() }, round.battle); const s = round.battle.s;
  return {
    round, kind: "boss", start() { round.start(); }, frame(dt) { round.frame(dt); return tell.frame(round.battle); }, combo: () => s.combo,
    hud: () => ({ name: round.battle.boss().name, hp: tell.done() && s.phase === "fall" ? 0 : s.hp / s.hpMax, hearts: s.hearts, most: HEARTS, rule: s.t - tell.since() < 5200 ? round.battle.boss().rule : "" }),
    /* What a typist would press next, for "Watch it played". */
    want: () => (s.phase !== "fight" ? null : s.wind && s.target === "guard" ? [...s.guard][s.guarded] : s.wind && s.guard && count(s.word) - s.typed > 4 && !s.typed ? [...s.guard][0] : [...s.word][s.typed]),
    near(won) { if (won) { s.hp = s.hpMax * 0.2; stage.taken(0.2); } else { s.hearts = 1; s.hp = s.hpMax * 0.45; stage.taken(0.45); s.clock = Math.max(0, s.quiet - 1500); } },
    stop() { round.destroy(); }, facts: () => [["Bosses beaten", s.beaten], ["Counters", s.counters], ["Guards", s.guards], ["Hearts left", Math.max(0, s.hearts)]],
  };
}

export async function raidRound({ api, stage: S, sound, end, pace, from = 2, size = 4 }) {
  const r = room({ game: "raid", size, pace, order: [from, from === 4 ? 3 : 4] }); let tell = null, was = null, strikes = 0, busy = Array(size).fill(0);
  const seat = raidSeat({ n: 0, seed: r.seed, order: r.order, now: r.now, send: r.send, who: (n) => (n ? `Seat ${n + 1}` : "You") }), own = seat.on; let mineHurt = false;
  seat.on = (name, d, b) => { own(name, d, b); if (name === "strike") mineHurt = true; if (tell && name !== "beaten") tell.on(name, d, b); };
  const round = await boss.create(api, "battle", seat); tell = tellBoss({ stage: S, sound, end, raid: true }); tell.on("arrive", {}, round.battle); const s = round.battle.s;
  function hear(st) {
    if (tell.done()) return; seat.hear(st, round.battle, round);
    if (was && st.at === 0) st.seats.forEach((x, i) => {
      const y = was.seats[i], hit = x[6] - y[6];
      /* All the room says of the others is how much harm they did: so many
         keys, in their own color, with nothing on them. */
      if (i && hit > 0) { busy[i] = hit; S.hit(i, { text: Array(Math.max(1, Math.min(4, Math.round(hit / 2.5)))).fill(" "), combo: x[2] > y[2] ? 9 : Math.min(9, hit), counter: x[2] > y[2], hp: st.hp / st.max }); }
      if (i && x[0] < y[0]) { S.hurt(i); sound().heart(); } if (x[0] <= 0 && y[0] > 0) { S.down(i); sound().down(); } if (x[0] > 0 && y[0] <= 0) { S.back(i); sound().rally(); }
    });
    was = st; if (!tell.done() && (st.phase === "fall" || st.at > 0)) { S.settle(0); S.beaten(); sound().fall(); r.leave(); tell.finish(true); } else if (st.over === "lost") { r.leave(); tell.finish(false); }
  }
  return {
    round, kind: "raid", room: r, start() { round.start(); r.begin(hear); }, combo: () => s.combo,
    frame(dt) { round.frame(dt); if (s.strikeNo > strikes && !tell.done()) { strikes = s.strikeNo; S.slam(mineHurt ? [0] : []); sound().roar(); setTimeout(() => sound().slam(), 150); mineHurt = false; } return tell.frame(round.battle); },
    hud: () => ({ name: round.battle.boss().name, hp: tell.done() && was && was.phase === "fall" ? 0 : s.hp / s.hpMax, seats: (was ? was.seats : Array.from({ length: size }, () => [HEARTS])).map((x, i) => ({ name: i ? `Seat ${i + 1}` : "You", hearts: i ? x[0] : s.hearts })), rule: r.now() - r.start < 5200 ? round.battle.boss().rule : "" }),
    want: () => { const f = s.wind ? null : seat.rally(); if (s.phase !== "fight" || s.hearts <= 0) return null; if (f && (f.typed || !s.typed)) return f.word[f.typed]; return s.wind && s.target === "guard" ? [...s.guard][s.guarded] : s.wind && s.guard && count(s.word) - s.typed > 4 && !s.typed ? [...s.guard][0] : [...s.word][s.typed]; },
    near(won) { const q = r.rules.s, t = Math.max(r.now(), r.rules.fightFrom()) + 1; r.rules.to(t); S.taken(won ? 0.16 : 0.4); if (won) q.hp = q.hpMax * 0.16; else { q.hp = q.hpMax * 0.4; q.rallies = 0; q.seats.forEach((x, i) => { x.hearts = i ? 0 : 1; x.down = i ? t : 0; }); } q.version++; },
    stop() { r.leave(); round.destroy(); }, facts: () => (was && was.seats.some((x) => x[6] > 0) ? was.seats.map((x, i) => [i ? `Seat ${i + 1}` : "You", `${Math.round((100 * x[6]) / Math.max(1, was.seats.reduce((a, y) => a + y[6], 0)))}%`]) : []),
  };
}

export async function tugRound({ api, stage: S, sound, end, pace, size = 3, say }) {
  const r = room({ game: "tug", size, pace, leadMs: 1800 }); let st = null, was = null, over = false, drummed = 0, done = 0;
  const wrapped = { ...r, send(m) { if (m.t === "heave") { S.mine(m.g); if (m.g) { sound().dig(m.g); sound().word(m.k, done); done = Math.min(10, done + 1); } else { sound().slip(); done = 0; } } r.send(m); } };
  const live = await tug.start({ api, size, room: wrapped, say }), round = live.round;
  S.onSplash = () => sound().splash(); 
  function hear(raw) {
    if (over) return; live.hear(raw); st = raw; const h = Math.max(0, raw.heave - (raw.pull === 0 ? WARM : 0));
    if (was && raw.last && raw.count !== was.count) { S.heave({ got: raw.last.got, step: raw.last.step, rope: raw.rope, line: lineAt(h) }); sound().heave(raw.last.got.filter(Boolean).length, raw.last.step[0]); if (Math.abs(raw.rope) > 1.5) sound().creak(Math.abs(raw.rope) / LINE); if (raw.last.step[0]) sound().step(); }
    if (was && was.phase === "pull" && raw.phase !== "pull") { S.over(raw.took, raw.won.slice()); sound().pull(raw.took === 0); }
    if (was && raw.pull !== was.pull) { S.next(); S.set({ won: raw.won.slice(), rope: raw.rope }); drummed = 0; }
    was = raw; if (raw.over) { over = true; r.leave(); setTimeout(() => end(raw.over === "left"), 400); }
  }
  return {
    round, kind: "tug", room: r, start() { round.start(); r.begin(hear); S.next(); }, combo: () => done,
    frame(dt) { round.frame(dt); if (st && st.phase === "pull" && !over) { const beat = Math.floor((r.now() - st.from) / BEAT_MS); if (beat !== drummed) { drummed = beat; if (beat > 0) { S.beat(); sound().drum(); } } const q = round.snapshot ? null : live.snapshot(); if (q && q.pair) S.grip(q.mine ? q.typed / count(q.pair[q.mine - 1]) : 0); else S.grip(0); } return {}; },
    hud: () => ({ sides: st ? st.won : [0, 0], rule: r.now() - r.start < 4200 ? "Land a word before each beat." : "" }),
    /* The long word when there is time for it, as a person learns to see. */
    want: () => { const q = live.snapshot(); if (!q.pair) return null; const long = q.mine ? q.mine === 2 : count(q.pair[1]) * (q.measure.key || 330) * 1.15 < q.left; return [...q.pair[long ? 1 : 0]][q.typed]; },
    near(won) { const q = r.rules.s; q.pull = 1; q.heave = 0; q.from = r.now() + 300; q.won = won ? [1, 0] : [0, 1]; q.rope = won ? 4.9 : -4.9; q.seats.forEach((x) => x.got.clear()); q.version++; },
    stop() { r.leave(); round.destroy(); }, facts: () => (st ? [["Pulls", `${st.won[0]} to ${st.won[1]}`], ["Long words", st.seats[0][3]], ["In step", st.seats[0][6]]] : []),
  };
}
