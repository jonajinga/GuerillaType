/* All Hands (plans/crew-game.md, section 4): the rules, kept apart from
   the drawing so that the game plays them and scripts/check-crew.mjs
   plays them in Node.

   Each seat holds a panel of controls and, now and then, an order. The
   holder of an order types it (the call); the seat whose panel has the
   control types the control's name and a setting. The ship rises
   with each order worked and drops when one runs out: the clocks are the
   only pressure.

   Time is in seconds. Nothing here touches a page, and every draw comes
   from `rand`. A round never changes with how well it is going. */
import { typesLetter as same } from "./letters.js";

export const RULES = Object.freeze({
  START: 60,          // height at the start of a run, 0 to 100
  FLOOR: 50,          // a later leg starts at least this high
  REST: 4,            // seconds of rest between legs
  NEED_BASE: 0,       // orders a leg needs: base + per seat * the crew's weight
  NEED_SEAT: [3.0, 3.1, 3.2, 3.3, 3.4],
  WEIGHT_PACE: 40,    // the pace at which a seat weighs one seat
  SOLO_WEIGHT: 0.45,  // one person with game seats: decoys do not count, so the crew weighs less
  CREW: [2.5, 1, 1, 1, 1, 1, 1, 1], // a crew of 1 to 8 also weighs this much
  REF: 4,             // LIFT and HANDS_MISS are for a crew of this weight
  LIFT: 2,            // height gained for an order worked
  DROP: 14,          // height lost for an order that runs out
  SIZE: [4, 4, 5, 5, 6], // controls on a panel, by leg
  GAP: 2.2,           // seconds before a seat's next order, at pace 40
  PACE_K: [0.5, 0.6, 0.5, 0.5, 0.5, 0.5, 0.52, 0.52], // fixed seconds (BASE, GAP, HANDS_BASE,
                      // FOG_S) are times (40 / pace) to this, by crew size
  DROP_K: 0.9,        // DROP is times (40 / the crew's pace) to this
  GAP_LEAST: 0.3,     // and never less than this
  OTHER: 0.8,         // chance an order is for another seat's panel
  OTHER_TWO: 0.7,     // the same in a crew of two
  SOLO_ASK: 0.7,      // alone: chance a game seat's order is for the person's panel
  SOLO_SEND: 0.8,     // alone: chance the person's order is for a game seat
  WAITING: 2,         // most finished calls a seat may have open before no new order comes
  AGAINST: 2,         // most open orders against one panel
  BASE: 3,            // seconds every order gets, before its letters
  HOLD: 70,           // keys the holder is allowed for a call of their own, before the work
  SLACK: [0.8, 0.73, 0.67, 0.61, 0.55], // how many times the typing time an order gets
  EASE: [1, 0.752, 0.87, 0.97, 1.03, 1.07, 1.11, 1.15], // and this many times that, in a crew of 1 to 8
  SOLO_EASE: 0.952,    // the same for one person with game seats, set for the
                       // game's own three (check-crew holds the band)
  HANDS: [0, 1, 1, 2, 2], // all-hands events in a leg
  HANDS_BASE: 2.5,    // seconds every seat gets to land the word, before its letters
  HANDS_SLACK: 2.2,   // and how many times its typing time
  IN_STEP: 8,         // height gained when every seat lands the word
  HANDS_MISS: 3,      // height lost for each seat that misses it
  FOG: [0, 1, 1, 1, 2], // fog stretches in a leg
  FOG_S: 14,          // and how long each lasts
  SWAPS: [0, 0, 1, 1, 2], // controls carried off in a leg
  LINE_MOST: [2, 3, 4, 4, 4], // most calls on a seat's line, by leg
  LINE_HOLD: false,   // true also holds back orders past that, which left crews of 4 and 8 idle
  WAITING_FIRST: 1,   // WAITING in the first leg
  POINT: 10,          // points a letter, times pace / 40
});

const ORDER_STARTS = "sopt";
const keyTime = (pace) => 12 / pace;
const letters = (text) => text.replace(/[^a-z]/gi, "").length;
const near = (a, b) => a.toLowerCase() === b.toLowerCase();

