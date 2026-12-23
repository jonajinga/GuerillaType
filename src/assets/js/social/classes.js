/* Classes (release 75; plans/boards.md, "School features", S.1 A to
   S.7 A): a teacher's class, which pupils join with its code and no
   account. Shared, unchanged, by the account service (workers/api/src/
   social/classes.ts, which checks and keeps) and the site (the Classes
   pages, the work's card on Practice and stats/class-summary.js, which
   builds a pupil's summary). Pure: no DOM.

   What a pupil's browser sends is the summary, and nothing else (S.3 A,
   S.4 A):

     { v: 1, lessons, wpm, acc, mins, keys: [{ k, acc, wpm }], done }

     lessons  the lessons of the course passed, all told
     wpm      the average speed of the last RECENT_RUNS runs, or null
     acc      their average accuracy, in percent, or null
     mins     the minutes typed this week (Monday to today)
     keys     the five weakest keys, as a progress link has them
              (social/progress-link.js)
     done     the id of the class's work when this browser has done it,
              or null

   No run, no text, no keystrokes, no name, no time of day. checkSummary
   refuses anything else, as a progress link's checkSnapshot does.

   The work a teacher sets (S.5 A, and the owner's addition): one piece
   at a time, which is one of

     { kind: "stage", stage }        a stage of the course (1 to 28):
                                     done when every lesson in it is
                                     passed
     { kind: "test", mode, n }       a timed test of n seconds or a test
                                     of n words: done by one run of it
     { kind: "training" }            Learn's Training, the letters mode
                                     (release 24): done by one lesson
     { kind: "adaptive" }            the adaptive mode: done by one run

   A family (release 70) uses the same work and a smaller summary
   (FAMILY_FIELDS). */

import { STAGES, stageIds } from "../engine/course.js";
import { pieceName, pieceOf } from "./class-pieces.js";
import { MAX_WPM, WEAK_KEYS, isKeyChar } from "./progress-link.js";
import { wholeAccuracy } from "../util/number-look.js";

export const MAX_PUPILS = 40;     // in one class
export const MAX_CLASSES = 10;    // made by one account
/* A class is kept until its teacher closes it, or this many days after
   anyone last visited it (S.6 A). */
export const KEEP_DAYS = 365;
export const MAX_LESSONS = 1000;
export const MAX_MINS = 7 * 24 * 60;

/* The class code a teacher hands out: three letters and four digits,
   "QTR-4827", from letters and digits that cannot be mistaken for one
   another (no I, L or O; no 0 or 1). */
export const CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ";
export const CODE_DIGITS = "23456789";
export const CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ]{3}-[2-9]{4}$/;
/* The key a pupil's browser keeps, as a progress link's: 32 random
   bytes, base64url; the service keeps only its SHA-256. And a pupil's
   own id, which says which row the key is for. */
export const KEY_RE = /^[A-Za-z0-9_-]{43}$/;
export const PUPIL_RE = /^[A-Za-z0-9_-]{16}$/;
export const WORK_RE = /^[A-Za-z0-9_-]{16}$/;

/* A code as someone typed it, "qtr 4827" or "QTR4827", as the service
   keeps it, or null when it cannot be one. */
export function normalizeCode(s) {
  const t = String(s == null ? "" : s).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (t.length !== 7) return null;
  const c = `${t.slice(0, 3)}-${t.slice(3)}`;
  return CODE_RE.test(c) ? c : null;
}

/* A code typed with a mark no code holds (0 or 1, or I, L or O), so the
   page can say which mistake it is. */
export const miswritten = (s) => /[01ILO]/i.test(String(s == null ? "" : s));

export const TEST_SETUPS = { time: [15, 30, 60, 120], words: [10, 25, 50, 100] };
export const WORK_KINDS = ["piece", "stage", "test", "training", "adaptive"];

const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const sameFields = (o, want) => {
  const have = Object.keys(o).sort();
  const w = [...want].sort();
  return have.length === w.length && have.every((k, i) => k === w[i]);
};
const num = (x, lo, hi) => typeof x === "number" && Number.isFinite(x) && x >= lo && x <= hi;
const round1 = (x) => Math.round(x * 10) / 10;

