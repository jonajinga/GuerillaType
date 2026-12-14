/* The conversation with the coach, as pure functions (release 433;
   plans/coach.md, section 5). Only the build with accounts loads this
   file (pages/coach-ask.js); the Coach itself (index.js) never imports it.

     askSummary(profile, result, { now, unit })   the summary that is sent: the engine's
                                                  summary with the plan's part added
     planPart(profile, { now, unit })             that part alone
     sentRows(summary)                            the rows of "What is sent", one
                                                  for every field the summary holds
     checkNumbers(answer, summary, question)      every number in an answer is in the
                                                  summary or in the question
     practiceLinks(ids, profile, opts)            the buttons under an answer, built
                                                  here from the engine's own table
     unverified(result, unit)                     the device coach's words for the
                                                  strongest finding, shown in place of
                                                  an answer that fails the check
     lastTurns(turns)                             the turns sent as history
     answerLines(text)                            the paragraphs of a text: line breaks
                                                  start them, no character is dropped
     readReply(reply)                             the service's reply as { opening, steps,
                                                  practice, text }, from the new shape or
                                                  from a service from before it
     sameWords(a, b)                              two texts equal, case and punctuation aside
     challengeFigures(steps, challenges)          the names and blurbs of the challenges an
                                                  answer offers, whose numbers it may say
     challengeButton(id, challenges)              a step's challenge as { label, href }, from
                                                  the site's own list, or null

   The model writes no link and no address: it names practice by id, and
   an id outside PRACTICE_IDS is dropped. Pure: no page, no storage, no
   clock but `now`. */

import { coachState, lastWeek, progress, weekOf } from "./plan.js";
import { gather, checkSummary } from "./summary.js";
import { AIM_LABELS, planWords, kindWords } from "./words.js";
import { PRACTICE_IDS, PER_WPM } from "./kinds.js";
import { targetFor } from "./findings.js";
import { drillHref } from "../confusions.js";
import { MODE_NAMES } from "../../stats/mode-names.js";
import { LAYOUT_LIST } from "../layouts.js";
import { challengeHref } from "../mode-lists.js";

/* Turns of the conversation sent with a question. */
export const TURNS = 4;
/* The longest question the service takes. */
export const MAX_QUESTION = 500;

const r1 = (x) => Math.round(x * 10) / 10;
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/* ── The plan's part of the summary ────────────────────────────────── */

/* The ids of this week's steps with the runs done today and the runs each
   asks for, the sittings, and last week's result as one measure, before
   and after, in the person's unit. Nothing else of the plan: a step's
   words are not sent, and neither are its keys. `null` without a plan
   for this week. */
export function planPart(profile, { now, unit = "wpm" } = {}) {
  const state = coachState(profile);
  const plan = state.plan;
  if (!plan || plan.week !== weekOf(now) || !plan.steps.length) return null;
  const per = PER_WPM[unit] || 1;
  const pr = progress(plan, profile, { now });
  const counts = (pr.today && pr.today.steps) || [];
  const out = {
    steps: plan.steps.slice(0, 3).map((s, i) => ({ id: s.id, done: Math.min(counts[i] || 0, s.count || 1), of: s.count || 1 })),
    sittings: { done: pr.sittings.done, of: pr.sittings.of },
    last: null,
  };
  const lw = lastWeek(profile, { now });
  if (lw) {
    const ms = Array.isArray(lw.measures) ? lw.measures : [];
    const m = ms.find((x) => x && Number.isFinite(x.before) && Number.isFinite(x.after));
    const shown = (id, v) => (id === "speed" ? r1(v * per) : v);
    out.last = {
      followed: lw.followed ? 1 : 0,
      better: ms.some((x) => x && x.better) ? 1 : 0,
      ...(m ? { measure: m.id, before: shown(m.id, m.before), after: shown(m.id, m.after) } : {}),
      done: lw.sittings ? lw.sittings.done : 0,
      of: lw.sittings ? lw.sittings.of : 0,
    };
  }
  return out;
}

/* The summary that is sent: the engine's own, cleaned by the same
   function the service uses, with the plan's part. When the whole is over
   the limit the plan's part goes first. */
