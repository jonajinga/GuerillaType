/* Site totals (plans/stats-and-profiles.md, section 4; release 19, 13
   November 2026): what everyone has typed together, on the public page
   /totals/.

   Where the numbers come from. At the end of a run, and when a run is
   begun again before its end, the browser may send a short record to the
   account service (workers/api, POST /totals/run): how the run ended,
   its mode, word list language and layout, its characters, keys and
   seconds, and its speed and accuracy rounded into bands. No id, no
   cookie, nothing typed. The service adds it to the day's counters at
   once and keeps nothing of it on its own; the day is the service's own
   UTC date. Nothing is sent when Count my visits is off, or when the
   browser asks not to be tracked (Do Not Track, Global Privacy Control),
   or from a build without accounts, which talks to no service at all.

   No small numbers: a figure from fewer than MIN_SHOWN runs is not shown
   (the owner's decision 2, 12 November 2026). The shares and the spread
   of speed and accuracy are a day behind: they leave today out, so a run
   just typed cannot be picked out by watching the page change.

   This file has no imports from the page: the Worker uses it to check a
   record and to build the page's answer (workers/api/src/totals), the
   page to make the record, and scripts/check-site-totals.mjs to test
   both in node. */

export const MIN_SHOWN = 10;

export const OUTCOMES = ["done", "early", "restart"];
const WORD = /^[a-z0-9][a-z0-9-]{0,31}$/;

/* The speed bands, in wpm, by their floor: 0, 10, ... 150. */
export function wpmBand(wpm) {
  const v = Math.max(0, Math.min(150, Math.floor((Number(wpm) || 0) / 10) * 10));
  return String(v);
}
/* The accuracy bands, by their floor: under 80, then 80, 85, 90, 92, 94,
   95, 96, 97, 98, 99. */
export const ACC_FLOORS = [0, 80, 85, 90, 92, 94, 95, 96, 97, 98, 99];
export function accBand(acc) {
  const v = Number(acc) || 0;
  let f = 0;
  for (const x of ACC_FLOORS) if (v >= x) f = x;
  return String(f);
}

/* The record a finished or restarted run sends, or null when there is
   nothing to send. */
export function makeRecord(run) {
  const r = run || {};
  const o = OUTCOMES.includes(r.outcome) ? r.outcome : null;
  if (!o) return null;
  if (o === "restart") return { o };
  const clean = (x) => (typeof x === "string" && WORD.test(x.toLowerCase()) ? x.toLowerCase() : "other");
  return {
    o,
    m: clean(r.mode),
    l: clean(r.lang),
    k: clean(r.layout),
    c: Math.max(0, Math.round(Number(r.chars) || 0)),
    x: Math.max(0, Math.round(Number(r.keys) || 0)),
    s: Math.max(0, Math.round(Number(r.seconds) || 0)),
    w: wpmBand(r.wpm),
    a: accBand(r.acc),
  };
}

/* The counter rows a record adds to, [key, amount], or null when the
   record is not one the browser could have sent. The limits keep one
   forged record from moving a total much: a run of two hours at most,
   at a speed a person can type. */
export function recordRows(rec) {
  const r = rec && typeof rec === "object" ? rec : null;
  if (!r || !OUTCOMES.includes(r.o)) return null;
  if (r.o === "restart") return Object.keys(r).length === 1 ? [["run:restart", 1]] : null;
  const keys = Object.keys(r).sort().join(",");
  if (keys !== "a,c,k,l,m,o,s,w,x") return null;
  for (const f of ["m", "l", "k"]) if (typeof r[f] !== "string" || !WORD.test(r[f])) return null;
  for (const f of ["c", "x", "s"]) if (!Number.isInteger(r[f]) || r[f] < 0) return null;
  if (r.s > 7200 || r.c > 60000 || r.x > 80000) return null;
  /* 250 wpm is 1,250 characters a minute; a little room over it. */
  if (r.s > 0 && r.c / r.s > 25) return null;
  if (r.s === 0 && r.c > 50) return null;
  if (typeof r.w !== "string" || r.w !== wpmBand(Number(r.w)) || typeof r.a !== "string" || !ACC_FLOORS.map(String).includes(r.a)) return null;
  return [
    [`run:${r.o}`, 1],
    ["chars", r.c],
    ["keys", r.x],
    ["secs", r.s],
    [`mode:${r.m}`, 1],
    [`lang:${r.l}`, 1],
    [`layout:${r.k}`, 1],
    [`wpm:${r.w}`, 1],
    [`acc:${r.a}`, 1],
  ];
}

