/* The front page a person has (src/_data/frontPage.js; plans/home-page.md,
   section 5), worked out from the open profile and kept in tt:front, the
   small copy the script in the head reads before the first paint
   (partials/front/head.njk):

     { v: 1, p, f, r, n, b }
     p  the open profile, as tt:active-profile holds it
     f  "test", "today", or "welcome": the setting, where one was made,
        else the test for a person with a finished run and the welcome for
        one with none
     r  what the quiet test's one line names, or null: { k: "lesson" or
        "book", h: its address, t: its title }
     n  what r was worked out from, so nothing is fetched while that is
        unchanged; gone when a page was left before this ran
     b  the build it was worked out in: a new one may rename a lesson

   partials/front/keep.njk asks for this file, when there is something to do
   and never before a key is answered. It is in the site only with the
   switch on. */
import { getActive, getActiveId, hasStoredProfiles } from "../profiles.js";

const KEY = "tt:front";
const CHOICES = ["test", "today", "welcome"];
const V = window.__cssVersion ? `?v=${window.__cssVersion}` : "";
const obj = (v) => (v && typeof v === "object" ? v : {});
const stamp = (t) => (typeof t === "number" ? t : Date.parse(t && t.at) || 0);

/* A finished run. A person who keeps no results has none to count, and has
   been here long enough to have found that setting. */
export const hasRun = (p) => obj(p).sessions?.length > 0 || Number(obj(p && p.lifetime).sessions) > 0 || obj(p && p.preferences).saveResults === false;
export const frontWithout = (p) => (hasRun(p) ? "test" : "welcome");
export const frontOf = (p) => { const f = obj(p && p.preferences).frontPage; return CHOICES.includes(f) ? f : frontWithout(p); };

/* The lessons passed, as nav.js counts them for Next lesson, and when the
   last lesson was typed, passed or not. */
function lessonsOf(p) {
  const passed = Object.entries(obj(p.lessonBests)).filter(([id]) => /^\d+$/.test(id));
  let at = 0;
  for (const [, best] of passed) at = Math.max(at, stamp(best));
  for (const r of Array.isArray(p.lessonResults) ? p.lessonResults : []) if (r && /^\d+$/.test(String(r.lessonId))) at = Math.max(at, stamp(r));
  return { passed: new Set(passed.map(([id]) => Number(id))), at };
}
function booksAt(p) {
  let at = 0, n = 0;
  for (const bp of Object.values(obj(p.bookProgress))) for (const t of Object.values(obj(bp && bp.typed))) { n++; at = Math.max(at, stamp(t)); }
  return { at, n };
}
/* All that the line depends on, in a few letters. */
function noteOf(p) {
  const l = lessonsOf(p), b = booksAt(p);
  return `${l.passed.size}:${l.at}:${b.n}:${b.at}`;
}

async function json(url) {
  const res = await fetch(url + V);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
/* The first lesson of the course not yet passed, for a person who has
   passed one, as the menus have it (nav.js). */
async function nextLesson({ passed }) {
  if (!passed.size) return null;
  const id = (await json("/data/course-order.json")).find((x) => !passed.has(Number(x)));
  if (id == null) return null;
  const lesson = await json(`/data/lessons/${id}.json`);
  return lesson.title ? { k: "lesson", h: `/practice/?lesson=${id}`, t: lesson.title } : null;
}
/* The library's book typed in last and not typed to its end, by the rule
   of the Library's own Continue (pages/library-continue.js). */
async function openBook(p) {
  if (!booksAt(p).n) return null;
  const { inProgress } = await import("../pages/library-shelves.js");
  const books = (await json("/data/library-list.json")).books || [];
  const first = inProgress(p, books)[0];
  if (!first) return null;
  const [slug, title] = books[first.i];
  return { k: "book", h: `/library/${encodeURIComponent(slug)}/`, t: title, at: first.at };
}
async function resumeOf(p) {
  const l = lessonsOf(p), b = await openBook(p);
  const book = b && { k: b.k, h: b.h, t: b.t };
  if (b && b.at > l.at) return book;
  return (await nextLesson(l)) || book;
}

const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };
function write(m) {
  try { const json = JSON.stringify(m); if (localStorage.getItem(KEY) !== json) localStorage.setItem(KEY, json); } catch { /* the head finds the run itself */ }
}

/* The copy, true again. A visit that has stored nothing stores nothing
   here. The page being read is never changed for another: only the mark's
   address follows, and the next page opened reads the rest. */
let turn = 0;
export async function keep() {
  if (!hasStoredProfiles()) return;
  const p = getActive(), id = JSON.stringify(getActiveId()), n = noteOf(p), b = window.__cssVersion || "", was = read(), mine = ++turn;
  const same = !!was && was.p === id && was.n === n && was.b === b;
  const m = { v: 1, p: id, f: frontOf(p), r: same ? was.r : null };
  if (same) Object.assign(m, { n, b });
  write(m);
  if (window.__gtMark) window.__gtMark(m.f);
  setting(p);
  if (same) return;
  /* A list that did not come leaves no line, and the next page tries again. */
  let r;
  try { r = await resumeOf(p); } catch { return; }
  const now = read();
  if (mine === turn && now && now.p === id) write({ ...now, r, n, b });
}

/* The setting's row on Settings (settings-boot.js saves it and shows a
   choice that was made). Until one is made it shows the page this person
   has, which is also what Reset goes back to. */
export function setting(profile) {
  const el = document.getElementById("pref-frontPage");
  if (!el) return;
  const p = profile || getActive(), dflt = frontWithout(p);
  for (const o of el.options) o.defaultSelected = o.value === dflt;
  el.value = frontOf(p);
}
