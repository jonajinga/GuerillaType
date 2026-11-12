/* Recommended for you, on /library/ (src/library.njk; the owner's
   request of 9 November 2026). The HTML offers six short, well-known
   books, true for anyone. Once this browser's profile has typed part of
   a book, or read one to its end in the reader, this puts in their
   place the books most like those: each book's similar books
   (scripts/lib/similar.mjs, /data/library-similar.json, the same file
   for everyone) scored by how high they stand on the lists of the books
   typed and read, the most recent counting most, and leaving out any
   book already started or read. The profile is read here and nothing
   about it is sent: the one request is for that shared file. */

import { getActive } from "../profiles.js";
import { readIds } from "../engine/reading.js";
import { typeTime, DEFAULT_WPM } from "../util/time-text.js";
import { fillTimes } from "../util/time-fill.js";

export const SHOWN = 6;
const SEEDS = 8;

const esc = (s) => String(s == null ? "" : s).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;" }[c]));
const stamp = (t) => (typeof t === "number" ? t : Date.parse(t && t.at) || 0);

/* The books this profile has typed or read, newest first, as
   { i (position in the list), how: "typed" | "read", n (paragraphs
   typed), at }. */
export function seedsOf(profile, at) {
  const p = profile || {};
  const out = new Map();
  for (const [slug, bp] of Object.entries(p.bookProgress || {})) {
    if (!at.has(slug) || !bp || !bp.typed) continue;
    const marks = Object.values(bp.typed);
    if (!marks.length) continue;
    out.set(slug, { i: at.get(slug), how: "typed", n: marks.length, at: marks.reduce((m, t) => Math.max(m, stamp(t)), 0) });
  }
  for (const slug of readIds(p, "book")) {
    if (!at.has(slug) || out.has(slug)) continue;
    out.set(slug, { i: at.get(slug), how: "read", at: 0 });
  }
  return [...out.values()].sort((a, b) => b.at - a.at).slice(0, SEEDS);
}

/* The picks: [{ i, from (the seed's position) }], best first. */
export function pick(seeds, similar, skip) {
  const score = new Map();
  seeds.forEach((s, k) => {
    const w = 1 / (1 + 0.3 * k);
    (similar[s.i] || []).forEach((j, rank) => {
      if (skip.has(j)) return;
      const add = w * (1 - rank / 8);
      const cur = score.get(j) || { pts: 0, from: s.i, best: 0 };
      cur.pts += add;
      if (add > cur.best) { cur.best = add; cur.from = s.i; }
      score.set(j, cur);
    });
  });
  return [...score.entries()].sort((a, b) => (b[1].pts - a[1].pts) || (a[0] - b[0])).slice(0, SHOWN).map(([i, v]) => ({ i, from: v.from }));
}

export async function mountRecommended(section, list) {
  const books = (list && list.books) || [];
  const at = new Map(books.map((b, i) => [b[0], i]));
  const profile = getActive() || {};
  const seeds = seedsOf(profile, at);
  if (!seeds.length) return;
  let similar;
  try {
    const r = await fetch(`/data/library-similar.json?v=${encodeURIComponent(window.__cssVersion || "")}`);
    if (!r.ok) throw new Error(String(r.status));
    similar = await r.json();
  } catch (e) {
    /* The starting books stay, which are true for anyone. */
    console.warn("[library] similar", e);
    return;
  }
  /* Every book started or read is left out, not only the seeds. */
  const skip = new Set();
  for (const [slug, bp] of Object.entries(profile.bookProgress || {})) if (at.has(slug) && bp && bp.typed && Object.keys(bp.typed).length) skip.add(at.get(slug));
  for (const slug of readIds(profile, "book")) if (at.has(slug)) skip.add(at.get(slug));
  const picks = pick(seeds, similar, skip);
  if (!picks.length) return;
  /* How the person knows the book a pick came from: typed to its end,
     started, or read in the reader. */
  const how = new Map(seeds.map((s) => [s.i, s.how === "read" ? "read" : s.n >= (Number(books[s.i][6]) || Infinity) ? "typed" : "started"]));
  const ul = section.querySelector(".rec__list");
  ul.innerHTML = picks.map(({ i, from }) => {
    const [slug, title, author, , , chars] = books[i];
    const src = books[from];
    const why = src ? `Like ${src[1]}, which you ${how.get(from)}` : "";
    return `<li class="rec__item" data-id="${esc(slug)}"><a class="rec__link" href="/library/${encodeURIComponent(slug)}/">${esc(title)}</a><span class="rec__line">${esc(author)} · <span class="time-est__type" data-time-type data-time-chars="${Number(chars) || 0}">${typeTime(chars, DEFAULT_WPM)}</span></span>${why ? `<span class="rec__why">${esc(why)}</span>` : ""}</li>`;
  }).join("");
  section.querySelector(".rec__title").textContent = "Recommended for you";
  section.querySelector(".rec__sub").textContent = "Books like the ones you have typed and read, picked in your browser. Nothing about them leaves this device.";
  section.dataset.personal = "true";
  fillTimes(ul);
}
