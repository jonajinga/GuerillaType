/* The crew game's rules (BRIEF.md), kept apart from the drawing so that
   the page plays them and sim.mjs plays them in Node.

   Each seat holds a panel of controls and, now and then, an order. The
   holder of an order types it (the call); the seat whose panel has the
   control types the control's name and a setting. The ship sinks all the
   time, rises with each order worked, and drops when one runs out.

   Time is in seconds. Nothing here touches a page, and every draw comes
   from `rand`. A round never changes with how well it is going. */

export const RULES = Object.freeze({
  START: 60,          // height at the start of a run, 0 to 100
  FLOOR: 50,          // a later leg starts at least this high
  REST: 4,            // seconds of rest between legs
  SINK: [1.28, 1.35, 1.41, 1.47, 1.54], // height lost a second, by leg
  NEED_BASE: 0,       // orders a leg needs: base + per seat * the crew's weight
  NEED_SEAT: [2.8, 2.9, 3.0, 3.1, 3.2],
  WEIGHT_PACE: 40,    // the pace at which a seat weighs one seat
  SOLO_WEIGHT: 0.4,   // one person with game seats: decoys do not count, so the crew weighs less
  CREW: [2.6, 1.08, 1, 1, 1, 1, 1, 1], // a crew of 1 to 8 also weighs this much: small crews wait more
  WIND: [1.12, 1.12, 0.93, 0.98, 0.98, 0.98, 0.98, 0.98], // and sinks this many times as fast
  SOLO_WIND: 0.88,   // the same for one person with game seats
  SOLO_WEATHER: 0.05,   // and their weather, which counts for more with so few orders
  WEATHER: 0.16,      // a run's sinking is up to this share more or less, drawn once
  REF: 4,             // LIFT, DROP, and HANDS_MISS are for a crew of this weight
  LIFT: 4,   // height gained for an order worked
  DROP: 4.5,   // height lost for an order that runs out
  SIZE: [4, 4, 5, 5, 6], // controls on a panel, by leg
  GAP: 2.2,           // seconds before a seat's next order, at pace 40
  GAP_LEAST: 0.6,     // and never less than this
  OTHER: 0.8,         // chance an order is for another seat's panel
  OTHER_TWO: 0.7,     // the same in a crew of two
  AGAINST: 2,         // most open orders against one panel
  BASE: 3,            // seconds every order gets, before its letters
  SLACK: [2.6, 2.4, 2.2, 2.0, 1.8], // how many times the typing time an order gets
  HANDS: [0, 1, 1, 2, 2], // all-hands events in a leg
  HANDS_BASE: 2.5,    // seconds every seat gets to land the word, before its letters
  HANDS_SLACK: 2.2,   // and how many times its typing time
  IN_STEP: 8,         // height gained when every seat lands the word
  HANDS_MISS: 3,      // height lost for each seat that misses it
  FOG: [0, 1, 1, 1, 2], // fog stretches in a leg
  FOG_S: 14,          // and how long each lasts
  SWAPS: [0, 0, 1, 1, 2], // controls carried off in a leg
  LINE: 4,            // most calls on a seat's line
  POINT: 10,          // points a letter, times pace / 40
});

const ORDER_STARTS = "sopt";
const keyTime = (pace) => 12 / pace;
const letters = (text) => text.replace(/[^a-z]/gi, "").length;
const same = (a, b) => a.toLowerCase() === b.toLowerCase();

/* voyage({ seats, deck, hands, calling, solo, legs, startLeg, rand, on })
     seats    [{ pace, game }], 1 to 8; game when the game plays the seat
     deck     [{ name, settings, orders }]; orders[i] asks for settings[i]
     hands    [{ word }]
     calling  "open" or "direct"
     solo     orders between two game seats are decoys
     tune     figures to change in RULES, for the simulator
     on(name, detail)  leg-start, leg-made, made, lost, order, call-done,
              ring, worked, changed, out, hands-start, hands-end,
              fog-start, fog-end, swap */
