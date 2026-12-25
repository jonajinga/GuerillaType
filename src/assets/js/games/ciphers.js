/* Ciphers (plans/guerrilla-theme.md, item 9): a short sentence arrives
   in a substitution cipher, an intercepted dispatch, and typing its
   plain letters decodes it.

   Each letter of the sentence is a cell: the plain letter above, once
   it is known, and the cipher letter under it. Some pairs are given at
   the start. The person types the sentence's letters and spaces in
   order (punctuation is passed over); a right key where the plain
   letter is still hidden decodes it, and it shows at once in every
   place that cipher letter stands. A small key under the sentence lists
   the pairs known so far. A wrong key costs a few points and moves
   nothing; Enter shows the hidden letter at the cursor, for no points.
   Nothing ever locks.

   Modes: Classic, five dispatches; Sprint, as many as you can in 60
   seconds; Daily, one dispatch a day, the same for everyone, from the
   date. The sentences are on the page (src/_data/cipherLines.js); the
   rules are games/ciphers-rules.js, which the gate reads in Node.

   THE STAGE is a desk at a window, late on a winter's night
   (games/word/desk.js and desk-scene.js, to plans/games-art.md): the
   sentence is on a sheet of paper, and the key is a machine of twenty-six
   drums, one for each cipher letter, each of which turns to its plain letter
   when that is found. A dispatch that is read lights a beacon outside. This
   is a game of thought, so little moves and the sounds are the quietest of
   the word games. With reduced motion a letter simply appears. */

import {
  POINTS, GIVEN, SPRINT_MS, NEXT_MS, CLASSIC_DISPATCHES, dispatch, board, speedPoints, utcDay, dailyDispatch,
  classicLines, sprintLines, isLetter, spellCipher, spellKnown,
  ALPHABET,
} from "./ciphers-rules.js";
import { onDark } from "./word/stage.js";
import { gameFolds } from "./folds.js";

gameFolds();

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const DAILY_KEY = "gt:ciphers-daily";

function poolOf() {
  try {
    const all = JSON.parse((document.getElementById("gx-ciphers") || {}).textContent || "[]");
    return (Array.isArray(all) ? all : []).filter((l) => l && typeof l.text === "string" && l.text);
  } catch { return []; }
}
const readDay = () => { try { return localStorage.getItem(DAILY_KEY) || ""; } catch { return ""; } };
const writeDay = (d) => { try { localStorage.setItem(DAILY_KEY, d); } catch {} };
const dayName = (day) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
};
const HOW = "Type to decode. Enter shows a hidden letter. Question mark reads the word at the cursor.";
const secs = (ms) => `${Math.max(0, Math.round(ms / 1000))} s`;

/* A minor, five notes, low and soft; a bell of brass for a dispatch read. */
const BELL = [[1, 1, 1], [2.76, 0.24, 0.5], [5.4, 0.08, 0.25]];
const DESK_SOUND = { hush: { hz: 300, q: 0.3, peak: 0.05, swell: [0.06, 0.5] }, lamp: { chord: [110, 164.8], peak: 0.035 } };
const gear = (r, n) => {
  let d = "";
  for (let i = 0; i < n; i++) for (const [q, m] of [[0, 0.82], [0.2, 0.82], [0.32, 1], [0.68, 1], [0.8, 0.82]]) { const a = ((i + q) / n) * Math.PI * 2; d += `${d ? "L" : "M"}${(Math.cos(a) * r * m).toFixed(1)} ${(Math.sin(a) * r * m).toFixed(1)}`; }
  return `<svg class="gx-ciph__gear" viewBox="${-r} ${-r} ${r * 2} ${r * 2}" width="${r * 2}" height="${r * 2}"><path d="${d}Z" fill="#b88a34"/><circle r="${r * 0.66}" fill="#e0b85c"/><circle r="${r * 0.52}" fill="#a87a2a"/><path d="M0 ${-r * 0.6}V${r * 0.6}M${-r * 0.52} ${-r * 0.3}L${r * 0.52} ${r * 0.3}M${-r * 0.52} ${r * 0.3}L${r * 0.52} ${-r * 0.3}" stroke="#e0b85c" stroke-width="${r * 0.13}"/><circle r="${r * 0.2}" fill="#6e4c16"/></svg>`;
};