export function askSummary(profile, result, { now, unit = "wpm" } = {}) {
  if (!result || !isObj(result.summary)) return null;
  const plan = planPart(profile, { now, unit });
  try {
    return checkSummary(plan ? { ...result.summary, plan } : result.summary);
  } catch {
    return checkSummary(result.summary);
  }
}

/* ── What is sent, in rows ─────────────────────────────────────────── */

const KIND_NAMES = { new: "new here", learner: "learning the keys", improver: "improving", fast: "fast", returning: "back after a break", layout: "changing layouts", phone: "on a phone", bursts: "short sessions" };
const layoutName = (id) => { const l = LAYOUT_LIST.find((x) => x.id === id); return l ? l.name : String(id); };
const has = (v) => v !== null && v !== undefined;
const n = (v) => (typeof v === "number" ? String(r1(v)) : "");
const plural = (k, one, many) => (k === 1 ? one : many);

/* One row for each field a summary holds: { field, label, value }. A field
   with nothing in it has no row. `unit` is the summary's own. A row whose
   value is a list (kinds of typing, weak keys, slow pairs, mix-ups,
   findings, the plan's steps) also has `lines`, one entry for each item,
   which the page sets one to a line; `value` is the same list on one
   line. */
export function sentRows(summary) {
  const s = isObj(summary) ? summary : {};
  const u = s.unit || "wpm";
  const rows = [];
  const add = (field, label, value, lines) => {
    if (value === "" || value == null) return;
    const row = { field, label, value: String(value) };
    if (Array.isArray(lines) && lines.length) row.lines = lines.map(String);
    rows.push(row);
  };
  const list = (xs) => xs.join(", ");
  const semi = (xs) => xs.join("; ");
  const sp = (v) => (has(v) ? `${n(v)} ${u}` : "");
  const pct = (v) => (has(v) ? `${n(v)}%` : "");
  if (Array.isArray(s.kind) && s.kind.length) add("kind", "Kind of typist", list(s.kind.map((k) => KIND_NAMES[k] || k)));
  add("aim", "Working on", s.aim ? (AIM_LABELS[s.aim] || s.aim) : "");
  add("unit", "Speed unit", s.unit);
  add("layout", "Keyboard layout", s.layout ? layoutName(s.layout) : "");
  if (has(s.touch)) add("touch", "Runs on a touch screen", `${Math.round(s.touch * 100)}%`);
  if (isObj(s.runs)) add("runs", "Runs", `${n(s.runs.all)} in all, ${n(s.runs.d7)} in 7 days, ${n(s.runs.d28)} in 28 days`);
  if (isObj(s.days)) add("days", "Days with typing", `${n(s.days.d14)} of 14, ${n(s.days.d28)} of 28`);
  if (isObj(s.minutes)) add("minutes", "Minutes typed", `${n(s.minutes.d7)} in 7 days, ${n(s.minutes.d28)} in 28 days`);
  if (has(s.since)) add("since", "Days since your last run", n(s.since));
  if (isObj(s.last)) {
    const l = s.last;
    const bits = [];
    if (has(l.wpm)) bits.push(sp(l.wpm));
    if (has(l.acc)) bits.push(pct(l.acc));
    if (has(l.secs)) bits.push(`${n(l.secs)} seconds`);
    if (l.mode) bits.push(MODE_NAMES[l.mode] || l.mode);
    if (has(l.days)) bits.push(`${n(l.days)} ${plural(l.days, "day", "days")} ago`);
    add("last", "Your last run", list(bits));
  }
  if (isObj(s.speed)) {
    const now = s.speed.now, prev = s.speed.prev;
    add("speed", "Speed, now and before", has(now) ? (has(prev) ? `${n(now)} and ${n(prev)} ${u}` : sp(now)) : "");
    if (has(s.speed.raw)) add("speed", "Speed before mistakes", sp(s.speed.raw));
    if (has(s.speed.best)) add("speed", "Best speed", sp(s.speed.best));
  }
  if (isObj(s.acc) && has(s.acc.now)) add("acc", "Accuracy, now and before", has(s.acc.prev) ? `${n(s.acc.now)}% and ${n(s.acc.prev)}%` : pct(s.acc.now));
  if (isObj(s.steady)) add("steady", "Steadiness", pct(s.steady.now));
  if (isObj(s.trend)) add("trend", "Trend", `${s.trend.state} for ${n(s.trend.weeks)} ${plural(s.trend.weeks, "week", "weeks")}, ${n(s.trend.perWeek)} ${u} a week`);
  if (isObj(s.length)) {
    add("length", "Usual run", has(s.length.median) ? `${n(s.length.median)} seconds` : "");
    if (has(s.length.short)) add("length", "Runs under 30 seconds", `${Math.round(s.length.short * 100)}%`);
  }
  if (Array.isArray(s.modes) && s.modes.length) { const L = s.modes.map((m) => `${MODE_NAMES[m.m] || m.m}: ${n(m.n)} ${plural(m.n, "run", "runs")}, ${n(m.wpm)} ${u}, ${n(m.acc)}%`); add("modes", "Kinds of typing", semi(L), L); }
  if (Array.isArray(s.keys) && s.keys.length) { const L = s.keys.map((k) => `${k.k} at ${n(k.acc)}%, ${n(k.ms)} ms`); add("keys", "Weakest keys", semi(L), L); }
  if (Array.isArray(s.pairs) && s.pairs.length) { const L = s.pairs.map((p) => `${p.p}, ${n(p.ms)} ms`); add("pairs", "Slowest pairs of keys", semi(L), L); }
  if (Array.isArray(s.mixups) && s.mixups.length) add("mixups", "Keys you mix up", list(s.mixups), s.mixups);
  if (isObj(s.mistakes)) {
    const sh = isObj(s.mistakes.shares) ? Object.entries(s.mistakes.shares).filter(([, v]) => v > 0).map(([k, v]) => `${(kindWords[k] && kindWords[k].name) || k} ${n(v)}%`) : [];
    add("mistakes", "Kinds of mistake", list(sh), sh);
    if (has(s.mistakes.late)) add("mistakes", "Late mistakes against early", `${n(s.mistakes.late)} times`);
  }
  if (isObj(s.fade) && has(s.fade.first) && has(s.fade.last)) add("fade", "Speed in the first and last quarter of a test", `${n(s.fade.first)} and ${n(s.fade.last)} ${u}`);
  if (Array.isArray(s.pauses) && s.pauses.length) add("pauses", "Keys you pause before", list(s.pauses), s.pauses);
  if (isObj(s.lessons)) add("lessons", "Lessons", `${n(s.lessons.passed)} passed, stage ${n(s.lessons.stage)}, ${n(s.lessons.reviewDue)} to review`);
  if (isObj(s.letters) && s.letters.open > 0) add("letters", "Letters open in letter practice", n(s.letters.open));
  if (isObj(s.long) && has(s.long.minutes)) add("long", "Longest run", `${n(s.long.minutes)} minutes${has(s.long.fade) ? `, speed down ${n(s.long.fade)}% across it` : ""}`);
  if (isObj(s.other)) add("other", "Another layout", `${layoutName(s.other.layout)}, ${n(s.other.wpm)} ${u}`);
  if (Array.isArray(s.findings) && s.findings.length) add("findings", "Findings shown", list(s.findings), s.findings);
  if (isObj(s.plan)) {
    const p = s.plan;
    if (Array.isArray(p.steps) && p.steps.length) { const L = p.steps.map((x) => `${x.id} ${n(x.done)} of ${n(x.of)}`); add("plan", "This week's plan", semi(L), L); }
    if (isObj(p.sittings)) add("plan", "Sittings this week", `${n(p.sittings.done)} of ${n(p.sittings.of)}`);
    if (isObj(p.last)) {
      const l = p.last;
      const bits = [l.followed ? "followed" : "not followed", l.better ? "better" : "no better"];
      if (l.measure) bits.push(`${l.measure} from ${n(l.before)} to ${n(l.after)}`);
      add("plan", "Last week's result", list(bits));
    }
  }
  return rows;
}

