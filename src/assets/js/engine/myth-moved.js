/* The parts of a myth, moved into the whole myth (release 392; the
   owner, December 10, 2026: "I don't want myths broken into parts, one
   myth one entry").

   Until release 392 a long myth was cut into parts, each typed and read
   as its own entry ("Perseus and Medusa, part 1 of 2", id
   perseus-and-medusa-1). Each myth is whole now. /data/myth-moved.json
   (scripts/make-myth-moved.mjs) lists every old part as
   [whole id, start, length, paragraph]: where the part begins in the
   whole myth as it is typed, its own length typed the same way, and the
   reader's paragraph it begins at.

   What uses this:
     - the practice page and the reader, when an address names an old
       part: the whole myth, at the part's place (wholeAt, below);
     - the myths list, the practice page and the reader, before they read
       this profile's marks: moveMythParts() moves what was kept against
       a part to the whole myth, quietly, once per load.

   What moves:
     - a place saved in a part (profile.resume["myth:<part>"], saved
       with `len` the part's length) becomes a place in the whole, at
       start + offset; the newest place wins;
     - typed marks (profile.corpusProgress.myth): the whole is marked
       typed when every part of it was, with the parts' mean speed and
       accuracy and the newest date; otherwise the place after the part
       typed last is kept as where to go on, unless a newer place is
       kept;
     - the reader's place and read marks (profile.reading["myth:<part>"]):
       the place moves to the part's paragraph plus its own; the whole is
       marked read when every part was.
   Each part's own entry goes, with the reset note its eraser leaves, so
   a sync does not bring it back as a mark of its own; a device still on
   an older page that writes one again is moved on its next load.

   Two whole myths kept their first part's id (a long title, so the
   part's number fell off it). A place in one is told apart by its
   `len`; a typed mark by `v`, since the whole myth carries `changed`
   (engine/stale-marks.js); a read mark there is read as the whole's. */

import { getActive, updateActive } from "../profiles.js";

/* The date the myths became whole, which the two myths that kept their
   first part's id carry as `changed` (scripts/import-myths.mjs). */
export const WHOLE_ON = "2026-12-10";

let pending = null;

/* { moved: { part id: [whole, start, len, para] }, wholes: { whole id:
   { len, parts: [part ids in order] } } }, or null when the list cannot
   be read (then nothing is moved, and an old address says it found no
   myth). */
export function mythMoves() {
  if (!pending) {
    pending = fetch("/data/myth-moved.json", { cache: "default" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && d.moved ? shape(d.moved) : null))
      .catch(() => null)
      .then((x) => { if (!x) pending = null; return x; });
  }
  return pending;
}

export function shape(moved) {
  const wholes = {};
  for (const [id, m] of Object.entries(moved)) {
    if (!Array.isArray(m) || typeof m[0] !== "string") continue;
    const w = wholes[m[0]] || (wholes[m[0]] = { len: 0, parts: [] });
    w.parts.push(id);
    w.len = Math.max(w.len, Number(m[1]) + Number(m[2]));
  }
  for (const w of Object.values(wholes)) w.parts.sort((a, b) => moved[a][1] - moved[b][1]);
  return { moved, wholes };
}

/* Where an old part's address lands: { id, at, para } in the whole
   myth, or null for an id that was never a part. */
export async function wholeAt(id) {
  const m = await mythMoves();
  const e = m && m.moved[id];
  return e ? { id: e[0], at: Number(e[1]) || 0, para: Number(e[3]) || 0 } : null;
}

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const later = (a, b) => (String(a || "") > String(b || "") ? a : b);

/* A place saved in a part, not yet moved: one with an offset, saved
   against the part's own length (a place in a whole myth that kept its
   first part's id has the whole's). */
const isPartSpot = (r, e) => !!r && typeof r.at === "string" && Number(r.offset) > 0 && Number(r.len) === Number(e[2]);

/* Is anything in this profile kept against an old part? */
export function holdsParts(p, maps) {
  if (!p || !maps) return false;
  const { moved } = maps;
  const typed = obj(p.corpusProgress && p.corpusProgress.myth);
  for (const id of Object.keys(typed)) if (moved[id] && (moved[id][0] !== id || !typed[id].v)) return true;
  for (const [k, r] of Object.entries(obj(p.resume))) {
    if (!k.startsWith("myth:")) continue;
    const e = moved[k.slice(5)];
    if (e && isPartSpot(r, e)) return true;
  }
  for (const k of Object.keys(obj(p.reading))) {
    if (!k.startsWith("myth:")) continue;
    const e = moved[k.slice(5)];
    if (e && e[0] !== k.slice(5)) return true;
  }
  return false;
}

/* Move one profile's parts into their whole myths, in place. Pure but
   for the clock, so scripts/check-myth-moved.mjs runs it in node.
   Returns how many part entries moved. */