export default {
  id: "ciphers",
  ownsLine: true,
  /* A dispatch read: a small bell of brass, under the scene's own notes. */
  sounds: { read: { ms: 390, make: (v) => { v.tone({ from: 440, ms: 380, peak: 0.16 }); v.tone({ from: 1214, ms: 180, peak: 0.05 }); } } },
  needed: "abcdefghijklmnopqrstuvwxyz ",
  consts: { POINTS, GIVEN, SPRINT_MS, CLASSIC_DISPATCHES },
  hud: (mode) => (mode === "sprint"
    ? [{ id: "time", label: "Time" }, { id: "decoded", label: "Decoded" }, { id: "score", label: "Score" }]
    : mode === "daily"
      ? [{ id: "found", label: "Found" }, { id: "score", label: "Score" }]
      : [{ id: "dispatch", label: "Dispatch" }, { id: "score", label: "Score" }]),
  startSay: (mode) => (mode === "sprint"
    ? ["60 seconds.", HOW].join(" ")
    : mode === "daily"
      ? ["Today's dispatch.", HOW].join(" ")
      : ["Five dispatches.", HOW].join(" ")),

  /* The game board (lb/game-post.js): Daily played again on this device
     asks for no ticket, and its card says why it is not posted. */
  skipBoard: (mode) => mode === "daily" && readDay() === utcDay(),
  notCounted: (mode) => (mode === "daily" ? "Not posted: only your first round of today's dispatch goes on the board." : ""),

  async create(api, mode) {
    const [{ openDesk }, { createSound, scale, walker }, { loadMe }] = await Promise.all([import("./word/desk-scene.js"), import("./word/sound.js"), import("./word/me.js")]);
    await loadMe();
    const pool = poolOf();
    const stage = api.stage;
    const line = document.getElementById("gx-line");
    const typedEl = document.getElementById("gx-typed");
    /* A round with a game board's ticket (games/shell.js) draws from the
       ticket's seed, and Daily's day is the ticket's, so the account
       service can play the round again (ciphers-rules.js, replayCiphers). */
    const rand = api.rand || Math.random;
    const day = api.ticketDay || utcDay();
    const replay = mode === "daily" && readDay() === day;
    let lines = mode === "daily" ? [] : mode === "sprint" ? sprintLines(pool, rand) : classicLines(pool, rand);
    const total = mode === "classic" ? lines.length : mode === "daily" ? 1 : 0;

    let n = -1, d = null, b = null;
    let between = false, nextIn = 0, over = false;
    let points = 0, decoded = 0, hints = 0, wrongs = 0, found = 0;
    let startedAt = 0, firstAt = -1, lastAt = 0, keysHere = 0, wrongHere = 0, ptsHere = 0;
    let typingMs = 0, chars = 0, saidWrong = false;
    const card = [];             // { text, ms, wrong, points, hints }
    let cells = [];

    stage.classList.add("gx-ciph");
    stage.innerHTML = `<div class="gx-ciph__place"></div><div class="gx-ciph__box">
        <div class="gx-ciph__paper" aria-hidden="true">
          <p class="gx-ciph__head"></p>
          <p class="gx-ciph__text"></p>
          <p class="gx-ciph__foot"><span class="gx-ciph__result" hidden></span><span class="gx-ciph__by" hidden></span></p>
        </div>
        <div class="gx-ciph__keybox" aria-hidden="true"><div class="gx-ciph__gears">${gear(26, 14)}${gear(18, 10)}${gear(26, 14)}</div><div class="gx-ciph__key">${[...ALPHABET].map((c) => `<span class="gx-ciph__drum" data-c="${c}"><span class="gx-ciph__kc">${c.toUpperCase()}</span><span class="gx-ciph__win"><span class="gx-ciph__kp"></span></span></span>`).join("")}</div></div>
      </div>`;
    const scene = openDesk(stage.querySelector(".gx-ciph__place"), { dark: onDark(), reduced: api.reduced });
    const S = createSound({ bus: api.soundBus, level: 1 }), N = scale(110, [0, 3, 5, 7, 10]), walk = walker(8);
    const paper = stage.querySelector(".gx-ciph__paper"), box = stage.querySelector(".gx-ciph__box");
    const gears = [...stage.querySelectorAll(".gx-ciph__gear")], drums = {};
    stage.querySelectorAll(".gx-ciph__drum").forEach((e) => { drums[e.dataset.c] = e; });
    let notch = 0, second = 0, asked = null, tall = false;
    S.start(DESK_SOUND);
    const lay = () => S.lay(() => { for (let i = 0; i < 3; i++) { S.tap(900, { ms: 26, peak: 0.12, q: 1.6 }); S.note(N(i), { ms: 300, peak: 0.055, wet: 0.3 }); } });
    scene.st.idle(lay);
    const turn = (by) => { notch += by; gears.forEach((g, i) => { g.style.transform = `rotate(${((i === 1 ? -1 : 1) * notch * 360) / (i === 1 ? 10 : 14)}deg)`; }); };
    const ratchet = (n) => { for (let i = 0; i < n; i++) S.tap(1500 + i * 60, { ms: 22, peak: 0.09, q: 5, at: i * 62, wet: 0.1 }); };
    const headEl = stage.querySelector(".gx-ciph__head");
    const textEl = stage.querySelector(".gx-ciph__text");
    const byEl = stage.querySelector(".gx-ciph__by");
    const resultEl = stage.querySelector(".gx-ciph__result");

    const hiddenCount = () => (b ? [...new Set(b.chars.filter(isLetter).map((c) => c.toLowerCase()))].filter((l) => !b.known.has(l)).length : 0);
    const toFind = () => (d ? [...new Set([...d.text.toLowerCase()].filter(isLetter))].filter((l) => !d.given.has(l)).length : 0);
    function paintHud() {
      api.hud("score", points.toLocaleString());
      if (mode === "sprint") {
        api.hud("time", String(Math.max(0, Math.ceil((SPRINT_MS - api.gameMs) / 1000))));
        api.hud("decoded", String(decoded));
      } else if (mode === "daily") api.hud("found", `${toFind() - hiddenCount()} of ${toFind()}`);
      else api.hud("dispatch", `${Math.min(n + 1, total)} of ${total}`);
    }

    /* The sentence as cells, one word to a group that never breaks, so
       a line wraps between words only. */
    function buildText() {
      cells = [];
      let html = "", word = "";
      const flush = () => { if (word) html += `<span class="gx-ciph__w">${word}</span>`; word = ""; };
      b.chars.forEach((ch, i) => {
        if (ch === " ") { word += `<span class="gx-ciph__cell is-space" data-i="${i}"><span class="gx-ciph__p">&nbsp;</span><span class="gx-ciph__c">&nbsp;</span></span>`; flush(); return; }
        if (!isLetter(ch)) { word += `<span class="gx-ciph__cell is-mark" data-i="${i}"><span class="gx-ciph__p">${esc(ch)}</span><span class="gx-ciph__c">&nbsp;</span></span>`; return; }
        word += `<span class="gx-ciph__cell" data-i="${i}"><span class="gx-ciph__p"></span><span class="gx-ciph__c">${esc(d.key[ch.toLowerCase()].toUpperCase())}</span></span>`;
      });
      flush();
      textEl.innerHTML = html;
      textEl.querySelectorAll(".gx-ciph__cell").forEach((c) => { cells[Number(c.dataset.i)] = c; });
      b.chars.forEach((ch, i) => { if (isLetter(ch)) paintCell(i, false); });
    }
    function paintCell(i, fresh) {
      const c = cells[i];
      if (!c) return;
      const l = b.chars[i].toLowerCase();
      const known = b.known.has(l);
      c.classList.toggle("is-blank", !known);
      c.classList.toggle("is-given", d.given.has(l));
      c.classList.toggle("is-found", b.found.has(l));
      c.classList.toggle("is-hint", b.hinted.has(l));
      c.firstElementChild.textContent = known ? b.chars[i] : "\u00a0";   // a blank holds its line, so the cipher row stays level
      if (fresh && !api.reduced) c.classList.remove("is-new");
    }
    function reveal(letter) {
      const at = [];
      b.chars.forEach((ch, i) => { if (ch.toLowerCase() === letter) { paintCell(i, true); if (cells[i]) at.push(cells[i]); } });
      if (api.reduced) return;
      /* A letter is found once in a dispatch, so none of these is moving yet,
         and the layout need not be read to start them. */
      for (const c of at) c.classList.add("is-new");
    }
    let curAt = -1;
    function paintCursor() {
      if (curAt >= 0 && cells[curAt]) cells[curAt].classList.remove("is-cur");
      curAt = !b || b.done || between ? -1 : b.pos;
      if (asked) asked.classList.remove("is-asked");
      asked = curAt >= 0 && b.hidden() ? drums[d.key[b.want()]] : null;
      if (asked) asked.classList.add("is-asked");
      if (curAt >= 0 && cells[curAt]) { cells[curAt].classList.add("is-cur"); if (tall) cells[curAt].scrollIntoView({ block: "nearest" }); }
    }
    /* The drums. A letter found by typing, or shown, rolls a few letters
       past before its own; the letters given stand there already. */
    function paintKey(fresh = null) {
      for (const p of ALPHABET) {
        const e = d && drums[d.key[p]];
        if (!e) continue;
        const known = b.known.has(p);
        e.classList.toggle("gx-ciph__pair", known);
        e.classList.toggle("is-found", b.found.has(p));
        const kp = e.querySelector(".gx-ciph__kp");
        if (kp.textContent !== (known ? p : "")) kp.textContent = known ? p : "";
        if (p !== fresh || api.reduced) continue;
        const win = kp.parentElement;
        win.dataset.run = Array.from({ length: 6 }, () => ALPHABET[Math.floor(Math.random() * 26)]).join("\n");
        /* Only a drum still rolling must be stopped before it rolls again. */
        if (win.classList.contains("is-rolling")) { win.classList.remove("is-rolling"); void win.offsetWidth; }
        win.classList.add("is-rolling");
      }
    }
    stage.addEventListener("animationend", (e) => { if (e.target.classList) e.target.classList.remove("is-rolling"); });
    /* The line under the stage: the score and what to do next. The shell
       says whether the last key was wrong. */
    function paintLine(_buffer, bad = false) {
      line.toggleAttribute("data-bad", !!bad);
      let hint;
      if (!b || n < 0) hint = "";
      else if (between) hint = over ? "Round over" : mode === "sprint" || n < total - 1 ? "Next dispatch" : "Decoded";
      else if (b.hidden()) hint = `Which letter is ${d.key[b.want()].toUpperCase()}? Enter shows it`;
      else hint = b.want() === " " ? "Space" : "Type the sentence";
      typedEl.innerHTML = `<span class="gx-ciph__pts">${esc(points.toLocaleString())} points</span><span class="gx-typed__hint">${esc(hint)}</span>`;
    }
    function nextKey() { api.nextKey(!b || between || b.done || b.hidden() ? null : b.want()); }

    function startDispatch() {
      n++;
      if (mode === "daily") d = dailyDispatch(pool, day);
      else {
        if (mode === "sprint" && n >= lines.length) lines = lines.concat(sprintLines(pool, rand));
        const share = (GIVEN[mode] || GIVEN.sprint)[Math.min(n, (GIVEN[mode] || GIVEN.sprint).length - 1)];
        d = dispatch(lines[n], share, rand);
      }
      b = board(d);
      between = false;
      startedAt = api.gameMs; firstAt = -1; keysHere = 0; wrongHere = 0; ptsHere = 0; saidWrong = false;
      headEl.innerHTML = mode === "daily"
        ? `Today's dispatch <span class="gx-ciph__sub">${esc(dayName(day))}</span>`
        : "";
      headEl.hidden = mode !== "daily";
      paper.classList.remove("is-read");
      if (!api.reduced && n) paper.animate([{ transform: "translateY(-34px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.8,.3,1)" });
      S.tap(2300, { ms: 190, peak: 0.08, q: 0.6, a: 0.05, to: 1300 });
      byEl.hidden = true;
      resultEl.hidden = true;
      buildText();
      tall = box.scrollHeight > box.clientHeight + 2;
      paintKey(); paintCursor(); paintHud(); paintLine(); nextKey();
      const lead = mode === "daily" ? "Today's dispatch" : mode === "sprint" ? `Dispatch ${n + 1}` : `Dispatch ${n + 1} of ${total}`;
      api.say(`${lead}. ${b.chars.join("").split(" ").length} words, ${toFind()} letters to find. In cipher: ${spellCipher(d.cipher)}.`);
    }
    function finishDispatch() {
      const ms = api.gameMs - startedAt;
      const speed = mode === "sprint" ? 0 : speedPoints(ms);
      points += speed;
      ptsHere += speed;
      if (firstAt >= 0) { typingMs += Math.max(0, lastAt - firstAt); chars += Math.max(0, keysHere - 1); }
      decoded++;
      api.sound("read", { soft: 0.6 });
      /* The cipher sinks into the paper, the words rise one after another,
         and a beacon answers. */
      paper.classList.add("is-read");
      scene.message(true);
      if (!api.reduced) textEl.querySelectorAll(".gx-ciph__w").forEach((w, i) => w.animate([{ transform: "none" }, { transform: "translateY(-5px)", color: "#a13a1e", offset: 0.4 }, { transform: "none" }], { duration: 760, delay: 90 * i, easing: "ease-in-out" }));
      [0, 2, 4, 7].forEach((s, i) => S.note(N(s + 5), { ms: 1500, peak: 0.13, at: i * 150, parts: BELL, wet: 0.7 }));
      card.push({ text: d.text, ms, wrong: wrongHere, points: Math.max(0, ptsHere), hints: b.hinted.size });
      if (mode === "daily" && !replay) writeDay(day);
      between = true;
      over = mode !== "sprint" && n >= total - 1;
      nextIn = NEXT_MS;
      byEl.textContent = d.by;
      byEl.hidden = !d.by;
      resultEl.hidden = false;
      resultEl.textContent = `Decoded in ${secs(ms)}${speed ? `, ${speed} points for speed` : ""}`;
      paintCursor(); paintKey(); paintHud(); paintLine(); nextKey();
      api.say(`Decoded: ${d.text} ${Math.max(0, ptsHere)} points.${over ? "" : " Next dispatch."}`);
    }
    function summary(out) {
      const quit = !!out.quit;
      const title = replay ? "Today's dispatch, played again" : quit ? "Round ended" : mode === "sprint" ? "Time" : "Round over";
      const rows = [
        ["Dispatches", mode === "sprint" ? String(decoded) : `${decoded} of ${total}`],
        ["Letters decoded", String(found)],
        ["Wrong keys", String(wrongs)],
        ["Hints", String(hints)],
      ];
      return {
        score: points, count: decoded, counts: !replay,
        burstWpm: typingMs > 0 ? (chars / 5) / (typingMs / 60000) : 0,
        title, rows,
        card: card.length ? {
          caption: mode === "daily" ? `Today's dispatch, ${dayName(day)}` : "Dispatches decoded",
          head: ["Dispatch", "Time", "Wrong keys", "Points"],
          rows: card.map((c) => [c.text, secs(c.ms), String(c.wrong), c.points.toLocaleString()]),
          foot: card.length > 1 ? ["Total", secs(card.reduce((t, c) => t + c.ms, 0)), String(card.reduce((t, c) => t + c.wrong, 0)), card.reduce((t, c) => t + c.points, 0).toLocaleString()] : null,
        } : null,
      };
    }
    /* "?" reads the word at the cursor, as far as it is known. */
    function sayWord() {
      if (!b || between || b.done) return;
      const text = b.chars.join("");
      let start = b.pos;
      if (b.chars[start] === " ") { api.say("Space."); return; }
      while (start > 0 && b.chars[start - 1] !== " ") start--;
      let end = b.pos;
      while (end < b.chars.length && b.chars[end] !== " ") end++;
      const words = text.split(" ");
      const index = text.slice(0, start).split(" ").length;
      api.say(`Word ${index} of ${words.length}: ${spellKnown(text.slice(start, end), d.key, b.known)}.`);
    }

    return {
      resize(w, h) { scene.resize(w, h); tall = box.scrollHeight > box.clientHeight + 2; },
      ready() {
        if (!pool.length) return;
        if (mode === "daily") { d = dailyDispatch(pool, day); api.hud("found", `0 of ${toFind()}`); }
        else if (mode === "sprint") paintHud();
        else api.hud("dispatch", `1 of ${total}`);
      },
      start() {
        lay();
        if (!pool.length) { api.end({ title: "No dispatches to decode" }); return; }
        startDispatch();
      },
      /* The round is over: the dispatches lie open on the desk. */
      finale(out) {
        if (out.quit || !card.length) return 0;
        stage.classList.add("is-over");
        scene.finish({ won: true, texts: card.slice(-5).map((c) => c.text), fires: Math.min(5, card.length) });
        return 1200 + 300 * Math.min(5, card.length);
      },
      finaleFrame(dt) { S.alive(); scene.frame(dt / 1000); },
      frame(dt) {
        S.alive();
        scene.frame(dt / 1000);
        second += dt;
        if (second > 1000) { second -= 1000; S.tap(notch % 2 ? 2100 : 1800, { ms: 16, peak: 0.03, q: 7 }); }
        /* Sprint is 60 seconds of the round, the pause between two
           dispatches among them. */
        if (mode === "sprint") {
          paintHud();
          if (api.gameMs >= SPRINT_MS) { over = true; between = false; api.end({}); return; }
        }
        if (between) {
          nextIn -= dt;
          if (nextIn > 0) return;
          if (over) { between = false; api.end({}); return; }
          if (api.mark) api.mark();
          startDispatch();
        }
      },
      key(ch) {
        scene.st.key();
        if (between || !b || b.done) return "ignore";
        if (ch === "?") { sayWord(); return "ignore"; }
        const want = b.want();
        const res = b.step(ch);
        if (res === "ignore") return "ignore";
        if (res === "bad") {
          wrongs++; wrongHere++;
          points = Math.max(0, points - POINTS.wrong);
          ptsHere -= POINTS.wrong;
          paintHud();
          if (!saidWrong) { saidWrong = true; api.say(b.hidden() ? "Wrong key. Enter shows the letter." : "Wrong key."); }
          return "bad";
        }
        if (firstAt < 0) firstAt = api.gameMs;
        lastAt = api.gameMs;
        keysHere++;
        turn(1);
        S.tap(900, { ms: 26, peak: 0.12, q: 1.6 });
        if (ch !== " ") S.note(N(walk(0) + 5), { ms: 300, peak: 0.055, wet: 0.3 });
        points += POINTS.key; ptsHere += POINTS.key;
        if (res === "decode") {
          found++;
          points += POINTS.decode; ptsHere += POINTS.decode;
          reveal(want);
          api.sound("hit", { soft: 0.3 });
          paintKey(want);
          turn(2);
          /* What sounds after the key is made after its letter is painted. */
          const bell = N(walk(4) + 8); setTimeout(() => { ratchet(6); S.note(bell, { ms: 760, peak: 0.12, at: 400, parts: BELL, wet: 0.5 }); }, 16);
          scene.found();
          const places = b.places(want);
          api.say(`${d.key[want].toUpperCase()} is ${want}: ${places} ${places === 1 ? "place" : "places"}.`);
        }
        if (b.done) { finishDispatch(); return "done"; }
        paintCursor(); paintHud(); paintLine();
        return "ok";
      },
      afterKey() { nextKey(); },
      enter() {
        if (between || !b || b.done) return "handled";
        const l = b.hint();
        if (l) {
          hints++;
          reveal(l);
          paintKey(l); ratchet(4); paintCursor(); paintHud(); paintLine(); nextKey();
          const places = b.places(l);
          api.say(`${d.key[l].toUpperCase()} is ${l}: ${places} ${places === 1 ? "place" : "places"}. Shown, for no points.`);
        }
        return "handled";
      },
      paintLine(buffer, bad) { paintLine(buffer, bad); },
      summary,
      destroy() { S.stop(); scene.remove(); stage.classList.remove("gx-ciph", "is-over"); line.removeAttribute("data-bad"); },
      snapshot() {
        return {
          index: n, total, mode, day, replay, between, over, points, decoded, found, hints, wrongs,
          text: d ? d.text : "", cipher: d ? d.cipher : "", key: d ? { ...d.key } : {},
          given: d ? [...d.given] : [], known: b ? [...b.known] : [], pos: b ? b.pos : 0,
          rest: b && !between ? b.rest() : "", hidden: b ? b.hidden() : false, sprintLeft: SPRINT_MS - api.gameMs,
          card: card.map((c) => ({ ...c })), scene: scene.snapshot(), spare: scene.st.spare, lines: lines.map((l) => l.text),
        };
      },
    };
  },
};
