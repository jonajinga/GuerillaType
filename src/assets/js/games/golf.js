/* Typing Golf (release 123): nine holes, each a short public-domain text
   (a proverb on the short course, a quote on the long one). The daily
   course (plans/games.md, section 4) is nine proverbs chosen by the UTC
   date, the same for everyone; the first round of the day that is
   played to its end counts, as Ciphers' Daily does, and one after it is
   practice. Signed in, its end card shows today's totals in the
   player's camps (social/camp-golf.js). A hole's
   par is its number of characters. Every right key is a stroke, and so
   is every Backspace. A wrong key is typed in red and the cursor waits
   until Backspace takes it out or the right key goes on, so each mistake
   is a stroke over par (golf-rules.js).
   Unlike the other games, here a wrong key has to be deleted: that is
   the game. A scorecard ends the round.

   Above the text is the hole itself (games/course/links.js): the line
   that is typed is the line the ball flies, and where it will come down
   shows what the strokes over par have cost. The picture knows nothing
   of the rules, and loads when a round starts. The whole text always
   shows, as large as it did before there was a picture, and the picture
   has the room that is left (docs/gates.md, typing-golf). With less
   motion the ball is at once where it falls. The holes are on the page (src/_data/golfHoles.js); the rules are
   games/golf-rules.js, which the gate reads in Node. */

import { typesLetter } from "./words.js";
import { NEXT_MS, replayGolf, pointsFor, resultName, overText, overWords, overShort, course, dailyCourse, wordStart } from "./golf-rules.js";
import { utcDay } from "./ciphers-rules.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* The day whose course this device has played to its end. */
const DAILY_KEY = "gt:golf-daily";
const readDay = () => { try { return localStorage.getItem(DAILY_KEY) || ""; } catch { return ""; } };
const writeDay = (d) => { try { localStorage.setItem(DAILY_KEY, d); } catch {} };

function poolOf(mode) {
  try {
    const all = JSON.parse((document.getElementById("gx-holes") || {}).textContent || "{}");
    /* The daily course is dealt from the short course's proverbs. */
    return (all[mode === "daily" ? "short" : mode] || []).filter((h) => h && typeof h.text === "string" && h.text);
  } catch { return []; }
}

/* The camp's card under the end card, for a daily course played whole;
   any other round takes the last one away. Accounts-on builds only. */
function showCamp(on) {
  const root = document.getElementById("gx-end");
  const old = root && root.querySelector(".gx-camp");
  if (old) old.remove();
  if (!on || !root || !document.querySelector('meta[name="gt-api"]')) return;
  /* The last round's line stands until this one's is written, and the
     card waits for this one's. */
  const line = document.getElementById("gx-end-board");
  if (line) delete line.dataset.state;
  import("../social/camp-golf.js").then((m) => m.showCampCard(root)).catch(() => {});
}

/* The last round's photograph, for its end card. */
let photo = null;