/* A piece of work as the service keeps it, or null when it is not one. */
export function checkWork(w) {
  if (!isObj(w) || !WORK_KINDS.includes(w.kind)) return null;
  if (w.kind === "stage") {
    if (!sameFields(w, ["kind", "stage"]) || !Number.isInteger(w.stage) || w.stage < 1 || w.stage > STAGES.length) return null;
    return { kind: "stage", stage: w.stage };
  }
  if (w.kind === "piece") {
    if (!sameFields(w, ["kind", "piece"]) || !pieceOf(w.piece)) return null;
    return { kind: "piece", piece: w.piece };
  }
  if (w.kind === "test") {
    if (!sameFields(w, ["kind", "mode", "n"]) || !TEST_SETUPS[w.mode] || !TEST_SETUPS[w.mode].includes(w.n)) return null;
    return { kind: "test", mode: w.mode, n: w.n };
  }
  if (!sameFields(w, ["kind"])) return null;
  return { kind: w.kind };
}

/* The work's name, as the pupil's card and the teacher's row say it. */
export function workText(w) {
  if (!w) return "";
  if (w.kind === "stage") {
    const s = STAGES[w.stage - 1];
    return s ? s.label : "";
  }
  if (w.kind === "piece") return pieceOf(w.piece) ? `Keys: ${pieceName(pieceOf(w.piece))}` : "";
  if (w.kind === "test") return w.mode === "time" ? `A ${w.n}-second test` : `A ${w.n}-word test`;
  if (w.kind === "training") return "Training: letter practice";
  if (w.kind === "adaptive") return "Adaptive practice";
  return "";
}

/* The stage's lesson ids, in teaching order. */
export function stageLessons(stage) {
  return stageIds(STAGES[stage - 1]);
}

/* The lessons of a stage or of a piece, which is work done by passing
   each of them; null for any other kind. */
const lessonsOf = (w) => (w.kind === "stage" ? stageLessons(w.stage) : w.kind === "piece" ? pieceOf(w.piece).ids : null);

const passedSet = (profile) => new Set(Object.keys((profile && profile.lessonBests) || {}).filter((k) => /^\d+$/.test(k)).map(Number));
const runsSince = (profile, at) => ((profile && profile.sessions) || []).filter((s) => s && typeof s.at === "string" && (!at || s.at >= at));

/* Whether this profile has done the work, set at `at` (ISO). A stage or a
   piece is done when every lesson in it is passed, whenever; anything else by a
   run since the work was set. */
export function workDone(w, at, profile) {
  if (!w) return false;
  const ids = lessonsOf(w);
  if (ids) {
    const passed = passedSet(profile);
    return ids.length > 0 && ids.every((id) => passed.has(id));
  }
  const runs = runsSince(profile, at);
  if (w.kind === "test") {
    return runs.some((s) => s.mode === w.mode && (w.mode === "time" ? Number(s.duration) === w.n : s.len === `w:${w.n}`));
  }
  if (w.kind === "training") return runs.some((s) => s.mode === "letters");
  if (w.kind === "adaptive") return runs.some((s) => s.mode === "adaptive");
  return false;
}

/* Where Start it goes: the stage's or the piece's first lesson not yet passed, the
   test, Training or the adaptive mode, on Practice. */
export function workHref(w, profile) {
  if (!w) return "/practice/";
  const ids = lessonsOf(w);
  if (ids) {
    const passed = passedSet(profile);
    const next = ids.find((id) => !passed.has(id)) ?? ids[0];
    return `/practice/?lesson=${next}`;
  }
  if (w.kind === "test") return w.mode === "time" ? `/practice/?mode=time&duration=${w.n}` : `/practice/?mode=words&words=${w.n}`;
  if (w.kind === "training") return "/practice/?mode=letters";
  return "/practice/?mode=adaptive";
}
/* What to press next: the work while it is still to be done, and then the
   course's first lesson not passed yet. */
export function startHref(w, at, profile) {
  if (w && !workDone(w, at, profile)) return workHref(w, profile);
  const passed = passedSet(profile), ids = STAGES.flatMap(stageIds);
  return `/practice/?lesson=${ids.find((id) => !passed.has(id)) ?? ids[0]}`;
}

/* A summary's parts: a class's (S.4 A), and a family's (70.2 A). */
export const CLASS_FIELDS = ["acc", "done", "keys", "lessons", "mins", "v", "wpm"];
export const FAMILY_FIELDS = ["acc", "done", "mins", "v", "wpm"];
const KEY_FIELDS = ["acc", "k", "wpm"];