/* ── The number check ──────────────────────────────────────────────── */

/* Every number written in a text, as numbers: "54", "93.8", "1,200". */
export function numbersIn(text) {
  const out = [];
  for (const m of String(text == null ? "" : text).matchAll(/\d+(?:,\d{3})*(?:\.\d+)?/g)) out.push(Number(m[0].replace(/,/g, "")));
  return out;
}

function figures(v, into) {
  if (typeof v === "number" && Number.isFinite(v)) {
    into.add(v);
    into.add(r1(v));
    into.add(Math.round(v));
    if (Math.abs(v) <= 1) into.add(Math.round(v * 100));
  } else if (Array.isArray(v)) for (const x of v) figures(x, into);
  else if (isObj(v)) for (const x of Object.values(v)) figures(x, into);
}

/* The test lengths the site offers. A test of one is a thing to do, not a
   claim about the person, so "a 60-second test" needs no figure. */
const TEST_SECONDS = new Set([30, 60]);
/* The windows the summary is worked out over: 7, 14 and 28 days, and the
   last 30 runs. Naming a window is not a claim about the person. */
const WINDOW_DAYS = new Set([7, 14, 28]);
const WINDOW_RUNS = 30;
/* The accuracy a test aims at is the Coach's own rule (findings.js,
   targetFor), the one its buttons say, not a figure about the person:
   "aim for 96%" is allowed when it is the figure the Coach would aim at. */

