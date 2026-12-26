/* What the Fireworks game (games/fireworks.js) says to its stage, and what
   the stage does about it. The game tells it a few plain things, in shares
   of the stage and with a seed for each, so that the end card's Watch it
   again gives the same show at another size:

     throw     one shell, by its name. `held`: it opens and hangs, part of
               the volley, until release
     spark     a small rocket with a small pop, for a key of the finale
     fizz      a word with a wrong key: a poor spark that comes to nothing
     finale    the great one at the end, made from what was typed
     release   the volley set off (thrown wide) or lost (let fall)

   The shells are games/fireworks-shells.js, the stage and its place
   games/fireworks-stage.js, the sound fx/shell-sound.js.

   NOTHING FLASHES. Whatever is asked for goes through space() and lights()
   first: no part of the sky opens more than twice in a second, so a shell
   too many moves to a clear place or waits, and with none to be had opens
   softly (scripts/check-fireworks-flash.mjs holds the whole game to it).

   A sound is handed to the audio clock only a moment before it is due, so
   a pause stops the show and its sound together.

   LESS MOTION. Nothing flies: each shell is one still picture of itself, and
   there is no sound of the shells. */

import { createStage } from "./fireworks-stage.js";
import { throwShell, space, lights, finale as finaleOf, SHELL, LOW, C } from "./fireworks-shells.js";
import { shellSounds } from "../fx/shell-sound.js";
import { mulberry32 } from "../util/rng.js";

const HEARD_AHEAD_S = 0.25;

/* `place` is the drawing (games/scenery/places/), `id` its name. `bus`
   gives { c, out } while sounds are on, or null. `people`: how many figures
   the largest crowd has, or as many as there is room for. */
