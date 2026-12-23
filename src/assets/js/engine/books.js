/* The Pay book and the Service book (release 349; plans/service-mark-and-
   books.md, "Release B"): every coin earned and spent, and every run's
   service points, as dated lists, worked out in the browser from the
   profile, in both builds.

   The Pay book is built from the coin ledger (engine/depot.js ledgerOf),
   entry by entry:
     - each mission, campaign, achievement and Service milestone the
       ledger counts, dated by the time it was first banked (depot.banked
       keeps it from release 349). An older mission or milestone, or one
       banked after its period was over, sits at the end of its day,
       week or period, or now for one still running;
       an older achievement has no date and goes under Earlier;
     - each supply drop, at the run that brought it;
     - each purchase in the Supply Depot and for your quarters, at the
       price it was bought for (the catalog's only where none was kept),
       and each sale back;
     - each trade that moved coins, with the other trader's codename
       where it was kept.
   Its running balance counts back from the ledger's balance at the top,
   so the top figure is always right, whatever an older record says.

   The Service book is built from the profile's weeks (engine/service.js,
   profile.service) and each run's own points (`svc` on the run, kept from
   release 349; service-report.js). Runs from before then show by the
   week: each earlier week one row, and the week the first such run lands
   in a row of what came before it. Its running figure is the week's
   points after each run, counting back from the week's total.

   Pure: no DOM, no storage. scripts/check-books.mjs tests it in node. */

import { ledgerOf, depotOf, itemById, bankedAt, cleanTrade, paidOf } from "./depot.js";
import { indexProfile, firstDayOf, yearPeriod } from "./missions.js";
import { quartersShown } from "../util/quarters-switch.js";
import { purchasesQ, salesQ, priceOfKey, thingById, kindById, styleById, frameById, PREFIX as Q } from "./quarters.js";
import { weeksOf, weekOf, weekStart, totalsOf, milestonesOf, weekCoins, nextMilestone, parseServiceId, MILESTONE_POINTS, MILESTONE_COINS, WEEK_COIN_CAP, MILESTONES_A_WEEK } from "./service.js";
import { localDayIso } from "../util/format.js";

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const DAY = 86400000;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/* "December 7", from a local date. */
const monthDay = (d) => `${MONTHS[d.getMonth()]} ${d.getDate()}`;
const dayOf = (iso) => { const [y, m, d] = String(iso).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
/* The last moment of a local day, as ISO. */
const endOfDay = (iso) => { const d = dayOf(iso); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).toISOString(); };

/* The book's kinds, as the filter names them, in its order. */
export const PAY_KINDS = Object.freeze([
  ["mission", "Missions"], ["achievement", "Achievements"], ["drop", "Supply drops"], ["service", "Service milestones"],
  ["depot", "Shop"], ["quarters", "Room"], ["trade", "Trades"],
]);
/* One kind's name in a CSV row. */
const KIND_ONE = Object.freeze({ mission: "Mission", achievement: "Achievement", drop: "Supply drop", service: "Service milestone", depot: "Shop", quarters: "Room", trade: "Trade", race: "Live race", way: "On the way", count: "Set right" });
export const kindName = (k) => KIND_ONE[k] || "";

/* "Time 60s", "Words 50", "Quote": what a run was, in a few words. */
export function runName(s, modeName = (m) => m) {
  const r = obj(s);
  const tag = typeof r.len === "string" ? r.len : "";
  const words = r.link && r.link.words != null ? Number(r.link.words) : /^w:\d+$/.test(tag) ? Number(tag.slice(2)) : null;
  const name = modeName(r.mode || "");
  if (r.mode === "time" && Number(r.duration) > 0) return `${name} ${Number(r.duration)}s`;
  if (r.mode === "words" && words) return `${name} ${words}`;
  return name;
}

/* site.quarters.shown (put away on December 20, 2026): a past room purchase
   or sale stays as a line at its price, a true record the balance needs,
   but with the room away it names nothing, draws nothing and links
   nowhere: "A purchase", "A sale back", listed with the Shop's own. A
   trade says "an item". */
