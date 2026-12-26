/* Boss Battle (plans/games.md, section 4). The rules are in
   boss-rules.js, the words in boss-words.js, and the picture and its
   sound in bout/battle.js, loaded when a round is; this file holds the
   round and gives it its keys. A browser that could not load the
   picture keeps the drawings in boss-art.js.

   WHERE THINGS STAND. The boss has the stage. Everything a person
   types is on the line below it, in one row that never moves: the guard
   word at the left, the word in hand in the middle, what comes next at
   the right. So on a phone it is all just above the keyboard, and the
   eyes have one place to be.

   THE LINE UNDER THE WORD is the counter's: at a wind-up it is full and
   shrinks, and finishing the word while any is left is a counter. */

import { loadWords, makePicker, typesLetter } from "./words.js";
import { baseLetter } from "../engine/plain-keys.js";
import { PACE } from "./pace.js";
import { getActive } from "../profiles.js";
import { makeBattle, bossOrder, BOSSES, HEARTS, mult } from "./boss-rules.js";
import { guardFor, sentencesFor } from "./boss-words.js";
import { bossSvg } from "./boss-art.js";
import { lairTheme } from "./score/themes.js";
import { PLACES, LAIR } from "./bout/places.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const CALM = "calm";
/* The music of each boss's lair, in the lair's own chords. */
const themeOf = (boss) => lairTheme(LAIR[boss.id], PLACES[LAIR[boss.id]].chords);

function hasWon() {
  const by = ((getActive() || {}).gameStats || {}).byMode || {};
  return Object.keys(by).some((k) => /^boss-/.test(k) && Number((by[k] || {}).wins) > 0);
}
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
/* A word as it is spoken: a capital is not heard, so it is said. */
function spoken(w) {
  const lower = w.toLocaleLowerCase();
  if (w === lower) return w;
  return w.length > 1 && w === w.toLocaleUpperCase() ? `${lower}, all capitals` : `${w}, capital ${[...w][0]}`;
}

/* What to try next, from where the hearts went (the end card's line). */
export function advice(s) {
  if (!s.lost.length) return "";
  const most = (key) => {
    const n = {};
    for (const l of s.lost) n[key(l)] = (n[key(l)] || 0) + 1;
    return Object.entries(n).sort((a, b) => b[1] - a[1])[0];
  };
  const [why, times] = most((l) => (l.why === "pause" ? "pause" : l.length >= 6 ? "long" : "strike"));
  const hearts = plural(times, "heart");
  if (why === "pause") return `You lost ${hearts} to a pause. A slower, even rhythm keeps The Slow Key still.`;
  if (why === "long") return `You lost ${hearts} with a word of six letters or more in hand. With that much left, guard.`;
  return `You lost ${hearts} to a strike. Press on only when the last few letters are left; if not, guard.`;
}

