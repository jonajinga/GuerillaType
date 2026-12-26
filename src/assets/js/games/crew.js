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
   screen reader and is not seen.

   Three modes. Mail run; Today's run, a new deal each day, the same deal
   for everyone, whose first run of the day counts and a later one is practice,
   as Typing Golf's daily course has it; and One at a time, with one order
   in play, which waits, and no clock anywhere. */

import { voyage, dayDeal } from "./crew-rules.js";
import { crewFor, mate } from "./crew-mates.js";
import { CONTROLS, HANDS, LEGS, LINES } from "./crew-words.js";
import { createSky } from "./crew-scene.js";
import { BANDS, seatShape } from "./crew-ship.js";
import { controlTile } from "./crew-controls.js";
import sounds from "./crew-sounds.js";
import { getActive } from "../profiles.js";
import { myPicture } from "../social/my-picture.js";
import { ownWorn, showWornOn } from "../social/worn.js";
import { parsePicture } from "../og/picture.js";
import { mulberry32 } from "../util/rng.js";
import { utcDay } from "./ciphers-rules.js";

const GONE = "\u00b7\u00b7\u00b7";
/* The day whose run this device has flown to its end. */
const DAILY_KEY = "gt:crew-daily";
const readDay = () => { try { return localStorage.getItem(DAILY_KEY) || ""; } catch { return ""; } };
const writeDay = (d) => { try { localStorage.setItem(DAILY_KEY, d); } catch {} };
/* Today's run goes by whole ticks, so that the crew's hands do not follow
   the screen's frames. In seconds. */