const roomKind = (what, awayWhat, item) => (quartersShown() ? { kind: "quarters", what, href: "/you/room/", item } : { kind: "depot", what: awayWhat, href: "", item: "" });
const isRoom = (id) => typeof id === "string" && id.startsWith(Q);

/* A quarters key's name: a thing's, a kind's, a style's or a frame's. */
function quartersName(key) {
  const id = String(key).slice(Q.length);
  const st = /^step-([2-5])$/.exec(id);
  if (st) return { step: Number(st[1]) };
  const k = /^kind-(.+)$/.exec(id);
  const it = k ? kindById(k[1]) : /^style-/.test(id) ? styleById(id) : /^frame-/.test(id) ? frameById(id) : thingById(id);
  return { name: it && it.name ? it.name : "" };
}
/* An item's name, gear or quarters, for a trade's line. */
function anyName(id) {
  if (typeof id === "string" && id.startsWith(Q)) { const q = quartersName(id); return q.name || ""; }
  const it = itemById(id);
  return it ? it.name : "";
}
const the = (name) => (name ? `the ${name}` : "an item");
const listOf = (xs) => (xs.length <= 2 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`);

/* When a mission's period ends, as ISO (local time), or now if it runs
   on. `first` is the person's first day, for their year. */
function periodEnd(kind, key, now, first) {
  let end;
  if (kind === "daily") end = endOfDay(key);
  else if (kind === "weekly" || kind === "campaign") { const d = dayOf(key); end = endOfDay(localDayIso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 6))); }
  else if (kind === "monthly") { const [y, m] = key.split("-").map(Number); end = endOfDay(localDayIso(new Date(y, m, 0))); }
  else end = endOfDay(yearPeriod(key, first).to);
  return Date.parse(end) > +now ? new Date(now).toISOString() : end;
}

/* A mission's line: "Daily mission", "Weekly mission, week of November
   30", "Monthly mission, November 2026", "Yearly mission, 2026",
   "Campaign, week of November 30". A daily mission banked on another day
   than its own names its day. */
function missionWhat(kind, key, at) {
  if (kind === "daily") return at && localDayIso(new Date(at)) !== key ? `Daily mission, ${monthDay(dayOf(key))}` : "Daily mission";
  if (kind === "weekly") return `Weekly mission, week of ${monthDay(dayOf(key))}`;
  if (kind === "campaign") return `Campaign, week of ${monthDay(dayOf(key))}`;
  if (kind === "monthly") { const [y, m] = key.split("-").map(Number); return `Monthly mission, ${MONTHS[m - 1]} ${y}`; }
  return `Yearly mission, ${key}`;
}
/* "December 7": a service week's Monday (UTC), as its label. */
export function weekLabel(week) {
  const s = weekStart(week);
  if (s == null) return "";
  const d = new Date(s);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}
const weekShort = (week) => { const s = weekStart(week); if (s == null) return ""; const d = new Date(s); return `${SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`; };

/* The Pay book, as of `now`:
     { summary: { balance, earned, spent, traded }, entries }
   `entries` newest first, each { key, kind, at (ISO, or "" for an
   undated one, which comes last), coins (signed), what, sub, href, bal
   (the balance after it), run (the run's id, for a drop) }.
   `account` is { coins, way } once the account service keeps the coins
   (social/my-coins.js): its figure is the balance, and one entry at the
   top says what is on the way, and another where its count and this
   browser's differ, so the list always adds up to it.
   `names` maps an achievement's id to its name. `modeName` names a mode. */
export function payBook(profile, now = new Date(), { names = {}, modeName, account = null } = {}) {
  const p = obj(profile);
  const l = ledgerOf(p, now);
  const dep = depotOf(p);
  const runs = Array.isArray(p.sessions) ? p.sessions.filter((s) => s && typeof s.at === "string") : [];
  const runAt = new Map(runs.map((s) => [s.at, s]));
  const out = [], first = firstDayOf(indexProfile(p));
  const push = (e) => out.push({ sub: "", href: "", run: "", ...e });

  for (const e of l.earned) {
    const at = bankedAt(dep.banked[e.id]);
    if (e.kind === "achievement") {
      const id = e.id.slice(4);
      push({ key: e.id, kind: "achievement", at, coins: e.coins, what: `Achievement: ${names[id] || id.replace(/-/g, " ")}`, href: "/stats/#achievements" });
    } else if (e.kind === "first") {
      /* The first run finished, paid once: dated when it was counted. */
      push({ key: e.id, kind: "mission", at, coins: e.coins, what: "Your first run", href: "/stats/" });
    } else if (e.kind === "race") {
      /* A live race finished (release 543), at the end of its day when
         it was banked later. */
      const day = e.id.split(":")[1] || "";
      const end = `${day}T23:59:59.000Z`;
      push({ key: e.id, kind: "race", at: at && at <= end ? at : end, coins: e.coins, what: `Live race ${e.id.split(":")[2] || ""} of the day`, href: "/race/" });
    } else if (e.kind === "service") {
      const s = parseServiceId(e.id);
      const end = s ? Math.min(weekStart(s.week) + 7 * DAY - 1, +now) : +now;
      /* A milestone is reached inside its week: one banked later (seen
         only when a page first counted it) sits at its week's end. */
      push({ key: e.id, kind: "service", at: at && Date.parse(at) <= end ? at : new Date(end).toISOString(), coins: e.coins, what: `Service milestone ${s ? s.n : ""}, week of ${s ? weekLabel(s.week) : ""}`.replace(" ,", ","), href: "/you/service/" });
    } else {
      const key = e.id.slice(e.kind.length + 1);
      /* Likewise a mission is done inside its period. */
      const endAt = periodEnd(e.kind, key, now, first);
      const when = at && at <= endAt ? at : endAt;
      push({ key: e.id, kind: "mission", at: when, coins: e.coins, what: missionWhat(e.kind, key, when), href: "/you/missions/" });
    }
  }
  for (const d of l.drops) {
    const run = d.at ? runAt.get(d.at) : null;
    push({ key: `drop:${d.day}`, kind: "drop", at: d.at || endOfDay(d.day), coins: d.coins, what: "Supply drop", sub: run ? `From a ${runName(run, modeName)} run` : "", href: run && run.id ? `/stats/?run=${encodeURIComponent(run.id)}` : "/stats/#contribution", run: run && run.id ? run.id : "" });
  }
  for (const b of l.bought) {
    const it = itemById(b.id);
    push({ key: `buy:${b.key}`, kind: "depot", at: b.at, coins: -(b.paid || b.price), what: `Bought ${the(it && it.name)}`, href: `/you/shop/#item-${b.id}`, item: b.id });
  }
  for (const x of l.sold) {
    const it = itemById(x.id);
    push({ key: `sold:${x.key}`, kind: "depot", at: x.at, coins: x.coins, what: `Sold back ${the(it && it.name)}`, href: `/you/shop/#item-${x.id}`, item: x.id });
  }
  /* Your quarters: every step, kind, style, thing and frame bought, each
     purchase of one after a sale back, and each sale back. */
  const seenQ = new Set();
  const qBuy = (key, item, r) => {
    const price = priceOfKey(item);
    if (!price) return;
    seenQ.add(key);
    const n = quartersName(item);
    push({ key: `buy:${key}`, at: typeof obj(r).at === "string" ? r.at : "", coins: -paidOf(r, price), ...roomKind(n.step ? `Built step ${n.step} of your room` : `Bought ${the(n.name)} for your room`, "A purchase", n.step ? "" : item) });
  };
  for (const [k, r] of Object.entries(dep.bought)) if (k.startsWith(Q)) qBuy(k, k, r);
  for (const b of purchasesQ(p)) if (b.key !== b.id && !seenQ.has(b.key)) qBuy(b.key, b.id, dep.buys[b.key]);
  for (const x of salesQ(p)) {
    const n = quartersName(x.id);
    push({ key: `sold:${x.key}`, at: x.at, coins: x.coins, ...roomKind(`Sold back ${the(n.name)} from your room`, "A sale back", x.id) });
  }
  /* Trades that moved coins (the Trading Post, with accounts). */
  for (const [tid, raw] of Object.entries(dep.trades)) {
    const t = cleanTrade(tid, raw);
    if (!t || !t.coins) continue;
    const hide = !quartersShown();
    const said = (ids) => ids.map((id) => (hide && isRoom(id) ? "an item" : anyName(id) ? the(anyName(id)) : "")).filter(Boolean);
    const gave = said(t.out), got = said(t.in);
    const moved = [...t.in, ...t.out].find((id) => !(hide && isRoom(id))) || "";
    const sub = [gave.length ? `Gave ${listOf(gave)}` : "", got.length ? `${gave.length ? "got" : "Got"} ${listOf(got)}` : ""].filter(Boolean).join(", ");
    push({ key: `trade:${tid}`, kind: "trade", at: t.at, coins: t.coins, what: t.gift === "given" ? (t.handle ? `Gift to ${t.handle}` : "Gift") : t.gift === "got" ? "In place of a gift you had already" : t.handle ? `Trade with ${t.handle}` : "Trade", sub, href: "/you/trades/", item: moved });
  }

  /* Newest first; an undated entry last. Entries at the same moment keep
     a fixed order, so a reload lists them the same way. */
  const rank = { way: -2, count: -1, trade: 0, quarters: 1, depot: 2, drop: 3, achievement: 4, service: 5, race: 6, mission: 7 };
  out.sort((a, b) => (a.at === b.at ? (rank[a.kind] - rank[b.kind]) || (a.key < b.key ? -1 : 1) : !a.at ? 1 : !b.at ? -1 : a.at < b.at ? 1 : -1));
  let bal = l.balance;
  if (account) {
    const way = Math.max(0, Math.round(account.way) || 0);
    const off = Math.round(account.coins) + way - l.balance;
    const at = new Date(now).toISOString();
    if (off) out.unshift({ key: "account", kind: "count", at, coins: off, what: "Set right by your account", sub: "Its count of your coins and this browser's differ", href: "", run: "" });
    if (way) out.unshift({ key: "way", kind: "way", at, coins: -way, what: "On the way", sub: "Yours, and not yet arrived", href: "/you/trades/", run: "" });
    bal = Math.round(account.coins);
  }
  for (const e of out) { e.bal = bal; bal -= e.coins; }
  return { summary: { balance: account ? Math.round(account.coins) : l.balance, way: account ? Math.max(0, Math.round(account.way) || 0) : 0, earned: l.earnedTotal, spent: l.spentTotal, traded: l.traded + l.soldTotal }, entries: out };
}

