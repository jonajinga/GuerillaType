/* A game's music, made in the browser as it plays, which follows the round. The
   shell owns it, as it owns the sounds (games/sounds.js).

   HOW A GAME USES IT. It names a theme for a mode, or none:

     score: (mode) => (mode === "calm" ? null : FIRE),       score/themes.js

   and its round says how things stand, when it is asked, several times a second:

     mood: () => ({ danger: 0.7, progress: 0.4, last: false })

     danger    0 to 1: how near the worst is
     progress  0 to 1: how far along, for a theme with drums (under 0, none yet)
     last      the last life, or the last stretch
     theme     another theme from here on, and `next`, the one after it, which
               is made ready meanwhile
     beat      ms until the round's own beat falls, for a round that has one:
               the music's loops begin on it
     hush      nothing may sound just now, as when a beast is down. A round
               that hushes from its first key has its music when that ends, and
               the theme's `rise` says over how many seconds
     over      true or false once the round is won or lost: the music is silent
               for a moment and then plays its end, which takes the place of the
               shell's win and lose
     score     with `over`, the round's score, where a lost round can be a new
               best: that has the bright end

   Each number must be something the picture already shows: the music is never the
   only sign of anything.

   THE NOTES A KEY MAKES agree with it. api.score.chord() is 0 to 3, or null
   while no music plays, and api.score.tones the chord itself. A key's sound is
   never held back for the beat.

   WHEN NOTHING PLAYS. Game music is a setting of its own
   (preferences.gameMusic, gameMusicVolume), on at first. It is silent before the
   first key, in a pause, with Mute all sounds, and while a background sound of
   the person's own plays. The player loads only when a round with a theme
   begins and the music is on. */
import { GAME_SOUNDS } from "../sounds-on.js";
import { liveContext, backgroundOn } from "../../engine/audio-context.js";

export const MUSIC_VOLUME = 0.3;

export function gameMusicPrefs(prefs) {
  const p = prefs || {}, v = p.gameMusicVolume;
  return {
    on: GAME_SOUNDS && p.gameMusic !== false && p.soundMuted !== true,
    volume: typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : MUSIC_VOLUME,
  };
}

/* The loops are written in a worker, one for the page. A browser without one
   plays the game without music. */
let worker = null, asked = 0;
const waiting = new Map();
export function compose(theme) {
  return new Promise((done, fail) => {
    if (!worker) {
      worker = new Worker(new URL("./worker.js" + new URL(import.meta.url).search, import.meta.url), { type: "module" });
      worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); if (w) (data.error ? w[1](new Error(data.error)) : w[0](data.music)); };
      worker.onerror = () => { for (const [, no] of waiting.values()) no(new Error("the music's worker did not start")); waiting.clear(); worker = null; };
    }
    waiting.set(++asked, [done, fail]);
    worker.postMessage({ id: asked, theme });
  });
}

export function gameMusic(prefs) {
  let { on, volume } = gameMusicPrefs(prefs);
  let player = null, coming = null, level = null, theme = null, typed = false, held = false, live = false;
  const heard = () => on && volume > 0;
  function bus(early = false) {
    const c = heard() && (typed || early) ? liveContext() : null;
    if (!c) return null;
    if (!level || level.context !== c) { level = c.createGain(); level.connect(c.destination); }
    level.gain.value = volume;
    return { c, out: level };
  }
  /* The player, for the round that is on: begun with it, or joined to it when
     the music is turned on in the pause menu. */
  function join() {
    if (!live || !theme || !heard()) return;
    const go = () => { if (!live || !heard()) return; player.set(true); player.hold(held); player.theme(theme); player.ready(); if (typed) player.key(); };
    if (player) { go(); return; }
    if (!coming) coming = import("./player.js").then((m) => { player = m.createPlayer({ bus, compose, quiet: backgroundOn }); go(); }, () => { coming = null; });
  }
  return {
    /* At the press that starts a round: everything is laid in silence. */
    ready(t) { if (player) player.stop(); theme = t || null; typed = false; held = false; live = !!theme; requestAnimationFrame(() => setTimeout(join, 0)); },
    key() { if (typed) return; typed = true; if (player && live) player.key(); },
    word() { if (player && live) player.word(); },
    follow(mood) {
      if (!live || !mood) return;
      if (mood.theme && mood.theme.name !== theme.name) { theme = mood.theme; if (player) player.move(theme); }
      if (!player) return;
      if (mood.next) player.warm(mood.next);
      player.rest(!!mood.hush);
      player.follow(mood);
    },
    hold(v) { held = v; if (player) player.hold(v); },
    /* The end. True where the music plays it, so that the shell does not. */
    end(won) { const was = live; live = false; return !!(was && player && player.end(won)); },
    stop() { live = false; if (player) player.stop(); },
    set(now) {
      const was = heard();
      ({ on, volume } = gameMusicPrefs(now));
      if (level) level.gain.value = volume;
      if (player) player.set(heard());
      if (!was && heard()) join();
    },
    chord: () => (player && live ? player.chord() : null),
    get tones() { return player && live ? player.tones : null; },
    get on() { return heard(); },
    get state() { return player ? player.state : null; },
  };
}
