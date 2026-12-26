/* Boss Battle's picture and sound, and Boss raid's, for boss.js, which holds the round. Told
   what happened, in the rules' own names, it moves the stage
   (battle-stage.js) and plays the place's sound (sound.js). It decides
   nothing: leave it out and the round is the same round.

   THE PLAYER is the person's own gorilla in what it wears, as in Keep the
   Fire. A picture that is not a mark keeps the plain gorilla.

   IN A RAID (`party`) every seat stands before the beast, in the picture the
   room already gives for it; a seat the game plays has one of the site's
   characters. A person's keys are drawn at once, as alone. What the others
   do is read from the room's own state, in room(): how much harm each did,
   who guarded, who fell, and who came back. Nothing more is asked or sent.

   THE SOUND goes where the shell says (api.soundBus), so it keeps the Game
   sounds switch and volume, and waits for the first key. It is made just
   after the word has been painted, never in the key itself. */
import { createBattleStage } from "./battle-stage.js";
import { boutSound, warmRoom } from "./sound.js";
import { LAIR as PLACE } from "./places.js";
import { figureSvgWith } from "../../og/figure.js";
import { outfitSvgLoaded, loadDepotItems } from "../../og/outfit-lazy.js";
import { parsePicture } from "../../og/picture.js";
import { ownFigure } from "../own-figure.js";

const LOUD = 0.7, SILENT = new Proxy({}, { get: () => () => {} });
const count = (w) => [...w].length;
/* The seats the game plays, by the color of their mark (util/racer-mark.js,
   whose lighter hues these are, since a lair is dark in both themes). */
const CAST = [["gorilla", "own"], ["female", "blue"], ["orangutan", "orange"], ["chimpanzee", "green"]];
const HUES = ["#f2d99a", "#6fb1e8", "#f08a5a", "#5cc79e"];