export default {
  id: "golf",
  sounds: { wrong: { ms: 90, make: (v) => { v.tone({ from: 180, to: 120, ms: 90, peak: 0.3 }); v.noise({ band: 700, ms: 50, peak: 0.16 }); } } },
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,;:'\"!?-",
  hud: [
    { id: "hole", label: "Hole" },
    { id: "par", label: "Par" },
    { id: "over", label: "Over par" },
  ],
  startSay: (mode) => (mode === "daily" ? "Today's course, the same for everyone. " : "") + "Nine holes. A hole's par is its number of characters. Each Backspace is a stroke.",

  /* The game board (lb/game-post.js): the daily course played again on
     this device asks for no ticket, and its card says why it is not
     posted. */
  skipBoard: (mode) => mode === "daily" && readDay() === utcDay(),
  notCounted: (mode) => (mode === "daily" ? "Not posted: only your first round of today's course, played to its ninth hole, goes on the board." : ""),

  /* The photograph of the round's best hole, over the scorecard. */
  afterEnd({ root }) {
    root.querySelectorAll(".gx-photo").forEach((e) => e.remove());
    if (photo) { photo.className = "gx-photo gx-photo--golf"; photo.setAttribute("aria-hidden", "true"); (root.querySelector(".gx-end__table") || root).before(photo); }
    photo = null;
  },

  /* The match this round is in (games/golf-match.js), or null. */
  match: null,

  async create(api, mode) {
    /* A round with a game board's ticket (games/shell.js) draws its holes
       from the ticket's seed, so the account service can play it again
       (golf-rules.js, replayGolf). */
    const match = this.match, daily = !match && mode === "daily";
    const day = api.ticketDay || utcDay();
    const replay = daily && readDay() === day;
    const holes = daily ? dailyCourse(poolOf(mode), day) : course(poolOf(match ? "short" : mode), api.rand || Math.random);
    const stage = api.stage;
    const line = document.getElementById("gx-line");
    const typedEl = document.getElementById("gx-typed");
    let h = -1, text = [], pos = 0, err = null, strokes = 0, slips = 0, backs = 0;
    let between = false, nextIn = 0;
    const card = [];             // { par, strokes, over, backs }
    let typingMs = 0, chars = 0, firstAt = -1, lastAt = 0;
    let points = 0, saidErr = false;

    stage.classList.add("gx-golf");
    stage.innerHTML = `<div class="gx-golf__scene"></div>
      <div class="gx-golf__plate"><ol class="gx-golf__card" aria-hidden="true"></ol><p class="gx-golf__result" aria-hidden="true" hidden></p></div>
      <div class="gx-golf__box">
        <p class="gx-golf__text" aria-hidden="true"></p>
        <p class="gx-golf__by" aria-hidden="true"${mode === "long" && !match ? "" : " hidden"}></p>
      </div>`;
    /* The others in the match: their balls on each hole, and their strokes. */
    const others = match && match.others.length ? (await import("./golf-others.js")).golfOthers(stage, match.others) : null;
    const sceneEl = stage.querySelector(".gx-golf__scene");
    const boxEl = stage.querySelector(".gx-golf__box");
    const textEl = stage.querySelector(".gx-golf__text");
    const byEl = stage.querySelector(".gx-golf__by");
    const resultEl = stage.querySelector(".gx-golf__result");
    const cardEl = stage.querySelector(".gx-golf__card");
    /* The course and the figures load here, when a round is to be played. */
    photo = null;
    const [{ createLinks }, { createTunes }, { ownFigure }, { parsePicture }, { shownPicture }] = await Promise.all([import("./course/links.js"), import("./course/tunes.js"), import("./own-figure.js"), import("../og/picture.js"), import("../social/my-picture.js")]);
    let who = "gorilla";
    try { who = (parsePicture(shownPicture()) || {}).who || who; } catch { /* the plain gorilla will do */ }
    const tunes = createTunes({ bus: api.soundBus });
    const links = createLinks(sceneEl, { own: { id: "own", who, figureOf: await ownFigure() }, reduced: api.reduced });
    let landed = -1, best = Infinity;
    links.on = (e) => { if (e === "strike") tunes.crack(); else { tunes[e](); landed = 0; } };
    /* The players' pictures come a moment after the course. */
    const late = [120, 400, 900].map((ms) => setTimeout(() => { if (!api.gameMs) links.still(); }, ms));

    const overSoFar = () => card.reduce((n, c) => n + c.over, 0) + (h >= 0 && h < holes.length && !between ? Math.max(0, strokes - pos) : 0);
    function paintHud() {
      api.hud("hole", `${Math.min(h + 1, holes.length)} of ${holes.length}`);
      api.hud("par", String(text.length));
      api.hud("over", overText(overSoFar()));
    }
    let cells = [], bad = null, seen = 0;
    function layText() {
      textEl.innerHTML = text.map((ch) => `<span class="gx-golf__c${ch === " " ? " is-space" : ""}">${esc(ch)}</span>`).join("");
      cells = [...textEl.children];
      seen = 0;
      bad = document.createElement("span");
      bad.className = "gx-golf__c is-bad";
    }
    function paintText() {
      /* Only the cells between the last place and this one can have changed. */
      for (let i = Math.min(pos, seen); i <= Math.max(pos, seen); i++) if (cells[i]) { cells[i].classList.toggle("is-done", i < pos); cells[i].classList.toggle("is-cur", i === pos && err === null); }
      seen = pos;
      if (err === null || !cells[pos]) { bad.remove(); return; }
      bad.textContent = err === " " ? "\u00a0" : err;
      if (bad.nextSibling !== cells[pos]) cells[pos].before(bad);
    }
    /* The text's room is the most that any of the nine needs at this width,
       so the picture keeps its size from hole to hole. */
    function fit(w, height) {
      const was = [...textEl.childNodes];
      const by = byEl.textContent;
      let most = 0;
      boxEl.style.minHeight = "";
      for (const x of holes) { textEl.textContent = x.text; byEl.textContent = x.by || ""; most = Math.max(most, boxEl.offsetHeight); }
      textEl.replaceChildren(...was); byEl.textContent = by;
      boxEl.style.minHeight = most + "px";
      const room = height - most;
      /* A screen too short for both shows the text alone. */
      const shown = room >= 84;
      stage.toggleAttribute("data-bare", !shown);
      sceneEl.style.height = shown ? room + "px" : "0";
      if (shown) links.resize(w, room, devicePixelRatio || 1);
      if (others) others.lay(links, h);
    }
    function paintCard() {
      cardEl.innerHTML = Array.from({ length: holes.length }, (_, i) => {
        const c = card[i];
        return `<li class="gx-golf__slot${i === h && !between ? " is-now" : ""}">${c ? overShort(c.over) : ""}</li>`;
      }).join("");
      if (others) others.count(card);
    }
    function paintLine() {
      line.toggleAttribute("data-bad", err !== null);
      if (h < 0) typedEl.innerHTML = holes.length ? `<span class="gx-golf__strokes">Strokes 0</span><span class="gx-typed__hint">Par ${[...holes[0].text].length}</span>` : "";
      else typedEl.innerHTML = between
        ? `<span class="gx-typed__hint">${esc(h >= holes.length - 1 && between ? "Round over" : "Next hole")}</span>`
        : `<span class="gx-golf__strokes">Strokes ${strokes}</span><span class="gx-typed__hint">Par ${text.length}</span>`;
    }
    function paintAll() { paintText(); paintCard(); paintHud(); paintLine(); }

    function startHole(i) {
      h = i;
      const hole = holes[h];
      text = [...hole.text];
      pos = 0; err = null; strokes = 0; slips = 0; backs = 0; between = false; firstAt = -1; saidErr = false;
      layText();
      links.hole(h, text.length);
      if (others) others.lay(links, h);
      byEl.textContent = hole.by || "";
      resultEl.hidden = true;
      paintAll();
      api.say(`Hole ${h + 1} of ${holes.length}, par ${text.length}. ${hole.text}`);
      api.nextKey(text[0]);
    }
    function finishHole() {
      const over = Math.max(0, strokes - text.length);
      card.push({ par: text.length, strokes, over, backs });
      points += pointsFor(over);
      tunes.swish();
      links.strike(over);
      landed = -1;
      if (firstAt >= 0) { typingMs += Math.max(0, lastAt - firstAt); chars += Math.max(0, text.length - 1); }
      if (daily && !replay && card.length >= holes.length) writeDay(day);
      between = true;
      nextIn = NEXT_MS;
      resultEl.hidden = false;
      resultEl.textContent = `${resultName(over)}, ${strokes} strokes`;
      paintAll();
      api.nextKey(null);
      const last = h >= holes.length - 1;
      api.say(`${resultName(over)}: ${strokes} strokes on a par ${text.length}.${last ? "" : " Next hole."}`);
    }
    function summary(out) {
      showCamp(daily && holes.length > 0 && card.length >= holes.length);
      const parSum = card.reduce((n, c) => n + c.par, 0);
      const strokeSum = card.reduce((n, c) => n + c.strokes, 0);
      const over = card.reduce((n, c) => n + c.over, 0);
      const clean = card.filter((c) => c.over === 0).length;
      const whole = holes.length > 0 && card.length >= holes.length;
      return {
        /* The long course's holes, for its board (game-check.js): the
           short course's are drawn again from the ticket's seed. */
        holes: card.map((c) => c.over),
        texts: mode === "long" && !match ? holes.map((x) => x.text) : null,
        score: points, count: clean,
        burstWpm: typingMs > 0 ? (chars / 5) / (typingMs / 60000) : 0,
        /* The daily course counts once, and whole. */
        counts: !daily || (whole && !replay),
        title: daily && whole ? `${replay ? "Today's course again" : "Today's course"}: ${overWords(over)}` : out.quit ? "Round ended" : "Round over",
        rows: [["Over par", overText(over)], ["Holes at par", `${clean} of ${card.length}`], ["Backspaces", String(card.reduce((n, c) => n + c.backs, 0))]],
        card: {
          /* Read across, as a golfer's card is: a column a hole. */
          caption: `Scorecard, ${card.length} of ${holes.length} holes. E is even with par.`,
          head: ["Hole", ...card.map((c, i) => String(i + 1)), "Total"],
          rows: [
            ["Par", ...card.map((c) => String(c.par)), String(parSum)],
            ["Strokes", ...card.map((c) => String(c.strokes)), String(strokeSum)],
            ["Result", ...card.map((c) => overShort(c.over)), overShort(over)],
          ],
        },
      };
    }

    /* A round broken off, at the key it had reached: its log says where. */
    function goOn(kept) {
      let t = 0; const events = kept.log.t.map((d, i) => [(t += d), kept.log.k[i]]), r = replayGolf({ holes, events, held: false }), { at } = r;
      for (const c of at.card) { card.push(c); points += pointsFor(c.over); chars += Math.max(0, c.par - 1); }
      typingMs = Math.max(0, r.ms - card.length * NEXT_MS);
      startHole(at.h);
      ({ pos, err, strokes, slips, backs } = at);
      if (at.between) { between = true; nextIn = Math.max(0, NEXT_MS - (api.gameMs - at.finishAt)); }
      for (let i = 1; i <= pos; i++) links.key(i, 0, text[i - 1] === " ");
      if (strokes > pos) links.back(pos, strokes - pos);
      if (err !== null) links.wrong(pos);
      firstAt = lastAt = api.gameMs;
      paintAll();
      api.nextKey(between ? null : text[pos]);
    }

    return {
      ready() { if (!holes.length) return; api.hud("hole", `1 of ${holes.length}`); api.hud("par", String([...holes[0].text].length)); api.hud("over", overText(0)); paintCard(); },
      start() {
        tunes.lay();
        if (!holes.length) { api.end({ title: "No holes to play" }); return; }
        if (api.kept) goOn(api.kept); else startHole(0);
      },
      resize(w, height) { fit(w, height); },
      frame(dt, at, drawn = true) {
        if (!stage.hasAttribute("data-bare")) { links.step(dt / 1000); if (drawn) links.draw(); }
        tunes.keep("golf");
        /* A photograph a moment after the ball lies still, of the hole with
           the fewest strokes over par, and the latest of those. */
        if (landed >= 0 && (landed += dt) > 300) {
          landed = -1;
          const over = card.length ? card[card.length - 1].over : Infinity;
          if (over <= best) { best = over; photo = links.photo(); }
        }
        if (!between) return;
        nextIn -= dt;
        if (nextIn > 0) return;
        if (h >= holes.length - 1) { between = false; api.end({}); return; }
        if (api.mark) api.mark();
        startHole(h + 1);
      },
      key(ch) {
        if (between || h < 0) return "ignore";
        if (typesLetter(ch, text[pos])) {
          /* The right key takes the place of a wrong one, for its stroke. */
          if (err !== null) { err = null; strokes++; links.back(pos, Math.max(0, strokes - pos)); }
          slips = 0;
          const gap = firstAt < 0 ? 0 : (api.gameMs - lastAt) / 1000;
          if (firstAt < 0) firstAt = api.gameMs;
          lastAt = api.gameMs;
          pos++;
          strokes++;
          const space = text[pos - 1] === " ", high = links.key(pos, gap, space);
          tunes.point(high, (pos / text.length) * 0.9 - 0.45);
          if (space) tunes.space(high);
          if (pos >= text.length) { finishHole(); return "done"; }
          paintText(); paintHud(); paintLine();
          return "ok";
        }
        slips++;
        if (err !== null) return "bad";
        err = ch;
        links.wrong(pos);
        paintText(); paintHud(); paintLine();
        if (!saidErr) { saidErr = true; api.say("Wrong key."); }
        return "bad";
      },
      want: () => (between ? null : text[pos]),
      afterKey() { if (!between) api.nextKey(text[pos]); },
      ownSlips: true,
      /* Every Backspace that deletes something is a stroke. */
      backspace(word) {
        if (between || h < 0) return;
        if (err === null && slips > 0) { slips--; return; }
        if (err === null && pos === 0) return;
        /* A Backspace takes out the wrong key; with a modifier it takes
           the rest of the word back too, for the same one stroke. */
        if (err !== null) { err = null; slips = word ? 0 : slips - 1; if (word) pos = wordStart(text.join(""), pos); }
        else pos = word ? wordStart(text.join(""), pos) : pos - 1;
        strokes++;
        backs++;
        links.back(pos, Math.max(0, strokes - pos));
        tunes.back();
        paintText(); paintHud(); paintLine();
        api.nextKey(text[pos]);
      },
      paintLine() { paintLine(); },
      enter() { return "handled"; },
      summary,
      destroy() { late.forEach(clearTimeout); tunes.off(); stage.removeAttribute("data-bare"); stage.classList.remove("gx-golf"); line.removeAttribute("data-bad"); },
      snapshot() {
        return {
          hole: h, holes: holes.map((x) => x.text), text: text.join(""), pos, error: err, strokes, backs, between,
          par: text.length, card: card.map((c) => ({ ...c })), points, over: overSoFar(),
        };
      },
    };
  },
};
