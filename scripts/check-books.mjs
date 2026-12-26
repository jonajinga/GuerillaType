/* check-books: the Pay book and the Service book (release 349;
   plans/service-mark-and-books.md, "Release B" and "The board,
   approved").

   Node (engine/books.js, on a seeded profile):
     A. The Pay book: its four figures are ledgerOf's (balance, earned,
        spent, and traded or sold); the running balance counts back from
        the true balance, entry by entry; newest first, an undated entry
        last, under Earlier; a mission at its banked time, an older one
        at the end of its period; a purchase at its stored price, the
        catalog's only where none was kept; a trade with the other
        trader's codename, an older one "Trade"; each entry's link to
        its source; the CSV's columns, one row an entry.
     B. The Service book: this week, last week, and all time are
        totalsOf's; each week's runs and its rest row add up to the
        week's total, the "Week after" counting back from it; earlier
        weeks one row each; the date of the first run that carries its
        points; twelve weeks in the chart, the last this week; a week
        labeled by its Monday (UTC); the CSV's columns.
     C. The data: depot.banked keeps a time (the earlier wins in a
        merge, and an old 1 over any time); a trade keeps a valid
        codename only; the run keeps its service points (withRunPoints).
     D. The ways in: the picture menu's coin and logbook, the You head's,
        the results card's coin and service totals, the Yours rows
        without accounts, and release-check runs this gate in both builds.
   The build (_site): both pages, their help, the Trades kind only with
   accounts, the You menu's rows.
   Browser (BASE_URL), seeded, light and dark, 390 and 1440 px:
     E. The Pay book: the figures equal ledgerOf in the page, the top
        row's balance after is the Balance figure; All, Earned, Spent and
        the kind filter; every row a link to its source; Export CSV's
        columns; the list's structure for a screen reader (a heading for
        each day, a list of links, the figures in words); no sideways
        scroll; no layout shift; no console error.
     F. The Service book: the figures equal totalsOf; the chart's twelve
        weeks and its table; the runs and the line about older runs;
        Export CSV's columns.
     G. Empty states for a fresh profile, with Take a test.
     H. /stats/?run=<id> opens that run's row; an id no longer kept says
        so.

   Run: node scripts/check-books.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-books.mjs
   BOOKS_SHOTS=<dir> also saves screenshots. */

import { existsSync, readFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "../src/assets/js/engine/depot.js";
import * as S from "../src/assets/js/engine/service.js";
import * as BK from "../src/assets/js/engine/books.js";
import { withRunPoints } from "../src/assets/js/service-report.js";
import { localDayIso } from "../src/assets/js/util/format.js";
import { QUARTERS_SHOWN } from "./lib/help-switch.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let fails = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  if (!ok) fails++;
};
const DAY = 86400000;

/* A seeded profile, as of `now`: a week of runs, the newest with their
   service points, three weeks of service, missions and an achievement
   banked (one with a time, one without), a supply drop, a Depot purchase
   at a stored price, a quarters step, and two trades. The same builder
   runs in the page (E to H), so both see one profile. */
function seedProfile(nowMs, { localDayIso: day, weekOf, weekStart }) {
  const DAY = 86400000;
  const now = new Date(nowMs);
  const iso = (ms) => new Date(ms).toISOString();
  const sessions = [];
  for (let n = 6; n >= 0; n--) {
    for (let k = 0; k < 3; k++) {
      const at = Math.min(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9 + k).getTime(), nowMs - (3 - k) * 60000 - n * 1000);
      sessions.push({ id: `s_${n}_${k}`, at: iso(at), mode: k === 1 ? "words" : "time", duration: k === 1 ? undefined : 60, len: k === 1 ? "w:50" : undefined, wpm: 40 + k, raw: 44, acc: 97, cons: 80, chars: 600, correctChars: 590, errors: 3, ms: 60000, layout: "qwerty" });
    }
  }
  sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
  /* The newest runs of this week carry their points (from release 349);
     the older ones do not. */
  const thisWeek = weekOf(nowMs);
  const wk = (k) => weekOf(weekStart(thisWeek) - k * 7 * DAY);
  let svc = 0;
  const marked = sessions.filter((s) => weekOf(Date.parse(s.at)) === thisWeek).slice(0, 4);
  marked.forEach((s, i) => { s.svc = [57, 1498, 41, 594][i]; svc += s.svc; });
  const service = { [thisWeek]: { pts: svc + 2000, ms: 0, runs: 6 }, [wk(1)]: { pts: 18450, ms: 5, runs: 40 }, [wk(3)]: { pts: 4120, ms: 1, runs: 9 }, [wk(14)]: { pts: 3600, ms: 1, runs: 5 } };
  service[thisWeek].ms = Math.min(5, Math.floor(service[thisWeek].pts / 3600));
  const today = day(now);
  const monday = day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)));
  const lastMonday = day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) - 7));
  const drop = sessions[0];
  return {
    sessions,
    service,
    serviceLast: null,
    daily: {},
    depot: {
      banked: { [`daily:${today}`]: iso(nowMs - 30 * 60000), [`weekly:${lastMonday}`]: 1, "ach:first-session": 1 },
      drops: { [today]: { n: 12, at: drop.at } },
      bought: { "band-olive": { at: iso(nowMs - DAY - 3600000), price: 40 }, "frame-rope": { at: iso(nowMs - 2 * DAY) }, "q:step-2": { at: iso(nowMs - 3 * DAY), price: 250 } },
      sold: {},
      buys: {},
      trades: {
        tr0001: { at: iso(nowMs - 4 * DAY), in: [], out: ["frame-leaves"], coins: 120, handle: "QuietHeron042" },
        tr0002: { at: iso(nowMs - 9 * DAY), in: [], out: [], coins: 1000 },
        tr0003: { at: iso(nowMs - 8 * DAY), in: ["band-olive"], out: [], coins: 0, handle: "QuietHeron042" },
      },
    },
    _monday: monday,
  };
}

