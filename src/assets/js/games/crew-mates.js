/* All Hands: the seats played by the game, and a gate's scripted person. A mate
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

import { MATES } from "./crew-words.js";

export const TEMPERS = Object.freeze({
  steady: Object.freeze({ wpm: 40, slip: 1 / 30, wake: 0.8, reads: 0.6 }),
  quick: Object.freeze({ wpm: 55, slip: 1 / 18, wake: 0.4, reads: 0.7 }),
  sleepy: Object.freeze({ wpm: 30, slip: 1 / 25, wake: 1.8, reads: 0.35 }),
  careful: Object.freeze({ wpm: 34, slip: 1 / 80, wake: 1.0, reads: 0.8 }),
});
/* An attentive person, for the gate. */
export const person = (wpm, slipOneIn = 30) => ({ wpm, slip: 1 / slipOneIn, wake: 0.6, reads: 0.9, infers: true });

/* The settings a call may want of a control, as far as can be made out.
   A word the wind took shows as three dots: one half of a name is enough
   to try, and with near names about, it may be the wrong one. Kept, since
   the same words are looked at many times a second. */
const GONE = "\u00b7\u00b7\u00b7";
const made = new Map();
function wanted(said, c, infers, done) {
  const key = `${said}|${c.name}|${c.at}|${c.settings.join()}|${infers}|${done}`;
  let found = made.get(key);
  if (found === undefined) {
    const words = said.toLowerCase().split(" "), [a, b] = c.name.split(" ");
    let sure = 0;
    for (let i = 0; i + 1 < words.length; i++) {
      if (words[i] === a && words[i + 1] === b) sure = 2;
      else if ((words[i] === a && words[i + 1] === GONE) || (words[i] === GONE && words[i + 1] === b)) sure = Math.max(sure, 1);
    }
    let setting = -1;
    if (sure) {
      setting = c.settings.findIndex((w) => words.includes(w));
      /* With two settings there is only one to move to. */
      if (setting < 0 && c.settings.length === 2 && (infers || (done && words.includes(GONE)))) setting = 1 - c.at;
    }
    found = setting >= 0 && setting !== c.at ? { setting, sure } : null;
    if (made.size > 20000) made.clear();
    made.set(key, found);
  }
  return found;
}
/* The calls on the line that can be read as being for this panel. */
export function read(view, infers = false) {
  const out = [];
  for (const call of view.line) {
    for (const c of view.panel) {
      const f = wanted(call.said, c, infers, call.done);
      if (f) out.push({ id: call.id, name: c.name, setting: f.setting, sure: f.sure, left: call.left });
    }
  }
  return out;
}
/* A seat's own orders, in hand or waiting, that are for its own panel: it
   can read the whole sentence, and they show on no line of its own. */
export function own(view) {
  const mine = view.order ? view.waiting.concat({ id: view.order.text, ...view.order }) : view.waiting;
  const out = [];
  for (const o of mine) {
    for (const c of view.panel) {
      const f = wanted(o.text, c, false, true);
      if (f && f.sure === 2) out.push({ id: o.id, name: c.name, setting: f.setting, left: o.left });
    }
  }
  return out;
}

/* Reading and reacting take time too, and a faster typist is somewhat
   quicker at both: the time goes as the square root of 40 / wpm, so a
   typist of 80 wpm needs 0.71 of the seconds of one of 40, and one of 20
   needs 1.41. A temper's wake and reads are what they are at 40. */
export const readingTime = (wpm) => Math.sqrt(40 / wpm);