export async function createBattle(host, api, { calm = false, first, party = null }) {
  /* A figure asked for with its frame set true is a body from the front, drawn and sized by bout/figures.js (plans/gorilla-body.md). The player's own is read by ownFigure. A friend's seat stands in the body they chose and in what their picture wears, as the room told this page before the round (together/net-room.js; the page's seatArt gives both); a seat the game plays, a guest, and a person who chose no body stand in the plain body of their kind. Read once here, so nothing changes in the middle of a round. */
  const figureFor = (who, band, worn = [], body = "") => (o) => { try { const how = { ...o }; if (how.frame === true) { how.frame = body; how.dark = false; } return figureSvgWith(outfitSvgLoaded, { who, band, worn, ink: "#0b0f0e", paper: "#f1ead8", seed: "bout", ...how }); } catch { return null; } };
  const mineIs = { figureOf: await ownFigure(), color: HUES[0] }, me = party ? party.me : 0;
  /* What the other seats wear is drawn only once its drawings are loaded (og/outfit-lazy.js). */
  const theirs = party ? party.seats.map((s, n) => (n !== me && s && Array.isArray(s.worn) ? s.worn : [])) : [];
  if (theirs.some((w) => w.length)) { try { await loadDepotItems([...new Set(theirs.flat())]); } catch { /* the seats stand without what they wear */ } }
  const players = party ? party.seats.map(({ pic, mark: k = 0, body }, n) => {
    if (n === me) return mineIs;
    const p = (pic && parsePicture(pic)) || {}, own = p.kind === "mark", [who, band] = own ? [p.who, p.band] : CAST[k % CAST.length];
    return { figureOf: figureFor(who, band, own ? theirs[n] : [], own && typeof body === "string" ? body : ""), color: HUES[k % HUES.length] };
  }) : [mineIs];
  const S = createBattleStage(host, { players, me, reduced: api.reduced, top: () => Math.max(84, host.parentNode.querySelector(".gx-boss__top").offsetHeight) - 12 });

  /* ---- sound ---- */
  let snd = null, at = "", want = "", making = 0, quiet = 0, played = 0, gone = false;
  const sound = () => { if (snd && api.soundBus()) { played++; return snd; } return SILENT; };
  function make() {
    making = 0;
    const b = gone || at === want ? null : api.soundBus();
    if (!b) return;
    if (snd) snd.stop(0.8);
    snd = boutSound(b.c, PLACE[(at = want)], { out: b.out, level: LOUD, chordNow: api.score ? api.score.chord : undefined });
  }
  const soon = (then) => { if (at === want) return; clearTimeout(making); making = setTimeout(() => { make(); if (snd && then) then(); }, 24); };
  /* A round that stands still, paused or left, is silent. */
  function heard() { if (!snd) return; clearTimeout(quiet); if (still) { still = false; snd.set(true); } quiet = setTimeout(() => { still = true; snd.set(false); }, 300); }
  let still = false;

  S.onLand = (q) => { if (q.eaten) return; if (party && q.p.i !== me) { if (q.last) sound().hit(0.1); return; } if (!q.last) { sound().hit(0.2, false); return; } sound().hit(q.big); if (q.counter) sound().counter(); sound().hurt(q.big); };
  S.onBreak = () => sound().broke();

  /* ---- what happens ---- */
  let over = false, joy = 0, owed = 0, strikes = 0, struck = false, due = 0, was = null;
  const later = [];
  const on = {
    arrive({ boss }) {
      want = boss.id; strikes = null; struck = false; due = 0;
      S.show(boss.id).then(() => { if (over || gone) return; S.arrive(); if (snd) { make(); sound().arrive(); } });
    },
    wind({ ms }, s) { due = s.t + (ms || 0) + 700; S.wind(); sound().wind((ms || 1400) / 1000); },
    guard() { S.guard(me); sound().guard(); if (!party) sound().roar(); },
    hit({ combo, counter }, s) { S.hit(me, { text: [...s.word], combo, counter, hp: Math.max(0, s.hp / s.hpMax) }); sound().word(count(s.word), combo); },
    heal() { S.heal(); sound().heal(); },
    bite({ eats }, s) { if (eats) S.bite(me, [...s.word].slice(0, s.typed + 2).join(""), 2); else S.snap(); if (eats || s.typed) sound().bite(eats); },
    strike({ why }) { if (party && why !== "pause") struck = true; else { S.strike(me); sound().roar(); } later.push([160, () => sound().heart()]); },
    beaten({ last }) { S.settle(0); was = null; S.beaten(); sound().fall(); over = last; joy = last ? 950 : 0; },
  };

  await S.resize(Math.max(1, api.width), Math.max(1, api.height));
  await S.show(first);
  warmRoom(PLACE[first]);

  return {
    on(name, d, battle) { if (on[name]) on[name](d, battle.s); },
    /* The room's whole state, in a raid. All it says of the others is how much
       harm they did, so they throw so many keys with nothing on them. */
    room(st) {
      const old = was; was = st;
      if (over || !S.beast) return;
      /* A new lair, or late to the raid: who is down is down there too. */
      if (!old || st.at !== old.at) { st.seats.forEach((x, i) => { if (x[0] <= 0) S.down(i); }); return; }
      st.seats.forEach((x, i) => {
        const y = old.seats[i], hit = x[6] - y[6], counter = x[2] > y[2];
        if (i !== me && hit > 0 && st.phase === "fight") S.hit(i, { text: Array(Math.max(1, Math.min(4, Math.round(hit / 2.5)))).fill(" "), combo: counter ? 9 : Math.min(9, hit), counter, hp: st.hp / st.max });
        if (i !== me && x[0] < y[0]) { S.hurt(i); sound().heart(); }
        if (x[0] <= 0 && y[0] > 0) { S.down(i); sound().down(); }
        if (x[0] > 0 && y[0] <= 0) { S.back(i); sound().rally(); }
      });
    },
    /* The next beast's lair, painted once this one is down: it takes a
       moment, and nothing is moving or being typed by then. */
    ready(id) { if (id) later.push([950, () => S.ready(id)], [1250, () => warmRoom(PLACE[id])]); },
    resize(w, h) { S.resize(w, h).then(() => { if (!gone) S.draw(); }); },
    typed(s) { if (s.phase !== "fight") return; S.typed(me, s.hearts > 0 && s.word ? [...s.word].slice(0, s.typed).join("") : "", s.combo); if (s.guard) S.guarding(me, s.guarded / count(s.guard)); },
    key(s) { this.typed(s); S.keyed(); if (at !== want) soon(() => sound().key(s.combo)); else sound().key(s.combo); },
    wrong() { S.wrong(me); S.keyed(); soon(); },
    frame(dt, battle, last) {
      const s = battle.s, T = battle.times;
      owed += dt;
      for (let i = later.length - 1; i >= 0; i--) if ((later[i][0] -= dt) <= 0) later.splice(i, 1)[0][1]();
      if (joy > 0 && (joy -= dt) <= 0) S.end(true);
      if (!last || !S.beast) return;
      heard();
      const id = battle.boss().id, fight = s.phase === "fight", angry = Math.min(1, (1 - s.hp / s.hpMax) * 1.15);
      this.typed(s);
      /* A raid's strike falls on everyone at once, though you have guarded, so
         the beast stays wound up until then. */
      if (strikes === null) strikes = s.strikeNo;
      if (party && s.strikeNo > strikes) { strikes = s.strikeNo; if (fight) { S.slam(struck ? [me] : []); sound().roar(); later.push([150, () => sound().slam()]); } struck = false; }
      if (fight && !s.wind && !(s.stagger > 0) && ["wind", "dazed"].includes(S.beast.pose) && !(party && S.beast.pose === "wind" && s.t < due)) S.rest();
      if (snd) snd.anger(angry);
      const now = { angry, windAt: s.wind ? (calm ? 0.5 : Math.min(1, s.winding / s.windMs)) : 0, bite: !calm && id === "back" ? Math.min(1, s.bite / T.bite) : 0, idle: !calm && id === "slow" && fight ? Math.min(1, s.idle / T.patience) : 0, clock: !calm && fight ? Math.min(1, s.clock / s.span) : 0 };
      /* A long gap is walked in short steps, so that no spring overshoots. */
      const gap = owed / 1000, n = Math.max(1, Math.ceil(gap / 0.034));
      for (let i = 0; i < n; i++) S.step(gap / n, now, i ? 0 : gap);
      owed = 0;
      S.draw();
    },
    seen: () => ({ lair: S.where, tier: S.tier, sound: at, played }),
    picture: (...a) => S.picture(...a),
    destroy() { gone = true; clearTimeout(making); clearTimeout(quiet); if (snd) snd.stop(0.5); S.destroy(); },
  };
}
