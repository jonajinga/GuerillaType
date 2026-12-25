/* Keep the Fire's rules (games/fire.js; plans/games.md, section 6), kept
   apart from the drawing so that the page plays them and the balance
   gate plays them in Node.

   A campfire burns in the middle of a dark wood. Creatures come out of
   the dark from every side, each with a word; typing the word throws a
   spark that scatters it. One that reaches the fire takes a log, a boar
   two and the Elder three. Five logs, and with none the fire is out.
   Between waves three cards are offered, and typing a card's word takes
   it. The last wave ends with an Elder, and then it is dawn.

   A night never changes with how it is going (decision 5): how fast and
   how many follow the pace and the wave, both known at the start.

   A creature's place is an angle and how far out it is: 1 at the edge
   of the dark, 0 at the fire. Time is the round's own, in seconds.
   Nothing here touches a page, and every draw comes from `rand`. */

import { clampPace, paceWeight } from "./pace.js";
import { mulberry32 } from "../util/rng.js";

export const LOGS = 5, MOST_LOGS = 7;
export const KINDS = Object.freeze({
  moth: { letters: [2, 4], cross: 9.5, takes: 1 },
  beetle: { letters: [5, 7], cross: 13.5, takes: 1 },
  boar: { letters: [8, 10], cross: 19, takes: 2 },
  gnats: { letters: [1, 1], cross: 15, takes: 1 },
  elder: { letters: [12, 24], cross: 25, takes: 3 },
});
/* A wave's level sets its creatures and its speed. The last wave of a
   night, and the middle one of a long night, bring an Elder. */
export const NIGHTS = Object.freeze({
  short: { levels: [1, 2.5, 4, 5.5, 7], elders: [5] },
  long: { levels: [1, 2, 3, 4, 5, 6, 7, 8], elders: [4, 8] },
});
/* Four more creatures, which come only in a night that has a plan
   (Tonight and The watch): a fox is quick with a middling word, a toad
   slow with a short one, a hedgehog slow with a long one, and a wolf
   takes two logs. `cost` is what one costs a wave, in letters. */
export const MORE = Object.freeze({
  fox: { letters: [4, 6], cross: 10.5, takes: 1, cost: 6.6 },
  toad: { letters: [3, 5], cross: 16, takes: 1, cost: 5.6 },
  hedgehog: { letters: [6, 8], cross: 17.5, takes: 1, cost: 8.6 },
  wolf: { letters: [7, 9], cross: 15.5, takes: 2, cost: 10.2 },
});
export const kindOf = (k) => KINDS[k] || MORE[k];
export const WAVE_S = 40;            // creatures come for this long; the wave ends when the last has gone
const LIGHT = 0.45, IN_LIGHT = 0.75; // the ring, and how a creature slows in it
const FLARE = "flare", FLARE_REACH = 0.12;
const THROWN_BACK = 0.3;             // what is in the light when a log is lost
const GNAT_LETTERS = "aeiosdhjklnrtuwcgmpbvy";

/* The cards. `most` is how often one can be taken in a night; `calm`
   marks those that still do something one at a time. */
export const CARDS = Object.freeze({
  wider: { most: 3, calm: true, does: () => "A larger ring, and what enters it stops for a moment." },
  kindle: { most: 9, calm: true, does: () => "Two more logs, up to seven." },
  ember: { most: 3, calm: true, does: (n) => `Every ${["sixth", "fifth", "fourth"][n]} word throws a second spark.` },
  steady: { most: 3, does: () => "Creatures in the light are slower still." },
  focus: { most: 1, does: () => "The creature you are typing stands still." },
  sweep: { most: 2, does: (n) => `A word of ${7 - n} letters or more clears the gnats.` },
  split: { most: 2, does: (n) => `A clean word of ${6 - n} letters or more scatters the nearest moth too.` },
  bank: { most: 1, does: () => "A log now, and one after each wave that costs you none." },
  flare: { most: 9, calm: true, does: () => "One more flare." },
  dare: { most: 1, does: () => "The next wave is quicker, and worth double." },
});

/* How long a creature takes to cross, beside its kind's own time, by
   pace: measured with the scripted typist of scripts/check-keep-the-
   fire.mjs so that a typist at the pace sees dawn in a little over half
   of nights. Between two paces it follows the line between them on a
   scale of doublings. More is easier. */
