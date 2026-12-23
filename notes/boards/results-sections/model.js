/* The four sections plans/results-sections.md would change, drawn with the
   shared chart and the shared table. Every figure here is a stand-in from
   a seeded generator.

   ?only=coaching|compared|chart|words shows one section; ?theme=dark or
   light sets the theme; without it the page follows the device. */

import { chart } from "./chart.js";
import { table } from "./table.js";

const q = new URLSearchParams(location.search);
const theme = q.get("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
document.documentElement.dataset.theme = theme;
const only = q.get("only");
/* A board's photograph starts from nothing kept. */
if (q.get("fresh")) { try { localStorage.removeItem("gt-model-charts"); } catch { /* nothing kept */ } }

let seed = 20261223;
const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const fix = (v, d = 2) => Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/* One run of 95 seconds, by the second: raw speed, the mistakes made, and
   the speed so far, which mistakes pull down. */
function runBySecond(n, base, wobble, slips) {
  const beat = [], errs = [], wpm = [];
  let drift = 0, made = 0, sum = 0;
  for (let i = 0; i < n; i++) {
    drift = drift * 0.8 + (rnd() - 0.5) * wobble;
    const e = i > 2 && rnd() < slips ? 1 + (rnd() < 0.2 ? 1 : 0) : 0;
    beat.push(Math.max(20, base + drift + Math.sin(i / 9) * 6 - (e ? 18 : 0) - (i > n * 0.75 ? (i - n * 0.75) * 0.3 : 0)));
    errs.push(e); made += e; sum += beat[i];
    wpm.push(i < 2 ? null : Math.round((sum / (i + 1) - 3 - (made * 40) / (i + 1)) * 10) / 10);
  }
  /* Raw speed is drawn as the site draws it: the mean of three seconds. */
  const raw = beat.map((_, i) => Math.round((beat[Math.max(0, i - 1)] + beat[i] + beat[Math.min(n - 1, i + 1)]) / 3));
  return { raw, errs, wpm };
}
const now = runBySecond(95, 78, 26, 0.13), best = runBySecond(95, 86, 18, 0.04), last = runBySecond(95, 74, 24, 0.1);
const USUAL = 71.4, BEST = 81.2;
const speedNow = now.wpm[now.wpm.length - 1];

const WORDS = "the river moved slowly under a grey bridge while people carried bread and paper toward market square before morning light every window opened and children began their quiet walk through narrow streets past gardens where yellow flowers leaned against old stone walls nobody hurried because summer had only started and each family knew another long evening would follow with music from small kitchens rising above rooftops until stars appeared over distant hills".split(" ");
const words = WORDS.map((w, i) => {
  const miss = rnd() < 0.16 ? 1 + (rnd() < 0.25 ? 1 : 0) : 0, fixed = miss && rnd() < 0.7 ? miss : 0;
  return { i, word: w, speed: Math.max(24, Math.round(84 + (rnd() - 0.5) * 40 - w.length * 1.2 - miss * 9)), miss, fixed };
});

/* Forty-two earlier runs of the same test, the newest last. */
const runs = [];
for (let i = 0; i < 42; i++) {
  const s = 62 + i * 0.26 + (rnd() - 0.5) * 14;
  runs.push({ i, at: new Date(Date.UTC(2026, 10, 12 + i)), speed: Math.round(s * 100) / 100, raw: Math.round((s + 4 + rnd() * 6) * 100) / 100, acc: Math.round((93 + rnd() * 6.5) * 10) / 10, cons: Math.round((66 + rnd() * 20) * 10) / 10 });
}
runs.push({ i: 42, at: new Date(Date.UTC(2026, 11, 23)), speed: speedNow, raw: 78.3, acc: 92.6, cons: 71.5, now: true });
const day = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const ROWS = ["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"];
const keys = [...ROWS.join("")].map((k) => { const presses = Math.round(4 + rnd() * 40); return { key: k, presses, missed: rnd() < 0.2 ? Math.ceil(rnd() * 4) : 0, ms: Math.round(52 + rnd() * 60) }; });

/* Three sets of names for the eight sections, from the plainest to the most
   in character (plans/results-sections.md, section 9). ?names=1, 2 or 3;
   the second is the one recommended. */
const NAMES = {
  0: { coaching: "Coaching", compared: "Compared with you", chart: "Chart", words: "Words", replay: "Replay", earned: "Earned", missions: "Missions", log: "This run" },
  1: { coaching: "What to practice", compared: "Compared with before", chart: "Speed", words: "Words", replay: "Replay", earned: "Earned", missions: "Missions", log: "About this run" },
  2: { coaching: "What to train", compared: "Against your record", chart: "Speed", words: "Words", replay: "Replay", earned: "Earned", missions: "Missions", log: "Run log" },
  3: { coaching: "Orders", compared: "Your record", chart: "Ground covered", words: "Roll call", replay: "Replay", earned: "Pay and honors", missions: "Missions", log: "Field notes" },
};
const ORDER = ["coaching", "compared", "chart", "words", "replay", "earned", "missions", "log"];
const N = NAMES[q.get("names")] || NAMES[2];
const root = document.getElementById("root");
/* The closed list of Details, to read the names in place. */
if (q.get("list")) {
  root.innerHTML = `<div class="dlist"><p class="dlist__head">Details</p>${ORDER.filter((id) => N !== NAMES[0] || id !== "missions").map((id) => `<button type="button" class="dlist__row">${q.get("icons") ? `<b class="dlist__ico" aria-hidden="true"></b>` : ""}<span>${N[id]}</span><i></i></button>`).join("")}</div>`;
}
const section = (id, title, body) => { if (q.get("list") || (only && only !== id)) return null; const s = document.createElement("section"); s.className = "sec"; s.id = id; s.innerHTML = `<h3 class="sec__title">${title}</h3>${body}`; root.append(s); return s; };
const segWire = (el, onPick) => el.addEventListener("click", (e) => { const b = e.target.closest("[role=radio]"); if (!b) return; el.querySelectorAll("[role=radio]").forEach((x) => x.setAttribute("aria-checked", String(x === b))); onPick(b.dataset.v); });

if (!only && !q.get("list")) root.insertAdjacentHTML("beforeend", `<p class="note">A working model. The figures are stand-ins. Point at a chart, drag across it with a mouse, pull the handles under it, press Show or Table, or use the keys: arrows, Home, End, plus, minus, and 0.</p>`);

/* ---- Coaching ---- */
{
  const s = section("coaching", N.coaching, `
    <div class="coach"><h4>Mistakes</h4><span class="fig"><b>9.4 wpm</b> under raw</span><button class="btn" type="button">Test at 96%</button></div>
    <div class="coach"><h4>Most missed key</h4><span class="fig"><b>f</b> 4/13</span><button class="btn" type="button">Drill f, u, and w</button></div>
    <div class="row"><h4 class="row__title">Keys to work on</h4><div class="row__body">
      <div class="chart__bar"><div class="seg" role="radiogroup" aria-label="What the keyboard shows" data-kb><button type="button" role="radio" aria-checked="true" data-v="missed">Missed</button><button type="button" role="radio" aria-checked="false" data-v="ms">Slow</button></div><span class="grow" style="flex:1"></span><button type="button" class="btn" aria-pressed="false" data-kbt>Table</button></div>
      <div data-kbd></div><div data-kbtable hidden></div>
      <div class="row--split"><div class="row__body"><p class="figs"><span>Average key <b>68 ms</b></span><span>Slowest <b data-slow></b></span></p><button class="btn" type="button">Practice weak keys</button></div></div>
    </div></div>`);
  if (s) {
    const box = s.querySelector("[data-kbd]"), tb = s.querySelector("[data-kbtable]");
    const slow = keys.slice().sort((a, b) => b.ms - a.ms)[0];
    s.querySelector("[data-slow]").textContent = `${slow.key} ${slow.ms} ms`;
    const paint = (by) => {
      const max = Math.max(...keys.map((k) => (by === "ms" ? k.ms - 50 : k.missed)));
      box.innerHTML = `<div class="kb" role="img" aria-label="The keyboard, each key tinted by ${by === "ms" ? "how slowly it was pressed" : "how often it was missed"}. The table holds the same figures.">${ROWS.map((r, ri) => `<div class="kb__row" style="margin-left:${ri * 12}px">${[...r].map((c) => { const k = keys.find((x) => x.key === c), t = Math.max(0, (by === "ms" ? k.ms - 50 : k.missed) / max); return `<span class="kb__key" style="--t:${t.toFixed(2)}"${t > 0.6 ? " data-hot data-deep" : ""}>${c}</span>`; }).join("")}</div>`).join("")}</div>`;
    };
    paint("missed");
    segWire(s.querySelector("[data-kb]"), paint);
    table(tb, { caption: "Each key in this run", columns: [{ id: "key", name: "Key", text: (r) => r.key, value: (r) => r.key }, { id: "presses", name: "Presses", text: (r) => String(r.presses), value: (r) => r.presses }, { id: "missed", name: "Missed", text: (r) => String(r.missed), value: (r) => r.missed }, { id: "ms", name: "Average", text: (r) => `${r.ms} ms`, value: (r) => r.ms }], rows: keys, sort: { by: "missed", dir: "desc" }, fold: 6 });
    s.querySelector("[data-kbt]").addEventListener("click", (e) => { const o = tb.hidden; tb.hidden = !o; box.hidden = o; e.currentTarget.setAttribute("aria-pressed", String(o)); });
  }
}

/* ---- Compared with you ---- */
{
  const s = section("compared", N.compared, `<div data-c></div>
    <p class="figs"><span>This run <b>${fix(speedNow)}</b></span><span>Usual <b>${fix(USUAL)}</b></span><span>Best <b>${fix(BEST)}</b></span><span>Accuracy <b>92.6%</b>, usual <b>96.1%</b></span><span>Typed today <b>9 min</b></span></p>
    <p style="margin:12px 0 0"><button class="btn" type="button">All your runs</button></p>`);
  if (s) {
    const slice = (g) => (g.runs === "all" ? runs : runs.slice(-Number(g.runs)));
    const mk = (g, f, extra) => { const list = slice(g); return { xs: list, sayX: (r) => `${day(r.at)}${r.now ? ", this run" : ""}`, tickX: (r) => day(r.at), xName: "Run", dots: true, nowAt: list.length - 1, tableSort: { by: "x", dir: "desc" }, hint: "Each dot is one run of this test. Point at one to read it.", ...extra, series: [{ id: f, name: extra.name, ys: list.map((r) => r[f]), kind: "line" }] }; };
    chart(s.querySelector("[data-c]"), {
      id: "compared", label: "Your runs of this test",
      views: {
        speed: Object.assign((g) => mk(g, "speed", { name: "Speed", unit: "wpm", digits: 2, refs: [{ id: "usual", name: "Usual", value: USUAL }, { id: "best", name: "Best", value: BEST }] }), { label: "Speed" }),
        acc: Object.assign((g) => mk(g, "acc", { name: "Accuracy", unit: "%", digits: 1, fromZero: false, refs: [{ id: "usual", name: "Usual", value: 96.1 }] }), { label: "Accuracy" }),
      },
      groups: [{ id: "runs", name: "Runs shown", value: "30", options: [["10", "Last 10"], ["30", "Last 30"], ["all", "All of them"]] }],
    });
  }
}

/* ---- Chart ---- */
{
  const s = section("chart", N.chart, `<div data-c></div>
    <p class="figs"><span>Raw <b>78.30</b></span><span>Consistency <b>71.5%</b></span><span>Fastest second <b>${Math.max(...now.raw)}.00</b></span><span>Exact time <b>1:35.208</b></span></p>`);
  if (s) {
    const secs = now.raw.map((_, i) => i + 1), widx = words.map((w) => w.i);
    chart(s.querySelector("[data-c]"), {
      id: "run", label: "This run's speed",
      views: {
        seconds: { label: "Seconds", xs: secs, sayX: (x) => clock(x), tickX: (x) => clock(x), xName: "Time", unit: "wpm", digits: 0, offset: 1,
          summary: `Speed over 95 seconds: finished at ${fix(speedNow)} wpm, ${now.errs.reduce((a, b) => a + b, 0)} wrong keys.`,
          series: [{ id: "speed", name: "Speed", ys: now.wpm, kind: "line" }, { id: "raw", name: "Raw speed", ys: now.raw, kind: "raw" }, { id: "errs", name: "Mistakes", ys: now.errs, kind: "marks" }],
          refs: [{ id: "usual", name: "Your usual", value: USUAL }],
          compare: [{ id: "best", name: "Your best run", ys: best.wpm }, { id: "last", name: "Your last run", ys: last.wpm }] },
        words: { label: "Words", xs: widx, sayX: (x) => `Word ${x + 1}, ${words[x].word}`, tickX: (x) => String(x + 1), xName: "Word", unit: "wpm", digits: 0, offset: 1,
          series: [{ id: "speed", name: "Speed", ys: words.map((w) => w.speed), kind: "line" }, { id: "errs", name: "Mistakes", ys: words.map((w) => w.miss), kind: "marks" }],
          refs: [{ id: "usual", name: "Your usual", value: USUAL }] },
      },
    });
  }
}

/* ---- Words ---- */
{
  const missed = words.filter((w) => w.miss), slowest = words.slice().sort((a, b) => a.speed - b.speed).slice(0, 3);
  const s = section("words", N.words, `
    <div class="row row--split"><h4 class="row__title">Missed words</h4><div class="row__body"><span class="fig">${missed.length}/${words.length} ${missed.slice(0, 6).map((w) => w.word).join(", ")}, and ${missed.length - 6} more</span><button class="btn" type="button">Practice my mistakes</button></div></div>
    <div class="row row--split"><h4 class="row__title">Slowest words</h4><div class="row__body"><span class="fig">${slowest.map((w) => `${w.word} <b>${w.speed}</b>`).join(", ")}</span><button class="btn" type="button">Practice slow words</button></div></div>
    <div class="row"><h4 class="row__title">Every word</h4><div class="row__body">
      <div class="chart__bar"><div class="seg" role="radiogroup" aria-label="Every word as" data-w><button type="button" role="radio" aria-checked="true" data-v="strip">In order</button><button type="button" role="radio" aria-checked="false" data-v="table">Table</button></div></div>
      <ul class="strip" data-strip>${words.map((w) => `<li style="--t:${Math.min(1, w.speed / 110).toFixed(2)}" class="${w.miss ? (w.fixed >= w.miss ? "fixed" : "err") : ""}">${w.word}</li>`).join("")}</ul>
      <div data-wt hidden></div>
    </div></div>`);
  if (s) {
    const strip = s.querySelector("[data-strip]"), wt = s.querySelector("[data-wt]");
    table(wt, { caption: "Every word of this run", columns: [{ id: "word", name: "Word", text: (r) => r.word, value: (r) => r.word }, { id: "speed", name: "Speed", text: (r) => `${r.speed} wpm`, value: (r) => r.speed }, { id: "miss", name: "Mistakes", text: (r) => String(r.miss), value: (r) => r.miss }, { id: "fixed", name: "Fixed", text: (r) => String(r.fixed), value: (r) => r.fixed }], rows: words, sort: { by: "speed", dir: "asc" }, fold: 8 });
    segWire(s.querySelector("[data-w]"), (v) => { strip.hidden = v !== "strip"; wt.hidden = v !== "table"; });
    if (q.get("words") === "table") s.querySelector('[data-v="table"]').click();
  }
}

/* ---- Missions: a section of its own ---- */
{
  /* ?missions=moved (the default), done, near or none. */
  const state = q.get("missions") || "moved";
  const M = {
    daily: { name: "Finish 5 runs today", n: 5, before: 4, gain: 1, of: "Today's five", pays: 25 },
    minutes: { name: "Type 10 minutes", n: 10, before: 8, gain: 1, of: "Today's five", pays: 25, go: "Take a 1-minute test", left: "1 minute to go" },
    words: { name: "Type 2,000 words", n: 2000, before: 1410, gain: 72, of: "This week", pays: 60 },
    clean: { name: "Finish 3 runs at 98%", n: 3, before: 1, gain: 0, of: "This week", pays: 60, go: "Test at 98%", left: "2 runs to go" },
  };
  const pick = { moved: ["minutes", "daily", "words"], done: ["daily"], near: ["minutes"], none: ["clean"] }[state];
  const row = (m) => {
    const count = m.before + m.gain, met = count >= m.n, pct = (v) => ((v / m.n) * 100).toFixed(1);
    return `<div class="mis"><div class="mis__head"><h4 class="mis__name">${m.name}</h4><span class="fig">${met ? "Done" : `<b>${count.toLocaleString("en-US")}</b>/${m.n.toLocaleString("en-US")}`}${m.gain ? ` <span class="muted">+${m.gain}</span>` : ""}</span></div>
      <span class="mis__bar" role="img" aria-label="${m.name}: ${count} of ${m.n}${m.gain ? `, ${m.gain} from this run` : ""}"><i style="width:${pct(m.before)}%"></i><i class="mis__gain" style="width:${pct(m.gain)}%"></i></span>
      <div class="mis__foot"><span class="fig muted">${m.of} · pays <b>${m.pays} coins</b>${!met && m.left ? ` · ${m.left}` : ""}</span>${!met && m.go ? `<button class="btn" type="button">${m.go}</button>` : ""}</div></div>`;
  };
  section("missions", N.missions, `${state === "none" ? `<p class="mis__lead">Nearest</p>` : ""}${pick.map((k) => row(M[k])).join("")}<p style="margin:12px 0 0"><button class="btn" type="button">All missions</button></p>`);
}

/* ---- The last section: a record of the run ---- */
{
  const s = section("log", N.log, `
    <div class="row row--split"><h4 class="row__title">Text</h4><div class="row__body"><span class="fig">English 1k, 72 words</span><button class="btn" type="button">Share this test</button></div></div>
    <div class="row"><h4 class="row__title">Setup</h4><div class="row__body"><p class="figs" style="margin:0"><span>Keyboard <b>QWERTY (US)</b></span><span>Punctuation <b>off</b></span><span>Numbers <b>off</b></span><span>Stop on a mistake <b>off</b></span></p></div></div>
    <div class="row"><h4 class="row__title">Typed</h4><div class="row__body"><p class="figs" style="margin:0"><span>December 23, 2026, 6:42 PM</span><span>Exact time <b>1:35.208</b></span></p></div></div>
    <div class="row"><h4 class="row__title">Tags</h4><div class="row__body"><div class="tags"><button class="btn" type="button" aria-pressed="true" data-tag>morning <span class="tags__n">14 runs</span></button><button class="btn" type="button" aria-pressed="false" data-tag>new keyboard <span class="tags__n">6 runs</span></button><button class="btn" type="button" aria-pressed="false" data-tag>tired <span class="tags__n">3 runs</span></button><div class="pop"><button type="button" class="btn pop__btn" aria-expanded="false">More tags</button></div></div>
      <p class="figs"><span>With <b>morning</b>: usual <b>73.10</b></span><button class="btn" type="button">Runs tagged morning</button></p></div></div>
    <div class="row"><h4 class="row__title"><label for="note">Note</label></h4><div class="row__body note-box">
      <textarea id="note" class="note__field" rows="2" maxlength="280" aria-describedby="note-left"></textarea>
      <p class="note__foot"><span id="note-left" class="muted"></span><span class="muted" data-note-said role="status"></span></p></div></div>`);
  /* The note: plain text, 280 characters, kept when the field is left or
     after a pause. ?note=typing or saved shows those states. */
  if (s) {
    const f = s.querySelector("#note"), left = s.querySelector("#note-left"), said = s.querySelector("[data-note-said]");
    const SAMPLE = "First run on the new keyboard. The right hand is slow on the top row, and I looked down twice.";
    let t = 0;
    const count = () => { left.textContent = `${280 - f.value.length} characters left`; f.style.height = "auto"; f.style.height = `${f.scrollHeight + 2}px`; };
    const save = () => { clearTimeout(t); said.textContent = f.value ? "Saved" : ""; };
    f.addEventListener("input", () => { count(); said.textContent = ""; clearTimeout(t); t = setTimeout(save, 1200); });
    f.addEventListener("blur", save);
    /* A key typed in the note is the note's own: it never reaches the card. */
    f.addEventListener("keydown", (e) => e.stopPropagation());
    if (q.get("note") === "typing") { f.value = SAMPLE.slice(0, 58); requestAnimationFrame(() => { f.focus(); f.setSelectionRange(58, 58); }); }
    if (q.get("note") === "saved") { f.value = SAMPLE; said.textContent = "Saved"; }
    count();
  }
  if (s) s.addEventListener("click", (e) => { const b = e.target.closest("[data-tag]"); if (b) b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); });
  if (!only && !q.get("list")) root.insertAdjacentHTML("beforeend", `<p style="margin:16px 0 0"><button class="btn" type="button">Arrange this card</button></p>`);
}

