/* Boss Battle's picture and sound, for boss.js, which holds the round. Told
   what happened, in the rules' own names, it moves the stage
   (battle-stage.js) and plays the place's sound (sound.js). It decides
   nothing: leave it out and the round is the same round.

   THE PLAYER is the person's own gorilla in what it wears, as in Keep the
   Fire. A picture that is not a mark keeps the plain gorilla.

   THE SOUND goes where the shell says (api.soundBus), so it keeps the Game
   sounds switch and volume, and waits for the first key. It is made just
   after the word has been painted, never in the key itself. */
import { createBattleStage } from "./battle-stage.js";
import { boutSound, warmRoom } from "./sound.js";
import { figureSvgWith } from "../../og/figure.js";
import { outfitSvgLoaded, loadDepotItems } from "../../og/outfit-lazy.js";
import { parsePicture } from "../../og/picture.js";
import { shownPicture } from "../../social/my-picture.js";
import { ownWorn } from "../../social/worn.js";

const PLACE = { typo: "press", slow: "hill", shift: "forge", back: "lock", dead: "belfry" };
const LOUD = 0.7, SILENT = new Proxy({}, { get: () => () => {} });
const count = (w) => [...w].length;

export async function createBattle(host, api, { calm = false, first }) {
  const mine = parsePicture(shownPicture()) || {}, mark = mine.kind === "mark" ? mine : {}, worn = mark.kind ? ownWorn() : [];
  try { await loadDepotItems(worn); } catch { /* the plain gorilla will do */ }
  const figureOf = (o) => { try { return figureSvgWith(outfitSvgLoaded, { who: mark.who, band: mark.band, worn, ink: "#0b0f0e", paper: "#f1ead8", seed: "bout", ...o }); } catch { return null; } };
  const S = createBattleStage(host, { players: [{ figureOf }], reduced: api.reduced, top: () => Math.max(84, host.parentNode.querySelector(".gx-boss__top").offsetHeight) - 12 });

  /* ---- sound ---- */
  let snd = null, at = "", want = "", making = 0, quiet = 0, played = 0, gone = false;
  const sound = () => { if (snd && api.soundBus()) { played++; return snd; } return SILENT; };
  function make() {
    making = 0;
    const b = gone || at === want ? null : api.soundBus();
    if (!b) return;
    if (snd) snd.stop(0.8);
    snd = boutSound(b.c, PLACE[(at = want)], { out: b.out, level: LOUD });
  }
  const soon = (then) => { if (at === want) return; clearTimeout(making); making = setTimeout(() => { make(); if (snd && then) then(); }, 24); };
  /* A round that stands still, paused or left, is silent. */
  function heard() { if (!snd) return; clearTimeout(quiet); if (still) { still = false; snd.set(true); } quiet = setTimeout(() => { still = true; snd.set(false); }, 300); }
  let still = false;

  S.onLand = (q) => { if (q.eaten) return; if (!q.last) { sound().hit(0.2, false); return; } sound().hit(q.big); if (q.counter) sound().counter(); sound().hurt(q.big); };
  S.onBreak = () => sound().broke();

  /* ---- what happens ---- */
  let over = false, joy = 0, owed = 0;
  const later = [];
  const on = {
    arrive({ boss }) {
      want = boss.id;
      S.show(boss.id).then(() => { if (over || gone) return; S.arrive(); if (snd) { make(); sound().arrive(); } });
    },
    wind({ ms }) { S.wind(); sound().wind((ms || 1400) / 1000); },
    guard() { S.guard(0); sound().guard(); sound().roar(); },
    hit({ combo, counter }, s) { S.hit(0, { text: [...s.word], combo, counter, hp: Math.max(0, s.hp / s.hpMax) }); sound().word(count(s.word), combo); },
    heal() { S.heal(); sound().heal(); },
    bite({ eats }, s) { if (eats) S.bite(0, [...s.word].slice(0, s.typed + 2).join(""), 2); else S.snap(); if (eats || s.typed) sound().bite(eats); },
    strike() { S.strike(0); sound().roar(); later.push([160, () => sound().heart()]); },
    beaten({ last }) { S.settle(0); S.beaten(); sound().fall(); over = last; joy = last ? 950 : 0; },
  };

  await S.resize(Math.max(1, api.width), Math.max(1, api.height));
  await S.show(first);
  warmRoom(PLACE[first]);

  return {
    on(name, d, battle) { if (on[name]) on[name](d, battle.s); },
    /* The next beast's lair, painted once this one is down: it takes a
       moment, and nothing is moving or being typed by then. */
    ready(id) { if (id) later.push([950, () => S.ready(id)], [1250, () => warmRoom(PLACE[id])]); },
    resize(w, h) { S.resize(w, h).then(() => { if (!gone) S.draw(); }); },
    typed(s) { if (s.phase !== "fight") return; S.typed(0, s.word ? [...s.word].slice(0, s.typed).join("") : "", s.combo); if (s.guard) S.guarding(0, s.guarded / count(s.guard)); },
    key(s) { this.typed(s); S.keyed(); if (at !== want) soon(() => sound().key(s.combo)); else sound().key(s.combo); },
    wrong() { S.wrong(0); S.keyed(); soon(); },
    frame(dt, battle, last) {
      const s = battle.s, T = battle.times;
      owed += dt;
      for (let i = later.length - 1; i >= 0; i--) if ((later[i][0] -= dt) <= 0) later.splice(i, 1)[0][1]();
      if (joy > 0 && (joy -= dt) <= 0) S.end(true);
      if (!last || !S.beast) return;
      heard();
      const id = battle.boss().id, fight = s.phase === "fight", angry = Math.min(1, (1 - s.hp / s.hpMax) * 1.15);
      this.typed(s);
      if (fight && !s.wind && !(s.stagger > 0) && ["wind", "dazed"].includes(S.beast.pose)) S.rest();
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