export default {
  id: "boss",
  ownsLine: true,
  needed: (mode, lang = "en") => (lang === "en" ? "abcdefghijklmnopqrstuvwxyz" : " "),
  consts: { BOSSES, HEARTS },
  /* Its own three (games/sounds.js): a wind-up that climbs, the ring of a
     guard held, and a jaw. */
  sounds: {
    windup: { ms: 390, make: (v) => { v.tone({ from: 180, to: 520, ms: 380, peak: 0.34, wave: "triangle" }); v.noise({ band: 900, ms: 380, peak: 0.12 }); } },
    guard: { ms: 340, make: (v) => { v.tone({ from: 740, ms: 320, peak: 0.24, wave: "triangle" }); v.tone({ from: 1110, ms: 240, peak: 0.14 }); v.noise({ band: 3200, ms: 40, peak: 0.16 }); } },
    bite: { ms: 140, make: (v) => { v.noise({ band: 1500, ms: 45, peak: 0.4 }); v.noise({ band: 800, ms: 60, peak: 0.34, at: 60 }); } },
  },
  score: (mode) => (mode === CALM ? null : themeOf(BOSSES[0])),
  hud: (mode) => [
    ...(mode === CALM ? [] : [{ id: "hearts", label: "Hearts", hearts: true }]),
    { id: "boss", label: "Boss" },
    { id: "combo", label: "Combo" },
  ],
  startSay: (mode) => (mode === CALM ? "Type each word. Nothing is timed." : "Type words to hit the boss. When it winds up, finish your word or type the guard word."),

  /* `seat` is a seat in a raid (together/raid-seat.js), which shares this
     screen: its strikes and order are the room's, it hears everything
     that happens, and it may put a word of its own where the guard word
     stands (a rally). */
  async create(api, mode, seat = null) {
    const calm = mode === CALM;
    const pace = api.pace || PACE.start;
    const { words, lang } = await loadWords("boss");
    const pick = makePicker(words, { lang });
    const guards = makePicker(words, { lang, useMissed: false });
    const rand = api.rand || Math.random;
    const phone = matchMedia("(pointer: coarse)").matches || api.width < 600;
    /* Today's sounds, where the picture has none of its own. */
    const own = (name, opts) => { if (!art) api.sound(name, opts); };
    const { stage } = api;
    const line = document.getElementById("gx-typed");

    stage.classList.add("gx-boss");
    stage.innerHTML = `
      <div class="gx-boss__top">
        <p class="gx-boss__name"></p>
        <div class="gx-boss__hp"><span class="gx-boss__hplag"></span><span class="gx-boss__hpfill"></span></div>
        <p class="gx-boss__rule"></p>
      </div>
      <div class="gx-boss__ring"><div class="gx-boss__fig"></div><p class="gx-boss__shout" hidden></p></div>`;
    line.classList.add("gx-typed--boss");
    line.innerHTML = `
      <div class="gx-bl__strike"${calm ? " hidden" : ""}><span class="gx-bl__label">Strike</span><span class="gx-bl__bar"><span class="gx-bl__fill"></span></span></div>
      <div class="gx-bl__row">
        <div class="gx-bl__side"><div class="gx-bl__guard" hidden><span class="gx-bl__cap">Guard</span><span class="gx-bl__gword"></span></div></div>
        <div class="gx-bl__main"><p class="gx-bl__word"></p><span class="gx-bl__under"><span class="gx-bl__left"></span></span></div>
        <div class="gx-bl__side gx-bl__side--next"><svg class="gx-bl__patience" viewBox="0 0 28 28" hidden><circle cx="14" cy="14" r="11"/><circle class="gx-bl__pfill" cx="14" cy="14" r="11" pathLength="100"/></svg><span class="gx-bl__next"></span></div>
      </div>`;
    const order = seat ? seat.order : bossOrder(rand, hasWon());
    let art = null;
    if (!seat || seat.party) {
      const lair = document.createElement("div");
      lair.className = "gx-boss__lair";
      stage.prepend(lair);
      try {
        const { createBattle } = await import("./bout/battle.js");
        stage.classList.add("gx-boss--lit");
        art = await createBattle(lair, api, { calm, first: BOSSES[order[0]].id, party: seat && seat.party });
      } catch { lair.remove(); stage.classList.remove("gx-boss--lit"); art = null; }
    }
    const S = (c) => stage.querySelector(c), L = (c) => line.querySelector(c);
    const nameEl = S(".gx-boss__name"), hpEl = S(".gx-boss__hpfill"), lagEl = S(".gx-boss__hplag"), ruleEl = S(".gx-boss__rule");
    const ring = S(".gx-boss__ring"), fig = S(".gx-boss__fig"), shout = S(".gx-boss__shout");
    const labelEl = L(".gx-bl__label"), strikeEl = L(".gx-bl__fill"), guardBox = L(".gx-bl__guard"), guardEl = L(".gx-bl__gword");
    const wordEl = L(".gx-bl__word"), leftEl = L(".gx-bl__left"), underEl = L(".gx-bl__under"), nextEl = L(".gx-bl__next");
    const patience = L(".gx-bl__patience"), pfill = L(".gx-bl__pfill");
    let jaw = null, hand = null, shoutMs = 0, poseMs = 0, sizeWord = 32, ended = false, last = {};

    const same = (typed, want) => typesLetter(typed, want);
    function guard(n, avoid) {
      const refuse = (ch) => avoid(baseLetter(ch));
      if (lang === "en") return guardFor(n, refuse, rand);
      for (const [min, max] of [[n, n], [n - 1, n + 1], [2, 8]]) {
        const w = guards({ min, max, avoid: (x) => refuse([...x][0]) });
        if (w) return w;
      }
      return guardFor(n, refuse, rand);
    }
    /* The Deadline in another language: lines of its common words. */
    function sentences(keys) {
      if (lang === "en") return sentencesFor(keys, rand);
      const out = [[], []];
      for (let n = 0, i = 0; n < keys; i++) { const w = pick({ min: 2, max: 8 }) || "la"; out[i % 2].push(w); n += [...w].length + 1; }
      return out.map((x) => (x.length ? x : ["la"]).join(" "));
    }

    /* Set below, once there is something to draw on: start() draws the
       first boss. */
    let HAPPENS = null;
    const battle = makeBattle({
      pace, rand, calm, same, guard, sentences,
      capitals: !phone,
      order,
      raid: seat ? seat.raid : null,
      word: ({ min, max }) => pick({ min, max }) || "word",
      on: (name, d) => {
        if (!HAPPENS) return;
        if (art) art.on(name, d || {}, battle);
        if (HAPPENS[name]) HAPPENS[name](d || {});
        if (seat) seat.on(name, d || {}, battle);
      },
    });
    const s = battle.s;

    /* ---- drawing ---- */
    /* Written only when it changes, so a frame costs next to nothing. */
    const put = (el, key, value, write) => { const k = key; if (last[k] === value) return; last[k] = value; write(el, value); };
    const scale = (el, key, v) => put(el, key, Math.max(0, Math.min(1, v)).toFixed(3), (e, x) => { e.style.transform = `scaleX(${x})`; });
    function pose(name, ms = 0) {
      fig.dataset.pose = name;
      poseMs = ms;
      if (ms && !api.reduced && !art) { fig.style.animation = "none"; void fig.offsetWidth; fig.style.animation = ""; }
    }
    const rest = () => pose(s.stagger > 0 ? "dazed" : s.wind ? "wind" : "idle");
    function say(text, ms = 1100, kind = "") { shout.textContent = text; shout.dataset.kind = kind; shout.hidden = false; shoutMs = ms; }
    const cells = (w, done, on) => {
      const g = [...w];
      return `<span class="gx-bl__done">${esc(g.slice(0, done).join(""))}</span>` + (done < g.length ? `<span class="gx-bl__cur${on ? " is-on" : ""}">${esc(g[done])}</span>${esc(g.slice(done + 1).join(""))}` : "");
    };
    /* Sizes from the room there is: the word, then the sides. */
    function fit(el, text, room, most) {
      const n = Math.max(1, [...text].length);
      el.style.fontSize = Math.max(12, Math.min(most, Math.floor(room / (n * 0.602)))) + "px";
    }
    function paintLine() {
      const W = Math.max(240, line.clientWidth || api.width);
      wordEl.innerHTML = s.word ? cells(s.word, s.typed, s.target === "word") : "&nbsp;";
      fit(wordEl, s.word, W * 0.52, sizeWord);
      const side = Math.min((W - Math.max(5, [...s.word].length) * parseFloat(wordEl.style.fontSize) * 0.602) / 2, 320) - 12;
      guardBox.hidden = !(s.wind && s.guard);
      const rally = seat && guardBox.hidden && seat.rally();
      guardBox.firstElementChild.textContent = rally ? "Bring back" : "Guard";
      if (rally) { guardBox.hidden = false; guardEl.innerHTML = cells(rally.word, rally.typed, true); fit(guardEl, rally.word, side - 20, Math.min(26, sizeWord * 0.72)); }
      if (s.guard) { guardEl.innerHTML = cells(s.guard, s.guarded, true); fit(guardEl, s.guard, side - 20, Math.min(26, sizeWord * 0.72)); }
      line.toggleAttribute("data-guarding", s.target === "guard");
      nextEl.textContent = battle.boss().id === "dead" ? ahead(side) : s.next;
      if (s.next) fit(nextEl, s.next, side - 8 - (patience.hidden ? 0 : 32), Math.min(20, sizeWord * 0.56)); else nextEl.style.fontSize = Math.min(18, sizeWord * 0.5) + "px";
    }
    /* The Deadline: as many of the next words as fit whole. */
    function ahead(room) {
      const size = Math.min(18, sizeWord * 0.5) * 0.602, all = s.lines.slice(s.line).flat().slice(s.place + 1);
      let out = "";
      for (const w of all) { const more = out ? `${out} ${w}` : w; if (out && [...more].length * size > room) break; out = more; }
      return out;
    }
    function paintHud() {
      if (!calm) api.hud("hearts", Math.max(0, s.hearts), HEARTS);
      api.hud("boss", `${s.at + 1} of ${BOSSES.length}`);
      api.hud("combo", `x${mult(s.combo).toFixed(1)}`);
    }
    function nextKey() {
      const rally = seat && !s.wind && seat.rally();
      const want = rally && rally.typed ? rally.word[rally.typed] : s.target === "guard" ? [...s.guard][s.guarded] : [...s.word][s.typed];
      api.nextKey(want || null);
    }
    function pop(points, big) {
      if (!points || api.reduced || art) return;
      const n = document.createElement("span");
      n.className = "gx-boss__pop" + (big ? " is-big" : "");
      n.textContent = String(Math.max(1, Math.round(points * 10 * api.weight)));
      n.style.left = 30 + Math.random() * 40 + "%";
      ring.append(n);
      n.addEventListener("animationend", () => n.remove());
    }

    function size() {
      const w = api.width, h = api.height;
      sizeWord = w < 480 ? 30 : w < 900 ? 38 : 46;
      if (h < 200) sizeWord = Math.min(sizeWord, 28);
      /* Room for the wind-up, when it swells, under the rule. */
      const room = h - S(".gx-boss__top").offsetHeight - 8;
      stage.style.setProperty("--gx-boss-fig", Math.round(Math.max(40, Math.min(480, w * 0.8, room * 0.86))) + "px");
      paintLine();
    }

    /* ---- what happens ---- */
    HAPPENS = {
      arrive({ boss, line: rule }) {
        nameEl.textContent = boss.name;
        ruleEl.textContent = rule;
        stage.dataset.boss = line.dataset.boss = boss.id;
        if (!art) fig.innerHTML = bossSvg(boss.id);
        jaw = fig.querySelector(".ba-jaw"); hand = fig.querySelector(".ba-hand");
        patience.toggleAttribute("hidden", boss.id !== "slow" || calm);
        pose("arrive");
        size();
        shout.hidden = true;
        last = {};
        paintLine(); paintHud();
        api.nextKey(null);
        own("wave");
        api.say(`${boss.name}, boss ${s.at + 1} of ${BOSSES.length}. ${rule}`);
      },
      fight() { rest(); },
      word({ word }) { api.say(spoken(word)); },
      wind({ guard: g, word }) {
        pose("wind");
        own("windup");
        const left = [...word].slice(s.typed).join("");
        api.say(calm ? `It winds up. Finish ${spoken(word)} without a mistake to counter, or type ${g} to guard.` : `Guard: ${g}. Or finish ${left}.`);
      },
      guard() { say("Guarded", 900, "good"); own("guard"); },
      stagger() { pose("dazed"); },
      hit({ points, counter }) {
        pop(points, counter);
        if (counter) { say("Counter", 1000, "good"); pose("reel", 420); own("destroyBig"); }
        else { if (!s.wind && s.stagger <= 0) pose("hit", 180); own("hit", { combo: s.combo }); }
      },
      spoiled() { say("Not clean. No harm done.", 1200); },
      heal() { pose("heal", 260); },
      bite({ eats }) { if (eats || calm) { say("Bitten", 700, "bad"); own("bite"); } },
      strike({ why, hearts }) {
        pose("strike", 420);
        const paused = why === "pause" ? "You paused" : "";
        say(paused || "Struck", 1100, "bad");
        own("life");
        api.lost(s.word);
        if (!api.reduced && !art) { stage.classList.remove("is-struck"); void stage.offsetWidth; stage.classList.add("is-struck"); }
        paintHud();
        api.say(`${paused && `${paused}. `}${battle.boss().name} strikes. ${hearts ? `${plural(hearts, "heart")} left. ${spoken(s.word)}` : seat ? "You are down" : "No hearts left."}`);
      },
      beaten({ boss, last: end }) {
        pose("fall");
        say(end ? "All five are beaten" : `${boss.name} is beaten`, 1400, "good");
        own("destroyBig");
        if (art && !end) art.ready(BOSSES[order[s.at + 1]].id);
        api.say(`${boss.name} is beaten`);
      },
      down({ up }) { say(up ? "You are back" : "You are down", up ? 1200 : 1e9, up ? "good" : "bad"); paintLine(); paintHud(); },
      over({ won }) { ended = true; api.end({ won }); },
    };

    /* One step of the round, and what stands in words and bars. */
    function paint(dt) {
      const was = s.stagger > 0, wound = s.wind, typed = s.typed;
      if (seat) seat.before(battle, dt);
      battle.step(dt);
      if (seat && seat.changed()) paintLine();
      if (shoutMs > 0 && (shoutMs -= dt) <= 0) shout.hidden = true;
      if (poseMs > 0 && (poseMs -= dt) <= 0 && s.phase === "fight") rest();
      if (was && s.stagger <= 0 && !calm && s.phase === "fight") rest();
      if (wound !== s.wind || typed !== s.typed || last.word !== s.word || last.phase !== s.phase) { last.word = s.word; last.phase = s.phase; paintLine(); nextKey(); }
      scale(hpEl, "hp", s.hp / s.hpMax);
      scale(lagEl, "lag", s.hp / s.hpMax);
      if (calm) return;
      scale(strikeEl, "strike", s.phase === "fight" ? s.clock / s.span : 0);
      put(labelEl, "label", s.wind ? "Now" : "Strike", (e, v) => { e.textContent = v; line.toggleAttribute("data-wind", s.wind); });
      scale(leftEl, "left", s.wind && s.lineOn ? 1 - s.winding / battle.times.line : 0);
      put(underEl, "counter", s.wind && s.lineOn && s.winding < battle.times.line, (e, v) => e.toggleAttribute("data-on", v));
      const id = battle.boss().id;
      if (id === "slow") put(pfill, "ring", Math.round(100 * (1 - Math.min(1, s.idle / battle.times.patience))), (e, v) => { e.style.strokeDasharray = `${v} 100`; });
      if (jaw) put(jaw, "jaw", Math.round(26 * Math.min(1, s.bite / battle.times.bite)), (e, v) => { e.style.transform = `rotate(${-v}deg)`; });
      if (hand) put(hand, "hand", Math.round(360 * Math.min(1, s.clock / s.span)), (e, v) => { e.style.transform = `rotate(${v}deg)`; });
    }

    /* The first boss waits in its lair through the countdown, with its name
       and its rule, so that they can be read before the round begins. */
    const ruleOf = (boss) => (calm && boss.calm ? boss.calm : boss.rule);
    if (art) { nameEl.textContent = battle.boss().name; ruleEl.textContent = ruleOf(battle.boss()); }

    return {
      battle,
      room(st) { if (art) art.room(st); },
      tell(name, d) { if (HAPPENS[name]) HAPPENS[name](d || {}); },
      ready: paintHud,
      start() {
        const boss = battle.boss();
        if (art) art.on("arrive", { boss }, battle);
        HAPPENS.arrive({ boss, line: ruleOf(boss) });
      },
      resize(w, h) { if (art && w && h) art.resize(w, h); size(); },
      frame(dt, _ms, draws = true) {
        if (ended) return;
        paint(dt);
        if (art && !ended) art.frame(dt, battle, draws);
      },
      key(ch) {
        const took = seat && seat.key(ch, battle);
        const got = took || battle.key(ch);
        api.streak(s.combo);
        return got;
      },
      afterKey() { paintLine(); paintHud(); nextKey(); if (art) art.key(s); },
      paintLine(_, bad) {
        document.getElementById("gx-line").toggleAttribute("data-bad", bad);
        if (bad) { paintLine(); paintHud(); nextKey(); if (art) art.wrong(); }
      },
      backspace(all) { if (!(seat && seat.back(all))) battle.back(all); paintLine(); nextKey(); },
      enter() { if (seat) seat.back(true); battle.back(true); paintLine(); nextKey(); return "handled"; },
      summary(out) {
        const won = !!out.won;
        const by = s.over === "lost" ? battle.boss().name : "";
        return {
          score: battle.score(), won, count: s.beaten, tip: advice(s),
          title: out.quit ? "Round ended" : won ? "You won" : `${by} beat you`,
          rows: [
            ["Bosses beaten", `${s.beaten} of ${BOSSES.length}`],
            ...(calm ? [] : [["Hearts left", String(Math.max(0, s.hearts))]]),
            ["Counters", String(s.counters)],
          ],
        };
      },
      /* The wind-up, a drum for each third of the boss, and the last heart
         (score/music.js). The next lair's music is made while this one is fought. */
      mood() {
        const on = s.phase === "fight", left = s.hp / s.hpMax, after = BOSSES[order[s.at + 1]];
        return { theme: themeOf(battle.boss()), next: after && themeOf(after), hush: s.phase === "fall", danger: on && s.wind ? Math.min(1, 0.6 + 0.4 * (s.winding / s.windMs)) : 0, progress: on ? 1 - left : 0, last: on && (s.hearts === 1 || (!after && left < 0.3)) };
      },
      destroy() {
        if (art) art.destroy();
        stage.classList.remove("gx-boss", "gx-boss--lit", "is-struck");
        delete stage.dataset.boss; delete line.dataset.boss;
        line.classList.remove("gx-typed--boss");
        for (const a of ["data-wind", "data-guarding"]) line.removeAttribute(a);
      },
      snapshot() {
        return {
          pace, calm, boss: s.at, bossId: battle.boss().id, bossName: battle.boss().name, phase: s.phase, hp: s.hp, hpMax: s.hpMax,
          hearts: s.hearts, combo: s.combo, defeated: s.beaten, word: s.word, typed: s.typed, guard: s.wind ? s.guard : "", guarded: s.guarded, target: s.target,
          wind: s.wind, lineOn: s.lineOn, winding: s.winding, left: s.span - s.clock, counters: s.counters, guards: s.guards, strikes: s.strikes,
          between: s.phase !== "fight", ...(art ? { art: art.seen() } : {}),
        };
      },
    };
  },
};
