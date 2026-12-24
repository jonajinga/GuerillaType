/* A child's gains (plans/families.md, F6; the owner's yes of December 24,
   2026): how often each letter was hit and missed in a child's place, by
   the week, so that the family's page can name one letter that has become
   surer. This file is the whole of it: the counts, when they go, and what
   may be said of them.

   One line of localStorage, gt:key-weeks, outside every profile:

     { on, kids: { <child's id>: { <a week's Monday>: { b: [30, 4] } } } }

   [30, 4] is thirty presses where a b was wanted, four of them wrong.
   There is no text, no day, and no time of day in it.

   It belongs to the computer (room-move.js), so that a child's place may
   write it and the adult's page read it. It is in no profile, and so it
   is never synced, sent, or written in a backup, and no class or family
   summary holds it.

   Nothing is counted before an adult has opened their family's page here,
   where the switch is (begin). A week goes when the fourth after it
   begins, so no count is kept longer than four weeks; main.js looks on
   every page, and sweep deletes it. A child who has no place here any
   more has no counts either. */

import { readRoom } from "./room.js";

export const KEY_WEEKS = "gt:key-weeks";
export const WEEKS = 4;
/* As many presses as this, in both weeks, before a letter is compared. */
export const ENOUGH = 30;

const two = (n) => String(n).padStart(2, "0");
/* The Monday `back` weeks before the one `now` is in. */
export function monday(now = new Date(), back = 0) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) - back * 7);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
function read() {
  try { const r = JSON.parse(localStorage.getItem(KEY_WEEKS) || "null"); return isObj(r) ? { on: r.on === true, kids: isObj(r.kids) ? r.kids : {} } : null; } catch { return { on: false, kids: {} }; }
}
function write(r) { try { localStorage.setItem(KEY_WEEKS, JSON.stringify(r)); } catch { /* a browser that is full keeps no counts */ } }

/* What may still be kept: these four weeks, of the children who have a
   place here, and nothing at all while the switch is off. */
function kept(r, now) {
  const weeks = Array.from({ length: WEEKS }, (_, i) => monday(now, i)), ids = ((readRoom() || {}).kids || []).map((k) => k.id), kids = {};
  if (r.on) for (const id of ids) {
    const mine = Object.entries(isObj(r.kids[id]) ? r.kids[id] : {}).filter(([w]) => weeks.includes(w));
    if (mine.length) kids[id] = Object.fromEntries(mine);
  }
  return { on: r.on, kids };
}
/* Deletes what is too old, and hands back the rest; null where no adult
   has opened a family's page. */
export function sweep(now = new Date()) {
  const r = read(); if (!r) return null;
  const k = kept(r, now);
  if (JSON.stringify(k) !== localStorage.getItem(KEY_WEEKS)) write(k);
  return k;
}

/* The family's page is open: on, unless it was turned off before. */
export function begin() { if (!read()) write({ on: true, kids: {} }); return sweep(); }
/* Off deletes every count at once. */
export const setOn = (on) => write({ on: !!on, kids: {} });
export const forget = () => { try { localStorage.removeItem(KEY_WEEKS); } catch { /* nothing to forget */ } };
export function forgetChild(id) { const r = read(); if (r && r.kids[id]) { delete r.kids[id]; write(r); } }

const isLetter = (c) => typeof c === "string" && [...c].length === 1 && /^\p{L}$/u.test(c);
/* A run in a child's place: `counted` is what its key model counted since
   the last, { b: { n, errors } } (engine/adaptive.js, serializeForSave). */
export function count(id, counted, now = new Date()) {
  const r = sweep(now); if (!r || !r.on || !((readRoom() || {}).kids || []).some((k) => k.id === id)) return;
  const week = ((r.kids[id] ||= {})[monday(now)] ||= {});
  for (const [ch, d] of Object.entries(counted || {})) {
    const c = ch.toLowerCase(), n = Math.round(Number(d && d.n) || 0), bad = Math.round(Number(d && d.errors) || 0);
    if (!isLetter(c) || n <= 0) continue;
    const was = Array.isArray(week[c]) ? week[c] : [0, 0];
    week[c] = [was[0] + n, was[1] + Math.min(n, Math.max(0, bad))];
  }
  write(r);
}

/* How likely it is that so few of the misses would fall in this week if
   the letter were no surer than before: Fisher's exact test, one side. */
export function chance([n0, m0], [n1, m1]) {
  const lf = [0]; for (let i = 1; i <= n0 + n1; i++) lf.push(lf[i - 1] + Math.log(i));
  const c = (n, k) => lf[n] - lf[k] - lf[n - k], m = m0 + m1; let p = 0;
  for (let k = Math.max(0, m - n0); k <= m1; k++) p += Math.exp(c(n1, k) + c(n0, m - k) - c(n0 + n1, m));
  return Math.min(1, p);
}
/* The one letter that has become surer since last week, or null. The more
   letters are compared, the more sure each has to be, so that a week with
   no gain in it names one by luck at most once in twenty. A letter that
   has become less sure is never told of. */
export function gain(weeks, now = new Date()) {
  const was = (weeks || {})[monday(now, 1)] || {}, is = (weeks || {})[monday(now)] || {};
  const both = Object.keys(is).filter((c) => was[c] && was[c][0] >= ENOUGH && is[c][0] >= ENOUGH);
  const best = both.map((c) => [chance(was[c], is[c]) * both.length, c]).filter(([p, c]) => p < 0.05 && is[c][1] / is[c][0] < was[c][1] / was[c][0]).sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1))[0];
  return best ? best[1] : null;
}
const big = (c) => { const u = c.toLocaleUpperCase(); return [...u].length === 1 ? u : c; };
export const gainText = (c) => `The letter ${big(c)} is surer than last week.`;