export const PACES = Object.freeze([15, 25, 40, 50, 70, 90, 110, 130]);
export const CROSS = {
  short: { wide: [1.802, 1.271, 1.007, 0.914, 0.767, 0.676, 0.62, 0.546], phone: [1.589, 1.099, 0.76, 0.65, 0.486, 0.408, 0.336, 0.302] },
  long: { wide: [1.91, 1.4, 1.088, 0.95, 0.805, 0.696, 0.608, 0.546], phone: [1.651, 1.142, 0.79, 0.65, 0.5, 0.408, 0.346, 0.296] },
};
export function crossOf(pace, long = false, phone = false) {
  const row = CROSS[long ? "long" : "short"][phone ? "phone" : "wide"];
  const p = clampPace(pace);
  let i = 0;
  while (i < PACES.length - 2 && p > PACES[i + 1]) i++;
  const share = Math.log(p / PACES[i]) / Math.log(PACES[i + 1] / PACES[i]);
  return row[i] + (row[i + 1] - row[i]) * share;
}
/* A night with a plan. A plan is { levels, elders, more, endless, long }:
   `more` holds, for each wave, the kinds of MORE that may come in it.
   An endless plan has no dawn: past its last level each wave is `rise`
   harder, an Elder comes every `every` waves, and the last `more` goes
   on.

   Tonight is one night for each date, the same for everyone: six waves
   whose levels, Elders and creatures are drawn from the date. */
function drawOf(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return mulberry32(h >>> 0);
}
export function tonightPlan(day) {
  const r = drawOf(`fire ${day}`), levels = [1];
  while (levels.length < 6) levels.push(Math.round((levels[levels.length - 1] + 0.93 + r() * 0.55) * 100) / 100);
  const names = Object.keys(MORE), a = names.splice(Math.floor(r() * names.length), 1)[0], b = names[Math.floor(r() * names.length)];
  return { day, levels, elders: r() < 0.5 ? [3, 6] : [6], more: [[], [a], [a], [a, b], [a, b], [a, b]], kinds: [a, b], seed: Math.floor(r() * 4294967296) };
}
export const WATCH = Object.freeze({
  endless: true, long: true, levels: [1, 2, 3, 4, 5, 6, 7, 8], rise: 0.75, every: 4, dim: 0.04, least: 0.3,
  more: [[], ["toad"], ["toad", "fox"], ["fox", "hedgehog"], ["toad", "fox", "hedgehog"], ["fox", "hedgehog", "wolf"], ["toad", "fox", "wolf"], ["toad", "fox", "hedgehog", "wolf"]],
});
const NONE = Object.freeze([]);
export const comboOf = (n) => (n >= 20 ? 3 : n >= 10 ? 2 : n >= 5 ? 1.5 : 1);

/* night({ pace, long, phone, calm, plan, rand, word, elders, same, on })
     plan               a night of its own (above); without one the night
                        is the short or the long one, as it always was
     word(kind, taken)  a word for a creature, or null; `taken(w)` says
                        whether its first key is in use
     elders             phrases of three words
     same(typed, want)  whether a key types a letter
     calm               One at a time: a creature stops at the edge of
                        the light and waits, and nothing is lost
     on(what, detail)   wave, come, hit, slip, gone, gnats, flare, lost,
                        startle, rest, take, next, dawn, out */
