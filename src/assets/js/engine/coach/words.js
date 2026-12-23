/* Every sentence and label of the Coach (plans/coach.md, section 4 and
   the voice of plans/copy.md): a function of figures, nowhere else.
   Nothing outside this file builds a sentence, so `npm run voice` and
   the Coach's gate read them all in one place.

   Plain statements, "you", no dashes, no exclamation marks, American
   spelling, the serial comma, numerals, the person's unit after a speed.
   A title has no period; a sub (or tip) is one sentence and has one; a
   label starts with a verb or names a figure and has none.

   Speeds come in as wpm and go out in the person's unit through
   util/speed-figure.js, the one rounding of a speed on the site. */

import { speedFigure } from "../../util/speed-figure.js";
import { PER_WPM } from "./kinds.js";

const PLACES = { wpm: 0, cpm: 0, wps: 1, cps: 1, wph: 0 };
const unitOf = (u) => (Object.hasOwn(PER_WPM, u) ? u : "wpm");

/* A speed's figure in the unit: "61". */
export const fig = (v, unit = "wpm") => speedFigure(v * PER_WPM[unitOf(unit)], PLACES[unitOf(unit)]);
/* A speed with its unit: "61 wpm". */
export const sp = (v, unit = "wpm") => `${fig(v, unit)} ${unitOf(unit)}`;
/* The gap between two speeds: the difference of the two figures a
   reader sees, so 61 and 54 give 7. */
export function gapFig(hi, lo, unit = "wpm") {
  const u = unitOf(unit);
  if (PLACES[u] > 0) return speedFigure((hi - lo) * PER_WPM[u], PLACES[u]);
  const n = (x) => Number(fig(x, u).replace(/,/g, ""));
  return String(n(hi) - n(lo));
}
/* "b", "b and y", "b, y, and p". */
export function list(items) {
  const xs = items.map(String);
  if (xs.length <= 1) return xs[0] || "";
  if (xs.length === 2) return `${xs[0]} and ${xs[1]}`;
  return `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`;
}
const whole = (x) => Math.round(x);
/* A change in speed a week, to one place: "0.8 wpm". */
const rateText = (v, unit) => `${speedFigure(Math.abs(v) * PER_WPM[unitOf(unit)], 1)} ${unitOf(unit)}`;
const pct0 = (x) => `${whole(x)}%`;
const pct1 = (x) => `${(Math.round(x * 10) / 10).toFixed(1)}%`;
const times = (n) => (n === 1 ? "once" : `${n} times`);
const plural = (n, one, many) => (n === 1 ? one : many);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* ── Findings ──────────────────────────────────────────────────────── */

/* The drawings (plans/plain-to-seen.md). Each finding has a `view`: the
   numbers its picture needs and the words on it, so that no page reads a
   figure back out of a sentence. util/figures.js draws each `kind`:

     bars    rows [{ name | keys, v, text, soft }], one scale from zero;
             gap: true hatches what the shorter lacks
     usual   rows [{ keys, v, text }] of `top`, with a tick at usual.v
     pairs   items [{ want, typed, n }]
     line    points, oldest first, with what is said at each end
     part    v, a percent, of a whole, and the name of each part
     marks   on, a count or a list of true and false, of `of`
     big     one figure and a note

   `board` is the small keyboard a finding shows once open: the keys to
   mark (3 weighs most) and the paths between keys. `more` is what the
   facts hold that the picture does not. */

export function mistakesCost({ raw, wpm, acc, runs, target, unit }) {
  return {
    title: `Mistakes cost you ${gapFig(raw, wpm, unit)} ${unitOf(unit)}`,
    sub: `You type at ${sp(raw, unit)} and score ${fig(wpm, unit)}.`,
    facts: [["Speed before mistakes", sp(raw, unit)], ["Speed after mistakes", sp(wpm, unit)], ["Accuracy", pct1(acc)], ["Runs counted", String(runs)]],
    go: `Start a 60-second test at ${target}%`,
    stats: "Accuracy in Stats",
    view: { kind: "bars", gap: true, rows: [{ name: "Before", v: raw, text: sp(raw, unit) }, { name: "After", v: wpm, text: sp(wpm, unit) }], more: [["Accuracy", pct1(acc)], ["Runs counted", String(runs)]] },
  };
}