export function voyage({ seats, deck, hands, calling = "open", solo = false, legs = 5, startLeg = 0, rand = Math.random, on = () => {}, tune = {} }) {
  const R = { ...RULES, ...tune };
  const n = seats.length;
  if (n < 1 || n > 8) throw new Error("A crew is 1 to 8 seats.");
  const direct = calling === "direct";
  /* A crew's weight: its seats times the harmonic mean of their paces, in
     seats of pace 40. A faster crew needs more orders a leg and each
     moves the ship less, so a leg lasts about as long for every crew. The
     harmonic mean, since an order waits on its slower hand. */
  const weight = ((n * n) / seats.reduce((a, s) => a + R.WEIGHT_PACE / s.pace, 0)) * (solo ? R.SOLO_WEIGHT : R.CREW[n - 1]);
  const move = R.REF / weight;
  const wind = (solo ? R.SOLO_WIND : R.WIND[n - 1]) * (1 + (rand() * 2 - 1) * (solo ? R.SOLO_WEATHER : R.WEATHER));
  const at = (row, leg) => row[Math.min(leg, row.length - 1)];
  const needOf = (leg) => Math.max(2, Math.round(R.NEED_BASE + at(R.NEED_SEAT, leg) * weight));

  const s = {
    calling, solo, leg: startLeg, legs, height: R.START, worked: 0, need: needOf(startLeg), rest: 0, over: null, t: 0,
    panels: [], orders: [], hands: null, fog: 0, targets: seats.map(() => null),
    tally: seats.map(() => ({ score: 0, points: 0, calls: 0, clean: 0, worked: 0, early: 0, missed: 0, landed: 0, idle: 0 })),
  };
  let id = 0, started = false, wait = [], plan = [];

  const pickOf = (list) => list[Math.floor(rand() * list.length)];
  function shuffled(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const gapOf = (seat) => Math.max(R.GAP_LEAST, (R.GAP * 40) / seats[seat].pace);
  const fits = (panel, control, without = null) => !panel.some((c) => c !== without && c.name[0] === control.name[0]);

  /* A panel at a time round the crew, so that a short deck is shared. */
  function deal() {
    const size = at(R.SIZE, s.leg);
    const pool = shuffled(deck.filter((c) => !ORDER_STARTS.includes(c.name[0])));
    s.panels = seats.map(() => []);
    for (let round = 0; round < size; round++) {
      for (let seat = 0; seat < n; seat++) {
        const i = pool.findIndex((c) => fits(s.panels[seat], c));
        if (i < 0) continue;
        const [c] = pool.splice(i, 1);
        s.panels[seat].push({ name: c.name, settings: c.settings, orders: c.orders, at: Math.floor(rand() * c.settings.length), rung: -1 });
      }
    }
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
    deal();
    draw();
    wait = seats.map((_, i) => 0.3 + rand() * gapOf(i));
  }
  newLeg();

  const orderOf = (seat) => s.orders.find((o) => o.caller === seat) || null;
  const openOn = (control) => s.orders.some((o) => o.control === control);
  const against = (seat) => s.orders.filter((o) => o.holder === seat).length;
  const holderOf = (control) => s.panels.findIndex((p) => p.includes(control));

  function newOrder(caller) {
    const free = (seat) => against(seat) < R.AGAINST && s.panels[seat].some((c) => !openOn(c));
    const others = seats.map((_, i) => i).filter((i) => i !== caller && free(i));
    const self = free(caller);
    const other = n === 1 ? false : rand() < (n === 2 ? R.OTHER_TWO : R.OTHER);
    let holder;
    if (other && others.length) holder = pickOf(others);
    else if (self) holder = caller;
    else if (others.length) holder = pickOf(others);
    else return false;
    const control = pickOf(s.panels[holder].filter((c) => !openOn(c)));
    const setting = pickOf(control.settings.map((_, i) => i).filter((i) => i !== control.at));
    const text = control.orders[setting];
    const work = control.name.length + 1 + control.settings[setting].length;
    const total = R.BASE + (text.length * keyTime(seats[caller].pace) + work * keyTime(seats[holder].pace)) * at(R.SLACK, s.leg);
    const decoy = solo && !!seats[caller].game && !!seats[holder].game;
    const o = { id: ++id, caller, holder, control, setting, text, typed: 0, lost: new Set(), called: false, left: total, total, decoy };
    s.orders.push(o);
    on("order", { order: o });
    return true;
  }
  /* An order leaves the line, worked or not. */
  function resolve(o) {
    s.orders.splice(s.orders.indexOf(o), 1);
    o.control.rung = -1;
    if (s.targets[o.caller]?.kind === "order") s.targets[o.caller] = null;
    wait[o.caller] = gapOf(o.caller);
  }

  function end(how) {
    s.over = how;
    s.hands = null;
    s.targets = seats.map(() => null);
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
    s.targets = seats.map(() => null);
    for (const p of s.panels) for (const c of p) c.rung = -1;
    if (s.leg + 1 >= legs) { end("made"); return; }
    s.rest = R.REST;
  }
  function work(o, early) {
    const seat = o.holder;
    resolve(o);
    if (!o.decoy) {
      const t = s.tally[seat];
      t.worked++;
      if (early) t.early++;
      point(seat, letters(o.control.name) + letters(o.control.settings[o.setting]));
      s.worked++;
      rise(R.LIFT * move);
    }
    on("worked", { order: o, early });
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
      else if (e.kind === "fog") { s.fog = R.FOG_S; on("fog-start", {}); }
      else swap();
    }
  }
  function startHands() {
    const word = pickOf(hands).word;
    s.hands = {
      word,
      seats: seats.map((x) => ({ typed: 0, landed: false, left: R.HANDS_BASE + word.length * keyTime(x.pace) * R.HANDS_SLACK })),
    };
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
    if (!moves.length) return;
    const m = pickOf(moves);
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
  function callKey(seat, ch) {
    const o = orderOf(seat);
    if (!same(ch, o.text[o.typed])) { o.lost.add(o.typed); return "bad"; }
    o.typed++;
    if (o.typed < o.text.length) return "ok";
    o.called = true;
    s.targets[seat] = null;
    const clean = !o.lost.size;
    const t = s.tally[seat];
    t.calls++;
    if (clean) t.clean++;
    point(seat, letters(o.text));
    on("call-done", { order: o, clean });
    /* No call rings in fog. In direct calling a finished call is the only
       thing on the line, so the crew can still read it there. */
    if ((direct || clean) && !s.fog) { o.control.rung = o.setting; on("ring", { order: o }); }
    /* Direct calling: the order is looked at again now. If the control
       already stands where it is wanted, it is worked here. */
    if (direct && o.control.at === o.setting) work(o, false);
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
    const o = s.orders.find((x) => x.control === c && x.setting === c.at && (!direct || x.called));
    if (o) work(o, !o.called);
    else on("changed", { seat, control: c.name, setting: c.at });
    return "done";
  }

  function key(seat, ch) {
    if (s.over || s.rest > 0 || typeof ch !== "string" || ch.length !== 1) return "ignore";
    const h = s.hands?.seats[seat];
    if (h && !h.landed && h.left > 0) return handsKey(seat, ch);
    if (s.targets[seat]) return s.targets[seat].kind === "order" ? callKey(seat, ch) : controlKey(seat, ch);
    const o = orderOf(seat);
    if (o && !o.called && same(ch, o.text[0])) {
      s.targets[seat] = { kind: "order" };
      /* A call taken up again goes on from where it was. */
      if (o.typed > 0) return "ok";
      return callKey(seat, ch);
    }
    const c = s.panels[seat].find((x) => same(ch, x.name[0]));
    if (c) {
      s.targets[seat] = { kind: "control", control: c, typed: 0, setting: -1 };
      return controlKey(seat, ch);
    }
    s.tally[seat].idle++;
    return "ignore";
  }
  /* A call keeps its letters; work on a control is lost. */
  function letGo(seat) { s.targets[seat] = null; }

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
      resolve(o);
      on("out", { order: o });
      if (!o.decoy) {
        s.tally[o.holder].missed++;
        fall(R.DROP * move);
        if (s.over) return;
      }
    }
    fall(at(R.SINK, s.leg) * wind * dt);
    if (s.over) return;
    for (let i = 0; i < n; i++) {
      if (orderOf(i)) continue;
      wait[i] -= dt;
      if (wait[i] <= 0) newOrder(i);
    }
  }

  /* The line: the calls for this seat's panel, then the newest of the
     others, oldest first so that a place says nothing. */
  function lineFor(seat) {
    const shown = s.orders.filter((o) => o.caller !== seat && (direct ? o.called : o.typed > 0));
    const mine = shown.filter((o) => o.holder === seat);
    const rest = shown.filter((o) => o.holder !== seat).sort((a, b) => b.id - a.id);
    return mine.concat(rest.slice(0, Math.max(0, R.LINE - mine.length))).sort((a, b) => a.id - b.id).map((o) => ({
      id: o.id,
      caller: o.caller,
      said: direct ? o.text : [...o.text.slice(0, o.typed)].map((c, i) => (o.lost.has(i) ? "\u00b7" : c)).join(""),
      done: o.called,
      left: o.left,
      total: o.total,
    }));
  }
  function view(seat) {
    const o = orderOf(seat), target = s.targets[seat], h = s.hands?.seats[seat];
    return {
      leg: s.leg, legName: s.leg, height: s.height, worked: s.worked, need: s.need, rest: s.rest, over: s.over,
      order: o ? { text: o.text, typed: o.typed, lost: [...o.lost], left: o.left, total: o.total, called: o.called } : null,
      panel: s.panels[seat].map((c) => ({
        name: c.name, settings: [...c.settings], at: c.at, rung: c.rung,
        typed: target?.kind === "control" && target.control === c ? target.typed : 0,
      })),
      line: lineFor(seat),
      hands: h ? { word: s.hands.word, typed: h.typed, landed: h.landed, left: h.left } : null,
      fog: s.fog,
      target: !target ? null : target.kind === "order" ? { kind: "order" } : { kind: "control", name: target.control.name },
    };
  }

  return { state: s, key, letGo, step, view, holderOf, LEGS: legs };
}
