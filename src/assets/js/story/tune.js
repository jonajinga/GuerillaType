/* The tune of a unit of Music (art/subjects/, plans/music.md): each word, as it
   is finished, sounds the next note of one melody.

     story.tune = {
       notes: [["G4", 1], ["A4", 1], ...],   the melody, and each note's beats
       words: { "3.7": "knock", ... },       a word that does something else
     }

   `words` names a word as line.word, both from 1, or a whole line as "6.*".
   What it does:

     loud, soft, long, short    the next note of the melody, in that way
     knock                      a noise, and the melody waits
     drum                       one beat of a drum, and the melody waits
     rest                       nothing, and the melody waits
     G4 (any pitch)             that note, and the melody waits
     G4+B4+D5                   those notes together, and the melody waits

   A story may end as a round, `round: { line, enter: [0, 8, 16] }`: from that
   line on each word is one beat of the melody, and not one note, and a voice
   comes in at each of the beats of `enter`. How even it is, is the typist's:
   `even` plays it again in even time (story/hear-round.js).

   The melody may change its tone on the way, `tones: [["3.1", "bow"], ...]`,
   each from that word on: string, bow, reed, flute, horn. They are made
   here too, and are like no one instrument.

   PITCH is the one table of pitches: the sound, the drawing and the gate all
   read it. A at 440 a second, twelve even steps to an octave; F#5 is F sharp.

   A note is a plucked string, worked out here (Karplus and Strong's way, a
   burst of noise that goes round a loop and loses a little each time), so
   nothing is downloaded. Every pitch the unit needs is worked out before the
   first key, a few milliseconds at a time, and only where sounds are on: this
   module is not even loaded where they are off (pages/story-boot.js). A new
   note ends the one before it softly, so fast typing makes a tune and no smear. */

const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const PITCH = (name) => {
  const m = /^([A-G])(#?)(\d)$/.exec(name);
  if (!m) throw new Error(`no such pitch: ${name}`);
  return 440 * 2 ** ((STEP[m[1]] + (m[2] ? 1 : 0) - STEP.A) / 12 + (Number(m[3]) - 4));
};
export const isPitch = (name) => /^[A-G]#?\d$/.test(name || "");

/* What a voice begins on beat `i` of the melody, from 0: [[pitch, how far into the beat], ...]. */
export function beatOf(notes, i) {
  const out = [];
  let t = 0;
  for (const [n, d] of notes) { if (Math.floor(t) === i) out.push([n, t - i]); t += d; }
  return out;
}

/* What each word of the story sounds, by its number from 0: { note, how, at }
   with `at` its place in the melody; { how: "knock" }; { how: "chord", all: [pitch, ...] };
   { how: "round", all: [[voice, pitch, how far into the beat], ...] }; or null for silence. */
export function tuneOf(story) {
  const { notes, words = {}, round, tones = [] } = story.tune, out = [], long = notes.reduce((n, x) => n + x[1], 0);
  let at = 0, line = 0, beat = 0, tone = "";
  for (const p of story.pages) for (const l of p.lines) {
    line++;
    l.split(" ").forEach((_, i) => {
      tone = (tones.find(([w]) => w === `${line}.${i + 1}`) || ["", tone])[1];
      const how = words[`${line}.${i + 1}`] || words[`${line}.*`] || "";
      if (round && line >= round.line) {
        const all = round.enter.flatMap((from, voice) => (beat < from ? [] : beatOf(notes, (beat - from) % long).map(([n, t]) => [voice, n, t])));
        out.push(all.length ? { how: "round", all, beat } : null);
        beat++;
      } else if (how === "rest") out.push(null);
      else if (how === "knock" || how === "drum") out.push({ how });
      else if (isPitch(how)) out.push({ note: how, how: "bare" });
      else if (how.includes("+")) out.push({ how: "chord", all: how.split("+") });
      else out.push({ note: notes[at % notes.length][0], beats: notes[at++ % notes.length][1], how, at: (at - 1) % notes.length, ...(tone && tone !== "string" ? { tone } : {}) });
    });
  }
  return out;
}

export const RATE = 44100;
const SECONDS = 2.6, DULL = 0.3;

/* One plucked string, as samples. The loop's length is not a whole number of
   samples, so it is read between two of them, and the note is in tune. */
export function pluck(hz, seconds = SECONDS, rate = RATE) {
  const n = Math.round(seconds * rate), out = new Float32Array(n);
  const loop = rate / hz - DULL, size = Math.floor(loop), part = loop - size, line = new Float32Array(size + 2);
  /* The pluck: noise from a seed, so that every device plays the same string, with its edge taken off. */
  let seed = 20261226, last = 0;
  for (let i = 0; i < size; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    last += 0.42 * ((seed / 0x40000000 - 1) - last);
    line[i] = last;
  }
  /* A string plucked away from its end lacks some of its overtones, and its middle is at rest. */
  const near = Math.floor(size * 0.21), dry = line.slice(0, size);
  for (let i = 0; i < size; i++) line[i] = dry[i] - 0.8 * dry[(i + size - near) % size];
  let mean = 0;
  for (let i = 0; i < size; i++) mean += line[i] / size;
  for (let i = 0; i < size; i++) out[i] = line[i] - mean;
  const keep = 0.001 ** (1 / (hz * seconds * 1.6));        // how much is left after each turn
  for (let i = size; i < n; i++) {
    const at = (k) => (k >= 0 ? out[k] : 0), j = i - size;
    /* a little of each neighbor, which dulls the string as it rings, read `part` of a sample back */
    const a = at(j), b = at(j - 1), c = at(j - 2);
    out[i] = keep * ((1 - part) * ((1 - DULL) * a + DULL * b) + part * ((1 - DULL) * b + DULL * c));
  }
  let most = 0;
  for (let i = 0; i < n; i++) most = Math.max(most, Math.abs(out[i]));
  for (let i = 0; i < n; i++) out[i] = (out[i] / most) * Math.min(1, i / (0.0015 * rate)) * Math.min(1, (n - i) / (0.05 * rate));
  return out;
}

/* A stone on boards: a noise, with no pitch. */
export function knock(rate = RATE) {
  const n = Math.round(0.16 * rate), out = new Float32Array(n);
  let seed = 7, low = 0, most = 0;
  for (let i = 0; i < n; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    low += 0.16 * ((seed / 0x40000000 - 1) - low);
    out[i] = low * Math.exp(-i / (0.028 * rate));
    most = Math.max(most, Math.abs(out[i]));
  }
  for (let i = 0; i < n; i++) out[i] = (out[i] / most) * Math.min(1, i / (0.001 * rate)) * Math.min(1, (n - i) / (0.02 * rate));
  return out;
}

/* One beat of a drum: a low sound that falls a little as it dies, under the tap of the stick. */
export function drum(rate = RATE) {
  const n = Math.round(0.42 * rate), out = new Float32Array(n);
  let seed = 11, low = 0, turn = 0, most = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    low += 0.3 * ((seed / 0x40000000 - 1) - low);
    turn += (2 * Math.PI * (118 + 62 * Math.exp(-t / 0.03))) / rate;
    out[i] = Math.sin(turn) * Math.exp(-t / 0.11) + 0.5 * Math.sin(turn * 1.59) * Math.exp(-t / 0.05) + 0.9 * low * Math.exp(-t / 0.012);
    most = Math.max(most, Math.abs(out[i]));
  }
  for (let i = 0; i < n; i++) out[i] = (out[i] / most) * Math.min(1, i / (0.0012 * rate)) * Math.min(1, (n - i) / (0.04 * rate));
  return out;
}