export function weakKeys({ keys, overall }) {
  const ks = keys.map((x) => x.k);
  const first = keys[0];
  return {
    title: ks.length === 1 ? `${ks[0]} is your weakest key` : `${list(ks)} are your weakest keys`,
    sub: `${pct0(first.acc)} on ${first.k}, against ${pct0(overall)} on all keys.`,
    facts: [...keys.slice(0, 3).map((x) => [`Key ${x.k}`, `${pct0(x.acc)} over ${x.n} presses`]), ["All keys", pct0(overall)]],
    go: `Drill ${list(ks)}`,
    stats: "Keys in Stats",
    view: {
      kind: "usual", top: 100, usual: { v: overall, text: `All keys ${pct0(overall)}` }, rows: keys.map((x) => ({ keys: [x.k], v: x.acc, text: pct0(x.acc) })),
      board: { marks: keys.map((x, i) => [x.k, 3 - i]), paths: [] }, more: keys.map((x) => [`Presses of ${x.k}`, String(x.n)]),
    },
  };
}

export function weakPairs({ pairs, usual }) {
  const ps = pairs.map((x) => x.p);
  const first = pairs[0];
  return {
    title: ps.length === 1 ? `The pair ${ps[0]} takes you longest` : `The pairs ${list(ps)} take you longest`,
    sub: `${first.p} takes ${first.ms} ms, against ${whole(usual)} ms for your usual pair.`,
    facts: [...pairs.slice(0, 3).map((x) => [`Pair ${x.p}`, `${x.ms} ms over ${x.timed} presses`]), ["Your usual pair", `${whole(usual)} ms`]],
    go: "Drill your weakest pairs",
    stats: "Pairs in Stats",
    view: {
      kind: "bars", rows: [...pairs.map((x) => ({ keys: Array.from(x.p), v: x.ms, text: `${x.ms} ms` })), { name: "Usual", v: usual, text: `${whole(usual)} ms`, soft: true }],
      board: { marks: [], paths: pairs.map((x) => Array.from(x.p)) }, more: pairs.map((x) => [`Presses of ${x.p}`, String(x.timed)]),
    },
  };
}

export function mixUps({ items, pairs }) {
  const first = items[0];
  return {
    title: `You press ${list(items.map((x) => `${x.typed} for ${x.want}`))}`,
    sub: `You pressed ${first.typed} for ${first.want} ${times(first.n)}.`,
    facts: [...items.slice(0, 3).map((x) => [`${x.typed} for ${x.want}`, times(x.n)]), ["Pairs worth drilling", String(pairs)]],
    go: "Practice the keys you mix up",
    stats: "Mix-ups in Stats",
    view: { kind: "pairs", items, board: { marks: items.map((x) => [x.want, 1]), paths: items.map((x) => [x.want, x.typed]) }, more: [["Pairs worth drilling", String(pairs)]] },
  };
}

/* What each kind of mistake is called in a sentence, and its usual cause. */
const KIND_WORDS = {
  next: { name: "Keys beside the right one", what: "a key beside the right one", cause: "which usually means a slip of aim" },
  missed: { name: "Letters left out", what: "letters left out", cause: "which usually means your eyes are ahead of your hands" },
  extra: { name: "Letters added", what: "a letter added", cause: "which usually means a finger strays onto the next key" },
  swapped: { name: "Swapped letters", what: "swapped letters", cause: "which usually means your hands run ahead of your eyes" },
  doubled: { name: "Doubled letters", what: "one letter typed twice", cause: "which usually means a key is held a beat too long" },
  case: { name: "Capitals", what: "a capital missed or added", cause: "which usually means Shift is the trouble" },
};
export const kindWords = KIND_WORDS;