/* The Service book, as of `nowMs`:
     { summary: { week, weekMs, last, lastMs, all, next }, chart, runs,
       weeks, since }
   `runs` newest first, each { id, at, pts, what, href, after (the
   week's points after it), week, ms (the milestones it reached, with
   their coins) }, with, for a week whose runs do not add up to its total,
   one row of the rest { rest: true, week, pts, after, first (the week
   the runs begin in) } after that week's runs. `weeks` the earlier
   weeks, newest first, { week, pts }. `since` the first run that carries
   its points, ISO, or "". `chart` the last twelve weeks, oldest first,
   { week, short, long, pts, ms, coins, now }. */
export function serviceBook(profile, nowMs = Date.now(), { modeName } = {}) {
  const p = obj(profile);
  const weeks = weeksOf(p);
  const t = totalsOf(p, nowMs);
  const thisWeek = weekOf(nowMs);
  const kept = (Array.isArray(p.sessions) ? p.sessions : []).filter((s) => s && typeof s.at === "string" && Number.isFinite(Date.parse(s.at)) && typeof s.svc === "number");
  const since = kept.reduce((a, s) => (!a || s.at < a ? s.at : a), "");
  const sinceWeek = since ? weekOf(Date.parse(since)) : null;
  const listed = kept.filter((s) => s.svc > 0).sort((a, b) => (a.at < b.at ? 1 : -1));
  const runs = [];
  const byWeek = new Map();
  for (const s of listed) {
    const w = weekOf(Date.parse(s.at));
    if (!byWeek.has(w)) byWeek.set(w, []);
    byWeek.get(w).push(s);
  }
  /* Each week the runs reach, newest first: its runs, counting back from
     the week's total, then what is left of it. */
  for (const w of [...new Set([...byWeek.keys(), ...(sinceWeek ? Object.keys(weeks).filter((k) => k >= sinceWeek) : [])])].sort().reverse()) {
    const total = (weeks[w] || { pts: 0 }).pts;
    let after = total;
    for (const s of byWeek.get(w) || []) {
      const before = Math.max(0, after - s.svc);
      const ms = Math.min(MILESTONES_A_WEEK, Math.floor(after / MILESTONE_POINTS)) - Math.min(MILESTONES_A_WEEK, Math.floor(before / MILESTONE_POINTS));
      runs.push({ id: s.id || "", at: s.at, pts: s.svc, what: runName(s, modeName), href: s.id ? `/stats/?run=${encodeURIComponent(s.id)}` : "", after: Math.max(0, after), week: w, ms: ms > 0 ? { from: Math.floor(before / MILESTONE_POINTS) + 1, n: ms, coins: ms * MILESTONE_COINS } : null });
      after = before;
    }
    if (after > 0) {
      const runsOf = byWeek.get(w) || [];
      const oldest = runsOf.length ? runsOf[runsOf.length - 1].at : "";
      runs.push({ rest: true, first: w === sinceWeek, week: w, pts: after, after, at: oldest, what: w === sinceWeek ? "Earlier this week" : "Other typing this week", sub: w === sinceWeek ? "" : "Games, and typing not saved as a run" });
    }
  }
  const earlier = Object.entries(weeks).filter(([k, e]) => e.pts > 0 && (!sinceWeek || k < sinceWeek)).map(([week, e]) => ({ week, pts: e.pts })).sort((a, b) => (a.week < b.week ? 1 : -1));
  const chart = [];
  for (let k = 11; k >= 0; k--) {
    const w = weekOf(weekStart(thisWeek) - k * 7 * DAY);
    const pts = (weeks[w] || { pts: 0 }).pts;
    chart.push({ week: w, short: weekShort(w), long: weekLabel(w), pts, ms: milestonesOf(pts), coins: weekCoins(pts), now: w === thisWeek });
  }
  return {
    summary: { week: t.week.pts, weekMs: milestonesOf(t.week.pts), last: t.last.pts, lastMs: milestonesOf(t.last.pts), all: t.all.pts, next: nextMilestone(t.week.pts) },
    chart, runs, weeks: earlier, since,
  };
}
export { MILESTONE_POINTS, MILESTONE_COINS, WEEK_COIN_CAP, MILESTONES_A_WEEK, weekOf };

