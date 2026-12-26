/* Tug of War, as Play together's page holds it (plans/games.md, section
   7; the rules are games/tug-rules.js). The picture and its sound are
   games/bout/pull.js, loaded when a round is; a browser that could not
   load them keeps the figures in tug-art.js.

   WHAT IS DRAWN. The rope and the two sides on the stage; on the line
   below, the time to the beat, and the two words, the short over the
   long, each with what it pulls. The bar holds two beats: landing early
   brings the next pair at once, and the bar then starts longer, which is
   the time saved. Whether the long word fits in the bar is the game.

   A word is landed on its last letter. The other word is given up by its
   first key; Enter lets go of a word begun. Nothing here waits for the
   room: the rope moves when the room has heard a heave from everyone. */
import { loadWords, makePicker, typesLetter } from "../games/words.js";
import { baseLetter } from "../engine/plain-keys.js";
import { lengthsFor, newMeasure, measure, wordsOf, lineAt, offeredAt, beatAt, BEAT_MS, WARM, LINE, PULLS, CLOSE_FROM, TUG_PLACES } from "../games/tug-rules.js";
import { GAMES } from "./messages.js";
import { tugTheme } from "../games/score/themes.js";
import { PLACES } from "../games/bout/places.js";
import { tugSvg, poseTug } from "./tug-art.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* The match as the person at seat `n` sees it: they come first, then the
   rest of their side, then the other, and their side is always the left. */
function viewFrom(n, size) {
  const sideOf = (i) => GAMES.tug.side(i, size), mine = sideOf(n), all = Array.from({ length: size * 2 }, (_, i) => i);
  const order = [n, ...all.filter((i) => i !== n && sideOf(i) === mine), ...all.filter((i) => sideOf(i) !== mine)];
  const side = (v) => (v < 0 ? v : v === mine ? 0 : 1), pair = (x) => (mine ? [x[1], x[0]] : x);
  return {
    order, seats: order.map((i, k) => ({ n: k, side: k < size ? 0 : 1 })),
    of: (st) => ({
      ...st, rope: mine ? -st.rope : st.rope, won: pair(st.won), took: side(st.took), over: !st.over ? "" : (st.over === "left") === (mine === 0) ? "left" : "right",
      last: st.last && { ...st.last, got: order.map((i) => st.last.got[i]), step: pair(st.last.step) },
      seats: order.map((i) => [side(st.seats[i][0]), ...st.seats[i].slice(1)]),
    }),
  };
}
const SIDES = ["Your side", "Their side"];