export function kindOfMistake({ kind, share, total, runs }) {
  const w = KIND_WORDS[kind];
  return {
    title: `${w.name} are your most common mistake`,
    sub: `${share}% of your mistakes are ${w.what}, ${w.cause}.`,
    facts: [["Share of mistakes", `${share}%`], ["Mistakes counted", String(total)], ["Runs counted", String(runs)]],
    go: kind === "swapped" ? "Drill your weakest pairs" : kind === "next" ? "Drill your weakest keys" : "Start a 60-second test",
    stats: "Mistakes in Stats",
    view: { kind: "part", v: share, name: `${w.name} ${share}%`, rest: `All others ${100 - share}%`, more: [["Mistakes counted", String(total)], ["Runs counted", String(runs)]] },
  };
}

export function lateMistakes({ early, late, runs, speed = null, unit }) {
  const keys = `1 key in ${late} late, against 1 in ${early} early`;
  if (speed && speed.fades) {
    return {
      title: "Your speed and accuracy slip late in a test",
      sub: `You start at ${sp(speed.first, unit)} and end at ${fig(speed.last, unit)}, with ${keys}.`,
      facts: [["Second half", `1 key in ${late}`], ["First half", `1 key in ${early}`], ["First quarter", sp(speed.first, unit)], ["Last quarter", sp(speed.last, unit)]],
      go: "Start a 30-second test",
      stats: "Early and late in Stats",
      view: { kind: "bars", rows: [{ name: "First half", v: 1 / early, text: `1 in ${early}`, soft: true }, { name: "Second half", v: 1 / late, text: `1 in ${late}` }], more: [["First quarter", sp(speed.first, unit)], ["Last quarter", sp(speed.last, unit)]] },
    };
  }
  return {
    title: "More mistakes late in a test",
    sub: `${keys}.`,
    facts: [["Second half", `1 key in ${late}`], ["First half", `1 key in ${early}`], ["Runs counted", String(runs)],
      ...(speed ? [["First to last quarter", `${fig(speed.first, unit)} to ${sp(speed.last, unit)}`]] : [])],
    go: "Start a 30-second test",
    stats: "Early and late in Stats",
    view: { kind: "bars", rows: [{ name: "First half", v: 1 / early, text: `1 in ${early}`, soft: true }, { name: "Second half", v: 1 / late, text: `1 in ${late}` }], more: [["Runs counted", String(runs)], ...(speed ? [["First to last quarter", `${fig(speed.first, unit)} to ${sp(speed.last, unit)}`]] : [])] },
  };
}

/* Noticing a mistake takes longer than fixing it (polish S2); `notice` and
   `fix` are the mean seconds a run, in ms here, and `cost` the mean speed
   lost a run, in wpm. */
export function noticeLate({ cost, notice, fix, runs, unit }) {
  const secs = (ms) => `${(Math.round(ms / 100) / 10).toFixed(1)} s`;
  return {
    title: "You notice mistakes late",
    sub: `They cost you ${rateText(cost, unit)} a run, and you take longer to see one than to fix it.`,
    facts: [["Noticing, a run", secs(notice)], ["Fixing, a run", secs(fix)], ["Cost, a run", rateText(cost, unit)], ["Runs counted", String(runs)]],
    go: "Start a 60-second test",
    stats: "Mistakes in Stats",
    view: { kind: "bars", rows: [{ name: "Noticing", v: notice, text: secs(notice) }, { name: "Fixing", v: fix, text: secs(fix), soft: true }], more: [["Cost, a run", rateText(cost, unit)], ["Runs counted", String(runs)]] },
  };
}

/* Speed that falls over an ordinary test (C4); the figures are the means
   of the first and the last quarter of the runs counted. */