/* Whether every number in `answer` is a number of the summary (as it is,
   or rounded to a whole number or a tenth, or as a share of 100), or of
   the question, or the length of a test the site offers, or the window of
   days or runs the summary is worked out over, or the accuracy the Coach
   would aim at, said as a percent, or a figure of a challenge the answer
   itself offers (`extra`, from challengeFigures: "this one asks for 97% at
   40 wpm" is the challenge's own aim, not a figure about the person).
   `bad` lists the numbers that are not. Words are not numbers here:
   "twice" and "six" go unchecked. */
export function checkNumbers(answer, summary, question = "", extra = "") {
  const known = new Set();
  figures(summary, known);
  for (const x of numbersIn(question)) known.add(x);
  for (const x of numbersIn(extra)) known.add(x);
  const bad = [];
  const text = String(answer == null ? "" : answer);
  const aim = summary && isObj(summary.acc) && typeof summary.acc.now === "number" ? targetFor(summary.acc.now) : null;
  for (const m of text.matchAll(/\d+(?:,\d{3})*(?:\.\d+)?/g)) {
    const x = Number(m[0].replace(/,/g, ""));
    if (known.has(x)) continue;
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 8);
    if (TEST_SECONDS.has(x) && /^[- ]?seconds?\b/i.test(after)) continue;
    if (WINDOW_DAYS.has(x) && /^[- ]?days?\b/i.test(after)) continue;
    if (x === WINDOW_RUNS && /^[- ]?runs?\b/i.test(after)) continue;
    if (x === aim && /^ ?%/.test(after)) continue;
    if (!bad.includes(x)) bad.push(x);
  }
  return { ok: bad.length === 0, bad };
}

/* ── Practice buttons ──────────────────────────────────────────────── */

const at = (q) => `/practice/?${q}`;
/* One address for each id that needs nothing from the profile. */
const FIXED = {
  "drill-keys": at("drill=you-keys"),
  "drill-pairs": at("drill=you-pairs"),
  "slow-words": at("practice=slow"),
  letters: at("mode=letters"),
  adaptive: at("mode=adaptive"),
  "test-60": at("mode=time&duration=60"),
  "test-30": at("mode=time&duration=30"),
  "test-accuracy": at("mode=time&duration=60"),
  sprints: at("mode=time&duration=30"),
  punctuation: at("mode=words&punctuation=1"),
  quote: at("mode=quote"),
  stamina: at("endurance=1"),
};

/* The buttons for the ids a model named: { id, label, href }, in its
   order, at most three, each once, from the table above and the person's
   own data. An id that is not in PRACTICE_IDS, or has nothing to open (no
   next lesson, no lesson to review, no mix-ups), is dropped. */