/* ------------------------------------------------------------ A */
console.log("\n## A. The Pay book");
const NOW = new Date(2026, 11, 10, 15, 30);
const P = seedProfile(+NOW, { localDayIso, weekOf: S.weekOf, weekStart: S.weekStart });
const L = D.ledgerOf(P, NOW);
const pb = BK.payBook(P, NOW, { names: { "first-session": "First keystroke" } });
chk(pb.summary.balance === L.balance && pb.summary.earned === L.earnedTotal && pb.summary.spent === L.spentTotal && pb.summary.traded === L.traded + L.soldTotal, "the four figures are the ledger's", JSON.stringify(pb.summary));
chk(pb.entries.length > 0 && pb.entries[0].bal === L.balance, "the newest entry's balance after is the true balance", `${pb.entries[0] && pb.entries[0].bal} vs ${L.balance}`);
chk(pb.entries.every((e, i) => i === 0 || e.bal === pb.entries[i - 1].bal - pb.entries[i - 1].coins), "each balance after counts back from the one above it by that entry's coins");
const dated = pb.entries.filter((e) => e.at);
chk(dated.every((e, i) => i === 0 || e.at <= dated[i - 1].at) && pb.entries.findIndex((e) => !e.at) >= dated.length, "newest first, with an undated entry last");
const ach = pb.entries.find((e) => e.key === "ach:first-session");
chk(ach && ach.at === "" && ach.what === "Achievement: First keystroke" && BK.dayKey(ach.at) === "" && ach.href === "/stats/#achievements", "an older achievement has no date, goes under Earlier, is named, and opens Stats' achievements", JSON.stringify(ach));
const daily = pb.entries.find((e) => e.key === `daily:${localDayIso(NOW)}`);
chk(daily && daily.at === P.depot.banked[daily.key] && daily.what === "Daily mission" && daily.href === "/you/missions/" && daily.coins === D.REWARDS.daily, "a mission banked from release 349 sits at its time and opens Missions", JSON.stringify(daily));
const weekly = pb.entries.find((e) => e.key.startsWith("weekly:"));
chk(weekly && /^Weekly mission, week of [A-Z][a-z]+ \d+$/.test(weekly.what) && new Date(weekly.at).getHours() === 23 && new Date(weekly.at).getDay() === 0, "an older weekly mission sits at the end of its week (Sunday, 23:59)", JSON.stringify(weekly));
const olive = pb.entries.find((e) => e.key === "buy:band-olive");
const rope = pb.entries.find((e) => e.key === "buy:frame-rope");
chk(olive && olive.coins === -40 && olive.what === "Bought the Olive drab bandana" && olive.href === "/you/shop/#item-band-olive", "a purchase lists at its stored price and opens its item in the Shop", JSON.stringify(olive));
chk(rope && rope.coins === -D.priceOf(D.itemById("frame-rope")), "a purchase with no stored price lists at the catalog's", JSON.stringify(rope));
const step = pb.entries.find((e) => e.key === "buy:q:step-2");
/* site.quarters.shown (put away on December 20, 2026): in node there is no page, so the room counts as shown; a stand-in page with no gt-quarters meta says it is away. */
chk(step && step.coins === -250 && step.kind === "quarters" && step.what === "Built step 2 of your room" && step.href === "/you/room/", "a quarters step lists at its price and opens Your room", JSON.stringify(step));
{
  const had = globalThis.document;
  globalThis.document = { querySelector: () => null };
  let away;
  try { away = BK.payBook(P, NOW).entries.find((e) => e.key === "buy:q:step-2"); } finally { if (had === undefined) delete globalThis.document; else globalThis.document = had; }
  chk(away && away.coins === -250 && away.kind === "depot" && away.what === "A purchase" && !away.item && away.href === "", "with the room put away, a past room purchase stays as a line at its price, listed with the Shop's, and names, draws and links nothing", JSON.stringify(away));
}
const t1 = pb.entries.find((e) => e.key === "trade:tr0001"), t2 = pb.entries.find((e) => e.key === "trade:tr0002");
chk(t1 && t1.what === "Trade with QuietHeron042" && t1.sub === "Gave the Autumn leaves frame" && t1.href === "/you/trades/", "a trade names the other trader and what changed hands", JSON.stringify(t1));
chk(t2 && t2.what === "Trade" && !pb.entries.some((e) => e.key === "trade:tr0003"), "an older trade reads Trade, and a trade that moved no coins is not listed");
const drop = pb.entries.find((e) => e.kind === "drop");
chk(drop && drop.href === `/stats/?run=${P.sessions[0].id}` && drop.sub === "From a time 60s run" && drop.coins === 12, "a supply drop opens the run that brought it", JSON.stringify(drop));
const svcE = pb.entries.filter((e) => e.kind === "service");
chk(svcE.length === L.earned.filter((e) => e.kind === "service").length && svcE.every((e) => /^Service milestone \d, week of [A-Z][a-z]+ \d+$/.test(e.what) && e.href === "/you/service/"), "each Service milestone is listed, by its week, and opens the Service book", svcE.map((e) => e.what).slice(0, 3).join("; "));
{
  const sid = L.earned.find((e) => e.kind === "service" && S.parseServiceId(e.id).week < S.weekOf(+NOW)).id;
  const late = { ...P, depot: { ...P.depot, banked: { ...P.depot.banked, [sid]: NOW.toISOString(), [`weekly:${P._monday}`]: NOW.toISOString() } } };
  const lb = BK.payBook(late, NOW);
  const e = lb.entries.find((x) => x.key === sid);
  const end = S.weekStart(S.parseServiceId(sid).week) + 7 * DAY - 1;
  chk(e && Date.parse(e.at) === end, "a milestone of a past week, first banked when a page counted it later, sits at its week's end", JSON.stringify(e && e.at));
}
chk(BK.PAY_KINDS.map((k) => k[0]).join() === "mission,achievement,drop,service,depot,quarters,trade" && pb.entries.every((e) => BK.PAY_KINDS.some((k) => k[0] === e.kind)), "every entry is one of the filter's seven kinds");
const pcsv = BK.payCsv(pb.entries).trim().split("\n");
chk(pcsv[0] === "Date,Time,Kind,What,Detail,Coins,Balance after" && pcsv.length === pb.entries.length + 1, "the Pay book's CSV: its columns, and one row an entry", pcsv[0]);
chk(BK.payCsv([{ at: "", kind: "trade", what: 'A, "b"', sub: "", coins: 1, bal: 1 }]).includes('"A, ""b"""'), "a CSV cell with a comma or a quote is quoted");