export function fades({ quarters = [], first, last, runs, unit }) {
  return {
    title: "Your speed fades late in a test",
    sub: `You start at ${sp(first, unit)} and end at ${fig(last, unit)}.`,
    facts: [["First quarter", sp(first, unit)], ["Last quarter", sp(last, unit)], ["Runs counted", String(runs)]],
    go: "Start a stamina run",
    stats: "Speed in Stats",
    view: { kind: "line", points: quarters.length ? quarters : [first, last], from: fig(first, unit), to: sp(last, unit), more: [["Runs counted", String(runs)]] },
  };
}

export function hesitation({ keys, own }) {
  const first = keys[0];
  return {
    title: `You pause before ${list(keys.map((x) => x.k))}`,
    sub: `1 press in ${first.every} on ${first.k} takes over half a second, against 1 in ${own} on all keys.`,
    facts: [...keys.slice(0, 3).map((x) => [`Key ${x.k}`, `1 press in ${x.every}`]), ["All keys", `1 press in ${own}`]],
    go: "Start letter practice",
    stats: "Keys in Stats",
    view: {
      kind: "bars", rows: [...keys.map((x) => ({ keys: [x.k], v: 1 / x.every, text: `1 in ${x.every}` })), { name: "All keys", v: 1 / own, text: `1 in ${own}`, soft: true }],
      board: { marks: keys.map((x, i) => [x.k, 3 - i]), paths: [] }, more: [],
    },
  };
}

export function unsteady({ steady = 60, cons, runs }) {
  return {
    title: "Your speed swings from word to word",
    sub: `Your consistency averages ${whole(cons)}%, and steadier typing is faster typing.`,
    facts: [["Consistency", `${whole(cons)}%`], ["Runs counted", String(runs)]],
    go: "Practice your slow words",
    stats: "Trend in Stats",
    view: { kind: "bars", gap: true, rows: [{ name: "Yours", v: cons, text: `${whole(cons)}%` }, { name: "Steady", v: steady, text: `${steady}%`, soft: true }], more: [["Runs counted", String(runs)]] },
  };
}

export function plateau({ line = [], wpm, weeks, runs, costs, target, unit }) {
  return {
    title: `Your speed has held at ${sp(wpm, unit)} for ${weeks} weeks`,
    sub: costs ? "Fewer mistakes is the surest way past it." : "Short sprints and one longer test now and then can move it.",
    facts: [["Usual speed", sp(wpm, unit)], ["Weeks flat", String(weeks)], ["Runs in that time", String(runs)]],
    go: costs ? `Start a 60-second test at ${target}%` : "Start a 30-second test",
    stats: "Trend in Stats",
    view: { kind: line.length > 1 ? "line" : "big", points: line, from: `${weeks} weeks`, to: sp(wpm, unit), text: sp(wpm, unit), note: "", more: [["Runs in that time", String(runs)]] },
  };
}

export function rising({ line = [], perWeek, weeks, unit }) {
  const rate = rateText(perWeek, unit);
  return {
    title: "Your speed is rising",
    sub: `It has gone up about ${rate} a week over the last ${weeks} weeks.`,
    facts: [["Change a week", `up ${rate}`], ["Weeks measured", String(weeks)]],
    go: null,
    stats: "Trend in Stats",
    view: { kind: line.length > 1 ? "line" : "big", points: line, from: `${weeks} weeks`, to: `+${rate}`, text: `+${rate}`, note: "a week", more: [] },
  };
}

export function slipping({ line = [], perWeek, weeks, unit }) {
  const rate = rateText(perWeek, unit);
  return {
    title: "Your speed has eased",
    sub: `It has come down about ${rate} a week over the last ${weeks} weeks, and short runs most days bring it back.`,
    facts: [["Change a week", `down ${rate}`], ["Weeks measured", String(weeks)]],
    go: null,
    stats: "Trend in Stats",
    view: { kind: line.length > 1 ? "line" : "big", points: line, from: `${weeks} weeks`, to: `\u2212${rate}`, text: `\u2212${rate}`, note: "a week", more: [] },
  };
}

