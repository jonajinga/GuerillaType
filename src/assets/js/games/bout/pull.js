/* Tug of War's picture and sound, for together/tug.js, which holds the round.
   It is told what the room said, already turned so that the person's own side
   is the left, and what they typed; it decides nothing.

   THE PLACE is the room's own seed's, so that everyone in a room pulls at the
   same one. THE PLAYERS stand in the picture the room gives for each seat; a
   seat the game plays has one of the site's characters, in its side's color.

   The sound is as in battle.js: where the page says, after the first key,
   and silent while the round stands still. The heave's drum is the music's
   while that plays (games/score/themes.js), and this one where it does not. */
import { createTugStage } from "./tug-stage.js";
import { FORD } from "./ford.js";
import { CANYON } from "./canyon.js";
import { SNOW } from "./snow.js";
import { boutSound, warmRoom } from "./sound.js";
import { figureSvgWith } from "../../og/figure.js";
import { outfitSvgLoaded } from "../../og/outfit-lazy.js";
import { parsePicture } from "../../og/picture.js";
import { ownFigure } from "../own-figure.js";
import { lineAt, BEAT_MS, WARM, LINE, TUG_PLACES } from "../tug-rules.js";

const SCENES = { ford: FORD, bridge: CANYON, snow: SNOW };
const CAST = ["female", "orangutan", "gorilla", "chimpanzee"], BANDS = ["blue", "orange"];
const LOUD = 0.7, SILENT = new Proxy({}, { get: () => () => {} });

export async function createPull(host, api, { seats, seed }) {
  const size = seats.length / 2, where = TUG_PLACES[(seed >>> 0) % TUG_PLACES.length], place = SCENES[where];
  const figureFor = (who, band) => (o) => { try { return figureSvgWith(outfitSvgLoaded, { who, band, worn: [], ink: "#0b0f0e", paper: "#f1ead8", seed: "bout", ...o }); } catch { return null; } };
  const mine = await ownFigure(), players = seats.map(({ pic, game }, k) => {
    const p = (!game && pic && parsePicture(pic)) || {}, [who, band] = p.kind === "mark" ? [p.who, p.band] : [CAST[k % CAST.length], BANDS[k < size ? 0 : 1]];
    return { fur: String(who || "").startsWith("orangutan") ? "#B0521F" : "#0b0f0e", figureOf: k ? figureFor(who, band) : mine };
  });
  const S = createTugStage(host, { place, players, reduced: api.reduced });

  let snd = null, making = 0, quiet = 0, still = false, gone = false, played = 0, beatNo = 0, done = 0, was = null, owed = 0;
  const sound = () => { if (snd && api.soundBus && api.soundBus()) { played++; return snd; } return SILENT; };
  /* Made just after the first key has been painted, never in the key itself. */
  const soon = () => { if (snd || making || gone) return; making = setTimeout(() => { making = 0; const b = !gone && api.soundBus && api.soundBus(); if (b) snd = boutSound(b.c, where, { out: b.out, level: LOUD, chordNow: api.score ? api.score.chord : undefined }); }, 24); };
  function heard() { if (!snd) return; clearTimeout(quiet); if (still) { still = false; snd.set(true); } quiet = setTimeout(() => { still = true; snd.set(false); }, 300); }
  S.onSplash = () => sound().splash();
  /* A long word that wraps takes a line from the stage, for that word alone.
     The place keeps its size and gives up a little sky, since painting it
     again would come in the middle of the typing. */
  let W = 0, H = 0;
  async function fit(w, h) {
    if (w === W && h <= H && H - h < 100) return;
    W = w; H = h; host.style.cssText = `top:auto;bottom:0;height:${h}px`;
    await S.resize(w, h);
  }
  await fit(Math.max(1, api.width), Math.max(1, api.height));
  S.reset(); S.step(0.001); S.draw(); warmRoom(where);

  return {
    resize(w, h) { fit(w, h).then(() => { if (!gone) S.draw(); }); },
    /* What the room said. */
    hear(st) {
      const beats = Math.max(0, st.heave - (st.pull === 0 ? WARM : 0)), line = lineAt(beats);
      if (!was) S.set({ won: st.won.slice(), rope: st.rope, line });
      if (was && st.pull !== was.pull) { S.next(); S.set({ won: st.won.slice(), rope: st.rope }); beatNo = 0; }
      if (was && st.last && st.count !== was.count) {
        S.heave({ got: st.last.got, step: st.last.step, rope: st.rope, line });
        sound().heave(st.last.got.filter(Boolean).length, st.last.step[0]);
        if (Math.abs(st.rope) > 1.5) sound().creak(Math.abs(st.rope) / LINE);
        if (st.last.step[0]) sound().step();
      }
      if (was && was.phase === "pull" && st.phase !== "pull") { S.over(st.took, st.won.slice()); sound().pull(st.took === 0); }
      if (st.over && !(was && was.over)) S.end(true);
      was = st;
    },
    /* A word landed, 1 or 2, or 0 when the beat went by. */
    mine(got, letters) { S.mine(got); if (got) { sound().dig(got); sound().word(letters, done); done = Math.min(10, done + 1); } else { sound().slip(); done = 0; } },
    key(part) { S.grip(part); S.keyed(); if (snd) sound().key(done); else soon(); },
    wrong() { S.wrong(); S.keyed(); soon(); },
    frame(dt, now, part, last) {
      owed += dt; if (!last) return; heard();
      if (snd && api.score) snd.under(api.score.chord() !== null);
      const beat = Math.floor(now / BEAT_MS);
      if (was && was.phase === "pull" && beat !== beatNo) { beatNo = beat; if (beat > 0) { S.beat(); if (!api.score || api.score.chord() === null) sound().drum(); } }
      S.grip(part);
      const gap = owed / 1000, n = Math.max(1, Math.ceil(gap / 0.034)); owed = 0;
      for (let i = 0; i < n; i++) S.step(gap / n, i ? 0 : gap);
      S.draw();
    },
    seen: () => ({ place: where, tier: S.tier, off: S.off, rope: S.rope, played }),
    picture: (...a) => S.picture(...a),
    destroy() { gone = true; clearTimeout(making); clearTimeout(quiet); if (snd) snd.stop(0.5); S.destroy(); },
  };
}
