/* A typist for the gates who types as a person does: they mean the text,
   not the cursor. After a slip they go on with what they meant, and
   sometimes notice a few keys later and go back.

   The gates' own typists always pressed the key the cursor was waiting
   for, so they lined themselves up again after every slip, and no gate
   ever saw one extra letter spoil the rest of a run (plans/slips.md).

   typist(text, { wpm, rate, fix, maxMs, rnd }) -> { keys, slips }
     rate   slips a key; fix: how many of them are noticed and fixed
     rnd    a random source (util/rng.js mulberry32), so a failure is the
            same failure on every machine
     keys   [[key, gap ms]], "<" for a Backspace
   play(TypingEngine, text, keys, opts) drives the real engine with them,
   with no page, and returns its result. */

const NEAR = { a: "sq", b: "vn", c: "xv", d: "sf", e: "wr", f: "dg", g: "fh", h: "gj", i: "uo", j: "hk", k: "jl", l: "k", m: "n", n: "bm", o: "ip", p: "o", q: "w", r: "et", s: "ad", t: "ry", u: "yi", v: "cb", w: "qe", x: "zc", y: "tu", z: "x" };

export function typist(text, { wpm = 70, rate = 0.01, fix = 0.8, maxMs = Infinity, rnd }) {
  const mean = 12000 / wpm, sigma = 0.38, mu = Math.log(mean) - (sigma * sigma) / 2;
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const gap = () => Math.max(25, Math.round(Math.exp(mu + sigma * gauss())));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const near = (c) => pick(NEAR[c.toLowerCase()] || "e");
  const a = Array.from(text), keys = [];
  let t = 0, slips = 0;
  const put = (k, g = gap()) => { if (!keys.length) g = 0; t += g; keys.push([k, g]); };
  /* A slip at place i: the keys struck, and the places they were meant for. */
  const slip = (i) => {
    const c = a[i], r = rnd();
    if (c === " ") return r < 0.4 ? [[], 1] : r < 0.75 ? [[pick("bnvcm")], 1] : [[" ", " "], 1];
    if (r < 0.48) return [[near(c)], 1];
    if (r < 0.68) return [[c, rnd() < 0.5 ? c : near(c)], 1];
    if (r < 0.86) return [[], 1];
    if (r < 0.96 && a[i + 1] && a[i + 1] !== " ") return [[a[i + 1], c], 2];
    return [[c, " "], 1];
  };
  for (let i = 0; i < a.length && t < maxMs;) {
    if (rnd() >= rate) { put(a[i++]); continue; }
    slips++;
    const [struck, used] = slip(i);
    struck.forEach((k) => put(k));
    let n = struck.length;
    if (rnd() >= fix) { i += used; continue; }
    for (let q = Math.floor(rnd() * 4), j = i + used; q > 0 && j < a.length; q--, j++) { put(a[j]); n++; }
    for (let q = 0; q < n; q++) put("<", gap() + (q ? 0 : 150));
  }
  return { keys, slips };
}

const el = () => ({
  dataset: {}, style: {}, className: "", innerHTML: "", textContent: "",
  appendChild() {}, removeChild() {}, setAttribute() {}, removeAttribute() {}, after() {},
  querySelector: () => null, querySelectorAll: () => [],
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
});
/* What the engine asks of a page, for a gate with none. */
export function noPage() {
  globalThis.document = globalThis.document || { createElement: el, activeElement: null, contains: () => true, getElementById: () => null };
  globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 1);
  globalThis.cancelAnimationFrame = globalThis.cancelAnimationFrame || (() => {});
}
export const quietRenderer = () => ({ setText() {}, appendText() {}, moveCaretTo() {}, setCorrect() {}, setIncorrect() {}, setUntyped() {}, setSkipped() {}, setExtras() {} });

/* `seconds` makes it a timed test; `engine` is options of the engine's own. */
export function play(TypingEngine, text, keys, { seconds = 0, engine = {}, renderer = quietRenderer() } = {}) {
  let clock = 100000.37, result = null;
  const e = new TypingEngine({
    host: el(), inputEl: null, textEl: el(), capture: false, mode: seconds ? "time" : "words", durationSec: seconds || 30,
    now: () => clock, freedom: true, onFinish: (r) => { result = r; }, ...engine,
  });
  e.renderer = renderer;
  e.start(text);
  /* A browser's clock has fractions of a millisecond, and a whole one hides
     a rounding that adds up (release 612c), so each gap is up to half a
     millisecond off, by its number. */
  let n = 0;
  for (const [k, whole] of keys) {
    if (e.finished) break;
    const g = whole + ((++n * 0.6180339887) % 1) - 0.5;
    if (seconds && e.running && clock + g - e.startTs >= seconds * 1000) break;
    clock += g;
    if (k === "<") e.onBackspace(false);
    else if (k === "<<") e.onBackspace(true);
    else e.onChar(k, clock);
  }
  if (!e.finished) {
    if (seconds) clock = e.startTs + seconds * 1000;
    else e._stopped = true;
    e.finish();
  }
  return Object.assign(result, { engine: e });
}
/* "the  cat<" as keys, `gap` ms apart. */
export const keysOf = (s, gap = 150) => Array.from(s).map((c, i) => [c, i ? gap : 0]);