export function practiceLinks(ids, profile, { now, layout, unit = "wpm" } = {}) {
  if (!Array.isArray(ids)) return [];
  const want = [...new Set(ids.filter((id) => typeof id === "string" && PRACTICE_IDS.includes(id)))].slice(0, 6);
  if (!want.length) return [];
  const g = gather(profile, { now, layout, unit });
  const keys = g.keyRows.slice(0, 3).map((r) => r.ch);
  const L = g.lessons;
  const out = [];
  for (const id of want) {
    let href = FIXED[id] || null;
    let w = null;
    if (id === "mix-ups") href = g.mixRows.length ? drillHref(g.mixRows.slice(0, 3).map((r) => r.id)) : null;
    else if (id === "next-lesson") { if (L.nextId != null) { href = at(`lesson=${L.nextId}`); w = planWords(id, { num: L.place.get(L.nextId) + 1 }); } }
    else if (id === "review") { if (L.dueIds.length) { href = at(`review=${L.dueIds[0]}`); w = planWords(id, { num: L.place.get(L.dueIds[0]) + 1 }); } }
    if (!href) continue;
    if (!w) {
      if (id === "drill-keys" && !keys.length) w = { label: "Drill your weakest keys" };
      else if (id === "adaptive" && !keys.length) w = { label: "Adaptive practice" };
      else w = planWords(id, { keys, count: 1, acc: id === "test-accuracy" ? targetFor(g.acc.now == null ? 0 : g.acc.now) : undefined });
    }
    out.push({ id, label: w.label, href });
    if (out.length >= 3) break;
  }
  return out;
}

/* ── A source's link ───────────────────────────────────────────────── */

/* A source is a link only if its address is a path on this site. */
export function localPath(url) {
  return typeof url === "string" && /^\/(?!\/)[^\s\\]*$/.test(url) ? url : null;
}

/* ── When the answer cannot be checked ─────────────────────────────── */

export const UNCHECKED = "The coach's answer could not be checked against your stats, so here is what your stats say.";

/* The device coach's own words for its strongest finding, { title, sub },
   or null when it has none. */
export function unverified(result) {
  const f = result && Array.isArray(result.findings) ? result.findings[0] : null;
  return f ? { title: f.title, sub: f.sub, go: f.go || null } : null;
}

/* ── The conversation ──────────────────────────────────────────────── */

/* The last TURNS turns that carry an answer, as { q, a } for the service.
   `a` is what the coach said: the opening and the steps' texts, one to a
   line, so the model can see its earlier answers and not repeat them. A
   turn whose answer was not shown is not sent back. */
export function lastTurns(turns) {
  if (!Array.isArray(turns)) return [];
  return turns
    .filter((t) => isObj(t) && typeof t.q === "string" && typeof t.a === "string" && t.a && !t.unchecked)
    .slice(-TURNS)
    .map((t) => ({ q: t.q.slice(0, MAX_QUESTION), a: t.a }));
}

/* ── The answer ────────────────────────────────────────────────────── */

/* The most steps an answer has. */
export const MAX_STEPS = 3;
const ONE_LINE = (x) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim() : "");
const CHALLENGE_ID = /^[a-z0-9][a-z0-9-]{0,40}$/i;

/* The paragraphs of a text: each line break starts one. Nothing else is
   done to it. No sentence is cut, so no character of the text is lost:
   the paragraphs, joined with line breaks, are the text with its line
   breaks and the spaces around them changed. */
export function answerLines(text) {
  return String(text == null ? "" : text).split(/\n+/).map((x) => x.trim()).filter(Boolean);
}

/* Steps as the page keeps them: at most three, one line each, none with no
   text, a practice id only from PRACTICE_IDS, a challenge id only of the
   shape an id has, and never both (the practice is kept). */
export function cleanSteps(v) {
  if (!Array.isArray(v)) return [];
  const out = [];
  for (const x of v) {
    if (out.length >= MAX_STEPS) break;
    if (!isObj(x)) continue;
    const text = ONE_LINE(x.text);
    if (!text) continue;
    const practice = typeof x.practice === "string" && PRACTICE_IDS.includes(x.practice) ? x.practice : "";
    const challenge = !practice && typeof x.challenge === "string" && CHALLENGE_ID.test(x.challenge) ? x.challenge : "";
    out.push({ text, practice, challenge });
  }
  return out;
}

/* What the coach said, as one text, a line to each part: the opening and
   the steps' texts. This is what goes back to the service as history, and
   what the number check reads. */
export const spoken = (opening, steps) => [ONE_LINE(opening), ...steps.map((x) => x.text)].filter(Boolean).join("\n");