/* One balance everywhere: once the account service keeps the coins, its figure is the balance, what has not arrived is an entry, and so is any difference, so the list still adds up. */
{
  const runs = (b) => b.entries.every((e, i) => e.bal === b.summary.balance - b.entries.slice(0, i).reduce((a, x) => a + x.coins, 0));
  const same = BK.payBook(P, NOW, { account: { coins: L.balance, way: 0 } });
  chk(same.summary.balance === L.balance && same.entries.length === pb.entries.length && !same.summary.way, "an account that agrees adds no entry");
  const held = BK.payBook(P, NOW, { account: { coins: L.balance - 150, way: 150 } });
  chk(held.summary.balance === L.balance - 150 && held.summary.way === 150 && held.entries.length === pb.entries.length + 1 && held.entries[0].what === "On the way" && held.entries[0].coins === -150 && held.entries[0].bal === L.balance - 150 && held.entries[1].bal === L.balance && runs(held), "coins on the way are one entry at the top, and the balance is the account's", JSON.stringify(held.entries.slice(0, 2)));
  const off = BK.payBook(P, NOW, { account: { coins: L.balance + 20, way: 0 } });
  chk(off.summary.balance === L.balance + 20 && off.entries[0].what === "Set right by your account" && off.entries[0].coins === 20 && runs(off), "a difference between the two counts is said, once, at the top", JSON.stringify(off.entries[0]));
  chk([held, off].every((b) => b.entries.every((e) => BK.kindName(e.kind))), "every entry has a kind's name in the CSV");
}

