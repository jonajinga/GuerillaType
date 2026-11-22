/* The home page's three doors (src/_includes/partials/practice/shell/
   home-doors.njk; plans/apple-sitewide.md, phase 2): the book last
   typed, today's quote and the next lesson not passed, each one press.

   The build writes what is true for a visitor with nothing stored. This
   fills each door from what this browser already keeps: the active
   profile (read straight from storage, as nav.js reads it, so a visit
   that has saved nothing creates nothing), the month's picks
   (/data/daily/<MM>.json, as /today/ reads them) and the course's order
   (/data/course-order.json, as the menus' Next lesson reads it).
   Nothing is stored. Every door keeps the room it had in the first
   paint, so filling one moves nothing; the work waits until the page is
   idle, so it never competes with the test's first paint or its keys. */

import { bookPlace, typedShare } from "../engine/resume-spot.js";
import { bookStructureSig, pageOf } from "../engine/book-structure.js";
import { pickOf, monthFile } from "../today.js";

const root = document.getElementById("home-doors");

function storedProfile() {
  try {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "null");
    if (!Array.isArray(ps) || !ps.length) return null;
    let id = null;
    try { id = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
    return ps.find((x) => x && x.id === id) || ps.find((x) => x && typeof x === "object") || null;
  } catch { return null; }
}

const getJson = async (url) => {
  const res = await fetch(url, { headers: { accept: "application/json" }, cache: "default" });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
};

const num = (n) => Number(n).toLocaleString("en-US");

function setText(el, text) {
  if (el && el.textContent !== text) el.textContent = text;
}

/* ── Continue your book ──────────────────────────────────────────── */
/* A text of the library read by chapter (a book, a story, a speech, a
   play): its slug is plain, and its outline is /data/books/<slug>/.
   Wikipedia, your own texts, songs and the like carry a prefix ("wiki:",
   "custom:") and are left out. */
const PLAIN = /^[a-z0-9][a-z0-9-]*$/;
const KIND_WORD = { story: "story", speech: "speech", play: "play" };

/* The library's texts this profile has typed in, newest first, by the
   time of the last typed mark or the last spot left part way. */
function textsByRecent(p) {
  const at = new Map();
  const note = (slug, t) => { if (PLAIN.test(slug) && typeof t === "string" && t > (at.get(slug) || "")) at.set(slug, t); };
  for (const [slug, bp] of Object.entries((p.bookProgress && typeof p.bookProgress === "object") ? p.bookProgress : {})) {
    for (const r of Object.values((bp && bp.typed) || {})) note(slug, r && r.at);
  }
  for (const [k, r] of Object.entries((p.resume && typeof p.resume === "object") ? p.resume : {})) {
    const m = /^b:([^:]+):\d+:/.exec(k);
    if (m && r && Number(r.offset) > 0) note(m[1], r.at);
  }
  return [...at.entries()].sort((a, b) => (a[1] < b[1] ? 1 : -1)).map(([slug]) => slug);
}

/* Where to go on from, from the outline alone, as the book's page does
   it (reader/doc.js, placeInChapter): the paragraph after the last one
   typed, or the page a spot was left on. A spot is filed under its page
   ("p<n>"); the practice page finds the very character from it. A spot
   under a paragraph typed alone is sent to the page that holds it. */
function placeIn(index, place) {
  const chs = index.chapters;
  if (!place || !chs[place.ch]) return null;
  const c = chs[place.ch];
  const starts = Array.isArray(c.pages) && c.pages.length ? c.pages : [0];
  if (place.kind === "after") {
    const i = place.para + 1;
    if (i >= c.n) return chs[place.ch + 1] ? { ch: place.ch + 1, page: 0 } : null;
    return { ch: place.ch, page: pageOf(starts, i) };
  }
  const m = /^p(\d+)$/.exec(place.key || "");
  const n = m ? Number(m[1]) : 0;
  return { ch: place.ch, page: n < starts.length ? n : pageOf(starts, Math.min(n, c.n - 1)) };
}