export function mate(temper, { rand = Math.random } = {}) {
  const slow = readingTime(temper.wpm);
  const keyTime = 12 / temper.wpm;
  const gap = () => keyTime * (0.75 + rand() * 0.5);
  const WRONG = "0";
  let t = 0, now = 0, looked = 0, goal = null;
  const seen = new Map(), spotted = new Set(), tried = new Set();

  /* A thing is noticed `wake` seconds after it first shows. */
  function awake(what) {
    if (!seen.has(what)) seen.set(what, now);
    return now - seen.get(what) >= temper.wake * slow;
  }
  /* Each call for its panel is looked for while it stands on the line. */
  function look(view, dt) {
    for (const r of read(view, temper.infers)) {
      if (!spotted.has(r.id) && rand() < 1 - (1 - temper.reads) ** (dt / slow)) spotted.add(r.id);
    }
  }
  /* The most pressing thing first: a rung control, an order of its own for
     its own panel, a call read off the line, or the order in hand. */
  function choose(view) {
    const lines = read(view, temper.infers), list = [];
    for (const c of view.panel) {
      if (c.rung < 0 || c.rung === c.at) continue;
      const l = lines.find((r) => r.name === c.name && r.setting === c.rung);
      list.push({ kind: "control", name: c.name, setting: c.rung, left: l ? l.left : 20, what: `rung ${c.name} ${c.rung}` });
    }
    for (const o of own(view)) list.push({ kind: "control", ...o, what: `own ${o.id} ${o.name}` });
    for (const r of lines) {
      if (!spotted.has(r.id) || tried.has(`${r.id} ${r.name}`)) continue;
      /* A half-heard name is tried after anything certain. */
      list.push({ kind: "control", ...r, left: r.left + (r.sure < 2 ? 8 : 0), what: `read ${r.id} ${r.name}` });
    }
    if (view.order) list.push({ kind: "order", left: view.order.left, what: `order ${view.order.text}` });
    return list.filter((x) => awake(x.what)).sort((a, b) => a.left - b.left)[0] || null;
  }
  function act(game, seat) {
    const view = game.view(seat);
    if (view.over || view.rest > 0) { goal = null; return 0.1; }
    const h = view.hands;
    if (h && !h.landed && h.left > 0) {
      if (!awake(`hands ${view.leg} ${view.worked} ${h.word}`)) return 0.1;
      /* All hands let go of everything: what is most pressing is looked for
         afresh after it, as a person looks at the panel again. */
      goal = null;
      game.key(seat, rand() < temper.slip ? WRONG : h.word[h.typed]);
      return gap();
    }
    if (!view.target) {
      goal = choose(view);
      if (!goal) return 0.1;
    } else if (!goal || goal.kind !== view.target.kind) {
      /* An order begun comes back to the hand by itself; letting it go for a
         machine is a key, as a person's Enter is. */
      goal = choose(view);
      if (!goal || goal.kind !== view.target.kind) {
        const enter = view.target.kind === "order";
        game.letGo(seat);
        return enter ? gap() : 0.1;
      }
    }
    let ch;
    if (goal.kind === "order") {
      if (!view.order) { goal = null; game.letGo(seat); return 0.1; }
      ch = view.order.text[view.target ? view.order.typed : 0];
    } else {
      const c = view.panel.find((x) => x.name === goal.name);
      if (!c || c.at === goal.setting) { goal = null; game.letGo(seat); return 0.1; }
      const head = `${c.name} `, i = view.target ? c.typed : 0;
      ch = i < head.length ? head[i] : c.settings[goal.setting][i - head.length];
    }
    const result = game.key(seat, rand() < temper.slip ? WRONG : ch);
    if (result === "done" && goal.id !== undefined) tried.add(`${goal.id} ${goal.name}`);
    if (result === "bad") return gap() * 1.5;
    /* A breath after a thing is finished, to find the next. */
    return result === "done" ? gap() + 0.3 * slow : gap();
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

const paceOf = (n) => Math.max(15, Math.min(130, Math.round(n / 5) * 5));

/* One person's crew: the person, then the three the game plays, each with
   its temper sized to the person's pace. */
export function crewFor(pace) {
  return [{ name: "You", pace, game: false }, ...MATES.map(({ name, temper }) => {
    const own = paceOf((pace * TEMPERS[temper].wpm) / TEMPERS.steady.wpm);
    return { name, pace: own, game: true, temper: { ...TEMPERS[temper], wpm: own } };
  })];
}