const TICK = 0.05;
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
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyz ",
  hud: () => [{ id: "leg", label: LINES.hud.leg }, { id: "score", label: LINES.hud.score }],
  startSay: (mode) => [...(mode === "one" ? [LINES.start.one] : []), LINES.start.read, LINES.rule, LINES.order.toWork].join(" "),

  async create(api, mode) {
    const { stage, line } = api;
    const arena = stage.closest(".gx-arena");
    const pace = api.pace || 40;
    const daily = mode === "daily", one = mode === "one";
    const day = api.ticketDay || utcDay(), replay = daily && readDay() === day;
    const deal = daily ? dayDeal(day) : null;
    const rand = deal ? deal("hands") : api.rand || Math.random;
    const crew = crewFor(pace);
    const sound = (name, how) => api.sound(name, how);

    /* ---------------- the stage's parts ---------------- */
    stage.classList.add("gx-crew");
    stage.toggleAttribute("data-one", one);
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

    /* ---------------- the run ---------------- */
    const run = {
      t: 0, dirty: true, painted: 0, over: 0, typedAt: crew.map(() => -9), mood: crew.map(() => null), ranOut: null, gone: [],
      ordersSeen: 0, callsDone: 0, hintFirst: 0, taught: null, badRun: 0, combo: 0, rungAt: new Map(), rungWaits: [], wrongControl: 0, missedKeys: {},
      hands: null, handsEnd: null, handsMissed: 0, legsMade: 0, live: [],
    };
    const announce = (text) => run.live.push(text);
    const mates = crew.map((s, i) => (i ? mate({ ...s.temper }, { rand: mulberry32(Math.floor(rand() * 1e9) + i) }) : null));
    const game = voyage({
      seats: crew.map((s) => ({ pace: s.pace, game: s.game })), deck: CONTROLS, hands: HANDS, solo: true, legs: LEGS.length,
      rand, deal, one, on: (name, detail) => heard(name, detail),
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
          /* One at a time every call is for the person's panel, and one
             that rings is said by its ring alone. */
          if (!one || S.fog > 0) announce(fill(LINES.live.onLine, game.said(d.order).replaceAll(GONE, LINES.labels.blank)));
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
        if (daily && !replay) writeDay(day);
        sky.on(name, d);
        announce(fill(LINES.live.runOver, run.legsMade));
        sound(name);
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
    function press(seat, ch) {
      const want = seat === 0 ? wanted(0) : null;
      const target = S.targets[seat];
      const result = game.key(seat, ch);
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

    /* The calls of the line, each in a place it keeps. */
    const slots = [0, 1, 2, 3].map(() => {
      const li = el("li", "gx-crew__call is-empty gx-crew__slip");
      ui.line.append(li);
      return { li, id: null, key: "", caller: null };
    });
    let most = 0;
    function paintLine(v) {
      const places = Math.min(byLeg(game.consts.LINE_MOST, v.leg), short ? 2 : 4);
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
        const key = `${c.id}|${c.said}|${c.done}|${short}|${wideNow()}`;
        if (s.key !== key) {
          s.key = key;
          const who = el("span", "gx-crew__who");
          who.innerHTML = markSvg(c.caller);
          who.append(crew[c.caller].name);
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
      const live = v.waiting.concat(run.gone.map((g) => ({ ...g, out: true, left: 0, total: 1, rung: false })));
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
    function paintOrder(v) {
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
        const full = one ? S.orders.length > 0 : v.waiting.length >= 2;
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
      if (run.hintFirst > run.t) tip = LINES.order.first;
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
          return { name: c.name, li, tile, key: null, at: c.at, note: null };
        });
        ui.panel.replaceChildren(...tiles.map((t) => t.li));
        ui.panel.dataset.n = String(tiles.length);
      }
      const target = S.targets[0];
      v.panel.forEach((c, i) => {
        const t = tiles[i];
        const held = target?.kind === "control" && target.control.name === c.name;
        const setting = held ? target.setting : -1;
        const rung = c.rung >= 0 && c.rung !== c.at;
        const teach = teachTile(v) === c.name;
        const fresh = run.t - arrived.get(c.name) < 4;
        const urgent = urgency(c.name, rung);
        const key = `${c.at}|${c.rung}|${c.typed}|${held}|${setting}|${urgent}|${teach}|${fresh}`;
        if (t.key === key) return;
        t.key = key;
        const worked = c.at !== t.at;
        t.at = c.at;
        t.tile.update({ at: c.at, wanted: c.rung, typed: c.typed, held, urgent, worked, setting });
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

    function paintPage() {
      run.dirty = false;
      run.painted = performance.now();
      const v = game.view(0, { places: short ? 2 : Infinity });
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
      const resting = S.rest > 0 && !S.over;
      if (resting && ui.rest.hidden) {
        setText(ui.made, fill(LINES.rest.made, LEGS[S.leg].name));
        setText(ui.next, LEGS[S.leg + 1].name);
        setText(ui.nextLine, one && LEGS[S.leg + 1].clock ? "" : LEGS[S.leg + 1].line);
      }
      if (ui.rest.hidden === resting) ui.rest.hidden = !resting;
      if (run.live.length) { api.say(run.live.join(" ")); run.live = []; }
      api.nextKey(wanted(0) ?? (v.order ? v.order.text[0] : null));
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
    let drawn = 0, owed = 0;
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
      if (ui.waiting.parentNode !== home) home.append(ui.waiting);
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

    /* One at a time: Shift and Enter say again what waits, as they do in
       Dictation (pages/dictation-run.js). Taken before the shell hears it,
       so it is no key of the round: not typed, not wrong, not in the log. */
    function sayAgain() {
      const h = S.hands?.seats[0], o = S.orders[0];
      if (h) { if (!h.landed) announce(fill(LINES.live.allHands, S.hands.word)); }
      else if (o && o.caller === 0) { if (!o.called) announce(fill(LINES.live.newOrder, o.text)); }
      else if (o) announce(o.rang ? fill(LINES.live.rang, o.control.name, o.control.settings[o.setting]) : fill(LINES.live.onLine, o.text));
      if (run.live.length) paintPage();
    }
    const input = one && arena ? arena.querySelector(".gx-input") : null;
    const againKey = (e) => {
      if (e.key !== "Enter" || !e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat && arena.closest("[data-state]")?.dataset.state === "play") sayAgain();
    };
    if (input) { input.addEventListener("keydown", againKey, { capture: true }); input.setAttribute("aria-keyshortcuts", "Shift+Enter"); }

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
        const d = dt / 1000;
        drawn += d;
        if (!S.over && daily) {
          for (owed += d; owed >= TICK && !S.over; owed -= TICK) advance(TICK);
        } else if (!S.over) advance(d);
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
      summary(out) {
        const t = S.tally[0], made = S.over === "made", quit = !!out.quit && !S.over;
        const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
        const worst = Object.entries(run.missedKeys).sort((a, b) => b[1] - a[1])[0];
        const tip = replay ? LINES.tips.practice
          : one ? (run.wrongControl > 1 ? fill(LINES.tips.wrongControl, run.wrongControl) : worst && worst[1] > 1 ? fill(LINES.tips.worstKey, worst[0]) : "")
          : run.handsMissed ? fill(LINES.tips.missedHands, run.handsMissed)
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
            return [c.game ? fill(LINES.end.mate, c.name, wpm) : one ? c.name : fill(LINES.end.you, wpm), String(s.calls), String(s.clean), String(s.worked)];
          }),
        };
        const { legsMade } = run;
        return {
          score: t.score, count: legsMade, ...(made ? { won: true } : quit ? {} : { lost: true }),
          /* Today's run counts once, and flown to its end. */
          counts: !daily || (!replay && !quit),
          title: replay ? LINES.end.again : made ? LINES.end.landed : quit ? LINES.end.quit : LINES.end.down,
          rows, card, tip,
          keep(p) {
            const m = p.gameStats.byMode[`crew-${mode}`];
            if (!quit && legsMade > 0 && t.calls > 0 && t.clean === t.calls) m.cleanRuns = (Number(m.cleanRuns) || 0) + 1;
            if (t.early) m.early = (Number(m.early) || 0) + t.early;
          },
        };
      },
      destroy() {
        delete window.__ttCrew;
        if (input) { input.removeEventListener("keydown", againKey, { capture: true }); input.removeAttribute("aria-keyshortcuts"); }
        if (sized) sized.disconnect();
        if (roomy) roomy.disconnect();
        sky.close();
        stage.classList.remove("gx-crew");
        stage.removeAttribute("data-one");
        stage.setAttribute("aria-hidden", "true");
        line.classList.remove("gx-crew-line");
      },
      snapshot() {
        return { ...game.view(0), day: daily ? day : "", replay, names: crew.map((c) => c.name), paces: crew.map((c) => c.pace), heads: people.map((p) => p.who), figures: sky.figures(), legsMade: run.legsMade, score: S.tally[0].score, dots: sky.layout().dots, ship: sky.layout().ship, callsDone: run.callsDone };
      },
    };
  },
};
