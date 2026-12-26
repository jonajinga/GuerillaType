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
import { layOut, wordsFor, placeOf, gameDoes, readBy, sideOf, logsFor, fit, lightOf, ROOM_CARDS, SEATS, LIGHT, LEVELS, ALIVE, HOME, FLARED, FLARE, CLAIM_MS } from "../games/fire-room-rules.js";
import { markNode } from "../util/racer-mark.js";

const SIDES = { 2: ["the left", "the right"], 3: ["the left", "the upper right", "the lower right"], 4: ["the left", "the top", "the right", "the bottom"] };
const END_MS = 2600;

/* One seat's night. `room` is a room in this browser or the service's. */
/* A seat the game plays is a plain gorilla in a bandana of about its mark's color (util/racer-mark.js). */
const BANDS = ["own", "blue", "orange", "green", "purple", "pink", "gold", "teal"];
export function fireSeat({ room, words, markOf, who, seats = 2, artOf = () => ({}) }) {
  const n = room.n, seed = room.seed;
  let st = null, by = [], night = null, texts = null, sides = 0, fitted = "";
  const gone = new Map();   // creatures this seat typed to their end, until the room says so: i -> the room's ms
  const seat = {
    get state() { return st; }, get night() { return night; },
    hear(next) {
      if (st && next.v < st.v) return;
      if (!night) { sides = next.seats.length; night = layOut(seed, next.seats.map((x) => x[5])); texts = wordsFor(seed, night, words); }
      st = next; by = readBy(next.by);
      /* The wave under way, with the cards the party holds: a wider ring, and a slower step in the light. */
      const has = next.has || [0, 0], key = `${next.wave}|${has}`;
      if (key !== fitted) { fitted = key; fit(night, next.wave, { wider: has[0], steady: has[1] }); }
    },
    side: () => (sides ? SIDES[sides][n] : ""),
    /* The night, shaped as the rules of the game alone are (games/fire-rules.js, night). */
    night({ same, on, reduced = false }) {
      const s = {
        phase: "start", wave: 1, waves: LEVELS.length, endless: false, logs: logsFor(SEATS[0]), score: 0, combo: 0, bestCombo: 0, scattered: 0, flares: 1, flareAt: 0,
        creatures: [], target: null, slipped: false, cards: [], card: null, cardAt: 0, has: {}, took: [], lostTo: {}, over: false, helped: 0,
      };
      const shown = new Map();   // i -> the creature as the stage has it
      let waveWas = -1, logsWas = -1, endAt = 0, heldAt = 0, began = false;
      /* The rest between waves: the card this seat is typing, the one it has sent and not yet heard of, and what was last seen of who has what. */
      let cardIx = -1, sent = -1, sentAt = 0, restOf = -1, seenBy = [], seenTook = [], note = "", light = LIGHT;
      const wide = () => lightOf({ wider: st && st.has ? st.has[0] : 0 }), reach = () => wide() + 0.05;
      const freeCard = (r, c) => r.took[n] < 0 && (ROOM_CARDS[r.cards[c]].fire ? r.by[c] < 0 : (st.seats[n][7] || 0) < ROOM_CARDS.ember.most);
      function rest(t, ms) {
        const r = st.rest;
        if (restOf !== st.wave) { restOf = st.wave; seenBy = r.cards.map(() => -1); seenTook = r.took.map(() => -1); cardIx = sent = -1; note = ""; s.card = null; s.cardAt = 0; on("rest", { cards: r.cards.map((c) => ({ word: c, does: ROOM_CARDS[c].does(st.seats[n][7] || 0) })), mended: logsWas >= 0 && st.logs > logsWas }); }
        /* Who has taken what since the last look: the wood shows it, and it is said. */
        r.took.forEach((c, k) => { if (c >= 0 && seenTook[k] !== c) { seenTook[k] = c; on("take", { card: r.cards[c], who: k, mine: k === n, name: k === n ? "You" : who(k) }); } });
        r.by.forEach((k, c) => { seenBy[c] = k; });
        if (r.took[n] >= 0) { sent = -1; note = ""; }
        /* The room heard another seat first, or refused the card: this seat may take another, and is told so at once. */
        const lostTo = (c) => (c >= 0 && ROOM_CARDS[r.cards[c]].fire && r.by[c] >= 0 && r.by[c] !== n ? r.by[c] : -1);
        const k = lostTo(sent >= 0 ? sent : cardIx);
        if (k >= 0) { const c = sent >= 0 ? sent : cardIx; sent = cardIx = -1; s.card = null; s.cardAt = 0; s.slipped = false; note = `${who(k)} took ${r.cards[c]}. Take another.`; on("missed", { text: note }); }
        else if (sent >= 0 && t - sentAt > 3000) { sent = -1; note = "Type it again."; on("missed", { text: note }); }
        const mineIx = r.took[n] >= 0 ? r.took[n] : sent;
        s.cards = r.cards;
        s.rest = {
          left: Math.max(0, Math.ceil(-ms / 1000)), chosen: mineIx >= 0, note,
          cards: r.cards.map((word, c) => {
            const fire = ROOM_CARDS[word].fire, takers = fire ? (r.by[c] >= 0 ? [r.by[c]] : []) : r.took.map((x, k) => (x === c ? k : -1)).filter((k) => k >= 0);
            if (mineIx === c && !takers.includes(n)) takers.unshift(n);
            /* What the card gives at this seat's own count of it: once taken, the count has gone up by the one just taken. */
            return { word, fire, does: ROOM_CARDS[word].does(Math.max(0, (st.seats[n][7] || 0) - (r.took[n] === c ? 1 : 0))), mine: mineIx === c, spent: fire && takers.length > 0 && mineIx !== c, on: cardIx === c && s.card === word,
              takers: takers.map((k) => ({ mark: markOf(k), name: k === n ? "You" : who(k) })), begun: takers.length && fire ? [] : r.begun.filter((b) => b[0] === c && b[1] !== n).map((b) => ({ mark: markOf(b[1]), name: who(b[1]) })) };
          }),
        };
      }

      const holder = (i, t) => { const h = st.held.find((x) => x[0] === i && x[2] > t); return h ? h[1] : -1; };
      /* Whose keeper throws at a creature that is scattered: the seat that had it. */
      const drop = (c, why, by) => { if (by != null) c.by = by; return dropNow(c, why); };
      const dropNow = (c, why) => { shown.delete(c.id); s.creatures.splice(s.creatures.indexOf(c), 1); if (s.target === c) { s.target = null; s.slipped = false; } if (why) on("gone", { c, why, late: 0 }); };
      const mine = (c) => c.seat === n || c.p <= reach();
      function step(dt = 0) {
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
        /* The ring steps out to where a wider light now ends; with motion reduced it is there at once. */
        const far = wide(); light = reduced || Math.abs(far - light) < 0.002 ? far : light + (far - light) * Math.min(1, dt * 2.5);
        const resting = ms < 0 && st.wave > 0 && !!st.rest && st.rest.cards.length > 0;
        s.phase = ms < 0 ? (resting ? "rest" : st.wave ? "go" : "start") : "wave";
        if (resting) rest(t, ms); else if (s.rest) { s.rest = null; s.card = null; s.cardAt = 0; cardIx = sent = -1; }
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
          c.dim = c.seat !== n && c.p > reach();
          c.mark = c.seat !== n || (held >= 0 && held !== n) ? markOf(held >= 0 ? held : c.seat) : "";
          c.held = held >= 0 && held !== n;
          if (!was) { shown.set(i, c); s.creatures.push(c); if (c.seat === n) on("come", c); }
          if (c.held && s.target === c) { s.target = null; c.done = 0; }
          /* A keeper turns to the word its person has begun. */
          if (held >= 0 && held !== n && c.lookedBy !== held) { c.lookedBy = held; on("look", { who: held, c }); }
        }
        for (const [i, at] of gone) if (t - at > 4000) gone.delete(i);
        /* A wave that cost no log mends one. Where no cards are offered, that is still said. */
        if (logsWas >= 0 && st.logs > logsWas && !resting) on("rest", { cards: [], mended: true });
        logsWas = s.logs = st.logs;
        /* A long word in the light is kept this seat's while it is being typed. */
        if (s.target && (s.target.seat !== n || s.target.p <= reach()) && t - heldAt > CLAIM_MS - 700) { heldAt = t; room.send({ t: "mine", i: s.target.id }); }
      }
      function key(ch) {
        if (!st || st.over) return null;
        const t = room.now();
        if (s.phase === "rest" && st.rest) {
          const r = st.rest;
          /* One card each: with one chosen, the keys rest till the wave. */
          if (r.took[n] >= 0 || sent >= 0) return null;
          if (!s.card) {
            const c = r.cards.findIndex((w, i) => same(ch, w[0]) && freeCard(r, i));
            if (c < 0) { s.slipped = true; return "bad"; }
            cardIx = c; s.card = r.cards[c]; s.cardAt = 0; note = "";
            room.send({ t: "pick", c });
          }
          if (!same(ch, s.card[s.cardAt])) { s.slipped = true; return "bad"; }
          s.slipped = false; on("hit", null);
          if (++s.cardAt < s.card.length) return "ok";
          room.send({ t: "card", c: cardIx });
          sent = cardIx; sentAt = t; cardIx = -1; s.card = null; s.cardAt = 0;
          return "done";
        }
        if (s.phase !== "wave") return null;
        if (s.flareAt) {
          if (!same(ch, FLARE[s.flareAt])) { s.slipped = true; return "bad"; }
          s.slipped = false;
          if (++s.flareAt < FLARE.length) { on("hit", null); return "ok"; }
          s.flareAt = 0;
          const lit = s.creatures.filter((c) => c.p <= wide());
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
          if (c.seat !== n || c.p <= reach()) { heldAt = t; room.send({ t: "mine", i: c.id }); }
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
        back() { if (s.card) { if (--s.cardAt <= 0) { s.cardAt = 0; s.card = null; cardIx = -1; } } else if (s.flareAt) s.flareAt--; else if (s.target) { if (--s.target.done <= 0) { s.target.done = 0; s.target = null; } } s.slipped = false; },
        letGo() { s.card = null; s.cardAt = 0; cardIx = -1; if (s.target) s.target.done = 0; s.target = null; s.flareAt = 0; s.slipped = false; },
        light: () => light,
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
          /* On a short stage the cards of a rest lie over them: they are left away then, so that no name stands half behind a card. */
          const st = seat.state, cards = !!st && st.wave > 0 && !!st.rest && st.rest.cards.length > 0 && room.now() < st.from && api.stage.clientHeight < 380;
          const show = !!st && !st.over && !cards && (room.now() < st.from || (st.wave === 0 && room.now() - st.from < 8000));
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
