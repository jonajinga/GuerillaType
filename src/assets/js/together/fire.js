/* Keep the Fire with several people, as Play together's page holds it
   (plans/games-together.md, F1; the rules are games/fire-room-rules.js).
   The wood, the fire, the keeper, the plates and the sounds are the game
   alone's own (games/fire.js, games/fire-stage.js): this brings the night.

   The night is laid out from what the room says first: the seed and the
   pace of each side. From then on a creature's place is worked out from
   the room's clock, so every browser shows the same wood with nothing
   sent for it. What the room decides comes back as one whole state: the
   logs, who scattered what, and whose a word is.

   A key is answered at once and never waits. A word typed to its end
   leaves the wood here and is told to the room; the room's next state
   says who had it. A word in the light, or on another side, is begun
   with a message, so that it is this seat's for a moment. */
import game from "../games/fire.js";
import { commonWords } from "../games/words.js";
import { layOut, wordsFor, placeOf, gameDoes, readBy, sideOf, logsFor, SEATS, LIGHT, REACH, LEVELS, ALIVE, HOME, FLARED, FLARE, CLAIM_MS } from "../games/fire-room-rules.js";
import { markNode } from "../util/racer-mark.js";

const SIDES = { 2: ["the left", "the right"], 3: ["the left", "the upper right", "the lower right"], 4: ["the left", "the top", "the right", "the bottom"] };
const END_MS = 2600;

