/* The player of a round's music (score/music.js loads it, and says how a game
   drives it). Told how the round stands, it lets the layers of a theme
   (score/notes.js) in and out:

     danger    0 to 1   the pulse, and how loud it is
     progress  0 to 1   one drum more at each third, in a theme with drums;
                        under 0, no drum yet
     last      yes, no  the quicker beat and the bright line

   ONE BEAT. All layers of a theme are of one length and keep to one count from
   the start, so a layer comes in at its own place in the loop, on a beat, and
   nothing ever changes speed. Only what is heard runs: a loop that runs in
   silence still costs a slow device its time, and its keys.

   A ROUND WITH A BEAT OF ITS OWN says in mood() how many ms are left until it
   falls next (`beat`). The loops then begin on it: the count is set by it as the
   music is let in from silence, and never while it is heard.

   A LONG LAST. After SETTLES seconds the last layer sinks by degrees to EASED of
   itself, since a person may hold on for minutes at one heart. It rises again
   whenever danger does.

   OFF THE KEY'S PATH. The notes were rendered before the round, in a worker. The
   first key asks to begin once its letter has been painted, however long a slow
   device takes over that, and no other key does anything. A tick eight times
   a second moves a few loudnesses, on the audio clock.

   `bus(early)` gives the context and the way out, or null while nothing may
   play. `quiet()` says that a background sound of the person's own plays. */
const TICK = 120, SOON = 0.06, IN = 0.03, REST = 0.42;
/* Danger lets the pulse in at the first and out at the second, so that it does
   not come and go; and a layer let in stays for two bars. */
const NEAR = [0.45, 0.28], STAYS = 8, SETTLES = 30, SINKS = 24, EASED = 0.4;

