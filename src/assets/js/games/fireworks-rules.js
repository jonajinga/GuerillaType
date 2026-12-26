/* Fireworks' rules (games/fireworks.js; plans/games.md, section 6), kept
   apart from the drawing so that the page plays them and the balance
   gate plays them in Node.

   A show is three acts of plain sentences and a finale, about 90
   seconds at every speed: the acts run by the clock, so a faster typist
   is given more text. It cannot be lost.

   A word typed with no wrong key launches a rocket on its last letter.
   The space between two words is the player's to type: the next word
   does not begin without it, and a letter in its place is a wrong key,
   though not one in a word, so it makes no dud. A new line begins with
   its first word, and a space before it costs nothing.

   The line is typed as a test is, by the person's own settings
   (running-line.js). A word with a wrong key in it is a dud even if it is
   put right. Its rocket goes up when the word is right to its last letter,
   or when it is left; and Backspace goes back no further than that.

   Rockets that burst while the last burst still hangs join it, and the
   joined bursts are a volley. A volley's points are held, not scored, and each rocket in it
   raises what they will be worth. Enter sets the volley off and banks
   them. A fuse shows the time left to join: if it burns out, or a word
   has a wrong key in it (a dud), part of what was held is lost and the
   rest is banked plain. That is the choice: hold, or set it off.

   ENDLESS is the same show with no last act. It runs in parts of a
   minute, a place to each in turn, with a rest between, and each part's
   pace is a little faster than the last. A crowd watches: it drifts away
   all the time, and a clean word brings some of it back. When nobody is
   left the show is over, and it may be stopped at any moment. How far a
   word moves the crowd is measured in time at the pace, never in words,
   so a show is as long at 20 wpm as at 130.

   Time is the round's own, in seconds, handed in by advance(). Nothing
   here touches a page, and every draw comes from `rand`. */

import { shuffle } from "../util/rng.js";
import { typesLetter as same } from "./letters.js";
import { runningLine } from "./running-line.js";
import { PACE, clampPace, keyMs, paceWeight } from "./pace.js";

export const ACTS = 3;
export const ACT_S = 24;
export const FINALE_WAIT_S = 2.6;      // to read what the finale is
export const FINALE_S = 10;
export const CLOSE_S = 3.9;            // the last bursts, with nothing to type
export const FUSES = 6;                // how far the chain builds
export const LETTER = 10;
export const FUSE_BONUS = 0.25;        // for each fuse lit
export const STEP = 0.2;              // the multiplier, for each rocket held
export const TOP = 3;                  // and the most it reaches
export const KEPT = 0.25;               // of what was held, when it lapses
export const SALUTE = 50;
export const ALONE = 0.5;              // the most a rocket is weighted before another joins it
export const FINALE_PAYS = 1.5;

/* Endless. ASK is the share of the pace that holds the crowd, typed
   cleanly; a dud brings nobody and costs DUD keys' worth besides.
   A simulated typist with one mistake in 30 keys keeps a crowd about 9
   minutes from their own pace, and 18 from four fifths of it
   (scripts/check-fireworks-endless.mjs). */
export const PART_S = 60;
export const REST_S = 8;
export const RISE = 0.04;              // of the first pace, each part
export const CROWD = Object.freeze({ START: 60, FULL: 100, LEAVE: 1, ASK: 0.72, DUD: 2 });
export const HOME_S = 1.6;             // the empty hill, before the card
/* The pace of a part, the first being 1. */
export const partPace = (pace, part) => Math.round(clampPace(pace) * (1 + RISE * (part - 1)));

/* What a pace (games/pace.js) asks for. `key` is a key's time at it. */
export function paceTimes(pace, exact = false) {
  /* An endless show may pass the fastest pace there is to choose. */
  const p = exact ? pace : clampPace(pace), key = keyMs(p) / 1000;
  const climb = 0.4 + 0.2 * key;       // from the last letter to the burst
  return {
    pace: p, key, climb,
    /* How long a burst hangs for a coming word of n letters: the time the
       word and its space take at the pace, a third more, and a breath,
       nearly all of it in step with the pace. More that is fixed would
       make a harder pace easy; the climb is already part of the wait. */
    hang: (n) => (n + 1) * key * 1.35 + 0.15 + 2.4 * key - climb,
    weight: paceWeight(p),
  };
}
export const multOf = (volley) => Math.min(TOP, 1 + STEP * volley);