export function shortRuns({ median, share, runs }) {
  return {
    title: `Most of your runs are ${whole(median)} seconds`,
    sub: "A 60-second test shows what a short one hides.",
    facts: [["Typical run", `${whole(median)} seconds`], ["Runs under 30 seconds", pct0(share * 100)], ["Runs counted", String(runs)]],
    go: "Start a 60-second test",
    stats: "Habits in Stats",
    view: { kind: "part", v: whole(share * 100), name: `Under 30 seconds ${pct0(share * 100)}`, rest: `Longer ${pct0(100 - whole(share * 100))}`, more: [["Runs counted", String(runs)]] },
  };
}

export function fewDays({ last14 = [], d14, d28, minutes7 }) {
  return {
    title: `You typed on ${d14} of the last 14 days`,
    sub: "A few minutes on most days does more than one long sitting.",
    facts: [["Days in the last 14", `${d14} of 14`], ["Days in the last 28", `${d28} of 28`], ["Minutes in the last 7 days", String(whole(minutes7))]],
    go: "Start a 60-second test",
    stats: "Calendar in Stats",
    view: { kind: "marks", on: last14.length ? last14 : d14, of: 14, row: 7, more: [["Days in the last 28", `${d28} of 28`], ["Minutes in the last 7 days", String(whole(minutes7))]] },
  };
}

const TEXT_NAMES = { quote: "quotes", book: "books", custom: "your texts" };
export const textName = (m) => TEXT_NAMES[m] || "real text";
export function modeGap({ mode, plain, other, gap, nPlain, nOther, unit }) {
  const name = textName(mode);
  return {
    title: `${cap(name)} are ${gap}% slower than plain words`,
    sub: `You type plain words at ${sp(plain, unit)} and ${name} at ${fig(other, unit)}.`,
    facts: [["Plain words", `${sp(plain, unit)} over ${nPlain} runs`], [cap(name), `${sp(other, unit)} over ${nOther} runs`], ["Gap", `${gap}%`]],
    go: "Practice words with punctuation",
    stats: "Kinds of typing in Stats",
    view: { kind: "bars", gap: true, rows: [{ name: "Plain words", v: plain, text: sp(plain, unit), soft: true }, { name: cap(name), v: other, text: sp(other, unit) }], more: [["Runs of plain words", String(nPlain)], [`Runs of ${name}`, String(nOther)]] },
  };
}

export function fatigue({ quarters = [], first, last, pct, minutes, runs, unit }) {
  return {
    title: `Your speed falls ${pct}% over a long run`,
    sub: `Over ${minutes} minutes it falls from ${fig(first, unit)} to ${sp(last, unit)}.`,
    facts: [["First quarter", sp(first, unit)], ["Last quarter", sp(last, unit)], ["Long runs counted", String(runs)]],
    go: "Start a stamina run",
    stats: "Endurance in Stats",
    view: { kind: "line", points: quarters.length ? quarters : [first, last], from: fig(first, unit), to: sp(last, unit), more: [["Long runs counted", String(runs)]] },
  };
}

export function reviewDue({ count, num, id }) {
  return {
    title: `${count} ${plural(count, "lesson is", "lessons are")} waiting for a second try`,
    sub: `Lesson ${num} is the first, and a pass there clears it.`,
    facts: [["Lessons waiting", String(count)], ["First in the course", `Lesson ${num}`]],
    go: `Review lesson ${num}`,
    stats: "Lessons in Stats",
    view: { kind: "marks", on: 0, of: Math.min(count, 14), row: Math.max(7, Math.min(count, 14)), more: [["First in the course", `Lesson ${num}`]] },
  };
}

