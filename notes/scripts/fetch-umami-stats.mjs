/* Fetch aggregate event data from Umami Cloud and write a snapshot
   to src/_data/communityStats.json. The /community-stats/ page
   reads this JSON at build time and renders real bar charts -- no
   iframes, no client-side API key.

   Usage:
     UMAMI_API_KEY=api_xxx node scripts/fetch-umami-stats.mjs

   The API key MUST be passed via env var. The script silently
   no-ops if the key is missing so eleventy.before can call it
   defensively without breaking builds on systems without
   credentials. The previous JSON (if any) is preserved when no
   key is available, so production builds on Cloudflare Pages
   only refresh data when the env var is configured. */

import { writeFile, mkdir } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_FILE = resolve(__dirname, "..", "src", "_data", "communityStats.json");
const SITE = process.env.GT_UMAMI_ID || "";
const BASE = "https://api.umami.is/v1";
const KEY = process.env.UMAMI_API_KEY;

if (!KEY || !SITE) {
  console.warn("[umami-stats] UMAMI_API_KEY or GT_UMAMI_ID not set -- skipping. The /community-stats/ page will use whatever JSON is already committed.");
  process.exit(0);
}

const HEADERS = { "x-umami-api-key": KEY, accept: "application/json" };

/* A failure anywhere below must be one readable line and a non-zero
   exit, so the weekly workflow goes red with a reason and the build
   hook can say what happened. The committed snapshot is untouched
   because nothing is written until the very end. */
process.on("unhandledRejection", (e) => {
  const msg = e && e.message ? e.message : String(e);
  const hint = /\b(401|403)\b/.test(msg) ? " The API key was rejected: it may have been revoked or rotated in Umami Cloud." : "";
  console.error(`[umami-stats] FAILED: ${msg}.${hint} The committed snapshot is left as it was.`);
  process.exit(1);
});

// 365-day window. Umami Cloud retains events for the trailing year
// on the free tier; longer windows return empty.
const END = Date.now();
const START = END - 365 * 86400 * 1000;

async function get(path) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, { headers: HEADERS });
  if (res.status === 401 || res.status === 403) {
    /* Fatal, not per-section: every later call would fail the same
       way, and the per-section catches below would otherwise turn a
       rejected key into an empty snapshot and write it. */
    console.error(`[umami-stats] FAILED: ${path}: ${res.status}. The API key was rejected: it may have been revoked or rotated in Umami Cloud. The committed snapshot is left as it was.`);
    process.exit(1);
  }
  if (!res.ok) throw new Error(`${path}: ${res.status} ${res.statusText}`);
  return res.json();
}

/* The event-data/events endpoint returns one row per
   (eventName, propertyName, propertyValue) tuple with a `total`
   count. Filter by event and property to get a clean
   bucket -> count map. */
async function bucketsFor(eventName, propertyName) {
  const rows = await get(`/websites/${SITE}/event-data/events?startAt=${START}&endAt=${END}&event=${encodeURIComponent(eventName)}`);
  const out = {};
  for (const row of rows || []) {
    if (row.propertyName !== propertyName) continue;
    out[row.propertyValue] = (out[row.propertyValue] || 0) + (row.total || 0);
  }
  return out;
}

async function siteStats() {
  return get(`/websites/${SITE}/stats?startAt=${START}&endAt=${END}`);
}

console.log("[umami-stats] fetching...");

const _now = new Date();
const snapshot = {
  updatedAt: _now.toISOString(),
  updatedAtDate: _now.toISOString().slice(0, 10),
  windowDays: 365,
};

try {
  snapshot.site = await siteStats();
} catch (e) {
  console.warn("[umami-stats] site stats failed:", e.message);
  snapshot.site = null;
}

const jobs = [
  ["wpm",            "wpm_bucket",             "bucket"],
  ["acc",            "acc_bucket",             "bucket"],
  ["wpmByMode",      "wpm_bucket",             "mode"],
  ["accByMode",      "acc_bucket",             "mode"],
  ["modes",          "mode_completed",         "mode"],
  ["speedMilestones","speed_milestone",        "tier"],
  ["books",          "book_completion",        "book"],
  ["bookEvents",     "book_completion",        "event"],
  ["practiceVolume", "practice_volume_bucket", "bucket"],
  ["langs",          "lang_used",              "lang"],
  // Most-missed surface — community-wide weakest spots.
  ["worstChars",     "worst_char",             "char"],
  ["worstWords",     "worst_word",             "word"],
  ["worstFingers",   "worst_finger",           "finger"],
  ["fingerAccBuckets","finger_acc",            "bucket"],
  ["fingerAccByFinger","finger_acc",           "finger"],
];