export function createPlayer({ bus, compose, quiet = () => false, steps = [0, 1 / 3, 2 / 3] }) {
  let c = null, out = null, deck = null, on = true, held = false, typed = false, timer = 0, first = 0, silent = false, rests = false;
  let now = { danger: 0, progress: 0, last: false };
  const kept = new Map(), coming = new Map(), log = [];
  let lastAt = 0, falls = 0;
  /* One whole loop before the round's next beat, so that the beat begins one. */
  const setBy = (d) => { if (falls) d.start = c.currentTime + (falls - performance.now()) / 1000 - d.beats * d.beat; };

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
    const d = { name, beat: music.beat, beats: music.beats, layers: {}, start: 0, shut: 0, level: music.level, rise: music.rise || 0.3, win: buffer(music.win, music.rate), loss: buffer(music.loss, music.rate), all: null };
    d.all = fader(out);
    for (const [k, v] of Object.entries(music.layers)) d.layers[k] = { buf: buffer(v, music.rate), f: fader(d.all.g), src: null, since: -99, on: false };
    return d;
  }
  /* A layer's loop, let in at `t` where the count has reached, and stopped. */
  function run(d, l, t) { cut(l); const s = c.createBufferSource(), long = l.buf.duration; s.buffer = l.buf; s.loop = true; s.connect(l.f.g); s.start(t, (((t - d.start) % long) + long) % long); l.src = s; }
  function cut(l, at = 0) { if (!l.src) return; try { l.src.stop(at); } catch { /* it had ended */ } l.src = null; }
  let want = "", ready = false;
  function begin() {
    first = 0;
    if (!want || !kept.get(want) || !bus()) return;
    if (deck && deck.name === want && deck.start) return;
    if (!deck || deck.name !== want) deck = load(want, kept.get(want));
    if (!deck) return;
    const d = deck, t = c.currentTime + 0.1;
    d.start = t; setBy(d); silent = rests; d.open = false; wake(d, t, 1.6);
    if (!timer) timer = setInterval(tick, TICK);
  }
  /* The whole of it, heard and not: silenced, its loops are stopped, and the
     count goes on, so that it comes back on the beat. */
  const open = () => on && !held && !silent && !quiet() && !!bus();
  function wake(d, t, secs) { if (!open()) return; d.open = true; const l = d.layers.calm; run(d, l, t); l.on = true; l.f.to(1, t, secs); d.all.to(d.level, t, 0.03); log.push([t, "calm", true]); }
  function sleep(d, secs = 0.12) { if (!d || !d.open) return; d.open = false; const t = c.currentTime; d.shut = t + secs + 0.1; d.all.to(0, t, secs); for (const l of Object.values(d.layers)) { cut(l, t + secs + 0.05); l.on = false; l.f.to(0, t + secs + 0.05, 0.01); } }
  function drop(d, secs = 0.5) { if (!d || !d.start) return; sleep(d, secs); d.start = 0; setTimeout(() => d.all.g.disconnect(), secs * 1000 + 300); }

  /* The next beat far enough off to be met, and which one it is. */
  function next(every = 1) { const d = deck, n = Math.ceil((c.currentTime + SOON + IN - d.start) / (d.beat * every)) * every; return [d.start + n * d.beat, n]; }
  function tick() {
    const d = deck; if (!d || !d.start) return;
    if (!open()) { sleep(d); return; }
    if (!d.open) { if (c.currentTime > d.shut) { setBy(d); wake(d, next()[0], log.length ? 0.3 : d.rise); } return; }
    const [t, n] = next(), L = d.layers;
    const turn = (k, yes, much = 1, bar = false) => {
      const l = L[k]; if (!l) return;
      if (yes && !l.on) { if (bar && n % 4) return; run(d, l, t - IN); l.on = true; l.since = n; log.push([t, k, true]);
        /* In on the beat at half its strength, and the rest over a bar. */
        l.f.to(much * 0.5, t - IN, IN); l.full = n + 1; l.much = much; }
      else if (!yes && l.on && n - l.since >= STAYS) { l.on = false; log.push([t, k, false]); l.f.to(0, t, d.beat * 2); cut(l, t + d.beat * 2 + 0.02); }
      else if (l.on && n >= l.full && Math.abs(l.f.goal - much) > 0.06 && l.moved !== n) { l.moved = n; l.f.to(much, t, d.beat * (l.f.goal < 0.55 ? 3 : 1)); l.full = n + 1; }
    };
    turn("near", now.danger >= (L.near.on ? NEAR[1] : NEAR[0]), 0.6 + 0.4 * Math.min(1, now.danger));
    /* How much of the last layer: all of it, then less by degrees, and all of it
       again while danger is near. */
    const long = L.last.on ? c.currentTime - lastAt - SETTLES : ((lastAt = c.currentTime), -1), sunk = Math.max(0, Math.min(1, long / SINKS));
    turn("last", !!now.last, L.near.on ? 1 : 1 - (1 - EASED) * sunk);
    ["beat", "more", "most"].forEach((k, i) => turn(k, now.progress >= steps[i], 1, true));
  }

  const playing = () => !!(deck && deck.start && deck.open);
  function shot(buf, t, loud) { const s = c.createBufferSource(), g = c.createGain(); g.gain.value = loud; s.buffer = buf; s.connect(g); g.connect(out); s.start(t); return s; }
  let ending = null;
  return {
    /* Rendered once for each theme, the last few kept while the page is open. */
    theme(t) { want = t.name; return this.warm(t); },
    warm(t) {
      const { name } = t;
      if (kept.has(name)) return Promise.resolve(true);
      if (!coming.has(name)) coming.set(name, Promise.resolve(compose(t)).then((m) => {
        coming.delete(name); if (!m) return false; kept.set(name, m);
        for (const k of kept.keys()) if (kept.size > 3 && k !== want && k !== name && !(deck && deck.name === k)) { kept.delete(k); break; }
        /* A slow device may begin the round first: the music joins it then. */
        if (name === want && ready && typed && !first && !(deck && deck.start && deck.name === name)) begin();
        return true;
      }, () => { coming.delete(name); return false; }));
      return coming.get(name);
    },
    /* Loads the way out and the loops for the round's first theme. */
    ready() { typed = false; rests = false; falls = 0; now = { danger: 0, progress: 0, last: false }; silent = false; if (ending) { try { ending.stop(); } catch { /* it had ended */ } ending = null; } if (deck) { drop(deck, 0.1); deck = null; } log.length = 0; if (lay() && kept.get(want)) deck = load(want, kept.get(want)); ready = true; },
    key() { if (typed || !ready) return; typed = true; if (first) return; const mine = first = {}; requestAnimationFrame(() => setTimeout(() => { if (first === mine) begin(); }, 30)); },
    /* Another place in the same round. */
    async move(t) {
      if (want === t.name) return;
      if (deck) drop(deck, 0.8);
      deck = null;
      if (!(await this.theme(t)) || want !== t.name || !ready || deck) return;
      deck = load(t.name, kept.get(t.name));
      if (typed) begin();
    },
    follow(v) { Object.assign(now, v); falls = v.beat == null ? 0 : performance.now() + v.beat; },
    word() { if (!playing()) return; setTimeout(() => { if (!playing()) return; const [t, n] = next(0.5), ch = Math.floor((((n / 8) % 4) + 4) % 4), m = kept.get(deck.name).chords[ch]; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 440 * 2 ** ((m[3 + (Math.floor(n * 2) % 3)] + 12 - 69) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g); g.connect(deck.all.g); o.start(t); o.stop(t + 0.52); }, 90); },
    chord() { return playing() && c.currentTime >= deck.start ? Math.floor((c.currentTime - deck.start) / deck.beat / 8) % 4 : null; },
    get tones() { const i = this.chord(); return i === null ? null : kept.get(deck.name).chords[i]; },
    /* Heard again, where the same theme goes on. */
    rest(v) { rests = v; if (v) this.hush(); else if (deck) silent = false; },
    hush() { if (!deck || !deck.start || silent) return; silent = true; sleep(deck, 0.09); log.push([c.currentTime, "hush", true]); },
    /* True if the score plays the end, so that the game's own stays quiet. */
    end(won) { first = 0; ready = false; clearInterval(timer); timer = 0; if (!deck || !deck.start || !on || held || quiet() || !bus()) { if (deck) drop(deck, 0.1); return false; } if (!silent) this.hush(); const t = c.currentTime + REST; ending = shot(won ? deck.win : deck.loss, t, deck.level); log.push([t, won ? "win" : "loss", true]); drop(deck, 0.12); deck = null; return true; },
    hold(v) { held = v; if (deck && deck.start && v) sleep(deck); },
    set(v) { on = v; tick(); },
    get on() { return on; },
    stop() { first = 0; ready = false; clearInterval(timer); timer = 0; if (deck) drop(deck, 0.25); deck = null; if (ending) { const e = ending; ending = null; try { e.stop(); } catch { /* it had ended */ } } },
    get state() { return { ...now, playing: playing(), at: playing() ? (c.currentTime - deck.start) / deck.beat : null, theme: want, log: log.slice(), layers: deck ? Object.fromEntries(Object.entries(deck.layers).map(([k, l]) => [k, l.on])) : {} }; },
  };
}