/* ---- The twelve shells ----

   Each is a burst of its own shape, earned by a feat, and joins the
   bursts from then on. Four are for one show, four are harder and
   follow the pace, and four take several shows. None asks for a day or
   a streak of days, so nothing is lost by staying away.

   `shape` is the burst the drawing knows. `need` is the volley a shell
   asks for, where it asks for one. */
const halfAct = (pace) => Math.max(10, Math.round((pace * ACT_S) / 60 / 2));
export const SHELLS = Object.freeze([
  { id: "ring", name: "Double ring", row: 0, volley: () => 4 },
  { id: "willow", name: "Willow", row: 0, volley: () => 8 },
  { id: "palm", name: "Palm", row: 0 },
  { id: "crown", name: "Crown", row: 0 },
  { id: "comet", name: "Comet", row: 1, volley: halfAct },
  { id: "lantern", name: "Lantern", row: 1 },
  { id: "cross", name: "Cross", row: 1 },
  { id: "pinwheel", name: "Pinwheel", row: 1 },
  { id: "star", name: "Star", row: 2 },
  { id: "flower", name: "Flower", row: 2 },
  { id: "moon", name: "Moon", row: 2 },
  { id: "bell", name: "Bell", row: 2 },
]);
export const SHELL_ROWS = Object.freeze(["In one show", "Harder", "Over many shows"]);
/* What earns each, in words. */
export function shellFeat(id, pace) {
  switch (id) {
    case "ring": return "a volley of 4";
    case "willow": return "a volley of 8";
    case "palm": return "an act with no duds";
    case "crown": return "setting off at x2";
    case "comet": return `a volley of ${halfAct(pace)}`;
    case "lantern": return "a show with no duds";
    case "cross": return `setting off at x${TOP}`;
    case "pinwheel": return "a finale with no wrong key";
    case "star": return "three shows with no duds";
    case "flower": return "a show in three places";
    case "moon": return "a show at three paces";
    case "bell": return "beating your best three shows running";
    default: return "";
  }
}

/* What a person has done across shows, kept with their profile:
   { shells: [ids], clean, places: [ids], paces: [n], beat }. Anything
   that does not read as it should counts as none. */
export function cleanCareer(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const list = (x) => (Array.isArray(x) ? [...new Set(x)] : []);
  const count = (x) => (Number.isInteger(x) && x > 0 ? x : 0);
  return {
    shells: list(r.shells).filter((s) => SHELLS.some((k) => k.id === s)),
    clean: count(r.clean), beat: count(r.beat),
    places: list(r.places).filter((s) => typeof s === "string").slice(0, 20),
    paces: list(r.paces).filter((n) => Number.isInteger(n) && n >= PACE.min && n <= PACE.max),
  };
}
/* The career after a finished show, with the shells it brought.
   `best` is the best score before the show. */
export function afterShow(career, { place, pace, noDuds, score, best }, places = 3) {
  const c = cleanCareer(career);
  c.places = [...new Set([...c.places, place])];
  c.paces = [...new Set([...c.paces, pace])];
  if (noDuds) c.clean++;
  c.beat = best > 0 && score > best ? c.beat + 1 : 0;
  const got = [];
  const earn = (id) => { if (!c.shells.includes(id)) { c.shells.push(id); got.push(id); } };
  if (c.clean >= 3) earn("star");
  if (c.places.length >= places) earn("flower");
  if (c.paces.length >= 3) earn("moon");
  if (c.beat >= 3) earn("bell");
  return { career: c, got };
}