/* ── The page's answer ───────────────────────────────────────────────
   `rows` are the stored counters, { day, k, n }; `today` is the UTC date
   "YYYY-MM-DD". Returns:
     { today, week, year, all }  each { done, early, restarts, chars,
                                 keys, secs }, a figure under MIN_SHOWN
                                 runs left out (null)
     perDay                      [{ day, runs }] for the last 30 days
                                 before today, a day under MIN_SHOWN
                                 shown as null
     modes, langs, layouts       [{ id, share }] from every day before
                                 today, each from MIN_SHOWN runs or more
     wpm, acc                    [{ band, share }], the same rule
     since                       the first day counted, or null */
const RUN_KEYS = ["run:done", "run:early"];
export function summarize(rows, today) {
  const sum = (pred) => {
    const t = {};
    for (const r of rows) if (pred(r.day)) t[r.k] = (t[r.k] || 0) + (Number(r.n) || 0);
    return t;
  };
  const day0 = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
  const t0 = day0(today);
  const weekStart = new Date(t0 - 6 * 86400000).toISOString().slice(0, 10);
  const block = (t) => {
    const runs = (t["run:done"] || 0) + (t["run:early"] || 0);
    const ok = runs >= MIN_SHOWN;
    return {
      done: (t["run:done"] || 0) >= MIN_SHOWN ? t["run:done"] : null,
      early: (t["run:early"] || 0) >= MIN_SHOWN ? t["run:early"] : null,
      restarts: (t["run:restart"] || 0) >= MIN_SHOWN ? t["run:restart"] : null,
      chars: ok ? t.chars || 0 : null,
      keys: ok ? t.keys || 0 : null,
      secs: ok ? t.secs || 0 : null,
    };
  };
  const shares = (t, prefix) => {
    const items = Object.entries(t).filter(([k]) => k.startsWith(prefix)).map(([k, n]) => ({ id: k.slice(prefix.length), n }));
    const total = items.reduce((s, x) => s + x.n, 0);
    if (total < MIN_SHOWN) return [];
    return items.filter((x) => x.n >= MIN_SHOWN).sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1)).map((x) => ({ id: x.id, share: x.n / total }));
  };
  const before = sum((d) => d < today);
  const perDay = [];
  for (let i = 30; i >= 1; i--) {
    const d = new Date(t0 - i * 86400000).toISOString().slice(0, 10);
    const runs = rows.filter((r) => r.day === d && RUN_KEYS.includes(r.k)).reduce((s, r) => s + (Number(r.n) || 0), 0);
    perDay.push({ day: d, runs: runs >= MIN_SHOWN ? runs : null });
  }
  const days = rows.map((r) => r.day).filter(Boolean).sort();
  return {
    today: block(sum((d) => d === today)),
    week: block(sum((d) => d >= weekStart && d <= today)),
    year: block(sum((d) => d.slice(0, 4) === today.slice(0, 4))),
    all: block(sum(() => true)),
    perDay,
    modes: shares(before, "mode:"),
    langs: shares(before, "lang:"),
    layouts: shares(before, "layout:"),
    wpm: shares(before, "wpm:").map((x) => ({ band: x.id, share: x.share })).sort((a, b) => Number(a.band) - Number(b.band)),
    acc: shares(before, "acc:").map((x) => ({ band: x.id, share: x.share })).sort((a, b) => Number(a.band) - Number(b.band)),
    since: days[0] || null,
  };
}

/* May this browser send the record? Count my visits on (Settings,
   Privacy), and neither Do Not Track nor Global Privacy Control. */
export function mayCount(win) {
  const w = win || (typeof window !== "undefined" ? window : null);
  if (!w) return false;
  try { if (w.localStorage.getItem("tt:count-visits") === "0") return false; } catch {}
  const n = w.navigator || {};
  if (n.globalPrivacyControl === true) return false;
  if (n.doNotTrack === "1" || n.doNotTrack === "yes" || w.doNotTrack === "1") return false;
  return true;
}

/* Send a record to the service, without credentials, and never wait for
   it. `api` is the service's origin (the page's gt-api meta tag), absent
   in a build without accounts. */
export function sendRecord(run, opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    if (!w || !mayCount(w)) return false;
    const meta = w.document && w.document.querySelector('meta[name="gt-api"]');
    const api = opts.api || (meta && meta.getAttribute("content"));
    if (!api) return false;
    const rec = makeRecord(run);
    if (!rec) return false;
    w.fetch(`${api}/totals/run`, { method: "POST", body: JSON.stringify(rec), headers: { "Content-Type": "text/plain" }, credentials: "omit", keepalive: true, mode: "cors", referrerPolicy: "no-referrer" }).catch(() => {});
    return true;
  } catch { return false; }
}