/* ── CSV ─────────────────────────────────────────────────────────── */
const cell = (v) => { const s = String(v == null ? "" : v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const hm = (iso) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
export const PAY_CSV_HEAD = ["Date", "Time", "Kind", "What", "Detail", "Coins", "Balance after"];
export function payCsv(entries) {
  const rows = [PAY_CSV_HEAD];
  for (const e of entries) rows.push([e.at ? localDayIso(new Date(e.at)) : "", e.at ? hm(e.at) : "", kindName(e.kind), e.what, e.sub, e.coins, e.bal]);
  return rows.map((r) => r.map(cell).join(",")).join("\n") + "\n";
}
export const SERVICE_CSV_HEAD = ["Date", "Time", "Week of", "What", "Points", "Week after"];
export function serviceCsv(book) {
  const rows = [SERVICE_CSV_HEAD];
  for (const r of book.runs) rows.push([r.at && !r.rest ? localDayIso(new Date(r.at)) : "", r.at && !r.rest ? hm(r.at) : "", new Date(weekStart(r.week)).toISOString().slice(0, 10), r.what, r.pts, r.after]);
  for (const w of book.weeks) rows.push(["", "", new Date(weekStart(w.week)).toISOString().slice(0, 10), `Week of ${weekLabel(w.week)}`, w.pts, w.pts]);
  return rows.map((r) => r.map(cell).join(",")).join("\n") + "\n";
}
/* The local day an entry is listed under, or "" for Earlier. */
export const dayKey = (at) => (at ? localDayIso(new Date(at)) : "");