/* A tone that lasts, by how strong each of its partials is: one turn of the
   wave is laid out once and read at the pitch, with a small waver. */
const HELD = {
  bow: { parts: [1, 0.62, 0.5, 0.36, 0.3, 0.2, 0.17, 0.12, 0.09, 0.06], rise: 0.05, waver: 0.0035, breath: 0.015 },
  reed: { parts: [1, 0.12, 0.72, 0.16, 0.42, 0.12, 0.22, 0.05, 0.1], rise: 0.025, waver: 0.0008, breath: 0.008 },
  flute: { parts: [1, 0.34, 0.09, 0.03], rise: 0.04, waver: 0.003, breath: 0.05 },
  horn: { parts: [0.85, 1, 0.7, 0.42, 0.24, 0.12, 0.06], rise: 0.035, waver: 0.0006, breath: 0.004 },
};
export function hold(hz, { parts, rise, waver, breath }, seconds = 1.5, rate = RATE) {
  const size = 2048, turn = new Float32Array(size + 1), n = Math.round(seconds * rate), out = new Float32Array(n);
  for (let i = 0; i <= size; i++) parts.forEach((a, k) => { if ((k + 1) * hz < 9000) turn[i] += a * Math.sin((2 * Math.PI * (k + 1) * i) / size + k * k * 0.7); });
  let seed = 5, air = 0, at = 0, most = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate, j = Math.floor(at), part = at - j;
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    air += 0.12 * ((seed / 0x40000000 - 1) - air);
    out[i] = (turn[j] * (1 - part) + turn[j + 1] * part + breath * 8 * air) * (1 - Math.exp(-t / (rise / 2.5))) * (0.72 + 0.28 * Math.exp(-t / 0.5));
    at = (at + (size * hz * (1 + waver * Math.min(1, t / 0.35) * Math.sin(2 * Math.PI * 5.2 * t))) / rate) % size;
    most = Math.max(most, Math.abs(out[i]));
  }
  for (let i = 0; i < n; i++) out[i] = (out[i] / most) * Math.min(1, (n - i) / (0.35 * rate));
  return out;
}