async function fillBook(p) {
  const door = document.getElementById("door-book");
  if (!door || !p) return;
  for (const slug of textsByRecent(p).slice(0, 4)) {
    let index;
    try { index = await getJson(`/data/books/${encodeURIComponent(slug)}/index.json`); } catch { continue; }
    if (!index || !Array.isArray(index.chapters) || !index.chapters.length) continue;
    const chapters = index.chapters;
    const sig = bookStructureSig(chapters.map((c) => ({ title: c.title, paragraphs: { length: Number(c.n) || 0 } })));
    const share = typedShare(p, slug, chapters.map((c) => Number(c.n) || 0), sig);
    /* A text typed to its end has nothing to continue. */
    if (share.total && share.done >= share.total) continue;
    const at = placeIn(index, bookPlace(p, slug, sig));
    if (!at) continue;
    const word = KIND_WORD[index.kind] || "book";
    door.href = `/practice/?book=${encodeURIComponent(slug)}&ch=${at.ch}&page=${at.page}`;
    setText(door.querySelector("[data-door-label]"), `Continue your ${word}`);
    const title = door.querySelector("[data-door-title]");
    setText(title, String(index.title || ""));
    title.setAttribute("data-calm-content", "");
    const pages = Math.max(1, (chapters[at.ch].pages || [0]).length);
    const where = chapters.length > 1
      ? `Chapter ${num(at.ch + 1)} of ${num(chapters.length)}, page ${num(at.page + 1)}`
      : `Page ${num(at.page + 1)} of ${num(pages)}`;
    setText(door.querySelector("[data-door-line]"), `${where}, ${share.pct}% typed`);
    const bar = door.querySelector("[data-door-bar]");
    if (bar) {
      bar.style.setProperty("--door-share", String(share.pct / 100));
      bar.hidden = false;
    }
    door.dataset.slug = slug;
    return;
  }
}

/* ── Today's quote ───────────────────────────────────────────────── */
async function fillQuote() {
  const door = document.getElementById("door-quote");
  if (!door) return;
  try {
    const now = new Date();
    const t = pickOf(await getJson(monthFile(now)), now);
    const q = t && t.passage;
    if (!q || !q.id) return;
    door.href = `/practice/?mode=quote&qid=${encodeURIComponent(q.id)}`;
    setText(door.querySelector("[data-door-title]"), q.author || q.from || "");
    setText(door.querySelector("[data-door-line]"), `${num(q.words)} word${q.words === 1 ? "" : "s"}`);
    door.dataset.qid = q.id;
  } catch { /* the door keeps Today */ }
}

/* ── Next lesson ─────────────────────────────────────────────────── */
/* The first lesson not passed, in teaching order (engine/course.js), as
   the menus' Next lesson finds it (nav.js). With none passed the build's
   first lesson stands; with every one passed the door goes. */
async function fillLesson(p) {
  const door = document.getElementById("door-lesson");
  if (!door) return;
  const bests = (p && p.lessonBests && typeof p.lessonBests === "object") ? p.lessonBests : {};
  const passed = new Set(Object.keys(bests).filter((k) => /^\d+$/.test(k) && bests[k]).map(Number));
  if (!passed.size) return;
  try {
    const order = await getJson("/data/course-order.json");
    if (!Array.isArray(order) || !order.length) return;
    const next = order.find((id) => !passed.has(Number(id)));
    if (next == null) { door.hidden = true; return; }
    const l = await getJson(`/data/lessons/${encodeURIComponent(next)}.json`);
    door.href = `/practice/?lesson=${encodeURIComponent(next)}`;
    setText(door.querySelector("[data-door-title]"), String((l && l.title) || `Lesson ${next}`));
    const n = (l && l.n) || order.indexOf(next) + 1;
    setText(door.querySelector("[data-door-line]"), `Lesson ${num(n)} of ${num(order.length)}`);
  } catch { /* the door keeps the first lesson */ }
}

function fill() {
  const p = storedProfile();
  return Promise.all([fillBook(p), fillQuote(), fillLesson(p)]).then(() => { root.dataset.ready = ""; });
}

if (root) {
  const whenIdle = (fn) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 300));
  whenIdle(() => { fill().catch(() => {}); });
}