/* One seat's night. `room` is a room in this browser or the service's. */
/* A seat the game plays is a plain gorilla in a bandana of about its mark's color (util/racer-mark.js). */
const BANDS = ["own", "blue", "orange", "green", "purple", "pink", "gold", "teal"];
export function fireSeat({ room, words, markOf, who, seats = 2, artOf = () => ({}) }) {
  const n = room.n, seed = room.seed;
  let st = null, by = [], night = null, texts = null, sides = 0;
  const gone = new Map();   // creatures this seat typed to their end, until the room says so: i -> the room's ms
  const seat = {
    get state() { return st; }, get night() { return night; },
    hear(next) {
      if (st && next.v < st.v) return;
      if (!night) { sides = next.seats.length; night = layOut(seed, next.seats.map((x) => x[5])); texts = wordsFor(seed, night, words); }
      st = next; by = readBy(next.by);
    },
    side: () => (sides ? SIDES[sides][n] : ""),
    /* The night, shaped as the rules of the game alone are (games/fire-rules.js, night). */
    night({ same, on }) {
      const s = {
        phase: "start", wave: 1, waves: LEVELS.length, endless: false, logs: logsFor(SEATS[0]), score: 0, combo: 0, bestCombo: 0, scattered: 0, flares: 1, flareAt: 0,
        creatures: [], target: null, slipped: false, cards: [], card: null, cardAt: 0, has: {}, took: [], lostTo: {}, over: false, helped: 0,
      };
      const shown = new Map();   // i -> the creature as the stage has it
      let waveWas = -1, logsWas = -1, endAt = 0, heldAt = 0, began = false;
      const holder = (i, t) => { const h = st.held.find((x) => x[0] === i && x[2] > t); return h ? h[1] : -1; };
      /* Whose keeper throws at a creature that is scattered: the seat that had it. */
      const drop = (c, why, by) => { if (by != null) c.by = by; return dropNow(c, why); };
      const dropNow = (c, why) => { shown.delete(c.id); s.creatures.splice(s.creatures.indexOf(c), 1); if (s.target === c) { s.target = null; s.slipped = false; } if (why) on("gone", { c, why, late: 0 }); };
      const mine = (c) => c.seat === n || c.p <= REACH;
      function step() {
        if (!st || !night) return;
        const t = room.now();
        if (st.over) {
          if (!endAt) { endAt = t + END_MS; s.phase = st.over === "dawn" ? "dawn" : "out"; s.logs = st.logs; for (const c of [...s.creatures]) drop(c, st.over === "dawn" ? "dawn" : ""); on(st.over === "dawn" ? "dawn" : "out", {}); }
          else if (t >= endAt) s.over = true;
          return;
        }
        if (st.wave !== waveWas) { waveWas = st.wave; s.wave = st.wave + 1; for (const c of [...s.creatures]) drop(c, ""); gone.clear(); if (began) on("wave", { n: s.wave, of: s.waves }); }
        const ms = t - st.from, w = night.waves[st.wave], seats = st.seats.map((x) => ({ game: !!x[0], since: x[4] }));
        if (ms >= 0 && !began) { began = true; on("wave", { n: s.wave, of: s.waves }); }
        s.phase = ms < 0 ? (st.wave ? "go" : "start") : "wave";
        s.flares = st.flares;
        for (let i = w.lo; i < w.hi; i++) {
          const c0 = night.list[i], was = shown.get(i), state = by[i - w.lo];
          /* What the game does by itself is drawn at its moment, before the room's next word of it. */
          const does = state === ALIVE ? gameDoes(seed, c0, seats, st.from, holder) : null;
          /* A side whose person is away (the room's word): nothing new starts from it, and what reaches the fire is burned away at once. */
          const off = st.seats[c0.seat][6], idle = off > 0 && (st.from + c0.born >= off || ms >= c0.home);
          const taken = state !== ALIVE || gone.has(i) || (does && t >= does.at) || idle;
          if (taken || ms < c0.born) {
            if (was) {
              if (state === HOME) { s.lostTo[was.kind] = (s.lostTo[was.kind] || 0) + c0.takes; drop(was, ""); on("lost", { c: was }); }
              /* Burned away at the fire with no log taken (mostLost): it goes as one scattered does. */
              else drop(was, state === FLARED ? "flare" : "scattered", state >= 0 && state < 8 ? state : gone.has(i) ? n : does && t >= does.at ? does.by : null);
            }
            continue;
          }
          const c = was || { id: i, seat: c0.seat, kind: c0.kind, text: texts[i], done: 0, at: c0.at, seed: c0.seed, p: 1, clean: true };
          /* At the fire it waits for the room's word: a word on its way may still be in time. */
          c.p = Math.max(0.02, placeOf(c0, ms));
          const held = holder(i, t);
          /* Dim only while it is not this seat's to type: at the ring it is as plain as one's own. */
          c.dim = c.seat !== n && c.p > REACH;
          c.mark = c.seat !== n || (held >= 0 && held !== n) ? markOf(held >= 0 ? held : c.seat) : "";
          c.held = held >= 0 && held !== n;
          if (!was) { shown.set(i, c); s.creatures.push(c); if (c.seat === n) on("come", c); }
          if (c.held && s.target === c) { s.target = null; c.done = 0; }
          /* A keeper turns to the word its person has begun. */
          if (held >= 0 && held !== n && c.lookedBy !== held) { c.lookedBy = held; on("look", { who: held, c }); }
        }
        for (const [i, at] of gone) if (t - at > 4000) gone.delete(i);
        if (logsWas >= 0 && st.logs > logsWas) on("rest", { cards: [], mended: true });
        logsWas = s.logs = st.logs;
        /* A long word in the light is kept this seat's while it is being typed. */
        if (s.target && (s.target.seat !== n || s.target.p <= REACH) && t - heldAt > CLAIM_MS - 700) { heldAt = t; room.send({ t: "mine", i: s.target.id }); }
      }
      function key(ch) {
        if (!st || st.over || s.phase !== "wave") return null;
        const t = room.now();
        if (s.flareAt) {
          if (!same(ch, FLARE[s.flareAt])) { s.slipped = true; return "bad"; }
          s.slipped = false;
          if (++s.flareAt < FLARE.length) { on("hit", null); return "ok"; }
          s.flareAt = 0;
          const lit = s.creatures.filter((c) => c.p <= LIGHT);
          room.send({ t: "flare" });
          for (const c of lit) { gone.set(c.id, t); drop(c, "flare"); }
          on("flare", { n: lit.length });
          return "done";
        }
        let c = s.target;
        if (!c) {
          /* The seat's own side first, then the nearest the fire: with four people, two words may begin alike. */
          c = s.creatures.filter((x) => mine(x) && !x.held && same(ch, [...x.text][0])).sort((a, b) => Number(a.seat !== n) - Number(b.seat !== n) || a.p - b.p)[0];
          if (!c) {
            if (same(ch, FLARE[0]) && s.flares > 0) { s.flareAt = 1; s.slipped = false; on("hit", null); return "ok"; }
            s.slipped = true; s.combo = 0;
            return "bad";
          }
          s.target = c; c.done = 0; on("look", { who: n, c });
          if (c.seat !== n || c.p <= REACH) { heldAt = t; room.send({ t: "mine", i: c.id }); }
        }
        const text = [...c.text];
        if (!same(ch, text[c.done])) { s.slipped = true; s.combo = 0; c.clean = false; return "bad"; }
        s.slipped = false; c.done++;
        on("hit", c);
        if (c.done < text.length) return "ok";
        room.send({ t: "word", i: c.id });
        gone.set(c.id, t);
        s.scattered++; if (c.seat !== n) s.helped++;
        s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo);
        s.score += text.length * 10;
        drop(c, "scattered", n);
        return "done";
      }
      return {
        state: s, step, key,
        back() { if (s.flareAt) s.flareAt--; else if (s.target) { if (--s.target.done <= 0) { s.target.done = 0; s.target = null; } } s.slipped = false; },
        letGo() { if (s.target) s.target.done = 0; s.target = null; s.flareAt = 0; s.slipped = false; },
        light: () => LIGHT,
        progress: () => (st && night ? Math.min(1, (st.wave + Math.max(0, Math.min(1, (room.now() - st.from) / 50000))) / LEVELS.length) : 0),
      };
    },
    who,
    /* Who sits at the fire, a seat at a time: whether it is this person, the seat's picture and what it wears,
       a bandana for a seat the game plays, and the side it sits on. */
    people: () => Array.from({ length: seats }, (_, k) => { const a = artOf(k); return { me: k === n, pic: a.game ? null : a.pic, worn: a.game ? [] : a.worn || [], body: a.game ? "" : a.body || "", band: BANDS[a.mark % BANDS.length], at: sideOf(k, seats).mid }; }),
  };
  return seat;
}