/* ---- The show ----

   show({ pace, acts, finale, rand, on })
     acts    three lists of sentences, one for each act
     finale  short words for the finale's lines
     on      called with what happens, for the drawing, the sounds and
             the screen reader:
       act { n }                      an act begins (0 to 2)
       line { text, next }            a sentence comes up
       launch { word, at, of, clean, volley, chain, lead }
                                      `at` of `of` words along the line
       salute { n }                   a sentence is finished
       off { volley, mult, points }   a volley set off
       lapse { dud, kept, lost, volley }
       shell { id }
       finale, burst { end, u }       a right key in the finale
       close, end
     and in an endless show, given `places` ([{ id, lines }]) for `acts`:
       part { n, place, pace }        a part begins, the first is 1
       rest { n, place, pace, s }     the rest before part n
       crowd { n }                    how many watch, when the number changes
       home                           nobody is left

   The caller hands in keys and time, and reads the rest from the state. */
export function show({ pace, acts, finale, places = null, how = {}, rand = Math.random, on = () => {} }) {
  const endless = !!places;
  let P = paceTimes(pace);
  const parse = (text) => text.split(" ").map((t) => ({ text: t, letters: [...t].filter((c) => /[\p{L}\p{N}]/u.test(c)).length, bad: false, done: false }));
  const decks = new Map();
  const draw = (key, list) => {
    let d = decks.get(key);
    if (!d || !d.length) { d = shuffle(list.slice(), rand); decks.set(key, d); }
    return d.pop();
  };
  const s = {
    phase: "acts", P, t: 0, act: 0, words: [], wi: 0, ci: 0, gap: false, line: "", next: null,
    score: 0, held: 0, volley: 0, burstAt: 0, deadline: 0, chain: 0,
    clean: 0, total: 0, right: 0, wrong: 0, typed: 0, lost: 0, offs: 0, bestVolley: 0, bestMult: 0, bestOff: 0,
    joins: 0, bursts: 0, finaleAt: 0, finaleWrong: 0, finaleKeys: 0, shells: [], run: 0,
    actDuds: 0, actWords: 0, duds: 0,
    err: null,                        // the last key, where it was a wrong one
    row: null, keys: 0,               // the line as it stands, and the letters of right words in the lines before
    /* Endless: the part and its place, the crowd and what was said of it,
       and when the rest is over. */
    endless, part: 1, place: endless ? places[0].id : "", crowd: endless ? CROWD.START : 0, seen: endless ? CROWD.START : 0, restAt: 0,
  };
  const word = () => s.words[s.wi] || null;
  /* A rocket gone up is not called back. */
  let spill = "";
  const typing = { ...how, back: how.back === "max" ? "max" : "on" };
  /* A new line under the hands. */
  function lay(text) {
    if (s.row) s.keys += s.row.credit();
    s.line = text; s.words = parse(text); s.wi = 0; s.ci = 0; s.gap = false; s.err = null;
    s.row = text ? runningLine(text, typing) : null;
  }
  /* Where the cursor is, as a word and a letter of it; at a space, the word
     to come. */
  function look() {
    if (!s.row) return;
    const c = s.row.cursor; let from = 0, i = 0;
    while (i < s.words.length - 1 && c > from + s.words[i].text.length) { from += s.words[i].text.length + 1; i++; }
    s.gap = c < s.line.length && s.line[c] === " ";
    s.wi = s.gap ? i + 1 : i; s.ci = s.gap ? 0 : c - from;
  }
  /* The pace's weight is for rockets that joined in time, so naming a pace
     past one's hands, where nothing joins, pays no more for it. */
  const weightNow = () => (s.volley > 1 ? P.weight : Math.min(ALONE, P.weight));
  /* Shells are earned in a show with an end; here waiting would earn them. */
  const earn = (id) => { if (endless) return; if (!s.shells.includes(id)) { s.shells.push(id); on("shell", { id }); } };
  const pick = (act) => ({ act, text: draw("act" + act, acts[act]) });
  /* The typist's keys a second, so the next line is chosen to end near
     the act's end: the pace at first, then mostly their own. */
  const keysPerS = () => (s.typed > 6 ? 0.35 / P.key + 0.65 * (s.right / s.typed) : 1 / P.key);

  function endAct() {
    if (s.actWords && !s.actDuds) earn("palm");
    s.actDuds = 0; s.actWords = 0;
  }
  /* ---- Endless ---- */
  /* The lines of a place come from its deck, so none comes twice until
     all have been used. */
  const placeAt = (part) => places[(part - 1) % places.length];
  const lineAt = (part) => ({ act: 0, text: draw("place" + placeAt(part).id, placeAt(part).lines) });
  function setLine(n) { lay(n.text); s.run = 0; }
  function watch(change) {
    if (!endless) return;
    s.crowd = Math.max(0, Math.min(CROWD.FULL, s.crowd + change));
    const n = Math.ceil(s.crowd);
    if (n !== s.seen) { s.seen = n; on("crowd", { n }); }
  }
  const worth = (keys) => (keys * P.key * CROWD.LEAVE) / CROWD.ASK;
  function bankHeld() { if (s.volley) { s.score += s.held; letGo(); } }
  function nextPart() {
    /* What still hangs is scored as it stands, as before a finale. */
    bankHeld();
    s.part++;
    s.place = placeAt(s.part).id;
    P = s.P = paceTimes(partPace(pace, s.part), true);
    s.phase = "rest"; s.restAt = s.t + REST_S;
    setLine(lineAt(s.part)); s.next = lineAt(s.part);
    on("rest", { n: s.part, place: s.place, pace: P.pace, s: REST_S });
    on("line", { text: s.line, next: "" });
  }
  function endlessLine() {
    if (!s.line) on("part", { n: 1, place: s.place, pace: P.pace });
    else if (s.typed >= s.part * PART_S) { nextPart(); return; }
    setLine(s.next); s.next = lineAt(s.part);
    on("line", { text: s.line, next: s.next.text });
  }
  function goHome() {
    bankHeld();
    s.phase = "close"; s.closeAt = s.t + HOME_S; lay("");
    on("home", {});
  }

  function advanceLine() {
    if (endless) { endlessLine(); return; }
    const n = s.next;
    if (!n) { endAct(); startFinale(); return; }
    const newAct = !s.line || n.act !== s.act;
    if (newAct && s.line) endAct();
    s.act = n.act;
    lay(n.text); s.run = 0;
    const took = n.text.length / keysPerS();
    const until = (n.act + 1) * ACT_S;
    s.next = s.typed + took < until - took * 0.45 ? pick(n.act) : n.act < ACTS - 1 ? pick(n.act + 1) : null;
    if (newAct) on("act", { n: s.act });
    on("line", { text: s.line, next: s.next ? s.next.text : "" });
  }
  function letGo() { s.held = 0; s.volley = 0; }
  function lapse(dud) {
    if (!s.volley) return;
    const kept = Math.round(s.held * KEPT), lost = Math.round(s.held) - kept, volley = s.volley;
    s.score += kept; s.lost += lost;
    letGo();
    on("lapse", { dud, kept, lost, volley });
  }
  function launch(at) {
    const w = s.words[at], n = w.letters;
    /* The fuse is read here too: a key can come before the frame that
       would have found it burnt out. */
    if (s.volley && s.t > s.deadline) lapse(false);
    const lit = s.volley > 0;
    s.total++; s.actWords++;
    w.done = true;
    /* A clean word is worth its keys and its space at the pace. */
    watch(w.bad ? -worth(CROWD.DUD) : worth([...w.text].length + 1));
    const of = s.words.length;
    if (w.bad) {
      s.duds++; s.actDuds++; s.chain = 0;
      on("launch", { word: w.text, letters: n, at, of, clean: false, volley: 0, chain: 0, lead: P.climb });
    } else {
      if (lit) s.joins++;
      s.clean++; s.run++;
      s.chain = Math.min(FUSES, s.chain + 1);
      s.volley++;
      s.bestVolley = Math.max(s.bestVolley, s.volley);
      s.held += LETTER * n * (1 + FUSE_BONUS * s.chain) * weightNow();
      on("launch", { word: w.text, letters: n, at, of, clean: true, volley: s.volley, chain: s.chain, lead: P.climb });
      for (const k of SHELLS) if (k.volley && s.volley >= k.volley(P.pace)) earn(k.id);
    }
    s.burstAt = s.t + P.climb;
    const last = at >= s.words.length - 1;
    if (last) {
      const n2 = Math.max(2, Math.min(8, 2 + Math.round(s.run * 0.7)));
      const pts = SALUTE * n2 * weightNow();
      if (s.volley) s.held += pts; else s.score += pts;
      on("salute", { n: n2 });
      advanceLine();
    } else look();
    /* A new sentence takes a moment more to read. */
    if (s.phase === "acts") s.deadline = s.burstAt + P.hang(word().letters) + (last ? 0.5 + 2 * P.key : 0);
  }
  function setOff() {
    if (s.phase !== "acts" || !s.volley) return false;
    const mult = multOf(s.volley), points = Math.round(s.held * mult), volley = s.volley;
    s.score += points; s.offs++;
    s.bestMult = Math.max(s.bestMult, mult);
    s.bestOff = Math.max(s.bestOff, points);
    letGo();
    on("off", { volley, mult, points });
    if (mult >= 2 - 1e-9) earn("crown");
    if (mult >= TOP - 1e-9) earn("cross");
    return true;
  }
  function finaleLine() {
    const a = [];
    let n = 0;
    while (n < 26) { const w = draw("finale", finale); a.push(w); n += w.length + 1; }
    return a.join(" ");
  }
  function startFinale() {
    /* What is still held at the last word banks plain, nothing lost. */
    if (s.volley) { s.score += s.held; letGo(); }
    if (!s.duds && s.total) earn("lantern");
    s.phase = "wait";
    s.finaleAt = s.t + FINALE_WAIT_S;
    lay(finaleLine());
    s.next = { text: finaleLine() };
    on("finale", {});
    on("line", { text: s.line, next: s.next.text });
  }
  function close() {
    if (!s.finaleWrong && s.finaleKeys >= 10) earn("pinwheel");
    s.phase = "close";
    s.closeAt = s.t + CLOSE_S;
    lay("");
    on("close", {});
  }

  /* Backspace, or a word of it: did anything change? */
  function backspace(wide) {
    if (!s.row || !(s.row.back(wide) || s.err !== null)) return false;
    s.err = null; look();
    return true;
  }
  /* The word at `i` is done with: its rocket, or the finale's next fuse. */
  function close1(i) {
    if (s.words[i].done) return;
    if (s.phase === "acts") { launch(i); return; }
    s.chain = s.words[i].bad ? 0 : Math.min(FUSES, s.chain + 1);
    s.words[i].done = true;
  }
  /* A key. "ok", "bad", or "ignore" for one that costs nothing. */
  function key(ch) {
    if (s.phase === "close" || s.phase === "end" || s.phase === "rest" || !s.row) return "ignore";
    const row = s.row, c = row.cursor, inFinale = s.phase !== "acts";
    /* A second space costs nothing. */
    if (ch === " " && s.line[c] !== " " && (c === 0 || s.line[c - 1] === " ")) return "ignore";
    /* A letter too many in a line's last word, or no space before it, leaves that
       word's own last letter over: it is no mistake in the next line. */
    const over = spill; spill = "";
    if (over && c === 0 && same(ch, over) && !same(ch, s.line[0])) return "ignore";
    const r = row.key(ch), last = s.line.at(-1);
    if (r.res === "ignore") return "ignore";
    s.begun = true;
    s.right += r.re; s.wrong -= r.re;
    /* A space struck inside a word gave its letters back to the one before:
       this one is not begun. */
    if (r.kind === "parted") s.words[row.wordAt(row.cursor)].bad = false;
    const bad = r.res === "bad", at = row.wordAt(r.at), w = s.words[at];
    s.err = bad ? ch : null;
    if (bad) {
      s.wrong++;
      if (inFinale) s.finaleWrong++;
      /* The word is a dud from its first wrong key, and what is held goes
         with it at once, so nobody can save it by setting it off after. */
      if (r.kind !== "extra" && r.kind !== "lead" && s.line[r.at] !== " " && !w.done) { w.bad = true; if (!inFinale) lapse(true); }
    } else {
      s.right++;
      if (inFinale && s.phase === "wait") { s.phase = "finale"; s.finaleAt = s.t; }
    }
    /* What is closed: every word left behind, and the one in hand once it is
       right to its last letter. */
    const now = row.cursor, full = now >= s.line.length || (s.line[now] === " " && row.clean(now)), here = row.wordAt(now);
    if (inFinale && !bad && ch !== " ") {
      const end = full && here === at && !w.done;
      s.finaleKeys++; s.bursts++;
      /* The finale pays the same at every pace: ten seconds, a rocket a key,
         so speed pays by itself. */
      s.score += LETTER * (1 + FUSE_BONUS * s.chain) * FINALE_PAYS;
      on("burst", { end, u: Math.min(1, (s.t - s.finaleAt) / FINALE_S), n: s.finaleKeys });
    }
    for (let i = 0; i < here + (full ? 1 : 0) && s.row === row; i++) close1(i);
    if (inFinale && row.done) {
      const next = s.next.text;
      lay(next); s.next = { text: finaleLine() };
      on("line", { text: s.line, next: s.next.text });
    } else if (s.row === row) look();
    if (s.row !== row) spill = same(ch, last) ? "" : last;
    return bad ? "bad" : "ok";
  }
  function advance(dt) {
    s.t += dt;
    if (s.phase === "acts") {
      /* The acts' clock waits for the first key. */
      if (s.begun) s.typed += dt;
      if (s.volley && s.t > s.deadline) lapse(false);
      if (endless) {
        if (s.begun) watch(-dt * CROWD.LEAVE);
        if (s.crowd <= 0) goHome();
        return;
      }
      /* Someone who has stopped typing is carried on to the finale, so a
         show always ends. */
      if (s.begun && s.typed > ACTS * ACT_S + 20) { endAct(); startFinale(); }
    } else if (s.phase === "rest") {
      if (s.t < s.restAt) return;
      s.phase = "acts";
      on("part", { n: s.part, place: s.place, pace: P.pace });
    } else if (s.phase === "wait") { if (s.t >= s.finaleAt) { s.phase = "finale"; s.finaleAt = s.t; } }
    else if (s.phase === "finale") { if (s.t - s.finaleAt >= FINALE_S) close(); }
    else if (s.phase === "close") { if (s.t >= s.closeAt) { s.phase = "end"; on("end", {}); } }
  }
  s.next = endless ? lineAt(1) : pick(0);
  /* The letters of whole right words, which the speed is taken from. */
  const credit = () => s.keys + (s.row ? s.row.credit() : 0);
  return {
    state: s, key, backspace, advance, setOff,
    /* The show's own speed: the letters of its right words over the time there was
       a line to type, five keys to a word. A finished show at the pace or faster
       counts as one won at it, and the next pace is offered. */
    speed: () => { const secs = s.typed + (s.finaleKeys ? FINALE_S : 0); return secs ? credit() / 5 / (secs / 60) : 0; },
    credit,
    start() { advanceLine(); },
    /* The last fireworks take as long as they take, and may be cut short:
       the score is already made. */
    closeIn(secs) { if (s.phase === "close") s.closeAt = s.t + secs; },
    /* Stopped by the player: a true end, so what is held is scored. */
    stop() { if (s.phase === "acts") bankHeld(); },
    /* How much of the fuse is left, 0 to 1; none while nothing hangs. */
    fuse() {
      if (s.phase === "finale") return Math.max(0, 1 - (s.t - s.finaleAt) / FINALE_S);
      if (s.phase === "rest") return Math.max(0, (s.restAt - s.t) / REST_S);
      if (s.phase !== "acts" || !s.volley) return 0;
      return Math.max(0, Math.min(1, (s.deadline - Math.max(s.t, s.burstAt)) / Math.max(0.1, s.deadline - s.burstAt)));
    },
  };
}
/* A place in a sentence: "the harbor", "the Moon", "Mars", "over Jupiter", "on a comet". */
export const called = (name) => (/^(Mars|Neptune|Saturn)/.test(name) ? name : /^(Over|Under|On|The) /.test(name) ? name[0].toLowerCase() + name.slice(1) : `the ${name.toLowerCase()}`);