/* ---- Where a note is read again: a run opened in Stats' history ---- */
if (only === "history") {
  const s = document.createElement("section"); s.className = "sec"; s.id = "history";
  s.innerHTML = `<h3 class="sec__title">History, in Stats</h3>
    <div class="hist"><div class="hist__row"><span>Dec 23, 6:42 PM</span><span>Words 72</span><span class="fig"><b>${fix(speedNow)}</b> wpm</span><span class="fig">92.6%</span><span class="hist__mark">Note</span></div>
    <div class="hist__open"><div class="row"><h4 class="row__title">Tags</h4><div class="row__body"><div class="tags"><button class="btn" type="button" aria-pressed="true">morning <span class="tags__n">14 runs</span></button></div></div></div>
    <div class="row"><h4 class="row__title"><label for="hnote">Note</label></h4><div class="row__body note-box"><textarea id="hnote" class="note__field" rows="2" maxlength="280">First run on the new keyboard. The right hand is slow on the top row, and I looked down twice.</textarea><p class="note__foot"><span class="muted">186 characters left</span><span class="muted">Saved</span></p></div></div>
    <p class="muted" style="margin:8px 0 0;font-size:15px">The run's chart, words, and replay follow, as today.</p></div>
    <div class="hist__row"><span>Dec 23, 6:31 PM</span><span>Words 72</span><span class="fig"><b>70.85</b> wpm</span><span class="fig">95.9%</span><span></span></div>
    <div class="hist__row"><span>Dec 22, 9:05 PM</span><span>Words 72</span><span class="fig"><b>73.40</b> wpm</span><span class="fig">97.2%</span><span></span></div></div>`;
  root.append(s);
  requestAnimationFrame(() => { const f = s.querySelector("textarea"); f.style.height = `${f.scrollHeight + 2}px`; });
}

/* For the boards: a state to photograph. */
if (q.get("state") === "zoom") requestAnimationFrame(() => { const p = document.querySelector("#chart .chart__plot"); if (!p) return; p.focus(); for (const k of ["ArrowRight", ...Array(39).fill("ArrowRight"), "+"]) p.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })); });
if (q.get("state") === "table") requestAnimationFrame(() => { const b = document.querySelector(`#${only || "chart"} [data-table]`); if (b) b.click(); });
if (q.get("state") === "show") requestAnimationFrame(() => { const b = document.querySelector(`#${only || "chart"} [data-show]`); if (b) b.click(); });
if (q.get("state") === "compare") requestAnimationFrame(() => { const b = document.querySelector("#chart [data-show]"); if (!b) return; b.click(); document.querySelector('#chart [data-compare="best"]').click(); b.click(); const p = document.querySelector("#chart .chart__plot"); p.focus(); for (let i = 0; i < 52; i++) p.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); });
/* Inside a board, tell the page how tall the model is. */
if (window.parent !== window) new ResizeObserver(() => window.parent.postMessage({ h: document.documentElement.scrollHeight + 8 }, "*")).observe(document.body);