/* A summary as the service keeps it, rounded, or null when it is not
   one. Nothing is dropped quietly: a part it does not know is a refusal. */
export function checkSummary(s, fields = CLASS_FIELDS) {
  if (!isObj(s) || !sameFields(s, fields) || s.v !== 1) return null;
  const out = { v: 1 };
  if (!(s.wpm === null || num(s.wpm, 0, MAX_WPM)) || !(s.acc === null || num(s.acc, 0, 100))) return null;
  if ((s.wpm === null) !== (s.acc === null)) return null;
  out.wpm = s.wpm === null ? null : round1(s.wpm);
  out.acc = s.acc === null ? null : round1(s.acc);
  if (!Number.isInteger(s.mins) || s.mins < 0 || s.mins > MAX_MINS) return null;
  out.mins = s.mins;
  if (!(s.done === null || (typeof s.done === "string" && WORK_RE.test(s.done)))) return null;
  out.done = s.done;
  if (fields.includes("lessons")) {
    if (!Number.isInteger(s.lessons) || s.lessons < 0 || s.lessons > MAX_LESSONS) return null;
    out.lessons = s.lessons;
  }
  if (fields.includes("keys")) {
    if (!Array.isArray(s.keys) || s.keys.length > WEAK_KEYS) return null;
    const seen = new Set();
    out.keys = [];
    for (const k of s.keys) {
      if (!isObj(k) || !sameFields(k, KEY_FIELDS) || !isKeyChar(k.k) || seen.has(k.k)) return null;
      if (!num(k.acc, 0, 100) || !(k.wpm === null || num(k.wpm, 0, MAX_WPM))) return null;
      seen.add(k.k);
      out.keys.push({ k: k.k, acc: Math.round(k.acc), wpm: k.wpm === null ? null : round1(k.wpm) });
    }
  }
  return out;
}

/* "1 lesson", "12 lessons"; "Under a minute", "12 min". */
export const lessonsText = (n) => `${n} ${n === 1 ? "lesson" : "lessons"}`;
export function minsText(m) {
  const n = Math.max(0, Math.round(Number(m) || 0));
  if (!n) return "None this week";
  return `${n} min this week`;
}

/* Whether a pupil's last summary says the work set now is done. */
export const didWork = (p, work) => !!(work && p && p.summary && p.summary.done === work.id);
/* The teacher's list: with work set, those who have not done it first,
   and then by name. */
export const byWork = (pupils, work) => [...pupils].sort((a, b) =>
  (didWork(a, work) - didWork(b, work)) || String(a.name).localeCompare(String(b.name), "en"));

/* "Done by 3 of 12", the words for a screen reader. */
export const doneText = (done, of) => `Done by ${done} of ${of}`;
/* "Done by 3/12", what is drawn (owner, December 9, 2026). */
export const doneShort = (done, of) => `Done by ${done}/${of}`;
/* "12 pupils", "1 pupil". */
export const pupilsText = (n) => `${n} ${n === 1 ? "pupil" : "pupils"}`;
/* A pupil's row on the teacher's page: "12 lessons, 25 min this week",
   and "31 wpm, 94%". `sp(wpm)` writes a speed in the reader's unit. */
export function pupilLines(s, sp) {
  if (!s) return { sub: "Nothing sent yet", value: "" };
  return {
    sub: `${lessonsText(s.lessons)}, ${s.mins ? minsText(s.mins) : "none this week"}`,
    value: s.wpm == null ? "No runs yet" : `${sp(s.wpm)}, ${wholeAccuracy(s.acc)}%`,
  };
}

/* What the pages say. */
export const WORDS = {
  notReady: "Classes are not ready yet. Try again later.",
  offline: "The service could not be reached. Check the connection and try again.",
  noClass: "No class has that code. Check it with your teacher.",
  notACode: "A class code is three letters and four numbers, such as QTR-4827.",
  miswritten: "A code never has a 0, a 1, an I, an L, or an O. Look at it again.",
  gone: "This class was closed, or you were taken out of it.",
  sees: "Your teacher will see your lessons passed, your speed and accuracy, your minutes this week and your five weakest keys. Nothing you type, and nobody else in the class.",
};
