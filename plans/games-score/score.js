/* The score of a game: music in layers that follows the round.

     const score = createScore({ bus, compose, quiet });
     await score.theme("fire")          before the round: rendered in a worker
     score.ready()                      at the press that starts it, in silence
     score.key()                        at each key; the first one begins it
     score.follow({ danger, progress, last })   as often as the game likes
     score.word()                       a word done: a soft answer on the beat
     score.chord()                      0 to 3, for the game's own notes, or null
     score.hush()                       the moment of silence before an end
     score.end(won)                     that silence, then the win or the loss
     score.hold(true), score.set(false), score.stop()

   danger    0 to 1   lets in the pulse, and says how loud it is
   progress  0 to 1   a drum more at each part of the way, in a theme with drums
   last      yes, no  the quicker beat and the bright line

   A game gives those numbers and never asks for a layer. The choice, the beat
   it falls on, and how long it stays are made here.

   OFF THE KEY'S PATH. All the notes were rendered before the round. A key does
   nothing here but the first, and that one only sets a timer. While a round
   runs, a tick eight times a second moves a few loudnesses, on the audio
   clock.

   `bus` is the shell's (games/sounds.js): the context and the way out, under
   the site's switch, its volume, and Mute all sounds, or null while nothing
   may play. `quiet()` says that a sound of the person's own plays. */
const TICK = 120, SOON = 0.06, IN = 0.03, REST = 0.42;
/* Danger lets the pulse in at the first and out at the second, so that it does
   not come and go; and a layer let in stays for two bars. */
const NEAR = [0.45, 0.28], STAYS = 8;