for (const [key, eventName, propertyName] of jobs) {
  try {
    snapshot[key] = await bucketsFor(eventName, propertyName);
    console.log(`  ${key}: ${Object.keys(snapshot[key]).length} buckets`);
  } catch (e) {
    console.warn(`  ${key} failed:`, e.message);
    snapshot[key] = {};
  }
}

// ── Cross-tabs from session_dist (wpm × acc × mode × volume) ─────
// Pull every raw row of the session_dist event so we can compute
// avg accuracy per wpm-bucket, fast-typist %, etc.
try {
  const sdRaw = await get(`/websites/${SITE}/event-data/events?startAt=${START}&endAt=${END}&event=session_dist`);
  // The endpoint returns one row per (event, property, value, total).
  // Rebuild a per-session view by joining property values for the
  // same event (Umami doesn't expose session IDs through this
  // endpoint, so we approximate with grouped counts).
  // Easier: pull the underlying events list (with hasData=1) and
  // build sessions from their bundled property maps.
  const rows = await get(`/websites/${SITE}/events?startAt=${START}&endAt=${END}&pageSize=1000&event=session_dist`);
  const sessions = [];
  for (const r of (rows.data || rows || [])) {
    if (r.eventName !== "session_dist") continue;
    // Each event has its properties on a separate endpoint -- skip
    // the per-event property fetch (too slow) and rely on
    // event-data cross-aggregations below.
    sessions.push(r);
  }
  snapshot.sessionDistCount = sessions.length;
} catch (e) {
  console.warn("  session_dist raw fetch failed:", e.message);
  snapshot.sessionDistCount = 0;
}

// ── Derived numerics (computed from bucket maps) ─────────────────
// These don't need any extra Umami calls -- they're math on the
// bucket totals we already pulled.

function bucketMidpoint(label) {
  if (label === "150+") return 160;
  if (label === "<80") return 75;
  // "40-50" -> 45, "92-94" -> 93, "99-100" -> 99.5
  const m = label.match(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/);
  if (!m) return null;
  return (parseFloat(m[1]) + parseFloat(m[2])) / 2;
}

function summarize(bucketMap) {
  let total = 0, sum = 0;
  for (const [label, n] of Object.entries(bucketMap)) {
    const mid = bucketMidpoint(label);
    if (mid == null) continue;
    total += n;
    sum += mid * n;
  }
  const mean = total > 0 ? sum / total : 0;
  // Median: walk buckets in numeric order, find where cumulative
  // count crosses total/2.
  const ordered = Object.entries(bucketMap)
    .map(([label, n]) => [label, n, bucketMidpoint(label)])
    .filter(([_, __, mid]) => mid != null)
    .sort((a, b) => a[2] - b[2]);
  let cum = 0, medianLabel = null, medianMid = null;
  const half = total / 2;
  for (const [label, n, mid] of ordered) {
    cum += n;
    if (cum >= half) { medianLabel = label; medianMid = mid; break; }
  }
  return { total, mean: +mean.toFixed(1), medianLabel, median: medianMid };
}

snapshot.wpmSummary = summarize(snapshot.wpm);
snapshot.accSummary = summarize(snapshot.acc);

// Fast-typist percentages from the wpm bucket counts.
function pctAtOrAbove(bucketMap, threshold) {
  let total = 0, hit = 0;
  for (const [label, n] of Object.entries(bucketMap)) {
    const mid = bucketMidpoint(label);
    if (mid == null) continue;
    total += n;
    if (mid >= threshold) hit += n;
  }
  return total > 0 ? +((hit / total) * 100).toFixed(1) : 0;
}
snapshot.fastTypists = {
  "60+": pctAtOrAbove(snapshot.wpm, 60),
  "80+": pctAtOrAbove(snapshot.wpm, 80),
  "100+": pctAtOrAbove(snapshot.wpm, 100),
  "120+": pctAtOrAbove(snapshot.wpm, 120),
};

// Top books typed (sorted desc, top 10) plus completion-rate proxy.
{
  const sorted = Object.entries(snapshot.books)
    .sort((a, b) => b[1] - a[1]).slice(0, 10);
  snapshot.topBooks = Object.fromEntries(sorted);
}