/* ------------------------------------------------------------ B */
console.log("\n## B. The Service book");
const sb = BK.serviceBook(P, +NOW);
const T = S.totalsOf(P, +NOW);
chk(sb.summary.week === T.week.pts && sb.summary.last === T.last.pts && sb.summary.all === T.all.pts, "this week, last week, and all time are the profile's totals", JSON.stringify(sb.summary));
const thisWeek = S.weekOf(+NOW);
const wkRows = sb.runs.filter((r) => r.week === thisWeek);
chk(wkRows.reduce((a, r) => a + r.pts, 0) === T.week.pts && wkRows[0].after === T.week.pts && wkRows.every((r, i) => i === 0 || r.after === wkRows[i - 1].after - wkRows[i - 1].pts), "this week's runs and its rest row add up to its total, the week after counting back from it");
const rest = wkRows.find((r) => r.rest);
chk(rest && rest.what === "Earlier this week" && rest.pts === 2000 && rest.first, "the week the runs begin in gets one row of what came before them", JSON.stringify(rest));
chk(wkRows.filter((r) => !r.rest).every((r) => r.href === `/stats/?run=${r.id}`), "each run opens in Stats");
const first = sb.runs.find((r) => r.pts === 1498);
chk(first && first.ms && first.ms.from === 1 && first.ms.coins === S.MILESTONE_COINS, "the run that reached a milestone says which, and its coins", JSON.stringify(first && first.ms));
chk(sb.weeks.length === 3 && sb.weeks[0].week === S.weekOf(S.weekStart(thisWeek) - 7 * DAY) && sb.weeks.every((w, i) => i === 0 || w.week < sb.weeks[i - 1].week), "earlier weeks, one row each, newest first", JSON.stringify(sb.weeks));
chk(sb.since === P.sessions.filter((s) => typeof s.svc === "number").map((s) => s.at).sort()[0], "the first run that carries its points dates the line under the list");
chk(sb.chart.length === 12 && sb.chart[11].now && sb.chart[11].week === thisWeek && sb.chart[10].pts === 18450 && sb.chart[10].ms === 5 && sb.chart[10].coins === S.WEEK_COIN_CAP, "the chart has twelve weeks, the last this week, each with its milestones and coins");
chk(BK.weekLabel("2026-W50") === "December 7" && new Date(S.weekStart("2026-W50")).toISOString() === "2026-12-07T00:00:00.000Z", "a week is labeled by its Monday, 00:00 UTC");
const scsv = BK.serviceCsv(sb).trim().split("\n");
chk(scsv[0] === "Date,Time,Week of,What,Points,Week after" && scsv.length === sb.runs.length + sb.weeks.length + 1, "the Service book's CSV: its columns, a row a run and a week", scsv[0]);
const none = BK.serviceBook({}, +NOW);
chk(none.runs.length === 0 && none.weeks.length === 0 && none.summary.all === 0 && none.since === "", "a fresh profile's Service book is empty");
chk(BK.payBook({}, NOW).entries.length === 0, "and so is its Pay book");

