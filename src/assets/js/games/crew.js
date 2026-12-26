/* All Hands (plans/crew-game.md): an airship on a mail run, one person at
   the keys and three crew the game plays. Each seat has a panel of oddly
   named controls and is handed orders, mostly for another seat's panel.
   Typing is the calling: the letters go out on the line as they are typed.

   This file joins the parts and holds no rule of its own:
     games/crew-rules.js     the run: panels, orders, height, legs, events
     games/crew-mates.js     the seats the game plays
     games/crew-words.js     the controls, the orders, and the game's words
     games/crew-scene.js     the stage (crew-ship.js, crew-places.js)
     games/crew-controls.js  the machines on the panel

   The game draws its own line (`ownsLine`): the order's slip and the calls
   stand on the stage, and the typing field is there for a phone and a
   screen reader and is not seen. */

import { voyage } from "./crew-rules.js";
import { crewFor, mate } from "./crew-mates.js";
import { CONTROLS, HANDS, LEGS, LINES } from "./crew-words.js";
import { createSky } from "./crew-scene.js";
import { BANDS, createPeople, seatShape } from "./crew-ship.js";
import { controlTile } from "./crew-controls.js";
import sounds from "./crew-sounds.js";
import { VOYAGE } from "./score/themes.js";
import { getActive } from "../profiles.js";
import { myPicture } from "../social/my-picture.js";
import { ownWorn, showWornOn } from "../social/worn.js";
import { parsePicture } from "../og/picture.js";
import { mulberry32 } from "../util/rng.js";

const GONE = "\u00b7\u00b7\u00b7";
/* The stage keeps the run's end in sight this long before the card. */
const OVER_MS = 2200;
const fill = (text, ...args) => args.reduce((t, a) => t.replace("{}", a), text);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};
const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
const byLeg = (row, leg) => row[Math.min(leg, row.length - 1)];

/* A seat's mark: the stage's own shape, as SVG. */
function markPath(seat) {
  let d = "";
  const f = (n) => Math.round(n * 100) / 100;
  seatShape({
    beginPath() {},
    closePath() { d += "Z"; },
    moveTo(x, y) { d += `M${f(x)} ${f(y)}`; },
    lineTo(x, y) { d += `L${f(x)} ${f(y)}`; },
    rect(x, y, w, h) { d += `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`; },
    arc(x, y, r) { d += `M${f(x - r)} ${y}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`; },
  }, seat, 10, 10, 7.6);
  return d;
}
const markSvg = (seat) => `<svg class="gx-crew__mark" viewBox="0 0 20 20" aria-hidden="true"><path fill="${BANDS[seat % BANDS.length]}" d="${markPath(seat)}"/></svg>`;
const WIND = '<svg class="gx-crew__wind" viewBox="0 0 12 10" aria-hidden="true"><path d="M0 3h6.500a1.6 1.6 0 1 0-1.600-1.800M0 5.500h9.500a1.800 1.800 0 1 1-1.800 2M1.500 8h3"/></svg>';
/* Orders worked are mail delivered: an envelope before the ring of dots. */
const MAIL = '<svg class="gx-crew__mail" viewBox="0 0 18 14" aria-hidden="true"><path d="M1.500 1.500h15v11h-15ZM1.500 2.500l7.500 6 7.500-6"/></svg>';
const PINE = '<svg viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M7 0l4 6H9l4 6H8v2H6v-2H1l4-6H3Z"/></svg>';

/* A trial, by the page's address: ?pick=letters or ?pick=numbers shows what
   to type for a picked machine, and takes a tap or a click for the pick.
   With neither, the game is as it was. */
const PICK = (() => {
  const by = typeof location === "object" ? new URLSearchParams(location.search).get("pick") : null;
  return by === "letters" || by === "numbers" ? by : "";
})();
const keyCap = () => {
  const cap = el("kbd", "gx-crew__cap");
  cap.setAttribute("aria-hidden", "true");
  return cap;
};
const clockBar = (cls) => {
  const clock = el("span", cls), bar = el("i");
  clock.setAttribute("aria-hidden", "true");
  clock.append(bar);
  return { clock, bar };
};

/* Three different heads for the three game crew, none like the person's. */
const KIN = { "female-tuft": "female", "orangutan-pads": "orangutan" };
function crewPeople() {
  const profile = getActive() || {};
  const pic = parsePicture(myPicture(profile));
  const own = pic && pic.kind === "mark" ? pic : { who: "gorilla", face: "original" };
  const kin = (who) => KIN[who] || who;
  const others = ["female", "chimpanzee", "orangutan", "gorilla"].filter((w) => w !== kin(own.who)).slice(0, 3);
  return [
    { who: own.who, face: own.face, worn: ownWorn(profile), show: showWornOn(profile) },
    ...others.map((who, i) => ({ who, face: ["calm", "determined", "original"][i] })),
  ];
}
function themeNow(node) {
  const css = getComputedStyle(node);
  const paper = css.getPropertyValue("--bg-2").trim() || "#fff";
  const ink = css.getPropertyValue("--fg-0").trim() || "#111";
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(paper);
  const dark = !!m && (parseInt(m[1], 16) + parseInt(m[2], 16) + parseInt(m[3], 16)) / 3 < 128;
  return { ink, paper, dark };
}