export default {
  id: "fire", key: "fire-together", title: "Keep the Fire", pace: true, sounds: game.sounds, wordsFrom: null,
  /* The words and the flare are English in every language. */
  needed: "abcdefghijklmnopqrstuvwxyz",
  rule: "Keep one fire together. Your side of the wood is yours, and any word in the ring of light is anyone's.",
  sizes: Array.from({ length: SEATS[1] - SEATS[0] + 1 }, (_, i) => ({ v: SEATS[0] + i, label: `${SEATS[0] + i} seats` })),
  hud: [["wave", "Wave"], ["logs", "Logs"], ["score", "Scattered"]],
  get sayStart() { return `${this.title}. ${this.rule}`; },

  async start({ api, size, room, who, say, seatArt }) {
    const words = await commonWords();
    const markOf = (k) => markNode(seatArt(k).mark, "tg-mark").outerHTML;
    const seat = fireSeat({ room, words, markOf, who, seats: size, artOf: seatArt });
    seat.scattered = () => { const st = seat.state; return st ? st.seats.reduce((a, x) => a + x[1], 0) : 0; };
    /* The third figure over the stage is what the whole party has scattered. */
    const mine = Object.create(api);
    mine.hud = (id, v) => api.hud(id, id === "score" ? String(seat.scattered()) : v);
    /* The night ends as the room said it did. */
    let ended = "";
    mine.end = (out) => api.end({ ...out, won: ended === "dawn" });
    const round = await game.create(mine, "short", seat);
    const s = () => round.snapshot();
    let sides = null, told = false, shownSides = true;
    /* Each side's mark, where its creatures come out of the dark. */
    /* Each seat's mark on the ground under its character, the person's own the plainest. */
    let ground = null;
    function paintGround() {
      const at = round.sitters();
      if (!ground) ground = at.map((_, k) => { const e = document.createElement("span"); e.className = `gx-fire__seat${k === room.n ? " is-mine" : ""}`; e.innerHTML = markOf(k); api.stage.querySelector(".gx-fire__plates").before(e); return e; });
      ground.forEach((e, k) => { e.style.transform = `translate(${at[k].x.toFixed(1)}px,${(at[k].y + 5).toFixed(1)}px) translate(-50%,0)`; });
    }
    function paintSides() {
      const st = seat.state;
      if (!st) return;
      if (!sides) {
        sides = st.seats.map((_, k) => { const e = document.createElement("p"); e.className = "gx-fire__side"; e.innerHTML = `${markOf(k)}<span>${k === room.n ? "You" : esc(who(k))}</span>`; /* under the plates, so that a word is never behind a name */ api.stage.querySelector(".gx-fire__plates").before(e); return e; });
        if (!told) { told = true; say(`Your side is ${seat.side()}.`); }
      }
      const W = api.stage.clientWidth, H = api.stage.clientHeight;
      sides.forEach((e, k) => {
        const { x, y } = round.place({ at: sideOf(k, sides.length).mid, p: 0.93 }), w = e.offsetWidth, h = e.offsetHeight;
        e.style.transform = `translate(${Math.max(4, Math.min(W - w - 4, x - w / 2)).toFixed(1)}px,${Math.max(4, Math.min(H - h - 4, y - h / 2)).toFixed(1)}px)`;
      });
    }
    const live = {
      ended: "",
      round: {
        ...round,
        afterKey() {},
        frame(dt, ms, last) {
          round.frame(dt, ms, last);
          if (!last) return;
          if (!sides) paintSides();
          if (!ground) paintGround();
          /* The names stand while the wood is empty and as the night begins, and go once the words need the room. */
          const st = seat.state, show = !!st && !st.over && (room.now() < st.from || (st.wave === 0 && room.now() - st.from < 8000));
          if (sides && show !== shownSides) { shownSides = show; for (const e of sides) e.style.display = show ? "" : "none"; }
        },
        resize(w, h) { round.resize(w, h); if (sides) paintSides(); if (ground) paintGround(); },
        destroy() { for (const e of [...(sides || []), ...(ground || [])]) e.remove(); round.destroy(); },
      },
      hear(st) { seat.hear(st); if (st.over && !ended) { ended = st.over; live.ended = st.over === "dawn" ? "won" : "lost"; } },
      snapshot: () => ({ ...s(), side: seat.side(), room: seat.state, sitters: round.sitters(), people: seat.people().map((x) => ({ me: x.me, pic: x.pic, worn: x.worn, body: x.body })) }),
    };
    return live;
  },
  /* The strip of seats above the stage: what each has scattered. */
  party: (st, size, who) => (st ? st.seats : Array.from({ length: size }, () => [0, 0])).map((x, k) => ({ n: k, name: who(k), out: false, hearts: 0, text: String(x[1] || 0) })),
  result(st, { won, quit, who }) {
    const logs = st ? st.logs : 0, all = st ? st.seats.reduce((a, x) => a + x[1], 0) : 0;
    return {
      title: quit ? "You left the fire" : won ? "The fire lasted till dawn" : "The fire is out",
      big: won ? `${logs} ${logs === 1 ? "log" : "logs"} left` : st ? `Wave ${st.wave + 1} of ${LEVELS.length}` : "", count: all,
      caption: "The party", head: ["Seat", "Scattered", "For others", "Logs lost"],
      rows: st ? st.seats.map((x, k) => ({ n: k, name: who(k), game: !!x[0], cells: [x[1], x[2], x[3]] })) : [],
    };
  },
};
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
