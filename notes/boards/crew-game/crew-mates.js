/* Seats played by the game, and the simulator's scripted people. A mate
   sees only view(seat) and types only through key(seat, ch), as a person
   does. Time is in seconds, and every draw comes from `rand`.

   A temper:
     wpm    how fast it types
     slip   the chance that a key is wrong
     wake   seconds before it notices a new thing to do
     reads  the chance each second that it spots a call for its panel
            that did not ring
     infers takes a control's name alone for the call, when it has only
            two settings and so only one it can be moved to */

export const TEMPERS = Object.freeze({
  steady: Object.freeze({ wpm: 40, slip: 1 / 30, wake: 0.8, reads: 0.6 }),
  quick: Object.freeze({ wpm: 55, slip: 1 / 18, wake: 0.4, reads: 0.7 }),
  sleepy: Object.freeze({ wpm: 30, slip: 1 / 25, wake: 1.8, reads: 0.35 }),
  careful: Object.freeze({ wpm: 34, slip: 1 / 80, wake: 1.0, reads: 0.8 }),
});
/* An attentive person, for the simulator. */
export const person = (wpm, slipOneIn = 30) => ({ wpm, slip: 1 / slipOneIn, wake: 0.6, reads: 0.9, infers: true });

/* Whether a word can be made out in what has been said: all of it there
   as a word of its own, with at least half its letters not lost. A lost
   letter may stand for a space. */
const edge = (ch) => ch === undefined || ch === " " || ch === "\u00b7";
function readable(said, word) {
  for (let i = 0; i + word.length <= said.length; i++) {
    if (!edge(said[i - 1]) || !edge(said[i + word.length])) continue;
    let real = 0, j = 0;
    for (; j < word.length; j++) {
      if (said[i + j] === word[j]) real++;
      else if (said[i + j] !== "\u00b7") break;
    }
    if (j === word.length && real * 2 >= word.length) return true;
  }
  return false;
}
/* A seat's own order, when it is for its own panel: it can read the
   whole sentence, and its call shows on no line of its own. In open
   calling the control can be worked at once; in direct calling only
   after the call, so it is asked for only then. */
export function own(view) {
  if (!view.order) return null;
  for (const c of view.panel) {
    const setting = wanted(view.order.text, c, false);
    if (setting >= 0) return { name: c.name, setting };
  }
  return null;
}
/* The setting a call wants of a control, or -1 when it cannot be made
   out. Kept, since the same words are looked at many times a second. */
const made = new Map();
function wanted(said, c, infers) {
  const key = `${said}|${c.name}|${c.at}|${c.settings.length}|${infers}`;
  let setting = made.get(key);
  if (setting === undefined) {
    const low = said.toLowerCase();
    setting = -1;
    if (c.name.split(" ").every((w) => readable(low, w))) {
      setting = c.settings.findIndex((w, i) => i !== c.at && readable(low, w));
      if (setting < 0 && infers && c.settings.length === 2) setting = 1 - c.at;
    }
    if (made.size > 20000) made.clear();
    made.set(key, setting);
  }
  return setting;
}
/* The calls on the line that can be read as being for this panel. */
export function read(view, infers = false) {
  const out = [];
  for (const call of view.line) {
    for (const c of view.panel) {
      const setting = wanted(call.said, c, infers);
      if (setting >= 0) out.push({ id: call.id, name: c.name, setting, left: call.left });
    }
  }
  return out;
}

export function mate(temper, { rand = Math.random, calling = "open" } = {}) {
  const keyTime = 12 / temper.wpm;
  const gap = () => keyTime * (0.75 + rand() * 0.5);
  const WRONG = "0";
  let t = 0, now = 0, looked = 0, goal = null;
  const seen = new Map(), spotted = new Set();

  /* A thing is noticed `wake` seconds after it first shows. */
  function awake(what) {
    if (!seen.has(what)) seen.set(what, now);
    return now - seen.get(what) >= temper.wake;
  }
  /* Each call for its panel is looked for while it stands on the line. */
  function look(view, dt) {
    for (const r of read(view, temper.infers)) {
      if (!spotted.has(r.id) && rand() < 1 - (1 - temper.reads) ** dt) spotted.add(r.id);
    }
  }
  function choose(view) {
    const mine = own(view);
    if (mine && (view.order.called || calling === "open")) {
      return awake(`own ${view.order.text}`) ? { kind: "control", ...mine } : null;
    }
    if (view.order && !view.order.called) {
      return awake(`order ${view.order.text}`) ? { kind: "order" } : null;
    }
    for (const c of view.panel) {
      if (c.rung >= 0 && c.rung !== c.at && awake(`rung ${c.name} ${c.rung}`)) return { kind: "control", name: c.name, setting: c.rung };
    }
    const found = read(view, temper.infers).filter((r) => spotted.has(r.id)).sort((a, b) => a.left - b.left)[0];
    if (found && awake(`read ${found.id}`)) return { kind: "control", name: found.name, setting: found.setting };
    return null;
  }
  function act(game, seat) {
    const view = game.view(seat);
    if (view.over || view.rest > 0) { goal = null; return 0.1; }
    const h = view.hands;
    if (h && !h.landed && h.left > 0) {
      if (!awake(`hands ${view.leg} ${view.worked} ${h.word}`)) return 0.1;
      game.key(seat, rand() < temper.slip ? WRONG : h.word[h.typed]);
      return gap();
    }
    if (!view.target) {
      goal = choose(view);
      if (!goal) return 0.1;
    } else if (!goal || goal.kind !== view.target.kind) {
      game.letGo(seat);
      return 0.1;
    }
    let ch;
    if (goal.kind === "order") {
      if (!view.order || view.order.called) { goal = null; game.letGo(seat); return 0.1; }
      ch = view.order.text[view.target ? view.order.typed : 0];
    } else {
      const c = view.panel.find((x) => x.name === goal.name);
      if (!c || c.at === goal.setting) { goal = null; game.letGo(seat); return 0.1; }
      const head = `${c.name} `, i = view.target ? c.typed : 0;
      ch = i < head.length ? head[i] : c.settings[goal.setting][i - head.length];
    }
    const result = game.key(seat, rand() < temper.slip ? WRONG : ch);
    if (result === "bad") return gap() * 1.5;
    /* A breath after a thing is finished, to find the next. */
    return result === "done" ? gap() + 0.3 : gap();
  }
  return {
    temper,
    step(dt, game, seat) {
      now += dt;
      t -= dt;
      /* Four looks a second are enough. */
      if (now - looked >= 0.25) { look(game.view(seat), now - looked); looked = now; }
      for (let i = 0; t <= 0 && i < 9; i++) t += act(game, seat);
    },
  };
}