export default {
  id: "crew",
  sounds,
  score: () => VOYAGE,
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyz ",
  hud: () => [{ id: "leg", label: LINES.hud.leg }, { id: "score", label: LINES.hud.score }],
  startSay: () => "Each order is read out. Type it to call it. Type the name of a control on your panel, a space, and a setting to work it.",

  async create(api) {
    const { stage, line } = api;
    const arena = stage.closest(".gx-arena");
    const pace = api.pace || 40;
    const rand = api.rand || Math.random;
    const crew = crewFor(pace);
    const sound = (name, how) => api.sound(name, how);

    /* ---------------- the stage's parts ---------------- */
    stage.classList.add("gx-crew");
    line.classList.add("gx-crew-line");
    /* The stage is read by a screen reader here: the slips and the panel
       are text, and only the drawing is hidden. */
    stage.removeAttribute("aria-hidden");
    stage.innerHTML = `<div class="gx-crew__flight">
        <div class="gx-crew__scene">
          <canvas class="gx-crew__sky" aria-hidden="true"></canvas>
          <div class="gx-crew__top">
            <p class="gx-crew__chip gx-crew__legname"></p>
            <p class="gx-crew__chip gx-crew__orders" role="img">${MAIL}<span class="gx-crew__pips" aria-hidden="true"></span></p>
          </div>
          <div class="gx-crew__gauge" role="img"><b></b><span class="gx-crew__track"><i></i></span>${PINE}</div>
        </div>
        <div class="gx-crew__calls">
          <p class="gx-crew__fog" hidden>${LINES.labels.fog}</p>
          <div class="gx-crew__linebox"><ul class="gx-crew__line" aria-label="${LINES.labels.line}"></ul></div>
          <p class="gx-crew__more" hidden></p>
        </div>
        <div class="gx-crew__mine">
          <div class="gx-crew__order gx-crew__slip">
            <p class="gx-crew__orderhead"><span>${LINES.labels.order}</span><span class="gx-crew__orderstate"></span></p>
            <p class="gx-crew__sentence"></p>
            <span class="gx-crew__clock" aria-hidden="true"><i></i></span>
            <p class="gx-crew__hint" hidden></p>
          </div>
          <ul class="gx-crew__waiting"></ul>
        </div>
        <div class="gx-crew__hands" hidden>
          <p class="gx-crew__cry"></p><p class="gx-crew__word"></p><ul class="gx-crew__seats"></ul><p class="gx-crew__handsend"></p>
        </div>
      </div>
      <div class="gx-crew__console"><ul class="gx-crew__panel" aria-label="${LINES.labels.panel}"></ul></div>
      <div class="gx-crew__rest" hidden><div><p class="gx-crew__made"></p><p class="gx-crew__next"></p><p class="gx-crew__nextline"></p></div></div>`;
    const q = (c) => stage.querySelector(`.gx-crew__${c}`);
    const flight = q("flight");
    const ui = {
      canvas: q("sky"), legName: q("legname"), orders: q("orders"), pips: q("pips"), gauge: q("gauge"),
      height: q("gauge").querySelector("b"), bar: q("track").firstElementChild,
      fog: q("fog"), linebox: q("linebox"), line: q("line"), more: q("more"),
      order: q("order"), state: q("orderstate"), sentence: q("sentence"), clock: q("clock").firstElementChild, hint: q("hint"), waiting: q("waiting"),
      hands: q("hands"), cry: q("cry"), word: q("word"), seats: q("seats"), handsEnd: q("handsend"),
      panel: q("panel"), rest: q("rest"), made: q("made"), next: q("next"), nextLine: q("nextline"),
    };

    const people = crewPeople();
    const sky = createSky(ui.canvas, { reduced: api.reduced, people, theme: themeNow(stage) });

    /* The trial's own parts: the order's small row, its key cap, and a face
       for each seat, cut once from the figures at the windows. */
    const trial = PICK ? {} : null;
    const faces = [];
    if (trial) {
      stage.classList.add("gx-crew--pick");
      ui.head = ui.order.querySelector(".gx-crew__orderhead span");
      trial.cap = keyCap();
      ui.sentence.before(trial.cap);
      trial.row = el("div", "gx-crew__pickrow gx-crew__slip");
      trial.row.hidden = true;
      trial.row.setAttribute("role", "button");
      trial.row.tabIndex = -1;
      trial.rowCap = keyCap();
      trial.rowText = el("span", "gx-crew__said");
      const { clock, bar } = clockBar("gx-crew__clock");
      trial.rowClock = bar;
      trial.row.append(trial.rowCap, trial.rowText, clock);
      /* The person's calls that rang a mate's machine: a bare clock each,
         along the big box's foot. */
      trial.away = el("div", "gx-crew__away");
      trial.away.setAttribute("aria-hidden", "true");
      trial.bars = [0, 1].map(() => clockBar("gx-crew__clock"));
      trial.away.append(...trial.bars.map((b) => b.clock));
      ui.order.append(trial.away);
    }

    /* ---------------- the run ---------------- */
    const run = {
      t: 0, dirty: true, painted: 0, over: 0, typedAt: crew.map(() => -9), mood: crew.map(() => null), ranOut: null, gone: [],
      ordersSeen: 0, callsDone: 0, hintFirst: 0, taught: null, badRun: 0, combo: 0, rungAt: new Map(), rungWaits: [], wrongControl: 0, missedKeys: {},
      hands: null, handsEnd: null, handsMissed: 0, legsMade: 0, live: [],
      started: false, pointAt: 0, picked: "", back: false,
    };
    const announce = (text) => run.live.push(text);
    const mates = crew.map((s, i) => (i ? mate({ ...s.temper }, { rand: mulberry32(Math.floor(rand() * 1e9) + i) }) : null));
    const game = voyage({
      seats: crew.map((s) => ({ pace: s.pace, game: s.game })), deck: CONTROLS, hands: HANDS, solo: true, legs: LEGS.length,
      rand, on: (name, detail) => heard(name, detail),
    });
    const S = game.state;
    /* The hand that types for a seat the game plays. */
    const proxy = { view: game.view, key: (s, ch) => press(s, ch), letGo: (s) => game.letGo(s) };

    function heard(name, d) {
      run.dirty = true;
      if (name === "order") {
        if (d.order.caller === 0) {
          run.ordersSeen++;
          run.ranOut = null;
          announce(fill(LINES.live.newOrder, d.order.text));
          sound("order");
        }
      } else if (name === "call-done") {
        const caller = d.order.caller;
        if (caller === 0 || d.order.holder === 0) sound(d.clean ? "call" : "rough", caller === 0 ? {} : { pan: 0.3 });
        if (caller !== 0) {
          /* Spoken once, when the call is finished, and whole: every
             call, from the order itself. Read from the line, a call that
             the line had no place for was never spoken, one to five in
             a run, and a call nobody hears cannot be worked by somebody
             who listens. */
          run.callsDone++;
          /* In the trial a call that rang the person's own machine is spoken
             by its ring alone, which says what to do. */
          if (!(PICK && d.order.holder === 0 && d.order.rang)) announce(fill(LINES.live.onLine, game.said(d.order).replaceAll(GONE, LINES.labels.blank)));
        }
      } else if (name === "gap") {
        if (d.seat === 0) sound("gap");
      } else if (name === "let-go") {
        if (d.seat === 0) run.badRun = 0;
      } else if (name === "ring") {
        const o = d.order;
        if (o.holder === 0) {
          run.rungAt.set(o.id, run.t);
          announce(fill(LINES.live.rang, o.control.name, o.control.settings[o.setting]));
          sound("ring");
        }
      } else if (name === "worked") {
        const o = d.order;
        if (run.rungAt.has(o.id)) { run.rungWaits.push(run.t - run.rungAt.get(o.id)); run.rungAt.delete(o.id); }
        run.mood[o.holder] = { mood: "proud", until: run.t + 1.2 };
        if (!o.decoy) {
          sky.on("worked", d);
          sound("work", { combo: run.combo++ });
          if (o.holder === 0 || o.caller === 0) announce(fill(LINES.live.worked, Math.round(Math.min(100, S.height))));
        }
      } else if (name === "streak") {
        sky.on("streak", d);
        api.streak(d.n);
      } else if (name === "changed") {
        if (d.seat === 0) { run.wrongControl++; sound("turn"); }
      } else if (name === "out") {
        const o = d.order;
        run.rungAt.delete(o.id);
        if (o.caller === 0) {
          if (!o.called) run.ranOut = { text: o.text, at: run.t };
          else run.gone.push({ id: o.id, text: o.text, lostWords: [...o.lost], at: run.t });
        }
        if (!o.decoy) {
          run.combo = 0;
          run.mood[o.holder] = { mood: "missed", until: run.t + 1.4 };
          sky.on("missed", d);
          sound("out");
          api.lost(o.text);
          if (o.caller === 0 || o.holder === 0) announce(fill(LINES.live.ranOut, Math.round(S.height)));
        }
      } else if (name === "hands-start") {
        run.hands = { word: d.word, cry: HANDS.find((h) => h.word === d.word)?.cry || LINES.labels.hands };
        run.handsEnd = null;
        sky.on("hands-start", d);
        announce(fill(LINES.live.allHands, d.word));
        sound("hands");
      } else if (name === "hands-end") {
        if (d.missed.includes(0)) run.handsMissed++;
        run.handsEnd = { inStep: d.inStep, missed: d.missed, until: run.t + 1.6 };
        sky.on("hands-end", d);
        if (d.inStep) sound("step");
        else {
          for (const i of d.missed) run.mood[i] = { mood: "missed", until: run.t + 1.4 };
          sky.on("missed", d);
          sound("out");
        }
        announce(d.inStep ? `${LINES.labels.inStep}.` : fill(LINES.live.missed, d.missed.map((i) => crew[i].name).join(", ")));
      } else if (name === "fog-start" || name === "fog-end") {
        sky.on(name, d);
        if (name === "fog-start") { sound("fog"); announce(`${LINES.labels.fog}.`); }
      } else if (name === "swap") {
        sky.on("swap", d);
        sound("swap");
      } else if (name === "leg-made") {
        run.legsMade++;
        sky.on("leg-made", d);
        announce(fill(LINES.live.legMade, LEGS[d.leg].name));
        sound("leg");
      } else if (name === "leg-start") {
        sky.on("leg-start", d);
        run.ranOut = null;
      } else if (name === "lost" || name === "made") {
        sky.on(name, d);
        announce(fill(LINES.live.runOver, run.legsMade));
        /* The music has an end of its own (score/music.js). */
        if (!(api.score && api.score.chord() !== null)) sound(name);
      }
    }

    /* The key a seat's target wants next, or null. */
    function wanted(seat) {
      const target = S.targets[seat], h = S.hands?.seats[seat];
      if (h && !h.landed && h.left > 0) return S.hands.word[h.typed];
      const order = S.orders.find((o) => o.caller === seat && !o.called);
      if (target?.kind === "order") return order?.text[order.typed] ?? null;
      if (target?.kind === "control") {
        const c = target.control;
        return (target.setting >= 0 ? `${c.name} ${c.settings[target.setting]}` : `${c.name} `)[target.typed] ?? null;
      }
      return null;
    }
    /* One key from any seat. */
    /* In the numbers trial the order is what is typed: its first letter takes
       it up as ever. A digit, 1 to 6, picks the machine in that place and is no
       part of any word, and 0 lets a machine go. Any other letter with nothing
       picked only counts as idle. */
    function byDigit(ch) {
      const h = S.hands?.seats[0];
      if (S.over || S.rest > 0 || (h && !h.landed && h.left > 0)) return null;
      if (/^[0-9]$/.test(ch)) {
        if (ch === "0") {
          if (S.targets[0]?.kind !== "control") return "ignore";
          game.letGo(0);
          settle();
          run.dirty = true;
          return "ok";
        }
        const c = S.panels[0][Number(ch) - 1];
        return c && game.pick(0, c.name) ? "ok" : "ignore";
      }
      if (S.targets[0] || ch.toLowerCase() === myOrder()?.text[0].toLowerCase()) return null;
      S.tally[0].idle++;
      return "ignore";
    }
    const myOrder = () => S.orders.find((o) => o.caller === 0 && !o.called);
    /* The trial's big box always shows the next key, so a call with letters
       already typed is in hand again as soon as nothing else is: its next
       letter goes on with it. */
    function settle() {
      if (PICK && !S.targets[0] && !S.hands && !S.over && !(S.rest > 0) && myOrder()?.typed > 0 && game.pickOrder(0)) run.back = true;
    }
    /* A call taken up again that way does not hold the person to it: the
       call's first letter, which takes it up in the game as it was, is no
       wrong key, and in the letters trial a machine's letter that is not the
       call's next still picks the machine. */
    function fromCall(ch) {
      const o = myOrder();
      if (!run.back || S.targets[0]?.kind !== "order" || !o || ch === o.text[o.typed]) return null;
      if (PICK === "letters" && S.panels[0].some((c) => c.name[0] === ch)) { game.letGo(0); return null; }
      return ch === o.text[0] ? "ignore" : null;
    }
    function press(seat, ch) {
      settle();
      const want = seat === 0 ? wanted(0) : null;
      const target = S.targets[seat];
      const result = (PICK === "numbers" && seat === 0 && byDigit(ch)) || (PICK && seat === 0 && fromCall(ch)) || game.key(seat, ch);
      if (PICK && seat === 0 && (result === "ok" || result === "done")) run.back = false;
      if (seat === 0 || result === "done") run.dirty = true;
      if (result === "ok" || result === "done") {
        run.typedAt[seat] = run.t;
        if (seat === 0) {
          run.badRun = 0;
          if (result === "done" && S.hands?.seats[0]?.landed) sound("landed");
        }
      } else if (result === "bad" && seat === 0) {
        if (want && want !== " ") run.missedKeys[want.toLowerCase()] = (run.missedKeys[want.toLowerCase()] || 0) + 1;
        if (target?.kind === "control" && ++run.badRun >= 2) run.hintFirst = run.t + 5;
      } else if (result === "ignore" && seat === 0 && !S.over && S.rest <= 0 && !S.hands) {
        run.hintFirst = run.t + 5;
        run.dirty = true;
      }
      return result;
    }

    function advance(dt) {
      run.t += dt;
      game.step(dt);
      mates.forEach((m, i) => { if (m && !S.over) m.step(dt, proxy, i); });
    }

    /* ---------------- painting the page ---------------- */
    const wideNow = () => window.innerWidth >= 900;
    const shortNow = () => !!arena && arena.hasAttribute("data-short") && !wideNow();
    let short = false;
    const drain = (bar, share) => {
      const to = Math.round(Math.max(0, Math.min(1, share)) * 200) / 200;
      if (bar.share !== to) { bar.share = to; bar.style.transform = `scaleX(${to})`; }
    };

    /* A sentence, letter by letter, with each word the wind took marked. */
    function words(text, lost, typed) {
      let at = 0;
      const out = [];
      text.split(" ").forEach((word, w) => {
        const gone = lost.includes(w);
        const host = el("span", gone ? "gx-crew__w is-gone" : "gx-crew__w");
        [...word].forEach((ch, k) => {
          const i = at + k;
          const cls = typed === null ? "" : i < typed ? "is-typed" : i === typed ? "is-cur" : "";
          host.append(cls ? el("span", cls, ch) : ch);
        });
        if (gone) {
          host.insertAdjacentHTML("beforeend", WIND);
          host.append(el("span", "visually-hidden", ` (${LINES.labels.lost})`));
        }
        at += word.length;
        out.push(host, typed === at ? el("span", "is-cur", " ") : " ");
        at++;
      });
      out.pop();
      return out;
    }

    /* A seat on a call's row: its mark, on the trial's short stage its face,
       and its name. */
    function whoIs(seat) {
      const who = el("span", "gx-crew__who");
      who.innerHTML = markSvg(seat);
      if (short && faces[seat]) {
        const face = el("img", "gx-crew__face");
        face.alt = "";
        face.src = faces[seat];
        who.append(face);
      }
      who.append(crew[seat].name);
      return who;
    }

    /* The calls of the line, each in a place it keeps. */
    const slots = [0, 1, 2, 3].map(() => {
      const li = el("li", "gx-crew__call is-empty gx-crew__slip");
      ui.line.append(li);
      return { li, id: null, key: "", caller: null };
    });
    let most = 0;
    /* Two calls on a short stage. In the trial, on the lowest of them, one
       while a machine is picked: the order's small row takes the other's
       room, and the count says there is one more. */
    const shortPlaces = () => (PICK && flight.hasAttribute("data-low") && S.targets[0]?.kind === "control" ? 1 : 2);
    function paintLine(v) {
      const places = Math.min(byLeg(game.consts.LINE_MOST, v.leg), short ? shortPlaces() : 4);
      if (places !== most) {
        most = places;
        slots.forEach((s, i) => { s.li.hidden = i >= most; if (i >= most) s.id = null; });
      }
      for (const s of slots) if (s.id !== null && !v.line.some((c) => c.id === s.id)) s.id = null;
      for (const c of v.line) {
        if (slots.some((s) => s.id === c.id)) continue;
        const s = slots.find((x, i) => i < most && x.id === null);
        if (!s) continue;
        s.id = c.id;
        s.fresh = true;
      }
      for (const s of slots) {
        const c = s.id === null ? null : v.line.find((x) => x.id === s.id);
        if (!c) {
          s.caller = null;
          if (s.key !== "") { s.key = ""; s.li.className = "gx-crew__call is-empty gx-crew__slip"; s.li.replaceChildren(); }
          continue;
        }
        s.caller = c.caller;
        const key = `${c.id}|${c.said}|${c.done}|${short}|${wideNow()}|${faces.length}`;
        if (s.key !== key) {
          s.key = key;
          const who = whoIs(c.caller);
          const said = el("span", "gx-crew__said");
          c.said.split(" ").forEach((word, i) => {
            if (i) said.append(" ");
            said.append(word === GONE ? el("span", "gx-crew__lost", word) : word);
          });
          const cl = el("span", "gx-crew__clock");
          cl.setAttribute("aria-hidden", "true");
          s.bar = el("i");
          cl.append(s.bar);
          s.li.className = `gx-crew__call gx-crew__slip${s.fresh ? " is-new" : ""}`;
          s.fresh = false;
          s.li.replaceChildren(who, said, cl);
          /* Beside the name on a computer, at the line's end on a phone. */
          if (c.done) (wideNow() ? who : s.li).append(el("span", "gx-crew__done", LINES.labels.called));
        }
        drain(s.bar, c.left / c.total);
      }
      ui.fog.hidden = !(v.fog > 0);
      ui.linebox.classList.toggle("is-fog", v.fog > 0);
      /* The fold: what the two places have no room for. */
      const more = short && v.more ? fill(LINES.hud.more, v.more) : "";
      setText(ui.more, more);
      if (ui.more.hidden !== !more) ui.more.hidden = !more;
    }

    const waits = [0, 1].map(() => {
      const li = el("li", "gx-crew__wait is-empty gx-crew__slip");
      ui.waiting.append(li);
      return { li, id: null, key: "" };
    });
    function paintWaiting(v) {
      run.gone = run.gone.filter((g) => run.t - g.at < 2.5);
      /* In the trial a call that rang is marked on its own machine, and only
         one that rang nothing keeps a row. */
      const open = PICK ? v.waiting.filter((w) => !w.rung) : v.waiting;
      const live = open.concat(run.gone.map((g) => ({ ...g, out: true, left: 0, total: 1, rung: false })));
      for (const w of waits) if (w.id !== null && !live.some((o) => o.id === w.id)) w.id = null;
      for (const o of live) {
        if (waits.some((w) => w.id === o.id)) continue;
        const free = waits.find((w) => w.id === null);
        if (free) free.id = o.id;
      }
      for (const w of waits) {
        const o = live.find((x) => x.id === w.id);
        if (!o) {
          if (w.key) { w.key = ""; w.li.className = "gx-crew__wait is-empty gx-crew__slip"; w.li.replaceChildren(); }
          continue;
        }
        const state = o.out ? LINES.labels.lost : o.rung ? LINES.labels.rang : LINES.labels.called;
        const key = `${o.id}|${state}`;
        if (w.key !== key) {
          w.key = key;
          const text = el("span", "gx-crew__said"), cl = el("span", "gx-crew__clock");
          text.append(...words(o.text, o.lostWords, null));
          cl.setAttribute("aria-hidden", "true");
          w.bar = el("i");
          cl.append(w.bar);
          w.li.className = "gx-crew__wait gx-crew__slip";
          w.li.replaceChildren(text, el("span", "gx-crew__waitstate", state), cl);
        }
        drain(w.bar, o.left / o.total);
      }
    }

    let sentenceWas = "";
    /* The words to type for a picked machine: its name and the setting that
       rang, or else the one it does not stand at. With two to choose from
       (three settings and no ring, or fog) both stand after the name, until
       the first letter of one is typed. */
    function machineWords(target) {
      const c = target.control;
      const rang = !(S.fog > 0) && c.rung >= 0 && c.rung !== c.at;
      const open = target.setting >= 0 ? [target.setting] : rang ? [c.rung] : c.settings.map((_, i) => i).filter((i) => i !== c.at);
      if (open.length === 1) return words(`${c.name} ${c.settings[open[0]]}`, [], target.typed);
      const at = c.name.length;
      const out = words(c.name, [], target.typed);
      out.push(target.typed === at ? el("span", "is-cur", " ") : " ");
      open.forEach((i, k) => {
        const word = c.settings[i], alt = el("span", "gx-crew__alt");
        alt.append(target.typed === at + 1 ? el("span", "is-cur", word[0]) : word[0], word.slice(1));
        if (k) out.push(" ");
        out.push(alt);
      });
      return out;
    }
    function paintHeld(v, target) {
      const c = target.control;
      const key = `held|${c.name}|${c.at}|${c.rung}|${target.typed}|${target.setting}|${S.fog > 0}`;
      if (key !== sentenceWas) {
        sentenceWas = key;
        ui.sentence.className = "gx-crew__sentence";
        ui.sentence.replaceChildren(...machineWords(target));
      }
      const rang = S.orders.find((o) => o.holder === 0 && o.control === c && o.called && o.rang);
      ui.clock.parentNode.style.visibility = rang ? "" : "hidden";
      if (rang) drain(ui.clock, rang.left / rang.total);
      setText(ui.head, LINES.labels.panel);
      setText(ui.state, "");
      ui.order.classList.remove("has-state", "is-held");
      trial.cap.hidden = true;
      const o = v.order;
      trial.row.hidden = !o;
      if (!o) return;
      setText(trial.rowCap, capOfOrder(o));
      const was = `${o.text}|${o.typed}|${o.lostWords.join()}`;
      if (trial.rowWas !== was) {
        trial.rowWas = was;
        trial.rowText.replaceChildren(...words(o.text, o.lostWords, o.typed));
      }
      drain(trial.rowClock, o.left / o.total);
    }
    /* On the small row: how to come back to the order. */
    const capOfOrder = (o) => (PICK === "numbers" ? "0" : o.text[0]);

    function paintAway() {
      const away = S.orders.filter((o) => o.caller === 0 && o.holder !== 0 && o.called && o.rang);
      trial.bars.forEach((b, i) => {
        const o = away[i];
        b.clock.hidden = !o;
        if (o) drain(b.bar, o.left / o.total);
      });
    }

    function paintOrder(v) {
      if (trial) {
        paintAway();
        const target = S.targets[0];
        if (target?.kind === "control") { paintHeld(v, target); return; }
        trial.row.hidden = true;
        ui.clock.parentNode.style.visibility = "";
        setText(ui.head, LINES.labels.order);
        /* The order in the big box is typed as it reads: in the numbers
           trial it needs no cap there. */
        trial.cap.hidden = PICK === "numbers" || !v.order;
        if (v.order) setText(trial.cap, capOfOrder(v.order));
        ui.order.classList.toggle("is-held", target?.kind === "order");
      }
      const o = v.order;
      let word = "";
      if (o) {
        const key = `${o.text}|${o.typed}|${o.lostWords.join()}`;
        if (key !== sentenceWas) {
          sentenceWas = key;
          ui.sentence.className = "gx-crew__sentence";
          ui.sentence.replaceChildren(...words(o.text, o.lostWords, o.typed));
        }
        drain(ui.clock, o.left / o.total);
      } else {
        const gone = run.ranOut && run.t - run.ranOut.at < 3;
        const full = v.waiting.length >= 2;
        const key = gone ? `gone|${run.ranOut.text}` : full ? "full" : "idle";
        if (key !== sentenceWas) {
          sentenceWas = key;
          ui.sentence.className = gone ? "gx-crew__sentence" : "gx-crew__sentence is-idle";
          ui.sentence.textContent = gone ? run.ranOut.text : full ? LINES.order.full : LINES.order.waiting;
        }
        if (gone) word = LINES.labels.lost;
        drain(ui.clock, 0);
      }
      setText(ui.state, word);
      ui.order.classList.toggle("has-state", !!word);
      let tip = "";
      if (PICK) tip = "";
      else if (run.hintFirst > run.t) tip = LINES.order.first;
      else if (o && v.leg === 0 && run.ordersSeen <= 2) tip = LINES.order.toCall;
      /* With the keyboard up there is no room in the tile for its hint. */
      else if (short && teachTile(v)) tip = LINES.order.toWork;
      setText(ui.hint, tip);
      if (ui.hint.hidden !== !tip) ui.hint.hidden = !tip;
    }
    /* The first control of the run to ring carries the hint, and only it. */
    function teachTile(v) {
      if (run.taught === null) {
        const first = v.panel.find((c) => c.rung >= 0 && c.rung !== c.at);
        if (first) run.taught = first.name;
      }
      const c = v.panel.find((x) => x.name === run.taught);
      if (run.taught && !(c && c.rung >= 0 && c.rung !== c.at)) run.taught = "";
      return run.taught || "";
    }
    /* How hard the order that wants a control is pressing: its share of the
       clock, once the control has rung or half the clock is gone. */
    function urgency(name, rung) {
      let share = 0;
      for (const o of S.orders) {
        if (o.holder !== 0 || o.decoy || o.control.name !== name) continue;
        const used = 1 - o.left / o.total;
        if (rung || used > 0.5) share = Math.max(share, used);
      }
      return Math.round(share * 10) / 10;
    }
    let tiles = [], sig = "", panelLeg = -1;
    const arrived = new Map();   // control name -> when it came to the panel
    function paintPanel(v) {
      const now = v.panel.map((c) => c.name).join();
      if (sig !== now) {
        const first = !sig || panelLeg !== v.leg;
        sig = now;
        panelLeg = v.leg;
        for (const c of v.panel) if (!arrived.has(c.name)) arrived.set(c.name, first ? -99 : run.t);
        for (const n of [...arrived.keys()]) if (!v.panel.some((c) => c.name === n)) arrived.delete(n);
        /* A control keeps its drawing while it stays on the panel. */
        tiles = v.panel.map((c) => {
          const had = tiles.find((t) => t.name === c.name);
          if (had) return had;
          const tile = controlTile(CONTROLS.find((x) => x.name === c.name));
          const li = el("li");
          li.append(tile.el);
          const made = { name: c.name, li, tile, key: null, at: c.at, note: null };
          if (PICK) {
            made.cap = keyCap();
            const { clock, bar } = clockBar("gx-crew__clock gx-crew__tileclock");
            made.clock = clock;
            made.bar = bar;
            tile.el.append(made.cap, clock);
            /* The machine as a button, over its drawing: in the Tab order,
               named by the machine, its key, and where it stands. Focus on it
               does not pause the round (games/shell.js). */
            made.hit = el("button", "gx-crew__hit");
            made.hit.type = "button";
            made.hit.setAttribute("data-gx-stay", "");
            tile.el.setAttribute("aria-hidden", "true");
            li.append(made.hit);
          }
          return made;
        });
        /* A machine with focus keeps it where it stays on the panel. */
        const focused = document.activeElement;
        const had = PICK && ui.panel.contains(focused);
        ui.panel.replaceChildren(...tiles.map((t) => t.li));
        if (had) (tiles.find((t) => t.hit === focused)?.hit || document.getElementById("game-input"))?.focus({ preventScroll: true });
        ui.panel.dataset.n = String(tiles.length);
      }
      const target = S.targets[0];
      v.panel.forEach((c, i) => {
        const t = tiles[i];
        const held = target?.kind === "control" && target.control.name === c.name;
        const setting = held ? target.setting : -1;
        const rung = c.rung >= 0 && c.rung !== c.at;
        const teach = !PICK && teachTile(v) === c.name;
        const cap = PICK === "numbers" ? String(i + 1) : c.name[0].toUpperCase();
        if (PICK) {
          const call = rung && S.orders.find((o) => o.holder === 0 && o.control.name === c.name && o.called && o.rang);
          t.clock.hidden = !call;
          if (call) drain(t.bar, call.left / call.total);
        }
        const fresh = run.t - arrived.get(c.name) < 4;
        const urgent = urgency(c.name, rung);
        const key = `${c.at}|${c.rung}|${c.typed}|${held}|${setting}|${urgent}|${teach}|${fresh}|${PICK && cap}`;
        if (t.key === key) return;
        t.key = key;
        const worked = c.at !== t.at;
        t.at = c.at;
        t.tile.update({ at: c.at, wanted: c.rung, typed: c.typed, held, urgent, worked, setting });
        if (PICK) {
          setText(t.cap, cap);
          const stands = t.tile.el.getAttribute("aria-label").slice(c.name.length + 2);
          t.hit.setAttribute("aria-label", `${c.name[0].toUpperCase()}${c.name.slice(1)}, ${cap}, ${stands}`);
        }
        t.li.classList.toggle("is-new", fresh);
        if (teach && !t.note) { t.note = el("p", "gx-crew__hint", LINES.order.toWork); t.li.append(t.note); }
        if (!teach && t.note) { t.note.remove(); t.note = null; }
      });
    }

    function paintHands(v) {
      const ending = run.handsEnd && run.handsEnd.until > run.t ? run.handsEnd : null;
      if (!S.hands && !ending) { if (!ui.hands.hidden) ui.hands.hidden = true; return; }
      if (ui.hands.hidden) ui.hands.hidden = false;
      setText(ui.cry, run.hands.cry);
      const word = run.hands.word, typed = v.hands ? v.hands.typed : word.length;
      const wk = `${word}|${typed}`;
      if (ui.word.dataset.k !== wk) {
        ui.word.dataset.k = wk;
        ui.word.replaceChildren(el("span", "is-typed", word.slice(0, typed)), el("span", "is-cur", word[typed] || ""), word.slice(typed + 1));
      }
      const got = crew.map((_, i) => (S.hands ? S.hands.seats[i].landed : !ending.missed.includes(i)));
      const key = `${got.join()}|${word}`;
      if (ui.seats.dataset.k !== key) {
        ui.seats.dataset.k = key;
        ui.seats.replaceChildren(...crew.map((c, i) => {
          const li = el("li", got[i] ? "is-got" : "");
          li.innerHTML = markSvg(i);
          li.append(c.name, el("span", "visually-hidden", got[i] ? ` ${LINES.labels.landed}` : ""));
          return li;
        }));
      }
      setText(ui.handsEnd, !ending ? "" : ending.inStep ? LINES.labels.inStep : fill(LINES.live.missed, ending.missed.map((i) => crew[i].name).join(", ")));
    }

    /* The trial's: the keys of the site's own keyboard that would pick
       something now. Found by their letter, and marked again on each paint,
       since the keyboard draws its keys anew. */
    function lightKeys() {
      const board = document.querySelector(".vkbd");
      if (!board) return;
      const want = new Set();
      if (!S.over && !(S.rest > 0) && !S.hands && !S.targets[0]) {
        const order = S.orders.find((o) => o.caller === 0 && !o.called);
        if (order) want.add(order.text[0].toLowerCase());
        S.panels[0].forEach((c, i) => want.add(PICK === "numbers" ? String(i + 1) : c.name[0].toLowerCase()));
      }
      let digits = 0;
      for (const key of board.querySelectorAll("[data-k]")) {
        const on = want.has(key.dataset.k.toLowerCase());
        if (on && /[0-9]/.test(key.dataset.k)) digits++;
        key.classList.toggle("is-pick", on);
      }
      /* The digits are on another page: the key that turns to it. */
      const turn = PICK === "numbers" && want.size > 0 && !digits;
      for (const key of board.querySelectorAll('[data-action="layer"]')) key.classList.toggle("is-pick", turn && key.dataset.to !== "letters");
    }

    function paintPage() {
      run.dirty = false;
      run.painted = performance.now();
      settle();
      const v = game.view(0, { places: short ? shortPlaces() : Infinity });
      setText(ui.legName, LEGS[S.leg].name);
      api.hud("leg", fill(LINES.hud.of, S.leg + 1, game.LEGS));
      api.hud("score", S.tally[0].score.toLocaleString("en-US"));
      const pips = `${S.worked}/${S.need}`;
      if (ui.orders.dataset.k !== pips) {
        ui.orders.dataset.k = pips;
        ui.orders.setAttribute("aria-label", fill(LINES.hud.orders, S.worked, S.need));
        ui.pips.replaceChildren(...Array.from({ length: S.need }, (_, i) => el("i", i < S.worked ? "is-got" : "")));
      }
      const high = Math.ceil(S.height);
      if (ui.gauge.dataset.h !== String(high)) {
        ui.gauge.dataset.h = String(high);
        ui.gauge.setAttribute("aria-label", fill(LINES.hud.height, high));
        ui.height.textContent = String(high);
        ui.bar.style.transform = `scaleY(${high / 100})`;
        ui.gauge.classList.toggle("is-low", S.height < 25);
      }
      paintLine(v);
      paintOrder(v);
      paintWaiting(v);
      paintPanel(v);
      paintHands(v);
      if (PICK) {
        /* What was picked is said once, by a key or by a tap. */
        const held = S.targets[0]?.kind === "control" ? S.targets[0].control.name : "";
        if (held && held !== run.picked) announce(fill(LINES.live.picked, held));
        run.picked = held;
        lightKeys();
      }
      const resting = S.rest > 0 && !S.over;
      if (resting && ui.rest.hidden) {
        setText(ui.made, fill(LINES.rest.made, LEGS[S.leg].name));
        setText(ui.next, LEGS[S.leg + 1].name);
        setText(ui.nextLine, LEGS[S.leg + 1].line);
      }
      if (ui.rest.hidden === resting) ui.rest.hidden = !resting;
      if (run.live.length) { api.say(run.live.join(" ")); run.live = []; }
      api.nextKey(wanted(0) ?? (!PICK && v.order ? v.order.text[0] : null));
    }

    /* What the stage is told each frame. */
    function skyView() {
      return {
        height: S.height, leg: S.leg, progress: S.need ? S.worked / S.need : 0, fog: S.fog > 0, hands: !!S.hands, over: S.over,
        strain: game.strain(),
        seats: crew.map((c, i) => {
          /* Held past a breath between words, so that a window does not
             light and dim with each one. */
          const typing = run.t - run.typedAt[i] < 1.2;
          const m = run.mood[i];
          return { game: c.game, typing, calling: slots.some((s) => s.caller === i), mood: m && m.until > run.t ? m.mood : typing ? "typing" : "rest" };
        }),
      };
    }
    let drawn = 0;
    const draw = (dt) => sky.draw(skyView(), dt);
    /* On a short stage the stage's height follows the count of machines
       (game.css), so it is framed again when its box changes. */
    const sized = typeof ResizeObserver === "function" ? new ResizeObserver(() => { if (ui.canvas.clientHeight && (ui.canvas.clientHeight !== sizedH)) { sizedH = ui.canvas.clientHeight; reframe(); } }) : null;
    let sizedH = 0;
    /* On the short stage the note is the first line of the calls' list,
       which grows over the stage. Where the list with the note would pass
       the stage's top, the note steps aside. Looked at only when a part
       of the list changes its size. */
    let noteTall = 18;
    const roomy = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
      const box = q("calls");
      if (!short) { box.classList.remove("is-crowded"); return; }
      if (ui.hint.offsetHeight) noteTall = ui.hint.offsetHeight + 1;
      const list = ui.linebox.offsetHeight + ui.waiting.offsetHeight + (ui.fog.hidden ? 0 : ui.fog.offsetHeight) + 3;
      box.classList.toggle("is-crowded", list + noteTall > ui.canvas.clientHeight + box.clientHeight - 2);
    }) : null;

    function reframe() {
      const was = short;
      short = shortNow();
      sky.setOptions({ close: short });
      if (was !== short) { most = 0; for (const s of slots) { s.id = null; s.key = "x"; } sentenceWas = ""; }
      /* A stage too low for the plates one under another: they stand side
         by side (game.css). */
      /* On the short stage the calls that wait stand under the calls, in
         their list, which grows over the stage's foot and moves nothing
         (game.css). Elsewhere they stand under the order. */
      const home = short ? q("calls") : q("mine");
      /* The trial keeps the rows left with the calls at every size, and the
         order's small row directly over the big box. */
      const rows = PICK ? q("calls") : home;
      if (ui.waiting.parentNode !== rows) rows.append(ui.waiting);
      if (trial) {
        if (!wideNow()) q("calls").append(trial.row);
        else if (trial.row.parentNode !== q("mine")) q("mine").prepend(trial.row);
      }
      /* The note is the list's first line there, over the calls however
         tall they are, and never over a call's words. */
      if (short) { if (ui.hint.parentNode !== home) home.prepend(ui.hint); } else if (ui.hint.parentNode !== ui.order) ui.order.append(ui.hint);
      flight.toggleAttribute("data-low", short && ui.canvas.clientHeight < 104);
      sky.resize();
      paintPage();
      draw(0);
      /* The place is painted off the page's thread: draw it when it comes. */
      sky.prepare(S.leg).then(() => { if (stage.isConnected) { draw(0); draw(0); } });
    }

    /* The trial's second way, after typing: a tap or a click. The press is
       kept from the page, so that the typing field keeps its focus and a
       phone's keyboard stays up. A null name is the order's small row: what
       is held is let go, and the order is back. */
    function choose(name) {
      if (!run.started || S.over) return;
      if (name !== null) game.pick(0, name);
      else game.letGo(0);
      run.badRun = 0;
      if (name !== null) run.back = false;
      paintPage();
    }
    function tappable(node, nameAt) {
      node.addEventListener("pointerdown", (e) => {
        const name = nameAt(e);
        if (name === undefined || e.button !== 0) return;
        e.preventDefault();
        run.pointAt = performance.now();
        choose(name);
      });
      /* A screen reader's activation comes as a click with no press. */
      node.addEventListener("click", (e) => {
        const name = nameAt(e);
        if (name === undefined || performance.now() - run.pointAt < 1000) return;
        document.getElementById("game-input")?.focus({ preventScroll: true });
        choose(name);
      });
    }
    const escape = (e) => {
      if (e.key !== "Escape" || S.targets[0]?.kind !== "control" || document.getElementById("gx-pause-menu")?.hidden === false) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      game.letGo(0);
      paintPage();
    };
    /* A key on a focused machine. Enter or Space picks it only while no
       order is begun and nothing else is being typed; every other key, and
       those two otherwise, goes to the typing field as if it had focus. Focus
       goes back to that field either way: the typing is done there, and a
       screen reader passes letters on from a text field. */
    function onTile(e) {
      const tile = tiles.find((t) => t.hit === e.target);
      if (!tile || e.ctrlKey || e.metaKey || e.altKey || !(e.key.length === 1 || ["Enter", "Backspace", "Escape"].includes(e.key))) return;
      e.preventDefault();
      e.stopPropagation();
      const input = document.getElementById("game-input");
      input.focus({ preventScroll: true });
      const free = run.started && !S.over && !(S.rest > 0) && !S.hands && !(myOrder()?.typed > 0) && !(S.targets[0]?.typed > 0);
      if ((e.key === "Enter" || e.key === " ") && free) choose(tile.name);
      else input.dispatchEvent(new KeyboardEvent("keydown", { key: e.key, bubbles: true, cancelable: true }));
    }
    /* The first Tab in the typing field arms the restart, as in every game;
       the second, which would leave the field, goes to the first machine. The
       last machine's Tab comes back to the field, which follows the panel. */
    function toPanel(e) {
      if (e.key !== "Tab" || e.shiftKey || e.defaultPrevented || e.target.id !== "game-input" || S.over || !tiles[0]) return;
      e.preventDefault();
      tiles[0].hit.focus({ preventScroll: true });
    }
    if (trial) {
      ui.panel.addEventListener("keydown", onTile);
      document.addEventListener("keydown", toPanel);
      tappable(ui.panel, (e) => tiles.find((t) => t.li.contains(e.target))?.name);
      tappable(trial.row, () => null);
      window.addEventListener("keydown", escape, true);
      const figures = createPeople(people, themeNow(stage));
      const paper = themeNow(stage).paper;
      figures.loaded.then(() => new Promise((done) => setTimeout(done, 50))).then(() => {
        if (!stage.isConnected) return;
        const size = 60, unit = size / 140;
        people.forEach((_, i) => {
          const s = figures.sprite(i, unit);
          if (!s) return;
          const canvas = el("canvas");
          canvas.width = canvas.height = size;
          const g = canvas.getContext("2d");
          g.beginPath();
          g.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
          g.clip();
          g.fillStyle = paper;
          g.fillRect(0, 0, size, size);
          g.drawImage(s.canvas, size / 2 + s.x * unit, size / 2 + s.y * unit, s.w * unit, s.h * unit);
          faces[i] = canvas.toDataURL();
        });
        for (const s of slots) if (s.id !== null) s.key = "x";
        run.dirty = true;
      });
    }

    paintPage();
    /* For the gates. Anyone may read the run, as a copy, as window.__ttGame
       is read. Only a driven browser (navigator.webdriver) is handed what can
       change it: the run itself, the hand the game's own seats type with (so
       that a scripted person can type by the game's clock), the word of an
       event (so that each moment can be called up), and the stage's probe. */
    const hook = { get state() { return structuredClone(S); } };
    if (navigator.webdriver) Object.assign(hook, { run: S, hand: proxy, tell: heard, look: () => sky.probe(skyView()) });
    window.__ttCrew = Object.freeze(hook);

    return {
      start() { paintPage(); if (sized) sized.observe(ui.canvas); if (roomy) for (const e of [ui.linebox, ui.waiting, ui.hint, ui.canvas]) roomy.observe(e); },
      frame(dt, _ms, last = true) {
        run.started = true;
        const d = dt / 1000;
        drawn += d;
        if (!S.over) advance(d);
        else {
          run.t += d;
          if ((run.over += dt) >= OVER_MS) { api.end({}); return; }
        }
        if (!last) return;
        /* The stage is drawn every frame. The page over it changes far less
           often: on a key or an event, and else a dozen times a second. */
        if (run.dirty || performance.now() - run.painted >= 80) paintPage();
        draw(Math.min(0.1, drawn));
        drawn = 0;
      },
      key(ch) {
        if (S.over) return "ignore";
        const result = press(0, ch);
        if (run.dirty) paintPage();
        return result;
      },
      backspace(word) { if (word) game.letGo(0); else game.back(0); run.dirty = true; paintPage(); },
      enter() { game.letGo(0); run.dirty = true; paintPage(); return "handled"; },
      paintLine() {},
      resize() { reframe(); },
      /* For the music (score/music.js): how low the ship is, by the gauge, which
         turns at 25; the most used clock, but not while all hands are called, when
         the clocks stand still; the leg's envelope and its dots. The
         last is the end of the fifth leg, or a ship that one more order run out
         would bring down. */
      mood() {
        const flying = !S.over && S.rest <= 0, done = S.need ? S.worked / S.need : 0;
        return {
          danger: flying ? Math.max(0, (45 - S.height) / 45, S.hands ? 0.6 : (game.strain() - 0.4) / 0.6) : 0,
          progress: done,
          last: !S.over && (S.height <= game.DROP || (S.leg === game.LEGS - 1 && done >= 2 / 3)),
          over: S.over ? S.over === "made" : undefined, score: S.tally[0].score,
        };
      },
      summary(out) {
        const t = S.tally[0], made = S.over === "made", quit = !!out.quit && !S.over;
        const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
        const worst = Object.entries(run.missedKeys).sort((a, b) => b[1] - a[1])[0];
        const tip = run.handsMissed ? fill(LINES.tips.missedHands, run.handsMissed)
          : t.missed ? fill(LINES.tips.ranOut, t.missed)
          : run.wrongControl > 1 ? fill(LINES.tips.wrongControl, run.wrongControl)
          : t.calls > t.clean ? fill(LINES.tips.lostLetters, t.calls - t.clean)
          : run.rungWaits.length && avg(run.rungWaits) > 5 ? fill(LINES.tips.slowToWork, Math.round(avg(run.rungWaits)))
          : worst && worst[1] > 1 ? fill(LINES.tips.worstKey, worst[0])
          : t.calls ? LINES.tips.clean : LINES.tips.start;
        /* Three rows of the crew's own, so that Play again stays on a
           phone's first screen. */
        const rows = [
          [LINES.end.legs, fill(LINES.hud.of, run.legsMade, game.LEGS)],
          [LINES.end.clean, fill(LINES.hud.of, t.clean, t.calls)],
          [LINES.end.worked, t.early ? fill(LINES.end.early, t.worked, t.early) : String(t.worked)],
        ];
        const card = {
          caption: LINES.end.crew,
          head: [LINES.end.name, LINES.end.short, LINES.end.shortClean, LINES.end.shortWorked],
          /* The seat's mark beside its name, as on the stage. */
          marks: crew.map((_, i) => ({ className: "gx-crew__mark", d: markPath(i), fill: BANDS[i % BANDS.length] })),
          rows: crew.map((c, i) => {
            const s = S.tally[i], wpm = `${c.pace} wpm`;
            return [c.game ? fill(LINES.end.mate, c.name, wpm) : fill(LINES.end.you, wpm), String(s.calls), String(s.clean), String(s.worked)];
          }),
        };
        const { legsMade } = run;
        return {
          score: t.score, count: legsMade, ...(made ? { won: true } : quit ? {} : { lost: true }),
          title: made ? LINES.end.landed : quit ? LINES.end.quit : LINES.end.down,
          rows, card, tip,
          keep(p) {
            const m = p.gameStats.byMode["crew-mail"];
            if (!quit && legsMade > 0 && t.calls > 0 && t.clean === t.calls) m.cleanRuns = (Number(m.cleanRuns) || 0) + 1;
            if (t.early) m.early = (Number(m.early) || 0) + t.early;
          },
        };
      },
      destroy() {
        delete window.__ttCrew;
        if (sized) sized.disconnect();
        if (roomy) roomy.disconnect();
        sky.close();
        if (trial) {
          window.removeEventListener("keydown", escape, true);
          document.removeEventListener("keydown", toPanel);
          for (const key of document.querySelectorAll(".vkbd .is-pick")) key.classList.remove("is-pick");
          stage.classList.remove("gx-crew--pick");
        }
        stage.classList.remove("gx-crew");
        stage.setAttribute("aria-hidden", "true");
        line.classList.remove("gx-crew-line");
      },
      snapshot() {
        return { ...game.view(0), names: crew.map((c) => c.name), paces: crew.map((c) => c.pace), heads: people.map((p) => p.who), figures: sky.figures(), legsMade: run.legsMade, score: S.tally[0].score, dots: sky.layout().dots, ship: sky.layout().ship, callsDone: run.callsDone };
      },
    };
  },
};