console.log(`[umami-stats] derived: wpmMean=${snapshot.wpmSummary.mean}, accMean=${snapshot.accSummary.mean}, fast60+=${snapshot.fastTypists["60+"]}%`);

// ── Site dimensions for the /analytics/ dashboard ────────────────
// Pull top metrics across each Umami dimension. These power the
// D3 charts on the operator-facing dashboard.
async function metric(type, limit = 12) {
  try {
    const rows = await get(`/websites/${SITE}/metrics?startAt=${START}&endAt=${END}&type=${type}&limit=${limit}`);
    return (rows || []).map((r) => ({ label: r.x || "(unknown)", count: r.y || 0 }));
  } catch (e) {
    console.warn(`  metric ${type} failed:`, e.message);
    return [];
  }
}

// Pageview time series. Umami's /pageviews?unit=day silently
// collapses to a single aggregated row when the window exceeds
// ~30 days (confirmed empirically against api.umami.is). To get
// usable daily granularity we pull a SHORTER window with
// unit=hour and aggregate up to UTC days client-side, then
// backfill zero days so D3 draws a continuous line.
const SERIES_DAYS = 30;
const SERIES_START = END - SERIES_DAYS * 86400 * 1000;

async function pageviewSeries() {
  try {
    const rows = await get(`/websites/${SITE}/pageviews?startAt=${SERIES_START}&endAt=${END}&unit=hour&timezone=UTC`);
    if (!rows || (!rows.pageviews && !rows.sessions)) return rows;

    function aggregateDaily(series) {
      if (!Array.isArray(series)) return [];
      // Aggregate every hourly bucket into the UTC day it falls in.
      const byDay = new Map();
      for (const p of series) {
        const d = new Date(p.x);
        const dayKey = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
        byDay.set(dayKey, (byDay.get(dayKey) || 0) + ((+p.y) || 0));
      }
      // Build a contiguous day-by-day series from SERIES_START to END.
      const out = [];
      const oneDay = 86400 * 1000;
      // Start at the UTC-day containing SERIES_START so the first
      // bucket is a clean midnight boundary.
      const startDate = new Date(SERIES_START);
      const firstDay = Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate());
      for (let t = firstDay; t <= END; t += oneDay) {
        out.push({ x: new Date(t).toISOString(), y: byDay.get(t) || 0 });
      }
      return out;
    }

    rows.pageviews = aggregateDaily(rows.pageviews);
    rows.sessions = aggregateDaily(rows.sessions);
    return rows;
  } catch (e) {
    console.warn("  pageviews series failed:", e.message);
    return null;
  }
}

snapshot.dimensions = {
  pages: await metric("url", 12),
  countries: await metric("country", 12),
  devices: await metric("device", 6),
  browsers: await metric("browser", 8),
  os: await metric("os", 8),
  referrers: await metric("referrer", 10),
  topEvents: await metric("event", 15),
};
snapshot.pageviewSeries = await pageviewSeries();
console.log(`[umami-stats] dashboard dims: ${Object.entries(snapshot.dimensions).map(([k, v]) => `${k}=${v.length}`).join(" ")}`);

/* Never overwrite a good snapshot with an empty one. The site totals
   are the one section every page leads with; if they did not come
   back, nothing did. */
if (!snapshot.site || !Number.isFinite(snapshot.site.pageviews)) {
  console.error("[umami-stats] FAILED: site totals did not come back, so this is not a snapshot. The committed file is left as it was.");
  process.exit(1);
}
/* Nor a hollow one: site totals can succeed while every event-data
   call 500s or answers an empty list (an outage, a key with reduced
   scope). Over a 365-day window a site with pageviews has top pages,
   and a site with any finished session has wpm and mode buckets. */
const hollow = [
  ["wpm", Object.keys(snapshot.wpm || {}).length],
  ["modes", Object.keys(snapshot.modes || {}).length],
  ["dimensions.pages", ((snapshot.dimensions || {}).pages || []).length],
].filter(([, n]) => n === 0).map(([k]) => k);
if (hollow.length) {
  console.error(`[umami-stats] FAILED: these sections came back empty: ${hollow.join(", ")}. That is an outage or a key with reduced scope, not a snapshot. The committed file is left as it was.`);
  process.exit(1);
}

try {
  await mkdir(dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(snapshot, null, 2));
  console.log(`[umami-stats] wrote ${OUT_FILE}`);
} catch (e) {
  console.error("[umami-stats] write failed:", e.message);
  process.exit(1);
}