export function moveParts(q, maps, now = new Date().toISOString()) {
  const { moved, wholes } = maps;
  let n = 0;
  q.resets = { ...obj(q.resets) };
  const note = (path) => { if (!q.resets[path] || q.resets[path] < now) q.resets[path] = now; };
  const resume = { ...obj(q.resume) };
  /* The newest place offered for each whole myth. */
  const places = new Map();
  const offer = (whole, c) => { const b = places.get(whole); if (!b || c.at > b.at) places.set(whole, c); };

  /* Places saved in a part: cleared there as a place is cleared (offset
     0, so a sync keeps it cleared), and offered to the whole. */
  for (const [k, r] of Object.entries(obj(q.resume))) {
    if (!k.startsWith("myth:")) continue;
    const e = moved[k.slice(5)];
    if (!e || !isPartSpot(r, e)) continue;
    resume[k] = { at: now, offset: 0, len: Number(r.len) };
    offer(e[0], { at: r.at, offset: Number(e[1]) + Number(r.offset), len: wholes[e[0]].len });
    n++;
  }

  /* Typed marks. */
  const typed = q.corpusProgress && q.corpusProgress.myth && typeof q.corpusProgress.myth === "object" ? q.corpusProgress.myth : null;
  if (typed) {
    const byWhole = new Map();
    for (const id of Object.keys(typed)) {
      const e = moved[id];
      if (!e) continue;
      if (e[0] === id && typed[id] && typed[id].v) continue; // the whole myth's own mark
      if (!byWhole.has(e[0])) byWhole.set(e[0], []);
      byWhole.get(e[0]).push([id, typed[id]]);
    }
    for (const [whole, marks] of byWhole) {
      const w = wholes[whole];
      const all = w.parts.every((pid) => marks.some(([id]) => id === pid));
      const at = marks.reduce((a, [, m]) => later(a, m && m.at), "");
      if (all) {
        const mean = (f) => Math.round((marks.reduce((t, [, m]) => t + (Number(m && m[f]) || 0), 0) / marks.length) * 100) / 100;
        const cur = typed[whole] && moved[whole] ? null : typed[whole];
        if (!cur || !cur.at || cur.at < at) typed[whole] = { wpm: mean("wpm"), acc: mean("acc"), at, ...(moved[whole] ? { v: WHOLE_ON } : {}) };
      } else {
        /* Where to go on: after the part typed last. */
        let last = null;
        for (const [id, m] of marks) if (m && typeof m.at === "string" && (!last || m.at > last[1].at)) last = [id, m];
        if (last) {
          const e = moved[last[0]];
          const off = Number(e[1]) + Number(e[2]) + 1;
          if (off < w.len) offer(whole, { at: last[1].at, offset: off, len: w.len });
        }
      }
      for (const [id] of marks) {
        if (id === whole) { if (!all) delete typed[id]; }
        else { delete typed[id]; note(`corpus:myth:${id}`); }
        n++;
      }
    }
  }

  /* A whole myth's own newer place stands. */
  for (const [whole, c] of places) {
    const key = `myth:${whole}`;
    const cur = obj(resume[key]);
    const own = Number(cur.len) === wholes[whole].len && typeof cur.at === "string";
    if (!own || c.at > cur.at) resume[key] = c;
  }

  /* The reader's place and read marks. */
  const reading = { ...obj(q.reading) };
  const byWhole = new Map();
  for (const [k, r] of Object.entries(obj(q.reading))) {
    if (!k.startsWith("myth:")) continue;
    const id = k.slice(5), e = moved[id];
    if (!e || e[0] === id) continue;
    if (!byWhole.has(e[0])) byWhole.set(e[0], []);
    byWhole.get(e[0]).push([id, obj(r)]);
    delete reading[k];
    note(`read:myth:${id}`);
    n++;
  }
  for (const [whole, recs] of byWhole) {
    const key = `myth:${whole}`;
    const cur = obj(reading[key]);
    const w = wholes[whole];
    /* A part that kept its id holds the whole's first paragraphs. */
    const first = moved[whole] ? [[whole, cur]] : [];
    const every = [...first, ...recs];
    const all = w.parts.every((pid) => every.some(([id, r]) => id === pid && r.done));
    let place = null;
    for (const [id, r] of recs) {
      if (typeof r.at !== "string" || !Number.isInteger(r.para)) continue;
      if (!place || r.at > place.at) place = { at: r.at, para: moved[id][3] + r.para };
    }
    const next = { ...cur };
    if (place && (!cur.at || place.at > cur.at)) { next.at = place.at; next.para = place.para; }
    if (all && !next.done) next.done = every.reduce((a, [, r]) => later(a, r.done), "");
    if (!next.at) next.at = every.reduce((a, [, r]) => later(a, r.at), "") || now;
    reading[key] = next;
  }

  if (n) {
    if (Object.keys(resume).length) q.resume = resume; else delete q.resume;
    if (Object.keys(reading).length) q.reading = reading; else delete q.reading;
  }
  if (!Object.keys(q.resets).length) delete q.resets;
  return n;
}

/* Move this profile's parts, once per load. Resolves when done (at
   once when there is nothing to move). */
let ran = null;
export function moveMythParts() {
  if (!ran) {
    ran = (async () => {
      const p = getActive();
      if (!p || !hasMyth(p)) return 0;
      const maps = await mythMoves();
      if (!maps || !holdsParts(getActive(), maps)) return 0;
      let n = 0;
      updateActive((q) => { n = moveParts(q, maps); return q; });
      return n;
    })().catch(() => 0);
  }
  return ran;
}

/* Anything kept against a myth at all? Read without the list. */
function hasMyth(p) {
  if (Object.keys(obj(p.corpusProgress && p.corpusProgress.myth)).length) return true;
  return [obj(p.resume), obj(p.reading)].some((m) => Object.keys(m).some((k) => k.startsWith("myth:")));
}