/* voyage({ seats, deck, hands, solo, legs, startLeg, rand, on })
     seats    [{ pace, game }], 1 to 8; game when the game plays the seat
     deck     [{ name, settings, orders }]; orders[i] asks for settings[i]
     hands    [{ word }]
     solo     one person: most orders are theirs, and those between two
              game seats are decoys
     tune     figures to change in RULES, for a gate
     on(name, detail)  leg-start, leg-made, made, lost, order, call-done,
              ring, worked, streak, changed, out, gap, let-go, hands-start,
              hands-end, fog-start, fog-end, swap */
export function voyage({ seats, deck, hands, solo = false, legs = 5, startLeg = 0, rand = Math.random, on = () => {}, tune = {} }) {
  const R = { ...RULES, ...tune };
  const n = seats.length;
  if (n < 1 || n > 8) throw new Error("A crew is 1 to 8 seats.");
  /* A crew's weight: its seats times the harmonic mean of their paces, in
     seats of pace 40. A faster crew needs more orders a leg and each
     moves the ship more gently, so a leg lasts about as long for every
     crew. The harmonic mean, since an order waits on its slower hand. */
  const weight = ((n * n) / seats.reduce((a, s) => a + R.WEIGHT_PACE / s.pace, 0)) * (solo ? R.SOLO_WEIGHT : R.CREW[n - 1]);
  const move = R.REF / weight;
  /* Seconds that are not spent typing follow the pace too, a little less
     than the typing does, since reading quickens less than the hands. */
  const slow = (pace) => (R.WEIGHT_PACE / pace) ** R.PACE_K[n - 1];
  /* The crew's pace, the harmonic mean. A faster crew is dealt more
     orders in the same time, so each one that runs out costs less. */
  const crewPace = n / seats.reduce((a, s) => a + 1 / s.pace, 0);
  const drop = R.DROP * (R.WEIGHT_PACE / crewPace) ** R.DROP_K;
  const ease = solo ? R.SOLO_EASE : R.EASE[n - 1];
  const me = solo ? seats.findIndex((x) => !x.game) : -1;
  const at = (row, leg) => row[Math.min(leg, row.length - 1)];
  const needOf = (leg) => Math.max(2, Math.round(R.NEED_BASE + at(R.NEED_SEAT, leg) * weight));

  const s = {
    solo, leg: startLeg, legs, height: R.START, worked: 0, need: needOf(startLeg), rest: 0, over: null, t: 0,
    panels: [], orders: [], hands: null, fog: 0, targets: seats.map(() => null),
    tally: seats.map(() => ({ score: 0, points: 0, calls: 0, clean: 0, worked: 0, early: 0, missed: 0, landed: 0, idle: 0 })),
  };
  let id = 0, started = false, wait = [], plan = [], streak = 0;
  /* A seat that let its begun order go (Enter): its letters pick again. */
  const freed = seats.map(() => false);

  const pickOf = (list) => list[Math.floor(rand() * list.length)];
  function shuffled(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const gapOf = (seat) => Math.max(R.GAP_LEAST, R.GAP * slow(seats[seat].pace));
  const fits = (panel, control, without = null) => !panel.some((c) => c !== without && c.name[0] === control.name[0]);

  /* Near names: two controls that share a second word, one of them marked
     near in the deck. A lost word matters when both are about. From the
     second leg one pair is dealt across two panels, and from the third
     another on one panel. */
  const second = (c) => c.name.split(" ")[1];
  const sharing = (a, b) => a.some((x) => b.some((y) => x !== y && second(x) === second(y)));
  const nearAcross = (panels) => panels.some((p, i) => panels.some((q, j) => j > i && sharing(p, q)));
  const nearWithin = (panels) => panels.some((p) => sharing(p, p));
  const nearOk = (panels) => (s.leg < 1 || n < 2 || nearAcross(panels)) && (s.leg < 2 || n < 2 || nearWithin(panels));

  function deal() {
    const size = at(R.SIZE, s.leg);
    const pool = shuffled(deck.filter((c) => !ORDER_STARTS.includes(c.name[0])));
    s.panels = seats.map(() => []);
    const put = (seat, c) => {
      pool.splice(pool.indexOf(c), 1);
      s.panels[seat].push({ name: c.name, settings: c.settings, orders: c.orders, at: Math.floor(rand() * c.settings.length), rung: -1 });
    };
    const pair = (to, too) => {
      for (const c of pool.filter((x) => x.near)) {
        const b = pool.find((x) => x !== c && !x.near && second(x) === second(c) && (to !== too || x.name[0] !== c.name[0]));
        if (!b || !fits(s.panels[to], c) || !fits(s.panels[too], b)) continue;
        put(to, c);
        put(too, b);
        return;
      }
    };
    /* Alone, the person's panel has a hand in both pairs. */
    const order = shuffled(seats.map((_, i) => i));
    if (solo) order.sort((a, b) => (b === me) - (a === me));
    if (n > 1 && s.leg >= 2) pair(order[0], order[0]);
    if (n > 1 && s.leg >= 1) pair(order[0], order[1]);
    /* The rest a panel at a time round the crew, so that a short deck is
       shared. */
    for (let round = 0; round < size; round++) {
      for (let seat = 0; seat < n; seat++) {
        if (s.panels[seat].length > round) continue;
        const c = pool.find((x) => fits(s.panels[seat], x));
        if (c) put(seat, c);
      }
    }
    /* The paired controls are not always the first on a panel. */
    s.panels = s.panels.map(shuffled);
  }
  /* The moments of a leg are counts of orders worked, never the clock. */
  function draw() {
    const need = s.need;
    plan = [];
    for (const [kind, row] of [["hands", R.HANDS], ["fog", R.FOG], ["swap", R.SWAPS]]) {
      const counts = shuffled(Array.from({ length: need - 1 }, (_, i) => i + 1)).slice(0, at(row, s.leg));
      for (const c of counts) plan.push({ kind, at: c });
    }
    plan.sort((a, b) => a.at - b.at);
  }
  function newLeg() {
    s.need = needOf(s.leg);
    s.worked = 0;
    s.orders = [];
    s.hands = null;
    s.fog = 0;
    s.targets = seats.map(() => null);
    freed.fill(false);
    deal();
    draw();
    wait = seats.map((_, i) => 0.3 + rand() * gapOf(i));
  }
  newLeg();

  /* The order in hand, and the finished calls still open. */
  const orderOf = (seat) => s.orders.find((o) => o.caller === seat && !o.called) || null;
  const waitingOf = (seat) => s.orders.filter((o) => o.caller === seat && o.called);
  function release(seat) {
    if (!s.targets[seat]) return;
    s.targets[seat] = null;
    on("let-go", { seat });
  }
  const releaseAll = () => seats.forEach((_, i) => release(i));
  const openOn = (control) => s.orders.some((o) => o.control === control);
  const against = (seat) => s.orders.filter((o) => o.holder === seat).length;
  const holderOf = (control) => s.panels.findIndex((p) => p.includes(control));

  const lineMost = () => at(R.LINE_MOST, s.leg);
  const waitingMost = () => (s.leg === 0 ? R.WAITING_FIRST : R.WAITING);
  /* Every open order by another seat will stand on a seat's line. */
  const crowded = (caller) => R.LINE_HOLD && seats.some((_, i) => i !== caller && s.orders.filter((o) => o.caller !== i).length >= lineMost());

  function newOrder(caller) {
    if (crowded(caller)) return false;
    const free = (seat) => against(seat) < R.AGAINST && s.panels[seat].some((c) => !openOn(c));
    const others = seats.map((_, i) => i).filter((i) => i !== caller && free(i));
    const self = free(caller);
    let holder;
    if (solo && me >= 0) {
      const mates = others.filter((i) => i !== me);
      if (caller === me) holder = mates.length && (rand() < R.SOLO_SEND || !self) ? pickOf(mates) : self ? me : -1;
      else holder = free(me) && (rand() < R.SOLO_ASK || !mates.length) ? me : mates.length ? pickOf(mates) : -1;
    } else {
      const other = n === 1 ? false : rand() < (n === 2 ? R.OTHER_TWO : R.OTHER);
      /* When every other panel is full, the order is for the caller's. */
      holder = others.length && (other || !self) ? pickOf(others) : self ? caller : -1;
    }
    if (holder < 0) return false;
    const control = pickOf(s.panels[holder].filter((c) => !openOn(c)));
    const setting = pickOf(control.settings.map((_, i) => i).filter((i) => i !== control.at));
    const text = control.orders[setting];
    const work = control.name.length + 1 + control.settings[setting].length;
    const total = (R.BASE * slow(seats[holder].pace) + (text.length * keyTime(seats[caller].pace) + (R.HOLD + work) * keyTime(seats[holder].pace)) * at(R.SLACK, s.leg)) * ease;
    const decoy = solo && !!seats[caller].game && !!seats[holder].game;
    const o = { id: ++id, caller, holder, control, setting, text, words: text.split(" "), typed: 0, lost: new Set(), called: false, left: total, total, decoy };
    s.orders.push(o);
    freed[caller] = false;
    on("order", { order: o });
    return true;
  }
  /* An order leaves the line, worked or not. Whoever was calling it, or
     working its control, lets go. */
  function resolve(o, out) {
    s.orders.splice(s.orders.indexOf(o), 1);
    o.control.rung = -1;
    if (!o.called) {
      if (s.targets[o.caller]?.kind === "order") { if (out) release(o.caller); else s.targets[o.caller] = null; }
      wait[o.caller] = gapOf(o.caller);
    }
    if (out && s.targets[o.holder]?.control === o.control) release(o.holder);
  }

  function end(how) {
    s.over = how;
    s.hands = null;
    releaseAll();
    on(how, { leg: s.leg });
  }
  function fall(by) {
    s.height = Math.max(0, s.height - by);
    if (s.height <= 0 && !s.over) end("lost");
  }
  const rise = (by) => { s.height = Math.min(100, s.height + by); };

  function legMade() {
    on("leg-made", { leg: s.leg });
    s.orders = [];
    s.hands = null;
    s.fog = 0;
    releaseAll();
    for (const p of s.panels) for (const c of p) c.rung = -1;
    if (s.leg + 1 >= legs) { end("made"); return; }
    s.rest = R.REST;
  }
  function work(o, early) {
    const seat = o.holder;
    resolve(o, false);
    if (!o.decoy) {
      const t = s.tally[seat];
      t.worked++;
      if (early) t.early++;
      point(seat, letters(o.control.name) + letters(o.control.settings[o.setting]));
      s.worked++;
      rise(R.LIFT * move);
    }
    on("worked", { order: o, early });
    if (!o.decoy) on("streak", { n: ++streak });
    /* A leg made while all hands are called is made when they are done. */
    if (s.worked < s.need) events();
    else if (!s.hands) legMade();
  }
  function point(seat, count) {
    const t = s.tally[seat];
    t.points += count * R.POINT;
    t.score = Math.round((t.points * seats[seat].pace) / 40);
  }

  /* What the leg's worked count has reached. */
  function events() {
    while (plan.length && plan[0].at <= s.worked) {
      /* Two all-hands cannot stand at once, and two fogs do not stack:
         the later one waits for the next order worked. */
      const i = plan.findIndex((p) => p.at <= s.worked && !(p.kind === "hands" && s.hands) && !(p.kind === "fog" && s.fog > 0));
      if (i < 0) return;
      const [e] = plan.splice(i, 1);
      if (e.kind === "hands") startHands();
      else if (e.kind === "fog") { s.fog = R.FOG_S * slow(crewPace); on("fog-start", {}); }
      else swap();
    }
  }
  function startHands() {
    const word = pickOf(hands).word;
    s.hands = {
      word,
      seats: seats.map((x) => ({ typed: 0, landed: false, left: R.HANDS_BASE * slow(x.pace) + word.length * keyTime(x.pace) * R.HANDS_SLACK })),
    };
    releaseAll();
    on("hands-start", { word });
  }
  function endHands() {
    const missed = s.hands.seats.map((h, i) => (h.landed ? -1 : i)).filter((i) => i >= 0);
    const inStep = !missed.length;
    s.hands = null;
    on("hands-end", { inStep, missed });
    if (inStep) rise(R.IN_STEP);
    else fall(R.HANDS_MISS * move * missed.length);
    if (s.over) return;
    if (s.worked >= s.need) legMade();
    else events();
  }
  function swap() {
    if (n < 2) return;
    const size = at(R.SIZE, s.leg);
    const moves = [];
    s.panels.forEach((panel, from) => panel.forEach((c) => {
      if (openOn(c)) return;
      s.panels.forEach((their, to) => {
        if (to === from) return;
        if (their.length < size) { if (fits(their, c)) moves.push({ c, from, to, back: null }); return; }
        for (const b of their) if (!openOn(b) && fits(their, c, b) && fits(panel, b, c)) moves.push({ c, from, to, back: b });
      });
    }));
    /* A swap never parts the last near pair. */
    const after = ({ c, from, to, back }) => s.panels.map((p, i) => (i === from ? p.filter((x) => x !== c).concat(back || []) : i === to ? p.filter((x) => x !== back).concat(c) : p));
    const kept = moves.filter((m) => nearOk(after(m)));
    if (!kept.length) return;
    const m = pickOf(kept);
    const mine = s.panels[m.from], theirs = s.panels[m.to];
    if (m.back) {
      const i = mine.indexOf(m.c), j = theirs.indexOf(m.back);
      mine[i] = m.back;
      theirs[j] = m.c;
    } else {
      mine.splice(mine.indexOf(m.c), 1);
      theirs.push(m.c);
    }
    for (const seat of [m.from, m.to]) {
      const target = s.targets[seat];
      if (target?.kind === "control" && (target.control === m.c || target.control === m.back)) s.targets[seat] = null;
    }
    on("swap", { control: m.c.name, from: m.from, to: m.to, back: m.back ? m.back.name : null });
  }

  function handsKey(seat, ch) {
    const h = s.hands.seats[seat];
    if (!same(ch, s.hands.word[h.typed])) return "bad";
    h.typed++;
    if (h.typed < s.hands.word.length) return "ok";
    h.landed = true;
    s.tally[seat].landed++;
    if (s.hands.seats.every((x) => x.landed)) endHands();
    return "done";
  }
  /* A wrong key and the wind takes the word under the cursor: between two
     words, the one about to be typed, so nothing already read is taken.
     The caller still types every letter. */
  function callKey(seat, ch) {
    const o = orderOf(seat);
    if (!same(ch, o.text[o.typed])) {
      const word = o.text.slice(0, o.typed + (o.text[o.typed] === " " ? 1 : 0)).split(" ").length - 1;
      if (!o.lost.has(word)) { o.lost.add(word); on("gap", { seat, word }); }
      return "bad";
    }
    o.typed++;
    if (o.typed < o.text.length) return "ok";
    o.called = true;
    s.targets[seat] = null;
    const clean = !o.lost.size;
    const t = s.tally[seat];
    t.calls++;
    if (clean) t.clean++;
    point(seat, letters(o.text));
    o.rang = clean && !s.fog;
    wait[seat] = gapOf(seat);
    on("call-done", { order: o, clean });
    /* No call rings in fog. */
    if (o.rang) { o.control.rung = o.setting; on("ring", { order: o }); }
    return "done";
  }
  function controlKey(seat, ch) {
    const target = s.targets[seat], c = target.control;
    const head = c.name + " ";
    let i = target.typed;
    if (i === head.length) {
      const k = c.settings.findIndex((w, j) => j !== c.at && same(ch, w[0]));
      if (k < 0) return "bad";
      target.setting = k;
    } else {
      const want = i < head.length ? head[i] : c.settings[target.setting][i - head.length];
      if (!same(ch, want)) return "bad";
    }
    i = ++target.typed;
    if (i < head.length || target.setting < 0 || i < head.length + c.settings[target.setting].length) return "ok";
    s.targets[seat] = null;
    c.at = target.setting;
    const o = s.orders.find((x) => x.control === c && x.setting === c.at);
    if (o) work(o, !o.called);
    else on("changed", { seat, control: c.name, setting: c.at });
    return "done";
  }

  /* An order begun (some of it typed) is in hand whenever nothing else is,
     so that its letters are never taken for a machine's: after a machine is
     worked or let go, and after all hands. Only the seat itself takes it out
     of hand, by letting it go. */
  function settle(seat) {
    if (s.over || s.rest > 0 || s.hands || s.targets[seat] || freed[seat] || !(orderOf(seat)?.typed > 0)) return;
    s.targets[seat] = { kind: "order" };
  }
  function takeUp(seat) {
    freed[seat] = false;
    s.targets[seat] = { kind: "order" };
  }
  /* With nothing held, a letter picks: the order's first letter takes it up,
     and a machine's letter (its name's first, in either case, as the cap on
     it shows a capital) takes that machine. Any other letter does nothing and
     costs nothing, but a small letter for the capital that begins the order,
     which is a wrong key as it is in every game. */
  function choose(seat, ch) {
    const o = orderOf(seat);
    if (o && same(ch, o.text[0])) {
      takeUp(seat);
      /* A call taken up again goes on from where it was. */
      return o.typed > 0 ? "ok" : callKey(seat, ch);
    }
    const c = s.panels[seat].find((x) => near(ch, x.name[0]));
    if (c) {
      freed[seat] = false;
      s.targets[seat] = { kind: "control", control: c, typed: 1, setting: -1 };
      return "ok";
    }
    /* A call let go may also go on by its next letter. */
    if (o && o.typed > 0 && same(ch, o.text[o.typed])) {
      takeUp(seat);
      return callKey(seat, ch);
    }
    if (o && near(ch, o.text[0])) return "bad";
    s.tally[seat].idle++;
    return "ignore";
  }
  function key(seat, ch) {
    if (s.over || s.rest > 0 || typeof ch !== "string" || ch.length !== 1) return "ignore";
    const h = s.hands?.seats[seat];
    if (h && !h.landed && h.left > 0) return handsKey(seat, ch);
    settle(seat);
    const target = s.targets[seat];
    const result = !target ? choose(seat, ch) : target.kind === "order" ? callKey(seat, ch) : controlKey(seat, ch);
    settle(seat);
    return result;
  }
  /* A machine picked by hand (a tap or a click), with nothing typed yet. */
  function pick(seat, name) {
    const control = s.panels[seat].find((c) => c.name === name);
    if (s.over || s.rest > 0 || s.hands || !control) return false;
    freed[seat] = false;
    if (s.targets[seat]?.control !== control) s.targets[seat] = { kind: "control", control, typed: 0, setting: -1 };
    return true;
  }
  /* A call keeps its letters; work on a control is lost. */
  function letGo(seat) {
    if (s.targets[seat]?.kind === "order") freed[seat] = true;
    s.targets[seat] = null;
    settle(seat);
  }
  /* Backspace takes back the last letter, and with none left lets go. */
  function back(seat) {
    const h = s.hands?.seats[seat], target = s.targets[seat];
    if (h && !h.landed && h.left > 0) { h.typed = Math.max(0, h.typed - 1); return; }
    if (!target) return;
    const at = target.kind === "order" ? orderOf(seat) : target;
    if (!at) return;
    at.typed = Math.max(0, at.typed - 1);
    if (target.kind === "control" && at.typed <= target.control.name.length + 1) target.setting = -1;
    if (!at.typed) letGo(seat);
  }

  function step(dt) {
    if (s.over) return;
    if (!started) { started = true; on("leg-start", { leg: s.leg }); }
    if (s.rest > 0) {
      s.rest = Math.max(0, s.rest - dt);
      if (s.rest > 0) return;
      s.leg++;
      s.height = Math.max(s.height, R.FLOOR);
      newLeg();
      on("leg-start", { leg: s.leg });
      return;
    }
    s.t += dt;
    seats.forEach((_, i) => settle(i));
    /* All hands: everything else waits. */
    if (s.hands) {
      for (const h of s.hands.seats) if (!h.landed) h.left = Math.max(0, h.left - dt);
      if (s.hands.seats.every((h) => h.landed || h.left <= 0)) endHands();
      return;
    }
    if (s.fog > 0) {
      s.fog = Math.max(0, s.fog - dt);
      if (!s.fog) on("fog-end", {});
    }
    for (const o of s.orders.slice()) {
      o.left -= dt;
      if (o.left > 0) continue;
      resolve(o, true);
      on("out", { order: o });
      if (!o.decoy) {
        streak = 0;
        s.tally[o.holder].missed++;
        fall(drop);
        if (s.over) return;
      }
    }
    for (let i = 0; i < n; i++) {
      if (orderOf(i)) continue;
      wait[i] -= dt;
      if (wait[i] <= 0 && waitingOf(i).length < waitingMost()) newOrder(i);
    }
  }

  /* What the crew can make of a call: the words typed, the one in hand
     letter by letter, and three dots for a word the wind took. */
  const GONE = "\u00b7\u00b7\u00b7";
  function saidOf(o) {
    let from = 0;
    const out = [];
    o.words.forEach((word, i) => {
      if (o.lost.has(i)) out.push(GONE);
      else if (o.typed > from) out.push(word.slice(0, o.typed - from));
      from += word.length + 1;
    });
    return out.join(" ");
  }
  /* The line: the calls for this seat's panel, then the newest of the
     others, oldest first so that a place says nothing. `places` asks for
     fewer than the leg allows, where there is little room. */
  function lineFor(seat, places = Infinity) {
    const shown = s.orders.filter((o) => o.caller !== seat && (o.typed > 0 || o.lost.size > 0));
    const mine = shown.filter((o) => o.holder === seat);
    const rest = shown.filter((o) => o.holder !== seat).sort((a, b) => b.id - a.id);
    const all = mine.concat(rest.slice(0, Math.max(0, lineMost() - mine.length)));
    return all.slice(0, places).sort((a, b) => a.id - b.id).map((o) => ({
      id: o.id, caller: o.caller, said: saidOf(o), done: o.called, left: o.left, total: o.total,
    }));
  }
  /* How near the crew is to trouble: the most used clock, 0 to 1. */
  const strain = () => s.orders.reduce((most, o) => (o.decoy ? most : Math.max(most, Math.min(1, 1 - o.left / o.total))), 0);
  function view(seat, { places = Infinity } = {}) {
    const o = orderOf(seat), target = s.targets[seat], h = s.hands?.seats[seat];
    return {
      leg: s.leg, legName: s.leg, height: s.height, worked: s.worked, need: s.need, rest: s.rest, over: s.over,
      order: o ? { text: o.text, typed: o.typed, lostWords: [...o.lost], left: o.left, total: o.total, called: false } : null,
      waiting: waitingOf(seat).map((w) => ({ id: w.id, text: w.text, lostWords: [...w.lost], rung: w.rang, left: w.left, total: w.total })),
      panel: s.panels[seat].map((c) => ({
        name: c.name, settings: [...c.settings], at: c.at, rung: c.rung,
        typed: target?.kind === "control" && target.control === c ? target.typed : 0,
      })),
      line: lineFor(seat, places),
      /* How many calls the fewer places left out. */
      more: Math.max(0, lineFor(seat).length - places),
      hands: h ? { word: s.hands.word, typed: h.typed, landed: h.landed, left: h.left } : null,
      fog: s.fog,
      strain: strain(),
      target: !target ? null : target.kind === "order" ? { kind: "order" } : { kind: "control", name: target.control.name },
    };
  }

  return { state: s, key, pick, letGo, back, step, view, strain, holderOf, said: saidOf, consts: R, LEGS: legs, DROP: drop };
}