export function createScore({ bus, compose, quiet = () => false, steps = [0, 1 / 3, 2 / 3] }) {
  let c = null, out = null, deck = null, on = true, held = false, typed = false, timer = 0, first = 0, silent = false;
  let now = { danger: 0, progress: 0, last: false };
  const kept = new Map(), coming = new Map(), log = [];
  let stays = STAYS;

  /* A loudness that knows where it stands, so that a change always starts from
     there. Two ramps can never cross. */
  function fader(to) {
    const g = c.createGain(); g.gain.value = 0; g.connect(to); let a = 0, b = 0, t0 = 0, t1 = 0;
    const at = (t) => (t >= t1 ? b : t <= t0 ? a : a + (b - a) * ((t - t0) / (t1 - t0)));
    return { g, get goal() { return b; }, at, to(v, when, secs) { const p = g.gain, from = at(when); p.cancelScheduledValues(0); const t = c.currentTime; if (when > t) { p.setValueAtTime(at(t), t); if (t1 > t && t1 < when) p.linearRampToValueAtTime(b, t1); else if (t0 < when && t < t1) p.linearRampToValueAtTime(from, when); } p.setValueAtTime(from, Math.max(t, when)); a = from; b = v; t0 = Math.max(t, when); t1 = t0 + secs; p.linearRampToValueAtTime(v, t1); } };
  }
  const buffer = (chans, rate) => { const b = c.createBuffer(chans.length, chans[0].length, rate); chans.forEach((d, i) => b.copyToChannel(d, i)); return b; };

  /* The way from the loops to the ear. No source is started here. */
  function lay() {
    const b = bus(true); if (!b) return false; if (c === b.c) return true;
    c = b.c; out = c.createGain(); out.connect(b.out); deck = null; return true;
  }
  function load(name, music) {
    if (!lay()) return null;
    const d = { name, beat: music.beat, beats: music.beats, layers: {}, start: 0, level: music.level, win: buffer(music.win, music.rate), loss: buffer(music.loss, music.rate), all: null, sources: [] };
    d.all = fader(out);
    for (const [k, v] of Object.entries(music.layers)) d.layers[k] = { buf: buffer(v, music.rate), f: fader(d.all.g), since: -99, on: false };
    return d;
  }
  let want = "", ready = false;
  function begin() {
    first = 0;
    if (!want || !kept.get(want) || !kept.get(want).layers || !bus()) return;
    if (deck && deck.name === want && deck.start) return;
    if (!deck || deck.name !== want) deck = load(want, kept.get(want));
    if (!deck) return;
    const d = deck, t = c.currentTime + 0.1;
    for (const l of Object.values(d.layers)) { const s = c.createBufferSource(); s.buffer = l.buf; s.loop = true; s.connect(l.f.g); s.start(t); d.sources.push(s); l.on = false; }
    d.start = t; silent = false; d.layers.calm.on = true; d.layers.calm.f.to(1, t, 1.6); d.all.to(on && !held && !quiet() ? d.level : 0, t, 0.05); log.push([t, "calm", true]);
    if (!timer) timer = setInterval(tick, TICK);
  }
  function drop(d, secs = 0.5) { if (!d || !d.start) return; d.all.to(0, c.currentTime, secs); const s = d.sources; d.sources = []; d.start = 0; setTimeout(() => { for (const x of s) { try { x.stop(); } catch { /* it had ended */ } } d.all.g.disconnect(); }, secs * 1000 + 200); }

  /* The next beat far enough off to be met, and which one it is. */
  function next(every = 1) { const d = deck, n = Math.ceil((c.currentTime + SOON + IN - d.start) / (d.beat * every)) * every; return [d.start + n * d.beat, n]; }
  function tick() {
    const d = deck; if (!d || !d.start || silent) return;
    const open = on && !held && !quiet() && bus() ? d.level : 0;
    if (d.all.goal !== open) { if (open) { const [t] = next(); d.all.to(d.level, t - IN, IN); } else d.all.to(0, c.currentTime, 0.12); }
    const [t, n] = next(), L = d.layers;
    const turn = (k, yes, much = 1, bar = false) => {
      const l = L[k]; if (!l) return;
      if (yes && !l.on) { if (bar && n % 4) return; l.on = true; l.since = n; log.push([t, k, true]);
        /* In on the beat at half its strength, and the rest over a bar. */
        l.f.to(much * 0.5, t - IN, IN); l.full = n + 1; l.much = much; }
      else if (!yes && l.on && n - l.since >= stays) { l.on = false; log.push([t, k, false]); l.f.to(0, t, d.beat * 2); }
      else if (l.on && n >= l.full && Math.abs(l.f.goal - much) > 0.06 && l.moved !== n) { l.moved = n; l.f.to(much, t, d.beat * (l.f.goal < 0.55 ? 3 : 1)); l.full = n + 1; }
    };
    turn("near", now.danger >= (L.near.on ? NEAR[1] : NEAR[0]), 0.6 + 0.4 * Math.min(1, now.danger));
    turn("last", !!now.last);
    ["beat", "more", "most"].forEach((k, i) => turn(k, now.progress >= steps[i], 1, true));
  }

  const playing = () => !!(deck && deck.start && !silent && on && !held && deck.all.goal > 0);
  function shot(buf, t, loud) { const s = c.createBufferSource(), g = c.createGain(); g.gain.value = loud; s.buffer = buf; s.connect(g); g.connect(out); s.start(t); return s; }
  let ending = null;
  return {
    /* Rendered once for each theme, and kept for the page's life, the two last. */
    async theme(name) { want = name; return this.warm(name); },
    warm(name) {
      if (kept.get(name)) return Promise.resolve(true);
      if (!coming.has(name)) coming.set(name, Promise.resolve(compose(name)).then((m) => {
        coming.delete(name); if (!m) return false; kept.set(name, m);
        for (const k of kept.keys()) if (kept.size > 3 && k !== want && k !== name && !(deck && deck.name === k)) { kept.delete(k); break; }
        /* A slow device may begin the round first: the music joins it then. */
        if (name === want && ready && typed && !first && !(deck && deck.name === name)) begin();
        return true;
      }, () => { coming.delete(name); return false; }));
      return coming.get(name);
    },
    /* Loads the way out and the loops for the round's first theme. */
    ready() { typed = false; now = { danger: 0, progress: 0, last: false }; silent = false; if (ending) { try { ending.stop(); } catch { /* it had ended */ } ending = null; } if (deck) { drop(deck, 0.1); deck = null; } log.length = 0; if (lay() && kept.get(want)) deck = load(want, kept.get(want)); ready = true; },
    key() { if (typed || !ready) return; typed = true; if (!first) first = setTimeout(begin, 60); },
    /* Another place in the same round. */
    async move(name) { if (deck && deck.name === name && deck.start) return; if (deck) drop(deck, 0.8); deck = null; if (await this.theme(name) && want === name && ready && !(deck && deck.name === name)) { deck = load(name, kept.get(name)); if (typed) begin(); } },
    /* For listening to one layer after another: they give way at once. */
    set stays(n) { stays = n; },
    follow(v) { Object.assign(now, v); },
    word() { if (!playing()) return; setTimeout(() => { if (!playing()) return; const [t, n] = next(0.5), ch = Math.floor((((n / 8) % 4) + 4) % 4), m = kept.get(deck.name).chords[ch]; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 440 * 2 ** ((m[3 + (Math.floor(n * 2) % 3)] + 12 - 69) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g); g.connect(deck.all.g); o.start(t); o.stop(t + 0.52); }, 90); },
    chord() { return playing() && c.currentTime >= deck.start ? Math.floor((c.currentTime - deck.start) / deck.beat / 8) % 4 : null; },
    get tones() { const i = this.chord(); return i === null ? null : kept.get(deck.name).chords[i]; },
    hush() { if (!deck || !deck.start || silent) return; silent = true; deck.all.to(0, c.currentTime, 0.09); log.push([c.currentTime, "hush", true]); },
    /* True if the score plays the end, so that the game's own stays quiet. */
    end(won) { clearTimeout(first); first = 0; ready = false; if (!deck || !deck.start || !on || held || quiet() || !bus()) { if (deck) drop(deck, 0.1); return false; } if (!silent) this.hush(); const t = c.currentTime + REST; ending = shot(won ? deck.win : deck.loss, t, deck.level); log.push([t, won ? "win" : "loss", true]); drop(deck, 0.12); deck = null; return true; },
    hold(v) { held = v; if (deck && deck.start && v) deck.all.to(0, c.currentTime, 0.12); },
    set(v) { on = v; if (deck && deck.start && !v) deck.all.to(0, c.currentTime, 0.12); else tick(); },
    get on() { return on; },
    /* For the checks, which run it in a context that is not live. */
    parts: { begin, tick, get timer() { return timer; } },
    stop() { clearTimeout(first); first = 0; ready = false; clearInterval(timer); timer = 0; if (deck) drop(deck, 0.25); deck = null; if (ending) { const e = ending; ending = null; try { e.stop(); } catch { /* it had ended */ } } },
    get state() { return { ...now, playing: playing(), theme: want, log: log.slice(), layers: deck ? Object.fromEntries(Object.entries(deck.layers).map(([k, l]) => [k, l.on])) : {} }; },
  };
}