const HITS = { knock, drum };
/* Any sound of a tune by its name: "knock", "G4", or "bow G4". */
export const render = (id) => { const [a, b] = id.split(" "); return HITS[id] ? HITS[id]() : b ? hold(PITCH(b), HELD[a]) : pluck(PITCH(a)); };
const LEVEL = { "": 0.42, loud: 0.85, soft: 0.16, long: 0.42, short: 0.42, bare: 0.42, knock: 0.6, drum: 0.8, chord: 0.27, round: 0.3 };
const HELD_LEVEL = { bow: 0.5, reed: 0.5, flute: 0.62, horn: 0.5 };          // beside a string's
const BEAT = 0.5, AHEAD = 0.1, GIVE_WAY = 0.045, SHORT = 0.16, SIDE = [0, -0.45, 0.45];

/* What a word strikes: [{ voice, id, late }], with `late` in beats. */
export const strikes = (x) => (x.all ? x.all.map((y, i) => (x.how === "round" ? { voice: y[0], id: y[1], late: y[2] } : { voice: i, id: y, late: 0 })) : [{ voice: 0, id: x.tone ? `${x.tone} ${x.note}` : x.note || x.how, late: 0 }]);

/* `sounds` is the page's player (games/sounds.js), whose switch, volume and way
   out the tune shares. */
export function createTune(story, sounds) {
  const list = tuneOf(story), made = new Map();
  const wants = [...new Set(list.filter(Boolean).flatMap((x) => strikes(x).map((y) => y.id)))];
  const buffer = (data) => { const b = new AudioBuffer({ length: data.length, numberOfChannels: 1, sampleRate: RATE }); b.copyToChannel(data, 0); return b; };
  const make = (id) => { if (!made.has(id)) made.set(id, buffer(render(id))); return made.get(id); };
  /* One at a time, with room for the page between them. */
  const ready = (async () => { for (const id of wants) { await new Promise((r) => setTimeout(r, 0)); make(id); } })().catch((err) => console.warn("[story] the tune is silent", err));
  let now = [], last = 0;                             // what each voice sounds; when the last word came
  const stats = { played: 0, last: "" };

  function end(voice, at, over) {
    if (!now[voice]) return;
    const { src, gain } = now[voice];
    gain.gain.cancelScheduledValues(at);
    gain.gain.setTargetAtTime(0, at, over / 3);
    try { src.stop(at + over * 2); } catch { /* it had ended */ }
    now[voice] = null;
  }
  const hush = (at, over) => now.forEach((_, voice) => end(voice, at, over));
  /* `x` of the list sounds at `at`, where every note of it has been worked out. */
  function strike({ c, out }, x, at, beat) {
    const all = strikes(x);
    if (!all.every((y) => made.has(y.id))) return false;        // not worked out yet: never late, and never under a key
    /* In a round each voice goes on with what it sounds until it has something new. */
    if (x.how !== "round") hush(at, GIVE_WAY);
    for (const { voice, id, late } of all) {
      const when = at + late * beat, src = c.createBufferSource(), gain = c.createGain();
      end(voice, when, GIVE_WAY);
      src.buffer = made.get(id);
      gain.gain.value = LEVEL[x.how] * (x.tone ? HELD_LEVEL[x.tone] : 1);
      src.connect(gain);
      if (x.how === "round" && voice && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = SIDE[voice] || 0; gain.connect(p); p.connect(out); } else gain.connect(out);
      src.start(when);
      now[voice] = { src, gain };
      if (x.how === "short") { gain.gain.setTargetAtTime(0, at + SHORT, 0.025); src.stop(at + SHORT + 0.2); }
      stats.played++;
    }
    stats.last = all.map((y) => y.id).join("+") + (x.how && x.how !== all[0].id ? ` ${x.how}` : "");
    return true;
  }
  return {
    ready, stats,
    /* Word `i`, from 0, is finished. */
    word(i) {
      const x = list[i], way = sounds.bus();
      if (!way) return false;
      const at = way.c.currentTime, beat = Math.max(0.2, Math.min(0.5, at - last));
      last = at;
      if (!x) { hush(at, 0.09); stats.last = "rest"; return false; }
      return strike(way, x, at, beat);
    },
    /* The round once through in even time. `each` is told of every word as its
       beat comes, and `done` once, at the end or where the sound is switched
       off. What comes back stops it. */
    even(each, done) {
      const from = list.findIndex((x) => x && x.how === "round");
      let i = from, start = 0, timer = 0;
      const finish = (over) => { if (!timer) return; clearInterval(timer); timer = 0; if (over) this.stop(); done(); };
      timer = setInterval(() => {
        const way = sounds.bus();
        if (!way) { finish(true); return; }
        if (way.c.state !== "running") return;                   // still waking from the press
        start ||= way.c.currentTime + AHEAD;
        /* The clock of the sound keeps the time, and the timer only looks ahead. */
        while (i < list.length && start + (i - from) * BEAT <= way.c.currentTime + AHEAD) {
          strike(way, list[i], start + (i - from) * BEAT, BEAT);
          each(i++);
        }
        if (way.c.currentTime > start + (list.length - from + 1) * BEAT) finish(false);
      }, 30);
      return () => finish(true);
    },
    stop() { const on = now.find(Boolean); if (on) hush(on.gain.context.currentTime, 0.2); },
  };
}