/* ------------------------------------------------------------ C */
console.log("\n## C. The data");
const stamp = D.bankStamp(NOW);
chk(stamp === NOW.toISOString() && D.bankedAt(stamp) === stamp && D.bankedAt(1) === "", "banked keeps the time an id was first banked; an old 1 has none");
const tradeOk = D.cleanTrade("tr0009", { at: "2026-12-01T00:00:00Z", in: [], out: [], coins: 5, handle: "QuietHeron042" });
const tradeBad = D.cleanTrade("tr0009", { at: "2026-12-01T00:00:00Z", in: [], out: [], coins: 5, handle: "<b>x</b>" });
chk(tradeOk && tradeOk.handle === "QuietHeron042" && tradeBad && !tradeBad.handle, "a trade keeps a codename, and only a valid one");
const wp = { sessions: [{ id: "r1", at: "2026-12-08T10:00:00Z" }, { id: "r2", at: "2026-12-08T11:00:00Z" }] };
withRunPoints(wp, "r2", 59.6);
chk(wp.sessions[1].svc === 60 && wp.sessions[0].svc === undefined, "a run keeps its own service points, as a whole number");
chk(/withRunPoints\(p, runId/.test(read("src/assets/js/service-report.js")) && /markRunPoints\(/.test(read("src/assets/js/share/ghost.js")) && /markRunPoints\(result\._runId/.test(read("src/assets/js/pages/practice-boot.js")), "the test, a long run and a race against a shared run each store the run's points");

/* ------------------------------------------------------------ D */
console.log("\n## D. The ways in");
const pm = read("src/_includes/partials/nav/picture-menu.njk");
chk(/class="pm-card__coins" href="\/you\/pay\/"/.test(pm) && /href="\/you\/service\/" data-pm-service/.test(pm), "your picture's menu: the coin opens the Pay book and the logbook the Service book");
const head = read("src/_includes/partials/you/header.njk");
chk(/href="\/you\/pay\/"/.test(head) && /href="\/you\/service\/" data-you-service/.test(head), "the You page's head: the coin opens the Pay book and the logbook the Service book");
const tallies = read("src/assets/js/fx/tallies.js");
chk(/href: "\/you\/pay\/"/.test(tallies) && /href: "\/you\/service\/"/.test(tallies), "on the results card, Earned's coin total and service total open the books");
const nav = read("src/_data/navigation.js");
/* Release 367: your picture's menu shows its card in both builds, so its
   coin and logbook open the books without accounts too, and the two rows
   are rows of You's page alone (no `panel`), after Personal bests. */
chk(!/\{%-? if site\.accounts\.enabled %\}\s*<div class="pm-card"/.test(pm) && /<div class="pm-card" data-pm-card>/.test(pm), "your picture's menu shows its card, and so the two ways in, in both builds");
chk(/label: "Personal bests"[^\n]*\n[\s\S]{0,700}?\.\.\.\(ACCOUNTS \? \[\] : \[\s*\{ label: "Pay book", href: "\/you\/pay\/", icon: "scroll-text",[^\n]*\n\s*\{ label: "Service book", href: "\/you\/service\/", icon: "notebook-pen",/.test(nav), "without accounts, You's page lists both books after Personal bests");
chk(/const BOTH_BUILDS = \[[^\]]*"books"/.test(read("scripts/release-check.mjs")), "release-check runs this gate in both builds");

/* ------------------------------------------------------------ build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const unq = (html) => html.replace(/="([^"\s>]*)"/g, "=$1");
const API = built ? apiOf(readFileSync(join(SITE, "index.html"), "utf8")) : null;
if (built) {
  console.log(`\n## The build, with accounts ${API ? "on" : "off"}`);
  const pay = existsSync(join(SITE, "you/pay/index.html")) ? unq(readFileSync(join(SITE, "you/pay/index.html"), "utf8")) : "";
  const svc = existsSync(join(SITE, "you/service/index.html")) ? unq(readFileSync(join(SITE, "you/service/index.html"), "utf8")) : "";
  chk(pay && svc, "both books are built");
  chk(/<title>Pay book/.test(pay) && /<title>Service book/.test(svc), "each has its title");
  chk(/id=pay-help/.test(pay) && /id=service-help/.test(svc) && /data-opens=pay-help/.test(pay) && /data-opens=service-help/.test(svc), "each has its help sheet, opened by the title's button");
  chk(API ? /<option value=trade>Trades/.test(pay) : !/value=trade/.test(pay), "the Trades kind only with accounts");
  chk(API ? />Traded or sold</.test(pay) : />Sold back</.test(pay) && !/Traded or sold/.test(pay), "the fourth figure says trades only with accounts");
  chk(/Export CSV/.test(pay) && /Export CSV/.test(svc), "both say Export CSV");
  chk(/page-books\.css/.test(pay) && existsSync(join(SITE, "assets/css/page-books.css")), "the books' own CSS bundle");
  const menu = unq(readFileSync(join(SITE, "menu/you/index.html"), "utf8"));
  chk(/href=\/you\/pay\/[^>]*>/.test(menu) && /href=\/you\/service\/[^>]*>/.test(menu), "You's page links both books (its head's coin and logbook)");
  chk(API ? !/>Pay book</.test(menu) : />Pay book</.test(menu) && />Service book</.test(menu), API ? "with accounts, You's page has no rows of its own for them" : "without accounts, You's page lists both books as rows");
}

/* ------------------------------------------------------------ E-H */
if (B && built) {
  console.log(`\n## E to H. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const SHOTS = process.env.BOOKS_SHOTS ? resolve(process.env.BOOKS_SHOTS) : "";
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const ME = "QuietOtter";
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  const tag = API ? "on" : "off";
  const seedSrc = seedProfile.toString();

  async function open(path, { width = 390, theme = "light", fresh = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 2, serviceWorkers: "block", acceptDownloads: true });
    await ctx.addInitScript((t) => {
      try { localStorage.setItem("tt:theme", t); } catch {}
      window.__cls = 0;
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
    }, theme);
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    /* A resource another host refuses (the sandbox's network) is not the page's error. */
    p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
    p.on("requestfailed", (r) => { if (r.url().startsWith(B) && !/ERR_ABORTED/.test((r.failure() || {}).errorText || "")) errors.push(`failed: ${r.url()}`); });
    if (API) {
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname === "/inbox/count") return json(r, { unseen: 0, groups: 0 });
        if (req.method() !== "GET") return json(r, { ok: true });
        return json(r, { error: "not_found" }, 404);
      });
    }
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    if (API) await p.evaluate((me) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })), ME);
    await p.evaluate(async ({ src, fresh }) => {
      const m = await import("/assets/js/profiles.js");
      const f = await import("/assets/js/util/format.js");
      const s = await import("/assets/js/engine/service.js");
      const seed = new Function(`return (${src})`)();
      m.updateActive((x) => {
        x.sessions = []; x.daily = {}; x.depot = {}; x.service = {}; x.serviceLast = null; x.achievements = [];
        if (!fresh) { const y = seed(Date.now(), { localDayIso: f.localDayIso, weekOf: s.weekOf, weekStart: s.weekStart }); delete y._monday; Object.assign(x, y); }
        return x;
      });
    }, { src: seedSrc, fresh });
    await p.goto(B + path, { waitUntil: "load" });
    await p.waitForTimeout(400);
    return { ctx, p, errors };
  }
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${name}-${tag}.png`), fullPage: true }); };
  const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const csvHead = async (p) => {
    const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 5000 }), p.click("[data-book-csv]")]);
    const path = await dl.path();
    return { name: dl.suggestedFilename(), head: readFileSync(path, "utf8").split("\n")[0], rows: readFileSync(path, "utf8").trim().split("\n").length - 1 };
  };

  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const at = `${theme}, ${width} px`;
      /* E. The Pay book */
      {
        const { ctx, p, errors } = await open("/you/pay/", { width, theme });
        const got = await p.evaluate(async (QS) => {
          const d = await import("/assets/js/engine/depot.js");
          const m = await import("/assets/js/profiles.js");
          const l = d.ledgerOf(m.getActive(), new Date());
          const fig = (n) => document.querySelector(`[data-fig="${n}"]`).textContent;
          const rows = [...document.querySelectorAll("[data-book-list] .book-row")];
          const sr = rows[0] ? rows[0].querySelector(".book-row__said") : null;
          const groups = [...document.querySelectorAll("[data-book-list] .glist__group")];
          return {
            l: { balance: l.balance, earned: l.earnedTotal, spent: l.spentTotal, traded: l.traded + l.soldTotal },
            figs: { balance: fig("balance"), earned: fig("earned"), spent: fig("spent"), traded: fig("traded") },
            topBal: rows[0] ? rows[0].querySelector(".book-row__bal").textContent : "",
            n: rows.length,
            hrefs: rows.map((r) => r.getAttribute("href") || ""),
            sr: sr ? sr.textContent : "",
            figHidden: rows.every((r) => r.querySelector(".book-row__fig").getAttribute("aria-hidden") === "true"),
            structure: groups.length > 0 && groups.every((g) => g.querySelector(":scope > h2.glist__title") && g.querySelector(QS ? ":scope > ul > li > a.book-row" : ":scope > ul > li > .book-row") && g.getAttribute("aria-labelledby") === g.querySelector("h2").id),
            heads: groups.map((g) => g.querySelector("h2").textContent),
            full: !document.querySelector("[data-book-full]").hidden && document.getElementById("pay-empty").hidden,
            h1: document.querySelector("h1").textContent.trim(),
          };
        }, QUARTERS_SHOWN);
        const n = (v) => Math.abs(v).toLocaleString("en-US");
        chk(got.figs.balance === n(got.l.balance) && got.figs.earned === n(got.l.earned) && got.figs.spent === n(got.l.spent) && got.figs.traded === (got.l.traded ? `+${n(got.l.traded)}` : "0"), `Pay book (${at}): the four figures are ledgerOf's`, JSON.stringify(got.figs) + " " + JSON.stringify(got.l));
        chk(got.topBal === got.figs.balance, `Pay book (${at}): the newest row's balance after is the Balance figure`, `${got.topBal} vs ${got.figs.balance}`);
        chk(got.full && got.h1 === "Pay book" && got.n >= 8, `Pay book (${at}): the book shows, with its entries`, `${got.n} rows`);
        const LINKS = QUARTERS_SHOWN ? /^\/(you\/(missions|service|room|trades)\/|you\/shop\/#item-[a-z0-9-]+|stats\/(\?run=[A-Za-z0-9_-]+|#achievements|#contribution))$/ : /^\/(you\/(missions|service|trades)\/|you\/shop\/#item-[a-z0-9-]+|stats\/(\?run=[A-Za-z0-9_-]+|#achievements|#contribution))$/;
        /* With the room put away, a past room purchase is a line with no link (one row in this profile). */
        const plain = got.hrefs.filter((h) => !h).length;
        chk(got.hrefs.filter((h) => h).every((h) => LINKS.test(h)) && (QUARTERS_SHOWN ? plain === 0 : plain === 1), `Pay book (${at}): every row is a link to its source${QUARTERS_SHOWN ? "" : ", except the past room purchase, a line that links nowhere, and no link leads to Your room"}`, got.hrefs.filter((h) => !LINKS.test(h)).join(" "));
        chk(got.structure && got.figHidden && /^, [\d,]+ coins? (earned|spent), balance [\d,]+ after$/.test(got.sr) && got.heads[0] === "Today" && got.heads[got.heads.length - 1] === "Earlier", `Pay book (${at}): for a screen reader, a heading for each day, a list of links, the figures in words`, `${got.sr} | ${got.heads.join(", ")}`);
        chk((await wide(p)) <= 0, `Pay book (${at}): no sideways scroll`);
        if (theme === "dark" && width === 390) await shot(p, "pay-390-dark");
        if (theme === "light" && width === 1440) await shot(p, "pay-1440-light");
        if (width === 390) {
          await p.click('.seg__opt[data-way="out"]');
          const out = await p.evaluate(() => ({ pressed: document.querySelector('.seg__opt[data-way="out"]').getAttribute("aria-pressed"), ns: [...document.querySelectorAll("[data-book-list] .book-row__n")].map((e) => e.textContent) }));
          chk(out.pressed === "true" && out.ns.length > 0 && out.ns.every((t) => t.startsWith("−")), `Pay book (${at}): Spent shows only coins spent`, out.ns.join(" "));
          await p.click('.seg__opt[data-way="in"]');
          const inn = await p.evaluate(() => [...document.querySelectorAll("[data-book-list] .book-row__n")].map((e) => e.textContent));
          chk(inn.length > 0 && inn.every((t) => t.startsWith("+")), `Pay book (${at}): Earned shows only coins earned`);
          await p.click('.seg__opt[data-way="all"]');
          const kindOpts = await p.evaluate(() => [...document.querySelectorAll("[data-book-kind] option")].map((o) => o.value));
          chk(kindOpts.includes("quarters") === QUARTERS_SHOWN, `Pay book (${at}): the Room kind is in the filter only while the room is shown`, kindOpts.join(","));
          const spentHelp = await p.evaluate(() => (document.getElementById("pay-about") || document.body).textContent);
          chk(QUARTERS_SHOWN ? /Coins paid for gear in the Shop and for your room\./.test(spentHelp) : /Coins paid for things in the Shop\./.test(spentHelp) && !/for your room/.test(spentHelp), `Pay book (${at}): the Spent help line is true in this build`);
          await p.selectOption("[data-book-kind]", "depot");
          const dep = await p.evaluate(() => [...document.querySelectorAll("[data-book-list] .book-row")].map((r) => r.getAttribute("href")));
          /* The past room purchase is among them while the room is away, with no link. */
          chk(dep.length === (QUARTERS_SHOWN ? 2 : 3) && dep.filter(Boolean).length === 2 && dep.filter(Boolean).every((h) => h.startsWith("/you/shop/#item-")), `Pay book (${at}): a kind shows only its entries`, dep.join(" "));
          const c = await csvHead(p);
          chk(c.head === "Date,Time,Kind,What,Detail,Coins,Balance after" && c.rows === (QUARTERS_SHOWN ? 2 : 3) && /^guerillatype-pay-book-\d{4}-\d\d-\d\d\.csv$/.test(c.name), `Pay book (${at}): Export CSV downloads what the filter shows, with its columns`, `${c.name} ${c.head} ${c.rows}`);
          await p.selectOption("[data-book-kind]", "achievement");
          await p.click('.seg__opt[data-way="out"]');
          chk(await p.evaluate(() => !document.querySelector("[data-book-none]").hidden && !document.querySelector("[data-book-list] .book-row")), `Pay book (${at}): a filter that matches nothing says so`);
          await p.keyboard.press("Tab");
        }
        const cls = await p.evaluate(() => window.__cls);
        chk(cls < 0.05, `Pay book (${at}): no layout shift`, cls.toFixed(4));
        chk(!errors.length, `Pay book (${at}): no console errors`, errors.join(" | "));
        await ctx.close();
      }
      /* F. The Service book */
      {
        const { ctx, p, errors } = await open("/you/service/", { width, theme });
        const got = await p.evaluate(async () => {
          const s = await import("/assets/js/engine/service.js");
          const m = await import("/assets/js/profiles.js");
          const t = s.totalsOf(m.getActive(), Date.now());
          const fig = (n) => document.querySelector(`[data-fig="${n}"]`).textContent;
          const groups = [...document.querySelectorAll("[data-book-list] .glist__group")];
          return {
            t: { week: t.week.pts, last: t.last.pts, all: t.all.pts },
            figs: { week: fig("week"), last: fig("last"), all: fig("all") },
            bars: document.querySelectorAll("[data-svc-chart] .svc-week").length,
            tips: [...document.querySelectorAll("[data-svc-chart] .svc-week")].every((g) => /^Week of [A-Z][a-z]+ \d+: [\d,]+ service points\./.test(g.getAttribute("data-tip") || "")),
            svgLabel: (document.querySelector("[data-svc-chart] svg") || { getAttribute: () => "" }).getAttribute("aria-label"),
            tableRows: document.querySelectorAll("[data-svc-rows] tr").length,
            runs: document.querySelectorAll("[data-book-list] a.book-row").length,
            marked: (m.getActive().sessions || []).filter((r) => r.svc > 0).length,
            top: (document.querySelector("[data-book-list] .book-row__bal") || {}).textContent || "",
            rest: [...document.querySelectorAll("[data-book-list] .book-row--plain .glist__label")].map((e) => e.firstChild.textContent),
            foot: (document.querySelector("#svc-weeks .glist__footnote") || {}).textContent || "",
            weeks: document.querySelectorAll("#svc-weeks .book-row").length,
            structure: groups.length > 0 && groups.every((g) => g.querySelector(":scope > h2.glist__title")),
          };
        });
        const n = (v) => v.toLocaleString("en-US");
        chk(got.figs.week === n(got.t.week) && got.figs.last === n(got.t.last) && got.figs.all === n(got.t.all), `Service book (${at}): the figures are the profile's totals`, JSON.stringify(got.figs));
        chk(got.top === got.figs.week, `Service book (${at}): the newest run's week after is this week's figure`, `${got.top} vs ${got.figs.week}`);
        chk(got.bars === 12 && got.tips && /twelve weeks/.test(got.svgLabel) && got.tableRows === 12, `Service book (${at}): the chart's twelve weeks, each with its words, and the table under it`);
        chk(got.runs === got.marked && got.marked > 0 && got.rest.includes("Earlier this week") && got.weeks === 3 && /^Runs before [A-Z][a-z]+ \d+, \d{4} show by the week\.$/.test(got.foot) && got.structure, `Service book (${at}): the runs, the rest of the week, earlier weeks, and the line about older runs`, `${got.runs} runs, ${got.rest.join("/")}, ${got.weeks} weeks, "${got.foot}"`);
        if (theme === "light" && width === 390) await shot(p, "service-390-light");
        if (theme === "dark" && width === 1440) await shot(p, "service-1440-dark");
        await p.click(".svc-table > summary");
        chk(await p.evaluate(() => document.querySelector("[data-svc-table]").open && document.querySelector("[data-svc-table] table").getBoundingClientRect().height > 100), `Service book (${at}): Show as a table opens the table`);
        await p.click(".svc-table > summary");
        if (width === 390) {
          const c = await csvHead(p);
          chk(c.head === "Date,Time,Week of,What,Points,Week after" && c.rows === got.marked + 1 + 3 && /^guerillatype-service-book-/.test(c.name), `Service book (${at}): Export CSV, with its columns`, `${c.name} ${c.head} ${c.rows}`);
        }
        chk((await wide(p)) <= 0, `Service book (${at}): no sideways scroll`);
        const cls = await p.evaluate(() => window.__cls);
        chk(cls < 0.05, `Service book (${at}): no layout shift`, cls.toFixed(4));
        chk(!errors.length, `Service book (${at}): no console errors`, errors.join(" | "));
        await ctx.close();
      }
    }
  }

  /* G. Empty states */
  for (const [path, line] of [["/you/pay/", "Your coins show here."], ["/you/service/", "Your service points show here."]]) {
    const { ctx, p, errors } = await open(path, { fresh: true });
    const e = await p.evaluate(() => {
      const box = document.querySelector(".ap-empty");
      const a = box && box.querySelector("a");
      return { shown: !!box && !box.hidden, line: box ? box.querySelector(".ap-empty__line").textContent : "", a: a ? [a.textContent, a.getAttribute("href")] : [], full: document.querySelector("[data-book-full]").hidden };
    });
    chk(e.shown && e.full && e.line.replace(/\u2019/g, "'") === line && e.a[0] === "Take a test" && e.a[1] === "/", `${path} with a fresh profile: the empty state, with Take a test`, JSON.stringify(e));
    chk(!errors.length, `${path} with a fresh profile: no console errors`, errors.join(" | "));
    await ctx.close();
  }

  /* H. One run in Stats */
  {
    const { ctx, p, errors } = await open("/stats/?run=s_0_2");
    /* Stats draws in parts; wait for the row, up to ten seconds. */
    await p.waitForFunction(() => { const li = document.querySelector('.day-run[data-session-id="s_0_2"]'); return li && li.hasAttribute("data-run-here"); }, null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const li = document.querySelector('.day-run[data-session-id="s_0_2"]');
      return { here: !!li && li.hasAttribute("data-run-here"), open: !!li && li.querySelector(".day-run__details").open, seen: !!li && li.getBoundingClientRect().top < innerHeight && li.getBoundingClientRect().bottom > 0 };
    });
    chk(r.here && r.open && r.seen, "/stats/?run=<id> opens that run's row, in view", JSON.stringify(r));
    await p.goto(`${B}/stats/?run=gone_1`, { waitUntil: "load" });
    await p.waitForFunction(() => /no longer kept/.test((document.getElementById("contrib-detail") || {}).textContent || ""), null, { timeout: 10000 }).catch(() => {});
    const g = await p.evaluate(() => { const d = document.getElementById("contrib-detail"); return d && !d.hidden ? d.textContent : ""; });
    chk(/This run is no longer kept in this browser\./.test(g), "an id no longer kept says so", g.slice(0, 120));
    chk(!errors.length, "Stats with ?run=: no console errors", errors.join(" | "));
    await ctx.close();
  }
  await browser.close();
} else if (!B) console.log("\n(no BASE_URL: the browser checks E to H are skipped)");

console.log(fails ? `\n${fails} failed` : "\nAll passed");
process.exit(fails ? 1 : 0);