export default {
  id: "tug", key: "tug", title: "Tug of War", pace: false, wordsFrom: "race", needed: (mode, lang = "en") => (lang === "en" ? "abcdefghijklmnopqrstuvwxyz " : " "),
  rule: "Land a word before each beat.",
  sizes: [1, 2, 3, 4].map((v) => ({ v, label: `${v} a side` })),
  hud: [["won", "Pulls"], ["heave", "Heave"], ["step", "In step"]],
  get sayStart() { return `${this.title}. ${this.rule}`; },
  sounds: {
    drum: { ms: 190, make: (v) => { v.tone({ from: 150, to: 62, ms: 170, peak: 0.42 }); v.noise({ low: 500, ms: 40, peak: 0.16 }); } },
    step: { ms: 330, make: (v) => { v.tone({ from: 523, ms: 150, peak: 0.2, wave: "triangle" }); v.tone({ from: 784, ms: 200, peak: 0.2, wave: "triangle", at: 110 }); } },
  },

  async start({ api, size, room, say, seatArt }) {
    const view = viewFrom(room.n, size);
    const { words, lang } = await loadWords("race");
    const pick = makePicker(words, { lang, useMissed: false });
    const { stage } = api, line = document.getElementById("gx-typed");
    stage.classList.add("tw");
    let art = null;
    if (seatArt) {
      const place = document.createElement("div");
      place.className = "gx-boss__lair";
      stage.append(place);
      try {
        const { createPull } = await import("../games/bout/pull.js");
        art = await createPull(place, api, { seed: room.seed, seats: view.order.map((i) => seatArt(i)) });
        stage.classList.add("tw--lit");
      } catch { place.remove(); art = null; }
    }
    if (!art) stage.innerHTML = tugSvg(view.seats);
    /* The sounds of before, where the picture has none of its own. */
    const own = (name) => { if (!art) api.sound(name); };
    line.classList.add("gx-typed--tug");
    line.innerHTML = `
      <div class="gx-bl__strike"><span class="gx-bl__label">Beat</span><span class="gx-bl__bar tw-bar"><span class="gx-bl__fill"></span><i></i></span></div>
      <div class="tw-words"><p class="tw-word" data-w="1"><b>1</b><span></span></p><p class="tw-word" data-w="2"><b>2</b><span></span></p></div>`;
    const fill = line.querySelector(".gx-bl__fill"), cards = [...line.querySelectorAll(".tw-word")], shown = [];
    let st = null, m = newMeasure(), h = 0, n = 0, pull = -1, at = 0, offered = 0, firstAt = 0, lastAt = 0;
    let pair = null, mine = 0, typed = 0, waiting = false, drummed = -1, ended = "", left = 0;
    const t = () => room.now() - (st ? st.from : room.start);

    const where = TUG_PLACES[(room.seed >>> 0) % TUG_PLACES.length], theme = tugTheme(where, PLACES[where].chords);
    const plain = (w) => baseLetter([...w][0]);
    function offer() {
      const { short, long } = lengthsFor(room.seed, room.n, n, m);
      const a = wordsOf(short, pick) || "go";
      const b = wordsOf(long, pick, (c) => baseLetter(c) === plain(a)) || "pull";
      pair = [a, b]; mine = 0; typed = 0; waiting = false; firstAt = lastAt = 0;
      offered = offeredAt(h, at);
      paint();
      say(`${a}, or ${b}`);
    }
    function paint() {
      cards.forEach((card, i) => {
        const w = pair ? pair[i] : "", on = mine === i + 1, off = mine && !on;
        card.classList.toggle("is-on", on);
        card.classList.toggle("is-off", !!off);
        const g = [...w], done = on ? typed : 0;
        const html = w ? `<span class="gx-bl__done">${esc(g.slice(0, done).join(""))}</span><span class="gx-bl__cur is-on">${esc(g[done] || "")}</span>${esc(g.slice(done + 1).join(""))}` : "&nbsp;";
        /* Only the card that changed: a key writes one of them. */
        if (html !== shown[i]) { shown[i] = html; card.lastElementChild.innerHTML = html; }
      });
      line.toggleAttribute("data-waiting", waiting || !pair);
      const w = pair && !waiting ? pair[mine ? mine - 1 : 0] : null;
      api.nextKey(w ? [...w][typed] : null);
    }
    function report(got) {
      const letters = typed, wait = Math.max(0, (firstAt || t()) - offered), ms = Math.max(0, lastAt - firstAt);
      m = measure(m, { letters, wait, ms });
      if (art) art.mine(got, letters);
      room.send({ t: "heave", p: pull, h, g: got, k: letters, w: Math.round(wait), ms: Math.round(ms) });
      at = got ? t() : beatAt(h);
      h++; n++;
      pair = null;
    }
    const warm = () => pull === 0 && h < WARM;

    const round = {
      start() { api.hud("won", "0 to 0"); api.hud("heave", "Ready"); api.hud("step", "0"); paint(); },
      resize(w, h) { if (art && w && h) art.resize(w, h); },
      frame(dt = 0, _ms, draws = true) {
        const now = t();
        if (art) art.frame(dt, now, pair && mine ? typed / [...pair[mine - 1]].length : 0, draws);
        if (ended) { if (left > 0 && (left -= dt) <= 0) api.end({ won: ended === "won" }); return; }
        if (!st || st.phase !== "pull" || now < 0) { fill.style.transform = "scaleX(0)"; return; }
        if (pull !== st.pull) { pull = st.pull; h = 0; at = 0; pair = null; }
        /* The beat went by. */
        while (now >= beatAt(h)) { if (pair) { own("wrong"); report(0); } else { at = Math.max(at, beatAt(h)); h++; n++; } }
        /* The next pair is offered as the last is landed, a beat ahead at most. */
        if (!pair && now >= offeredAt(h, at)) offer();
        if (!pair && !waiting) { waiting = true; paint(); }
        const beat = Math.floor(now / BEAT_MS);
        if (beat !== drummed) { drummed = beat; if (beat > 0 && !art) { api.sound("drum"); poseTug(stage, { beat: true, still: api.reduced }); } }
        fill.style.transform = `scaleX(${Math.max(0, Math.min(1, (beatAt(h) - now) / (2 * BEAT_MS))).toFixed(3)})`;
        api.hud("heave", warm() ? `Ready, ${WARM - h}` : String(h + 1 - (pull === 0 ? WARM : 0)));
      },
      key(ch) {
        if (!pair || !st || st.phase !== "pull") return "ignore";
        const now = t();
        if (!mine) {
          const i = pair.findIndex((w) => typesLetter(ch, [...w][0]));
          if (i < 0) return ch === " " ? "ignore" : "bad";
          mine = i + 1; firstAt = now;
        } else if (!typesLetter(ch, [...pair[mine - 1]][typed])) return "bad";
        typed++; lastAt = now;
        if (typed < [...pair[mine - 1]].length) return "ok";
        own(mine === 2 ? "destroy" : "hit");
        report(mine);
        return "done";
      },
      afterKey() { paint(); if (art) art.key(pair && mine ? typed / [...pair[mine - 1]].length : 0); },
      paintLine(_, bad) { document.getElementById("gx-line").toggleAttribute("data-bad", bad); if (bad) { paint(); if (art) art.wrong(); } },
      backspace(all) { if (!pair) return; typed = all ? 0 : Math.max(0, typed - 1); if (!typed) mine = 0; paint(); },
      enter() { typed = 0; mine = 0; paint(); },
      /* How near the water the front of the person's side stands, a drum more as
         the lines close in, and the pull that decides (score/music.js). */
      mood() {
        const on = !!st && st.phase === "pull" && !ended, now = t(), heaves = on ? Math.max(0, st.heave - (st.pull === 0 ? WARM : 0)) : 0;
        return { theme, over: ended ? ended === "won" : undefined, hush: !on || now < 0, beat: BEAT_MS - (now % BEAT_MS), danger: on ? Math.max(0, Math.min(1, -st.rope / lineAt(heaves))) : 0, progress: Math.min(1, heaves / (3 * CLOSE_FROM)), last: on && st.won[0] + st.won[1] === PULLS - 1 };
      },
      destroy() { if (art) art.destroy(); stage.classList.remove("tw", "tw--lit"); line.classList.remove("gx-typed--tug"); line.removeAttribute("data-waiting"); },
    };
    let was = null;
    return {
      round,
      hear(raw) {
        const next = view.of(raw);
        st = next;
        const mySteps = next.seats[0][6];
        api.hud("won", `${next.won[0]} to ${next.won[1]}`);
        api.hud("step", String(mySteps));
        const line0 = lineAt(Math.max(0, next.heave - (next.pull === 0 ? WARM : 0)));
        if (art) art.hear(next); else poseTug(stage, { rope: next.rope / LINE, line: line0 / LINE, last: next.last && next.last.got, step: next.last && next.last.step, took: next.phase === "pull" ? -1 : next.took, still: api.reduced, waiting: next.heave === 0 });
        if (next.last && next.last.step[0] && (!was || was.count !== next.count)) own("step");
        if (was && was.phase === "pull" && next.phase !== "pull") {
          pair = null; paint();
          say(`${SIDES[next.took]} takes the pull. ${next.won[0]} to ${next.won[1]}.`);
          if (next.phase === "rest") { own("wave"); api.hud("heave", next.took === 0 ? "Yours" : "Theirs"); }
        }
        was = next;
        if (next.over && !ended) {
          ended = next.over === "left" ? "won" : "lost";
          /* The last of them fall in before the card comes. */
          if (art && !api.reduced) left = 2600; else api.end({ won: ended === "won" });
        }
      },
      /* Decided, though it is still being shown: leaving now changes nothing. */
      get ended() { return ended; },
      snapshot: () => ({ ...(art ? { art: art.seen() } : {}), pull, h, n, pair, mine, typed, waiting, left: st ? beatAt(h) - t() : 0, warm: warm(), measure: m }),
    };
  },
  party: () => null,
  result(raw, { won, quit, who, n }) {
    const size = raw ? raw.seats.length / 2 : 1, view = viewFrom(n, size), st = raw && view.of(raw);
    return {
      title: quit ? "You let go" : won ? "Your side wins" : "Their side wins", big: st ? `${st.won[0]} to ${st.won[1]}` : "", count: st ? st.won[0] : 0,
      caption: `Best of ${PULLS} pulls`, head: ["Seat", "Pulled", "Long", "Short", "Missed"],
      rows: st ? st.seats.map((x, k) => ({ n: view.order[k], name: who(view.order[k]), side: x[0], group: SIDES[x[0]], game: !!x[1], cells: [x[2], x[3], x[4], x[5]] })) : [],
    };
  },
};
