/* The keys of progress links (release 73, pages/progress-link-page.js),
   kept in this browser and, since release 249, in the account (the
   owner, November 30, 2026: "sync all three"), as the keys that delete
   short links are (sync/keep.js). A link made on the laptop can then be
   updated or withdrawn from the phone.

   One value, localStorage "tt:progress-links":

     links  { <profile id>: { code, token, expires, at } }  the profile's
            one link, with when it was made or last updated
     gone   { <profile id>: { code, at } }  a link withdrawn here, kept as
            the record of it until the link would have ended, so another
            device does not bring its key back

   A link belongs to a profile, so only the links of profiles in the
   account signed in go to it, and only those come back. Per profile the
   later record wins: a link made, updated or withdrawn on any device.

   The progress link service itself still holds no account (release 73):
   the key goes only into the account's own copy of its things, which the
   service never reads. No network code here: the page and sync/keep.js
   both use it. */

import { CODE_RE, TOKEN_RE, LIFETIME_DAYS } from "./progress-link.js";

export const STORE_KEY = "tt:progress-links";
const DAY_MS = 86400000;
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const str = (v) => (typeof v === "string" ? v : "");
const DAY_RE = /^\d{4}-\d\d-\d\d$/;
const iso = (v) => typeof v === "string" && v.length <= 40 && !Number.isNaN(Date.parse(v));

/* A link from before release 249 has no time: it was made (or last
   updated) LIFETIME_DAYS before it ends. */
const madeAt = (expires) => new Date(Date.parse(expires + "T00:00:00Z") - LIFETIME_DAYS * DAY_MS).toISOString();

export const validLink = (l) => !!l && CODE_RE.test(str(l.code)) && TOKEN_RE.test(str(l.token)) && DAY_RE.test(str(l.expires));
const ended = (expires, now) => Date.parse(expires + "T23:59:59Z") < now;

export function readStore() {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    const links = {}, gone = {};
    for (const [pid, l] of Object.entries(obj(v && v.links))) if (validLink(l)) links[pid] = { code: l.code, token: l.token, expires: l.expires, at: iso(l.at) ? l.at : madeAt(l.expires) };
    for (const [pid, g] of Object.entries(obj(v && v.gone))) if (g && CODE_RE.test(str(g.code)) && iso(g.at) && DAY_RE.test(str(g.expires))) gone[pid] = { code: g.code, at: g.at, expires: g.expires };
    return { links, gone };
  } catch { return { links: {}, gone: {} }; }
}
export function writeStore(s, now = Date.now()) {
  const links = {}, gone = {};
  for (const [pid, l] of Object.entries(obj(s.links))) if (!ended(l.expires, now)) links[pid] = l;
  for (const [pid, g] of Object.entries(obj(s.gone))) if (!ended(g.expires, now)) gone[pid] = g;
  try {
    if (Object.keys(links).length || Object.keys(gone).length) localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, links, gone }));
    else localStorage.removeItem(STORE_KEY);
    return true;
  } catch { return false; }
}

/* This browser's records for the profiles in `ids`, as the account's
   copy carries them: { p, c, k, x, at } or { p, c, x, at, deleted }. */
export function progressView(ids, now = Date.now()) {
  const s = readStore();
  const out = [];
  for (const pid of [...ids].sort()) {
    const l = s.links[pid], g = s.gone[pid];
    if (l && !ended(l.expires, now) && (!g || l.at >= g.at)) out.push({ p: pid, c: l.code, k: l.token, x: l.expires, at: l.at });
    else if (g && !ended(g.expires, now)) out.push({ p: pid, c: g.code, x: g.expires, at: g.at, deleted: true });
  }
  return out;
}

function cleanRecord(r) {
  if (!r || typeof r !== "object" || typeof r.p !== "string" || !r.p || r.p.length > 80) return null;
  if (!CODE_RE.test(str(r.c)) || !DAY_RE.test(str(r.x)) || !iso(r.at)) return null;
  if (r.deleted === true) return { p: r.p, c: r.c, x: r.x, at: r.at, deleted: true };
  if (!TOKEN_RE.test(str(r.k))) return null;
  return { p: r.p, c: r.c, k: r.k, x: r.x, at: r.at };
}
const laterOf = (x, y) => (!x ? y : !y ? x : y.at > x.at ? y : y.at < x.at ? x : JSON.stringify(y) > JSON.stringify(x) ? y : x);

/* Fold the other devices' records in, for the profiles in `ids`: per
   profile the later record wins. Returns whether anything changed here. */
export function foldProgress(copies, ids, now = Date.now()) {
  const want = new Set(ids);
  const win = new Map();
  for (const c of copies) for (const raw of Array.isArray(c && c.progress) ? c.progress : []) {
    const r = cleanRecord(raw);
    if (!r || !want.has(r.p) || ended(r.x, now)) continue;
    win.set(r.p, laterOf(win.get(r.p), r));
  }
  if (!win.size) return false;
  const s = readStore();
  let changed = false;
  for (const [pid, r] of win) {
    const l = s.links[pid], g = s.gone[pid];
    const mine = laterOf(l ? { p: pid, c: l.code, k: l.token, x: l.expires, at: l.at } : null, g ? { p: pid, c: g.code, x: g.expires, at: g.at, deleted: true } : null);
    if (mine && (laterOf(mine, r) !== r || JSON.stringify(mine) === JSON.stringify(r))) continue;
    if (r.deleted) {
      delete s.links[pid];
      s.gone[pid] = { code: r.c, at: r.at, expires: r.x };
    } else {
      s.links[pid] = { code: r.c, token: r.k, expires: r.x, at: r.at };
      delete s.gone[pid];
    }
    changed = true;
  }
  if (changed) writeStore(s, now);
  return changed;
}