/* A reply of the service as { opening, steps, practice, text }, or null
   when it holds no answer. The service and the site are deployed at
   different times, so both shapes are read:

     { opening, steps: [{ text, practice, challenge }] }   this release's
     { answer, practice: [ids] }                           a service from before: the
                                                           answer is the opening, and its
                                                           practice ids are buttons under it

   `practice` is the old shape's list, and is empty for the new one, whose
   buttons are in its steps. */
export function readReply(reply) {
  if (!isObj(reply)) return null;
  if (typeof reply.opening === "string" || Array.isArray(reply.steps)) {
    const opening = typeof reply.opening === "string" ? reply.opening.trim() : "";
    const steps = cleanSteps(reply.steps);
    const text = spoken(opening, steps);
    return text ? { opening, steps, practice: [], text } : null;
  }
  const answer = typeof reply.answer === "string" ? reply.answer.trim() : "";
  if (!answer) return null;
  const practice = Array.isArray(reply.practice) ? [...new Set(reply.practice.filter((id) => typeof id === "string" && PRACTICE_IDS.includes(id)))].slice(0, 3) : [];
  return { opening: answer, steps: [], practice, text: answer };
}

/* Two texts compared without case and punctuation. A button whose words
   are its step's words stands alone. */
const plain = (t) => String(t == null ? "" : t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export const sameWords = (a, b) => plain(a) !== "" && plain(a) === plain(b);

/* A challenge's button from the site's own list (/data/challenges.json):
   its name and the address its own page gives it. An id the list does not
   hold, or an old id's entry, gives null. */
export function challengeButton(id, challenges) {
  if (typeof id !== "string" || !Array.isArray(challenges)) return null;
  const c = challenges.find((x) => isObj(x) && !x.alias && x.id === id);
  return c && typeof c.name === "string" && c.name ? { label: c.name, href: challengeHref(c) } : null;
}

/* The words whose numbers an answer may say because it offers the
   challenge they belong to: the name and the blurb of each challenge a
   step carries, from the site's own list. A challenge the list does not
   hold gives nothing, so its figures stay unknown and the answer fails
   the check. */
export function challengeFigures(steps, challenges) {
  if (!Array.isArray(steps) || !Array.isArray(challenges)) return "";
  const out = [];
  for (const st of steps) {
    if (!isObj(st) || typeof st.challenge !== "string" || !st.challenge) continue;
    const c = challenges.find((x) => isObj(x) && !x.alias && x.id === st.challenge);
    if (c) out.push(String(c.name || ""), String(c.blurb || ""));
  }
  return out.join(" ");
}

/* A turn as the page draws it: { opening, steps, practice }. A turn kept
   in the tab before this release has only `a` and a `practice` list: `a`
   is its opening, and its buttons stand under it. */
export function turnParts(turn) {
  const t = isObj(turn) ? turn : {};
  const opening = typeof t.opening === "string" ? t.opening : typeof t.a === "string" ? t.a : "";
  return {
    opening,
    steps: cleanSteps(t.steps),
    practice: Array.isArray(t.practice) ? t.practice.filter((x) => typeof x === "string" && PRACTICE_IDS.includes(x)).slice(0, 3) : [],
  };
}

/* Turns read back from a tab's storage: only the fields a turn has. */
export function readTurns(text) {
  let v;
  try { v = JSON.parse(text); } catch { return []; }
  if (!Array.isArray(v)) return [];
  return v.filter((t) => isObj(t) && typeof t.q === "string").slice(-12).map((t) => {
    const turn = {
      q: t.q.slice(0, MAX_QUESTION),
      a: typeof t.a === "string" ? t.a : "",
      practice: Array.isArray(t.practice) ? t.practice.filter((x) => typeof x === "string" && PRACTICE_IDS.includes(x)).slice(0, 3) : [],
      sources: Array.isArray(t.sources) ? t.sources.filter((x) => isObj(x) && localPath(x.url)).slice(0, 3).map((x) => ({ url: x.url, title: String(x.title || ""), heading: String(x.heading || "") })) : [],
      unchecked: !!t.unchecked,
    };
    if (typeof t.opening === "string") turn.opening = t.opening;
    if (Array.isArray(t.steps)) turn.steps = cleanSteps(t.steps);
    return turn;
  });
}