export function createShow(box, { place, id = place.id, hour = "night", season = "summer", weather = "clear", reduced = false, people = null, bus = () => null }) {
  const stage = createStage(box, { place, hour, season, weather, reduced, people });
  let here = id, begun = [], opened = [], lastLight = -9, sounds = [], mix = null, mixOn = null, later = [], hangs = 0, stills = 0, stillAt = -9, thrown = 0, ends = 0, watching = 0, fresh = false, late = false, sparks = [];

  function up(events, { room = true } = {}) {
    if (!events.length) return;
    const now = stage.now, { w, u } = stage.size;
    if (reduced) { stage.still(events); stills++; stillAt = now; return; }
    if (room) opened = space(events, { w, u, most: 1.5, signs: true, held: opened.map((v) => ({ ...v, at: v.at - now })).filter((v) => v.at > -1.2) }).map((v) => ({ ...v, at: v.at + now }));
    /* THE MOST A STAGE CAN HOLD. A quick typist asks for more light than a
       narrow stage can take without flashing. Past one opening in a second
       for each 340 px of width, a shell still answers its word
       at once, but smaller and fainter, and in a greater rush fainter
       still, and sooner over: too many sparks across one point are flashes
       too. It lights the ground less as well (`soft`), or snow, which is
       pale, goes bright and dark with every one. */
    if (room) {
      begun = begun.filter((at) => at > now - 1.1);
      /* The finale's rockets, one for each key, count once there are many. */
      const seenNow = new Set(), rush = Math.max(0, sparks.filter((v) => v > now - 1).length - 12) / 4; let part = 1;
      for (const e of events) if (e.kind === "shell" && e.r > u * 0.08) {
        const k = e.group ?? e, much = (begun.length + rush) / (w / 340);
        if (much >= 1) { e.faint = true; e.r *= 0.62; e.glow = false; if (much >= 1.3) { e.dim = 0.27; e.soft = 0.45; part = 0.5; } if (much >= 1.9) { e.dim = 0.2; e.soft = 0.25; part = 0.35; e.r *= 0.82; e.life *= 0.7; } }
        /* A great one is two, and so is one that turns. */
        if (!seenNow.has(k)) { seenNow.add(k); const at = now + e.t + (e.lift || 0); begun.push(at); if (e.r > u * 0.38 || e.swirl) begun.push(at); }
      }
      /* What a shell throws of its own (a swarm's stars) is thinned with it, and in a
         greater rush fainter and nearer too. */
      if (events.some((e) => e.faint)) for (const e of events) if (e.kind === "spray" && !e.low) { e.list = e.list.filter((_, i) => Math.floor(i / 9) % 2 === 0); if (part < 1) { e.dim = part; e.list = e.list.map((v, i) => (i % 9 === 2 || i % 9 === 3 ? v * 0.72 : v)); } }
      /* So is what burns on the ground: its jets stand close together. A
         word in lights stays bright: it is the person's own. */
      const full = (begun.length + rush) / (w / 340);
      if (full >= 1.3) for (const e of events) if (e.kind === "spray" && e.shell !== "set-piece" && (e.low || e.shell === "waterfall")) { e.dim = full >= 1.9 ? 0.45 : 0.6; e.list = e.list.filter((_, i) => (Math.floor(i / 9) * 0.618034) % 1 < 0.6); }
      if (events.some((e) => e.low || e.shell === "waterfall")) { begun.push(now + events[0].t); if (ACROSS.has(events[0].shell)) begun.push(now + events[0].t + 0.5); }
    }
    /* A fire on the ground takes its place in the sky over it too. */
    const fire = room && events.find((e) => e.kind === "spray" && e.low && !e.wide);
    if (fire) for (const s of [0.4, 1.3]) opened.push({ at: now + fire.t + s, x: fire.x, r: u * 0.28, much: 0.7 });
    lastLight = lights(events, lastLight - now) + now;
    stage.send(events); fresh = true;
    if (window.__ttFullShow) for (const e of events) (window.__ttTold ||= []).push([+(now + e.t + (e.lift || 0)).toFixed(2), "  opens", e.shell || e.kind, Math.round(e.x ?? -1), Math.round(e.y ?? -1), `r${Math.round(e.r || 0)}${e.faint ? " faint" : ""}${e.low ? " low" : ""}${e.held ? " held" : ""}`]);
    for (const e of events) { sounds.push({ e, at: now + e.t }); ends = Math.max(ends, now + e.t + (e.lift || 0) + 1.4); }
    sounds.sort((a, b) => a.at - b.at);
  }
  /* The shells' sound desk, with its echo, which takes a slow phone a fifth
     of a second to make. */
  function desk(b) { if (b && (!mix || mixOn !== b.c)) { mix = shellSounds(b.c, { out: b.out, width: stage.size.w }); mixOn = b.c; } }
  function hear(dt = 0) {
    const now = stage.now + dt;
    if (!sounds.length || sounds[0].at > now + HEARD_AHEAD_S) return;
    const b = bus();
    desk(b);
    /* One in a frame on a slow machine, unless it is due. */
    let n = stage.spare ? 1 : 99;
    while (sounds.length && sounds[0].at <= now + (n-- > 0 ? HEARD_AHEAD_S : 0.03)) { const { e, at } = sounds.shift(); if (b && mix) mix.add(e, b.c.currentTime + 0.02 + Math.max(0, at - now)); }
  }
  function hush() { sounds = []; if (mix) { mix.stop(); mix = null; } }

  /* THE GROUND TAKES ONE PIECE AT A TIME in any one place: two that burn
     through each other are what flashes most. The caller asks how long
     until a piece may burn there, and sends something else or waits. */
  /* Those that take the whole width, and those that burn at a place of their
     own (the bandstand, the pier), wherever the word stood. */
  const ACROSS = new Set(["fans", "crossing", "row", "wall", "chase", "waterfall", "whirls", "set-piece", "bandstand", "pier-fall", "skaters", "wheel-rim", "viaduct-fall"]), BURNS_S = 2.3;
  let burning = [];
  function groundIn(pieceId, x) {
    const now = stage.now; burning = burning.filter((v) => v.until > now);
    return burning.reduce((n, v) => (ACROSS.has(pieceId) || ACROSS.has(v.id) || Math.abs(v.x - x) < 0.32 ? Math.max(n, v.until - now) : n), 0);
  }
  const group = () => ++thrown;
  const show = {
    throw(o) {
      const { w, h, u, foot, at } = stage.size, rand = mulberry32(o.seed), low = SHELL[o.id] && SHELL[o.id].group === "ground", one = group();
      const x = o.x * w, y = o.y * h, lift = o.lead || 0.5;
      const events = throwShell(o.id, { t: o.wait || 0, x, y, w, h, u, foot, at, rand, colors: o.colors, size: o.size || 1, letter: o.letter || "g", word: o.word || "", wind: 8, lift, from: o.from == null ? null : o.from * w }).map((e) => ({ ...e, group: one, ...(o.trail ? { trail: o.trail } : null), ...(o.held && !low && e.kind === "shell" && !e.holds ? { held: true } : null) }));
      if (o.held) hangs++;
      if (low || LOW.has(o.id)) burning.push({ id: o.id, x: o.x, until: stage.now + (o.wait || 0) + (o.id === "set-piece" ? 3.4 : BURNS_S) });
      up(events);
    },
    /* Each right key of the finale is a rocket. Past nine in a second they
       would fill the sky more often than it can hold, so they are smaller. */
    spark(o) {
      const { w, h, u } = stage.size, rand = mulberry32(o.seed), now = stage.now, many = (sparks = sparks.filter((v) => v > now - 1)).length >= 9; sparks.push(now);
      up([{ kind: "shell", t: 0, lift: o.lead || 0.3, from: o.x * w + (rand() - 0.5) * u * 0.1, x: o.x * w, y: o.y * h, r: u * (many ? 0.026 : 0.055), shape: "plain", c1: o.colors[0], c2: o.colors[1], life: many ? 0.4 : 0.7, loud: 0.16, glow: false }], { room: false });
    },
    fizz(o) {
      const { w, h, u } = stage.size, x = o.x * w, y = o.y * h;
      up([{ kind: "shell", t: 0, lift: o.lead || 0.4, from: o.from * w, x, y, r: u * 0.05, shape: "plain", c1: C.SILVER, c2: C.SILVER, life: 0.6, loud: 0.12, glow: false }], { room: false });
    },
    finale(o) {
      const { w, h, u, foot, at } = stage.size;
      if (reduced) { up(throwShell("brocade", { x: w / 2, y: h * 0.34, w, h, u, foot, at, rand: mulberry32(o.seed), size: 2 })); return 3.9; }
      show.release(false);
      const f = finaleOf(o.typed, { w, h, u, foot, at, stands: o.stands, place: here, rand: mulberry32(o.seed) });
      opened = []; up(f.events, { room: false }); stage.swell(f.swell);
      return f.lasts;
    },
    /* Everyone's word at once, in a show for several people: a rocket from each
       stand, and a ring for each, one in another. It counts as one shell, or
       the rule that gives shells room would part them. `stands`: [[x, color]]. */
    rings(o) {
      const { w, h, u, foot, at } = stage.size, one = group(), n = o.stands.length;
      up(o.stands.flatMap(([x, color], i) => throwShell("hoop", { t: 0, x: w / 2, y: h * 0.3, w, h, u, foot, at, rand: mulberry32(o.seed), colors: [color, color, color], size: 0.5 + (i * 1.1) / Math.max(1, n - 1), lift: 0.65, from: x * w }).filter((e) => e.kind === "shell").map((e) => ({ ...e, group: one, trail: color, held: !!o.held, glow: e.glow && !i }))));
      if (o.held) hangs++;
    },
    release(outward) { hangs = 0; if (!reduced) stage.release(outward); },
  };
  return {
    /* One thing the show was told, live or played again. Gives back how long
       the finale lasts. */
    tell(kind, o) { if (window.__ttFullShow) (window.__ttTold ||= []).push([+stage.now.toFixed(2), kind, o.id || "", +(o.x || 0).toFixed(2), +(o.size || 0).toFixed(2)]); return kind === "off" ? show.release(true) : kind === "lapse" ? show.release(false) : show[kind](o); },
    step(dt, draw = true, spent = 0) {
      const now = stage.now + dt;
      for (const l of later.filter((v) => v.t <= now)) l.run();
      later = later.filter((v) => v.t > now);
      /* On a slow machine the light answers the key, and the sound comes in the
         frame after, before the ground takes its share. Never later than that,
         however many rockets follow one another. */
      const from = performance.now();
      if (fresh && stage.spare && !late) late = true; else { late = false; hear(dt); }
      fresh = false;
      stage.step(dt, draw, spent + performance.now() - from);
    },
    groundIn,
    /* Before the round: what the first shell will need, painted now. */
    warm() { if (!reduced) stage.warm(); },
    /* The desk, as soon as there is a context to stand it in. */
    ready() { if (!mix) desk(bus(true)); },
    after(s, run) { later.push({ t: stage.now + s, run }); },
    /* The place changes under the show, and the people stay. */
    go(next, name) { here = name; opened = []; stage.move(next); },
    crowd(n) { watching = n; stage.crowd(n); },
    cheer(s = 0.9) { if (!reduced) stage.cheer(s); },
    resize(w, h) { stage.resize(w, h); stage.crowd(watching || 100); opened = []; },
    clear() { hush(); later = []; sparks = []; opened = []; burning = []; hangs = 0; stage.clear(); },
    remove() { hush(); later = []; stage.remove(); },
    get now() { return stage.now; }, get people() { return stage.people; }, get place() { return here; }, get spare() { return stage.spare; },
    get held() { return hangs; }, get pictures() { return stage.pictures; }, get stills() { return reduced && stage.now - stillAt < 3 ? stills : 0; }, get flying() { return !reduced && stage.now < ends ? 1 : 0; }, get stage() { return stage; },
  };
}