export function nextLesson({ num, stage, acc, wpm, passed, total, unit }) {
  return {
    title: `Lesson ${num} is next`,
    sub: `A pass asks ${acc}% accuracy at ${sp(wpm, unit)}.`,
    facts: [["Stage", stage], ["To pass", `${acc}% at ${sp(wpm, unit)}`], ["Lessons passed", `${passed} of ${total}`]],
    go: `Start lesson ${num}`,
    stats: "Lessons in Stats",
    view: { kind: "part", v: (passed / Math.max(1, total)) * 100, name: `${passed} of ${total} passed`, rest: "", more: [["Stage", stage], ["To pass", `${acc}% at ${sp(wpm, unit)}`]] },
  };
}

export function welcomeBack({ days, before, ongoing, runsSince, unit }) {
  return {
    title: "Welcome back",
    sub: ongoing
      ? `Your last run was ${days} ${plural(days, "day", "days")} ago, and you typed at ${sp(before, unit)} before that.`
      : `You were away for ${days} ${plural(days, "day", "days")}, and you typed at ${sp(before, unit)} before that.`,
    facts: [[ongoing ? "Days since your last run" : "Days away", String(days)], ["Speed before the break", sp(before, unit)], ["Runs since", String(runsSince)]],
    go: "Take one 60-second test",
    stats: "Progress in Stats",
    view: { kind: "big", text: sp(before, unit), note: "before the break", more: [[ongoing ? "Days since your last run" : "Days away", String(days)], ["Runs since", String(runsSince)]] },
  };
}

export function newLayout({ name, wpm, otherName, otherWpm, runs, unit }) {
  return {
    title: `On ${name} you type at ${sp(wpm, unit)}`,
    sub: `On ${otherName} you type at ${sp(otherWpm, unit)}, and that is where you are headed.`,
    facts: [[name, sp(wpm, unit)], [otherName, sp(otherWpm, unit)], [`Runs on ${name}`, String(runs)]],
    go: "Start letter practice",
    stats: "Letters in Stats",
    view: { kind: "bars", gap: true, rows: [{ name, v: wpm, text: sp(wpm, unit) }, { name: otherName, v: otherWpm, text: sp(otherWpm, unit), soft: true }], more: [[`Runs on ${name}`, String(runs)]] },
  };
}

/* ── The results card's Coaching section (one run) ─────────────────── */

export function runMistakes({ raw, wpm, target, unit }) {
  return {
    name: "Mistakes",
    strong: `${gapFig(raw, wpm, unit)} ${unitOf(unit)}`,
    /* Not "lost" or "cost": what mistakes cost is the time spent on them,
       which the replay works out (engine/metrics.js, mistakeCosts). */
    rest: "under raw",
    tip: `You typed at ${fig(raw, unit)} ${unitOf(unit)} and scored ${fig(wpm, unit)}.`,
    go: `Test at ${target}%`,
  };
}

export function runKey({ keys, missed, presses, k }) {
  return {
    name: "Most missed key",
    strong: k,
    rest: `${missed}/${presses}`,
    tip: `You missed ${k} ${times(missed)} in ${presses} ${plural(presses, "press", "presses")}.`,
    go: `Drill ${list(keys)}`,
  };
}

export function runLate({ late, total }) {
  return {
    name: "Second half",
    strong: `${late}/${total}`,
    rest: "mistakes late",
    tip: `${late} of your ${total} mistakes came in the second half.`,
    go: "Test for 30 seconds",
  };
}

/* This run's last quarter against its first: "6 wpm slower". */
export function runFade({ first, last, unit }) {
  return {
    name: "Late in the run",
    strong: `${gapFig(first, last, unit)} ${unitOf(unit)}`,
    rest: "slower",
    tip: `You started at ${fig(first, unit)} ${unitOf(unit)} and ended at ${fig(last, unit)}.`,
    go: "Test for 30 seconds",
  };
}