export function night({ pace, long = false, phone = false, calm = false, plan = null, rand = Math.random, word, elders, same = (a, b) => a === b, on = () => {} }) {
  const way = plan || NIGHTS[long ? "long" : "short"], endless = !!way.endless;
  const { levels, elders: elderWaves } = way;
  if (plan && plan.long != null) long = !!plan.long;
  /* One at a time has no clock, so it has no pace and no weight. */
  const cross = crossOf(pace, long, phone), keys = (pace * 5) / 60, weight = calm ? 1 : paceWeight(pace);
  const s = {
    phase: "start", wait: 1.2, t: 0, played: 0, wave: 0, waves: endless ? Infinity : levels.length, endless, waveT: 0, calm,
    logs: LOGS, score: 0, combo: 0, bestCombo: 0, right: 0, wrong: 0, words: 0, scattered: 0, chain: 0, flares: 1, elders: 0,
    creatures: [], target: null, flareAt: 0, slipped: false, slips: 0, cards: [], card: null, cardAt: 0, has: {}, took: [], lostIn: [], lostTo: {}, waveLost: 0, dared: 0, sent: 0, quota: 0,
  };
  let id = 0, credit = 0, coming = null, gnatsIn = 0, surged = false, elderDue = false, side = null, grace = 0, gap = 0, second = false, opening = [];
  const has = (c) => s.has[c] || 0;
  const pickOf = (list) => list[Math.floor(rand() * list.length)];
  const level = () => (s.wave > levels.length ? levels[levels.length - 1] + way.rise * (s.wave - levels.length) : levels[s.wave - 1]);
  const elderIn = (w) => (endless ? w % way.every === 0 : elderWaves.includes(w));
  const more = () => (way.more && (way.more[s.wave - 1] || (endless && way.more[way.more.length - 1]))) || NONE;
  /* A watch has wood for three kindlings, and a flare whenever one is offered. */
  const mostOf = (c) => (!endless ? CARDS[c].most : c === "kindle" ? 3 : c === "flare" ? Infinity : CARDS[c].most);
  const daring = () => s.dared === s.wave && s.phase === "wave";
  /* A watch burns low: past its last level the ring draws in a little with every wave. */
  const low = () => (endless && s.wave > levels.length ? Math.max(way.least, 1 - way.dim * (s.wave - levels.length)) : 1);
  const light = () => Math.min(0.9, LIGHT * 1.25 ** has("wider")) * low();
  const mult = () => comboOf(s.combo) * (daring() ? 2 : 1);
  const lettersOf = (c) => (c.gnats ? c.gnats.length : [...c.text.replace(/ /g, "")].length);

  /* No two things on the ground begin with the same key, and none with
     the flare's. */
  function taken(ch) {
    if (same(ch, "f") && (s.flares > 0 || s.flareAt)) return true;
    return s.creatures.some((c) => (c.gnats ? c.gnats.some((g) => same(ch, g) || same(g, ch)) : same(ch, c.text[0]) || same(c.text[0], ch)));
  }
  /* Somewhere the wood is emptiest, or with the pack. */
  function angle() {
    if (side != null) return side + (rand() - 0.5) * 1.4;
    let best = 0, far = -1;
    for (let i = 0; i < 9; i++) {
      const a = rand() * Math.PI * 2;
      const near = s.creatures.reduce((d, c) => (c.p > 0.3 ? Math.min(d, Math.abs(Math.atan2(Math.sin(a - c.at), Math.cos(a - c.at)))) : d), Math.PI);
      const score = near * (0.7 + rand() * 0.6);
      if (score > far) { far = score; best = a; }
    }
    return best;
  }
  function add(kind, text, p = 1) {
    const quick = (1 + 0.12 * (level() - 1)) * (daring() ? 1.2 : 1) * (0.92 + rand() * 0.16);
    const c = { id: ++id, kind, text, done: 0, p, at: angle(), drift: (rand() - 0.5) * 0.05, speed: quick / (kindOf(kind).cross * cross), clean: true, typedAt: -9, stop: 0, lit: false, seed: rand() * 100 };
    s.creatures.push(c);
    return c;
  }
  function comeWord(kind, p) {
    const text = word(kind, (w) => taken([...w][0]));
    if (!text) return null;
    const c = add(kind, text, p);
    on("come", c);
    return c;
  }
  function comeGnats() {
    const free = [...GNAT_LETTERS].filter((c) => !taken(c));
    if (free.length < 5) return null;
    const many = s.wave < 2 ? 5 : calm || phone ? 4 + Math.floor(rand() * 3) : 6 + Math.floor(rand() * Math.min(5, 1 + level() * 0.6));
    /* About a letter for every two gnats, some of them already out in
       another bunch, so that one key can clear several. */
    const kinds = [...new Set(s.creatures.flatMap((c) => c.gnats || []))].slice(0, 2);
    while (kinds.length < Math.max(3, Math.ceil(many / 2))) { const c = pickOf(free); if (!kinds.includes(c)) kinds.push(c); }
    const c = add("gnats", "");
    c.gnats = Array.from({ length: many }, (_, i) => (i < kinds.length ? kinds[i] : pickOf(kinds)));
    c.of = many;
    on("come", c);
    return c;
  }
  function comeElder(p = 1) {
    const ok = elders.filter((w) => !taken(w[0]));
    if (!ok.length) return null;
    const c = add("elder", pickOf(ok), p);
    on("come", c);
    return c;
  }
  function choose() {
    if (opening.length) return opening.shift();
    const m = more();
    if (m.length && rand() < 0.36) return pickOf(m);
    const l = level(), r = rand(), boar = l < 2 ? 0 : Math.min(0.3, 0.1 + l * 0.025);
    return r < boar ? "boar" : r < boar + 0.42 - l * 0.012 ? "moth" : "beetle";
  }
  const COST = { moth: 5, beetle: 7.8, boar: 10.8 }, costOf = (k) => COST[k] || MORE[k].cost;

  function startWave() {
    s.wave++; s.phase = "wave"; s.waveT = 0; s.waveLost = 0; s.sent = 0;
    s.quota = 7 + Math.round(level() / 2);
    surged = false; side = null; coming = null; credit = 6; gap = 0;
    opening = s.wave === 1 ? ["moth", "moth", "beetle", "moth"] : [];
    gnatsIn = s.wave === 1 ? 6 : 4 * (0.8 + rand() * 0.4);
    elderDue = elderIn(s.wave);
    on("wave", { n: s.wave, of: s.waves });
  }
  function endWave() {
    s.target = null; s.flareAt = 0; s.slipped = false; s.slips = 0;
    if (s.wave >= s.waves) { s.phase = "dawn"; s.wait = 2.6; on("dawn", {}); return; }
    s.phase = "rest"; s.card = null; s.cardAt = 0;
    let mended = false;
    if (has("bank") && !s.waveLost && s.logs < MOST_LOGS) { s.logs++; mended = true; }
    const bag = Object.keys(CARDS).filter((c) => c !== "dare" && has(c) < mostOf(c) && (!calm || CARDS[c].calm) && !(c === "kindle" && s.logs >= MOST_LOGS));
    const out = [];
    while (out.length < 3 && bag.length) { const c = bag.splice(Math.floor(rand() * bag.length), 1)[0]; if (!out.some((x) => x[0] === c[0])) out.push(c); }
    /* Dare is offered once a night, in one of the later rests. */
    if (!calm && !s.dareShown && s.wave >= 2 && rand() < 0.4) { s.dareShown = true; out[Math.floor(rand() * out.length)] = "dare"; }
    s.cards = out;
    on("rest", { cards: out, mended });
  }
  function take(c) {
    s.has[c] = has(c) + 1; s.took.push(c);
    if (c === "kindle") s.logs = Math.min(MOST_LOGS, s.logs + 2);
    if (c === "bank") s.logs = Math.min(MOST_LOGS, s.logs + 1);
    if (c === "flare") s.flares++;
    if (c === "dare") s.dared = s.wave + 1;
    s.phase = "go"; s.wait = 0.8;
    on("take", { card: c });
  }

  function away(c, why, late = 0) {
    s.creatures.splice(s.creatures.indexOf(c), 1);
    if (s.target === c) s.target = null;
    const n = lettersOf(c), points = Math.round((n * 10 * mult() + (c.kind === "elder" ? 500 * (daring() ? 2 : 1) : 0)) * weight);
    s.score += points;
    s.scattered += c.gnats ? c.gnats.length : 1;
    if (c.kind === "elder") s.elders++;
    on("gone", { c, why, points, late });
  }
  const nearest = (kind) => s.creatures.filter(kind).sort((a, b) => a.p - b.p)[0];
  function finish(c) {
    s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo); s.words++;
    const n = [...c.text].length, wordy = c.kind !== "elder";
    away(c, "word");
    if (has("split") && wordy && c.clean && n >= 7 - has("split")) { const m = nearest((x) => x.kind === "moth"); if (m) away(m, "split", 0.1); }
    if (has("sweep") && wordy && n >= 8 - has("sweep")) for (const g of s.creatures.filter((x) => x.gnats)) away(g, "sweep", 0.12);
    if (has("ember") && s.words % (7 - has("ember")) === 0) {
      if (calm) second = true;
      else { const x = nearest((y) => !y.gnats && y.kind !== "elder" && y.p <= light() + 0.05); if (x) away(x, "ember", 0.1); }
    }
  }
  function slip() {
    if (grace > 0) return "ignore";
    s.wrong++; s.slipped = true; s.slips++; s.combo = 0;
    if (s.target) s.target.clean = false;
    on("slip", {});
    return "bad";
  }
  const good = () => { s.right++; s.slipped = false; s.slips = 0; return "ok"; };
  function flare() {
    s.flares--; s.flareAt = 0;
    const reach = light() + FLARE_REACH, hit = s.creatures.filter((c) => calm || c.p <= reach);
    on("flare", { n: hit.length });
    for (const c of hit) { if (c.kind === "elder") c.p = Math.min(1, light() + 0.3); else away(c, "flare", 0.25 * c.p); }
  }

  /* A key: "ok", "bad", or "ignore" for one that costs nothing. */
  function key(ch) {
    if (s.phase === "rest") {
      if (!s.card) {
        const c = s.cards.find((x) => same(ch, x[0]));
        if (!c) return "ignore";
        s.card = c; s.cardAt = 1; s.slipped = false; s.slips = 0;
      } else if (same(ch, s.card[s.cardAt])) { s.cardAt++; s.slipped = false; s.slips = 0; } else { s.slipped = true; s.slips++; return "ignore"; }
      on("hit", null);
      if (s.cardAt >= s.card.length) take(s.card);
      return "ok";
    }
    if (s.phase !== "wave") return "ignore";
    if (s.flareAt) {
      if (!same(ch, FLARE[s.flareAt])) return slip();
      s.flareAt++;
      if (s.flareAt === FLARE.length) flare(); else on("hit", null);
      return good();
    }
    let c = s.target;
    if (!c) {
      c = s.creatures.find((x) => !x.gnats && same(ch, [...x.text][x.done]));
      if (!c) {
        if (same(ch, "f") && s.flares > 0) { s.flareAt = 1; on("hit", null); return good(); }
        /* Gnats: the letter takes every one that carries it. */
        let popped = 0;
        for (const g of s.creatures.filter((x) => x.gnats)) {
          const left = g.gnats.filter((x) => !same(ch, x)), n = g.gnats.length - left.length;
          if (!n) continue;
          popped += n; s.scattered += n; s.score += Math.round(n * 10 * mult() * weight);
          g.gnats = left;
          if (!left.length) s.creatures.splice(s.creatures.indexOf(g), 1);
          on("gnats", { c: g, letter: ch, n });
        }
        if (!popped) return ch === " " ? "ignore" : slip();
        s.chain = Math.max(s.chain, popped);
        return good();
      }
      s.target = c;
      if (c.kind !== "elder") { c.done = 0; c.clean = true; }
    }
    const text = [...c.text];
    if (!same(ch, text[c.done])) return slip();
    c.done++; c.typedAt = s.t;
    on("hit", c);
    if (c.done >= text.length) finish(c);
    /* Each word of the Elder's phrase pushes it back a step. */
    else if (text[c.done - 1] === " ") c.p = Math.min(1, c.p + 0.07);
    return good();
  }
  /* Enter: let go of what is being typed and choose again. The Elder
     keeps the words already done. */
  function letGo() {
    const c = s.target;
    s.target = null; s.flareAt = 0; s.card = null; s.cardAt = 0; s.slipped = false; s.slips = 0;
    if (c) c.done = floorOf(c);
  }
  /* What of a word stays when it is let go: the Elder's finished words. */
  const floorOf = (c) => (c.kind === "elder" ? c.text.lastIndexOf(" ", c.done - 1) + 1 : 0);
  /* Backspace: the wrong keys first, then the last letter. With none left
     the word is let go. */
  function back() {
    if (s.slips > 0) { s.slips--; s.slipped = false; return; }
    const c = s.target;
    if (s.card) { if (--s.cardAt <= 0) letGo(); }
    else if (s.flareAt) s.flareAt--;
    else if (c && c.done - 1 > floorOf(c)) c.done--;
    else letGo();
  }

  const typing = () => s.target && s.t - s.target.typedAt < Math.max(1.2, 6 / keys);
  function speedOf(c) {
    if (c.stop > 0) return 0;
    let v = c.speed;
    if (c.p <= light()) v *= IN_LIGHT * 0.8 ** has("steady");
    if (has("focus") && c === s.target && c.clean && typing()) v *= c.kind === "elder" ? 0.5 : 0;
    return v;
  }
  function calmStep(dt) {
    const c = s.creatures[0], edge = light();
    if (c) { c.p = c.p > edge ? Math.max(edge, c.p - dt * 0.22) : c.p; return; }
    const elder = elderIn(s.wave);
    if (s.sent >= s.quota + (elder ? 1 : 0)) { endWave(); return; }
    if ((gap -= dt) > 0) return;
    gap = 0.3;
    s.sent++;
    let next;
    if (elder && s.sent > s.quota) next = comeElder(0.95);
    else if (s.sent === 3 || s.sent === 7) next = comeGnats();
    else next = comeWord(choose(), 0.95);
    if (!next) { s.sent--; return; }
    if (second && !next.gnats && next.kind !== "elder") { second = false; away(next, "ember", 0.5); gap = 0.8; return; }
    on("next", next);
  }
  function step(dt) {
    s.t += dt;
    grace = Math.max(0, grace - dt);
    if (s.phase === "start" || s.phase === "go") { if ((s.wait -= dt) <= 0) startWave(); return; }
    if (s.phase === "dawn" || s.phase === "out") { if (s.wait > 0 && (s.wait -= dt) <= 0) s.over = true; return; }
    if (s.phase !== "wave") return;
    s.waveT += dt; s.played += dt;
    if (calm) { calmStep(dt); return; }
    const at = s.waveT / WAVE_S, walkers = s.creatures.filter((c) => !c.gnats && c.kind !== "elder").length, bunches = s.creatures.filter((c) => c.gnats).length, most = phone ? 3 : 7;
    if (at < 1) {
      /* Letters are sent at a share of what the pace types. A wave opens
         easily, surges past its middle and ends in a rush. */
      const swell = at < 0.2 ? 0.85 : at < 0.55 ? 1 : at < 0.65 ? 0.7 : 1.25;
      credit = Math.min(26, credit + dt * keys * (0.77 + 0.107 * (level() - 1)) * swell * (daring() ? 1.2 : 1));
      if (!surged && at > 0.55) {
        surged = true;
        if (level() > 1) credit += 5 + level();
        if (level() > 2) { opening = level() > 5 ? ["moth", "moth", "moth", "moth"] : ["moth", "moth", "moth"]; side = rand() * Math.PI * 2; coming = null; }
      }
      if (!coming) { if (side != null && !opening.length) side = null; coming = choose(); }
      if (walkers < most && (credit >= costOf(coming) || walkers < (s.wave === 1 && at < 0.3 ? 2 : 1))) {
        if (comeWord(coming, s.wave === 1 && s.waveT < 3 ? (s.creatures.length ? 0.86 : 0.55) : 1)) credit = Math.max(-4, credit - costOf(coming));
        coming = null;
      }
      if ((gnatsIn -= dt) <= 0 && at < 0.92 && bunches < (phone || level() < 4 ? 1 : 2)) {
        if (comeGnats()) { credit -= 3.5; gnatsIn = (13 - level() * 0.7) * (0.8 + rand() * 0.4); } else gnatsIn = 1;
      }
    }
    if (elderDue && at > 0.78 && comeElder()) elderDue = false;
    for (const c of s.creatures.slice()) {
      if (!s.creatures.includes(c)) continue;
      if (has("wider") && !c.lit && c.p <= light()) { c.lit = true; c.stop = 0.7 * cross * has("wider"); on("startle", c); }
      c.p -= speedOf(c) * dt;
      if (c.stop > 0) c.stop -= dt;
      c.at += c.drift * dt * Math.min(1, c.p * 2);
      if (c.p > 0) continue;
      if (s.target === c) { s.target = null; grace = 0.7; }
      s.creatures.splice(s.creatures.indexOf(c), 1);
      const n = kindOf(c.kind).takes;
      s.logs = Math.max(0, s.logs - n); s.waveLost += n; s.lostIn.push(s.wave); s.lostTo[c.kind] = (s.lostTo[c.kind] || 0) + 1; s.combo = 0;
      /* The falling log throws sparks: what is close jumps back. */
      for (const x of s.creatures) if (x.p <= light()) x.p += THROWN_BACK;
      on("lost", { c, n });
      if (!s.logs) { s.phase = "out"; s.wait = 2; s.target = null; s.flareAt = 0; on("out", {}); return; }
    }
    if (at >= 1 && !s.creatures.length && !elderDue) endWave();
  }
  return {
    state: s, key, letGo, back, step, light, mult, speedOf, take, taken,
    /* How far the night has gone, 0 to 1, for the sky. */
    progress: () => (endless ? 0.9 * (1 - 1 / (1 + (s.wave - (s.phase === "wave" ? 1 - Math.min(1, s.waveT / (WAVE_S + 6)) : 0)) / 9)) : s.phase === "dawn" ? 1 : Math.max(0, (s.wave - 1 + (s.phase === "wave" ? Math.min(0.98, calm ? s.sent / (s.quota + 1) : s.waveT / (WAVE_S + 6)) : s.wave ? 1 : 0)) / s.waves)),
  };
}