/* ── The week's plan (plans/coach.md, section 4: C2) ───────────────── */

/* The aims a person may choose, by id (summary.js, AIM_IDS). */
export const AIM_LABELS = { auto: "Let the coach choose", keys: "Learning the keys", speed: "Speed", accuracy: "Accuracy", steadiness: "Steadiness" };
/* The page's own words. */
export const PAGE = { workingOn: "Working on", thisWeek: "This week", lastWeek: "Last week", start: "Start today's practice", sittings: "Sittings", remake: "New plan", doneToday: "Today's practice is done", findings: "What your stats say", nothing: "Nothing stands out in your runs" };
/* The button that opens the rest of the findings. */
export const moreWords = (n) => `Show ${n} more`;
/* How far a person is from the ten runs the coach needs. */
export const toGoWords = (n) => `${n} more ${plural(n, "run", "runs")}, and the coach can start.`;
/* The done and the whole of a count drawn as marks: "1 of 2 done". */
export const countWords = (done, of) => `${done} of ${of} done`;

const NUMBER_WORDS = ["Zero", "One", "Two", "Three"];
const countWord = (n) => NUMBER_WORDS[n] || String(n);

/* The label and the figure on the right of one step of a plan. `o` holds
   what the step needs: keys (a list of one-character strings), acc (the
   accuracy a test aims at), count (how many runs), num (a lesson's
   number). Every label is one line with no period. */
export function planWords(id, o = {}) {
  const count = o.count || 1;
  const keys = Array.isArray(o.keys) ? o.keys : [];
  switch (id) {
    case "drill-keys": return { label: `Drill ${list(keys)}`, value: "3 minutes" };
    case "drill-pairs": return { label: "Drill your slowest pairs", value: "" };
    case "mix-ups": return { label: "Practice the keys you mix up", value: "" };
    case "slow-words": return { label: "Practice your slow words", value: "" };
    case "letters": return { label: "Practice letters", value: "" };
    case "adaptive": return { label: `Adaptive practice on ${list(keys)}`, value: "" };
    case "test-60": return { label: `${countWord(count)} 60-second ${plural(count, "test", "tests")}`, value: "" };
    case "test-30": return { label: `${countWord(count)} 30-second ${plural(count, "test", "tests")}${o.acc ? ` at ${o.acc}% or better` : ""}`, value: "" };
    case "test-accuracy": return { label: `${countWord(count)} 60-second ${plural(count, "test", "tests")} at ${o.acc}% or better`, value: "" };
    case "sprints": return { label: `${countWord(count)} 30-second ${plural(count, "sprint", "sprints")}`, value: "" };
    case "punctuation": return { label: "Words with punctuation", value: "" };
    case "quote": return { label: "One quote", value: "" };
    case "stamina": return { label: "One stamina run", value: "" };
    case "next-lesson": return { label: `Take lesson ${o.num}`, value: "" };
    case "review": return { label: `Review lesson ${o.num}`, value: "" };
    default: return { label: "Practice", value: "" };
  }
}

/* The practice page's one line for a step that has an aim. */
export function aimWords({ acc }) {
  return `Coach: aim for ${acc}% or better.`;
}

/* A sitting count, "3 of 4 sittings". */
export const sittingsText = (s) => `${s.done} of ${s.of} ${plural(s.of, "sitting", "sittings")}`;

/* How far a measure must move, in its own figure, to count as moved. */
export const MOVE = { "keys-acc": 1, acc: 1, speed: 1, late: 0.2, mixups: 1 };

/* What one measure of a week's outcome says, before and after, in
   words: "b went from 84% to 88%", "Accuracy stayed at 95.0%". */
function measureText(m, unit) {
  const shown = (v) => {
    switch (m.id) {
      case "keys-acc": return pct0(v);
      case "acc": return pct1(v);
      case "speed": return sp(v, unit);
      case "late": return `${(Math.round(v * 10) / 10).toFixed(1)}`;
      default: return String(whole(v));
    }
  };
  const subject = m.id === "keys-acc" ? list(m.keys) : m.id === "acc" ? "Accuracy" : m.id === "speed" ? "Speed" : m.id === "late" ? "Late mistakes" : "Your mix-ups";
  const tail = m.id === "late" ? " times the early rate" : "";
  const moved = Math.abs(m.after - m.before) >= MOVE[m.id];
  if (!moved) return `${subject} stayed at ${shown(m.after)}${tail}`;
  return `${subject} went from ${shown(m.before)} to ${shown(m.after)}${tail}`;
}

/* The same measure for its drawing: the keys or the name, and the figure
   before and after. Null when it did not move: the words say that. */
function measureMove(m, unit) {
  if (Math.abs(m.after - m.before) < MOVE[m.id]) return null;
  const shown = (v) => (m.id === "keys-acc" ? pct0(v) : m.id === "acc" ? pct1(v) : m.id === "speed" ? sp(v, unit) : m.id === "late" ? (Math.round(v * 10) / 10).toFixed(1) : String(whole(v)));
  const name = m.id === "acc" ? "Accuracy" : m.id === "speed" ? "Speed" : m.id === "late" ? "Late mistakes" : m.id === "mixups" ? "Your mix-ups" : "";
  return { keys: m.id === "keys-acc" ? m.keys : [], name, from: shown(m.before), to: shown(m.after) };
}

/* The line about last week, from an outcome (plan.js, outcome()):
   { title, sub, move, also }: `move` is its drawing (measureMove) and
   `also` what sub says beyond the sittings. Never blame: a week not followed says the plan is
   still good. */
export function lastWeekWords(outcome, unit = "wpm") {
  const o = outcome || {};
  const s = o.sittings || { done: 0, of: 0 };
  const did = `You did ${sittingsText(s)}.`;
  const measures = Array.isArray(o.measures) ? o.measures : [];
  const m = measures.find((x) => x && Number.isFinite(x.after) && Number.isFinite(x.before));
  if (!o.followed || !m) return { title: "Last week's plan is still good", sub: did };
  const title = measureText(m, unit);
  const move = measureMove(m, unit);
  const speed = measures.find((x) => x && x.id === "speed" && x !== m && Number.isFinite(x.after) && Number.isFinite(x.before));
  if (m.better && speed) {
    const held = Math.abs(speed.after - speed.before) < MOVE.speed;
    if (held) return { title, sub: `${did} Speed held at ${sp(speed.after, unit)}.`, move, also: `Speed held at ${sp(speed.after, unit)}.` };
    if (speed.after > speed.before) return { title, sub: `${did} Speed rose to ${sp(speed.after, unit)}.`, move, also: `Speed rose to ${sp(speed.after, unit)}.` };
  }
  return { title, sub: did, move };
}

/* The second prescription (plan.js, makePlan): why a step is not what it
   was. `step` is the alternative step, alt: true. */
export function altWords(step) {
  if (!step || !step.alt) return "";
  const keys = step.measure && Array.isArray(step.measure.keys) ? step.measure.keys : [];
  if (step.id === "adaptive") return `Two weeks of drills did not move ${list(keys)}. This week they come in adaptive practice.`;
  if (step.id === "test-30") return "Two weeks of 60-second tests did not move your accuracy. This week the tests are 30 seconds.";
  if (step.id === "test-60") return "Two weeks of sprints did not move your speed. This week you test for 60 seconds.";
  return "";
}

/* The results card's item for the week's plan. */
export function planItemWords({ step, of, done, sittings }) {
  return {
    name: "This week's plan",
    strong: `${done}/${of}`,
    rest: "today",
    tip: `This run was step ${step} of today's ${of}. You have done ${sittings.done} of this week's ${sittings.of} ${plural(sittings.of, "sitting", "sittings")}.`,
    go: "Open Coach",
  };
}
