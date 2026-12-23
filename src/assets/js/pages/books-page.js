/* The Pay book and the Service book (release 349; src/you-pay.njk,
   src/you-service.njk; plans/service-mark-and-books.md, "Release B", the
   board approved December 8, 2026). Both pages are worked out here, in
   the browser, from the open profile (engine/books.js), in both builds.

   Each list is a list with headers, not a table: a heading for each day
   (Today, Yesterday, "December 5, 2026", Earlier), then its entries as a
   list of links. A table's columns do not fit at 390 px, so each row's
   figures are hidden from a screen reader and said again in words, such
   as "10 coins earned, balance 1,666 after". The Service book's chart
   has a real table beside it, behind "Show as a table".

   The list shows its first 100 entries, then Show more. Export CSV
   downloads every entry the filter shows. The page paints again when
   the profile changes, here or in another tab. */

import { getActive, updateActive } from "../profiles.js";
import { bankInto } from "../engine/depot.js";
import { payBook, serviceBook, payCsv, serviceCsv, dayKey, weekLabel, MILESTONE_POINTS, MILESTONE_COINS, WEEK_COIN_CAP, MILESTONES_A_WEEK } from "../engine/books.js";
import { modeName } from "../stats/mode-names.js";
import { htmlEscape } from "../util/dom.js";
import { hasPortrait, portraitMark, fillPortraits } from "../util/shop-portrait.js";
import { localDayIso } from "../util/format.js";
import { coinsNow } from "../social/my-coins.js";

const root = document.querySelector("[data-book]");
const which = root ? root.dataset.book : "";
const PAGE = 100;
const fmt = (n) => Math.abs(Math.round(Number(n) || 0)).toLocaleString("en-US");
const signed = (n) => (n < 0 ? `−${fmt(n)}` : `+${fmt(n)}`);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDay = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };
const timeOf = (at) => new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
/* A day's heading: Today, Yesterday, or the date. */
function dayTitle(key) {
  if (!key) return "Earlier";
  const now = new Date();
  if (key === localDayIso(now)) return "Today";
  if (key === localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return "Yesterday";
  return longDay(key);
}

/* A drawing copied from a template on the page, its ids made its own, so
   no id is ever on the page twice (check-service-mark, D). */
let copies = 0;
function mark(name) {
  const t = root.querySelector(`template[data-mark="${name}"]`);
  if (!t) return "";
  const html = t.innerHTML.trim();
  const n = ++copies;
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  let out = html;
  for (const id of ids) out = out.split(`"${id}"`).join(`"${id}-b${n}"`).split(`#${id})`).join(`#${id}-b${n})`);
  return out;
}

/* The open profile, with any mission or achievement seen done banked
   first, so the book and the ledger agree (social/my-outfit.js myLedger). */
/* Set while the page saves its own banking, so that save does not paint
   the page a second time (updateActive announces it at once). */
let ownSave = false;
function profileNow(now) {
  const p = getActive();
  if (!p) return null;
  const banked = bankInto(p, now);
  if (!banked) return p;
  ownSave = true;
  try { updateActive((q) => { q.depot = banked.depot; return q; }); } finally { ownSave = false; }
  return banked;
}

function download(csv, name) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `guerillatype-${name}-${localDayIso()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const setFig = (name, text) => { const el = root.querySelector(`[data-fig="${name}"]`); if (el) el.textContent = text; };
function showFull(full) {
  root.querySelector("[data-book-full]").hidden = !full;
  const empty = root.querySelector(".ap-empty");
  if (empty) empty.hidden = full;
}

/* The mark of a purchase, a sale back or a trade (plans/shop-items.md,
   release F): the thing itself, its 24 px drawing, where the Shop has
   drawn one; a keyboard's comes from the keyboards' own code, loaded only
   when the book lists one. Until it is drawn, and for anything else, the
   row keeps its kind's mark. */
const itemMark = (e) => (!e.item ? mark(e.kind)
  : hasPortrait(e.item) ? portraitMark(e.item, 24).replace("></span>", `>${mark(e.kind)}</span>`)
  : `<span class="shop-art-mark" data-kb-art="${htmlEscape(e.item)}">${mark(e.kind)}</span>`);
async function fillMarks(list) {
  fillPortraits(list);
  const kbs = [...list.querySelectorAll("[data-kb-art]")];
  if (!kbs.length) return;
  try {
    const { portraitSvg } = await import("../keyboards/draw.js");
    for (const el of kbs) { const svg = await portraitSvg(el.dataset.kbArt, 24); if (el.isConnected && svg) { el.setAttribute("translate", "no"); el.innerHTML = svg; } }
  } catch { /* the kind's mark stays */ }
}
/* One row of a list: a link where the entry came from, or a plain row. */
function rowHtml({ href, mark: m, what, sub, n, bal, said, here }) {
  const tag = href ? "a" : "div";
  const subs = sub.filter(Boolean);
  const subHtml = subs.length ? `<span class="glist__sub">${subs.map((s, i) => (i ? `<span aria-hidden="true"> · </span><span class="visually-hidden">, </span>` : "") + s).join("")}</span>` : "";
  return `<li><${tag} class="glist__row book-row${href ? "" : " book-row--plain"}"${href ? ` href="${htmlEscape(href)}"` : ""}${here ? " data-here" : ""}>`
    + (m ? `<span class="book-row__mark" aria-hidden="true">${m}</span>` : "")
    + `<span class="glist__label">${what}${subHtml}</span>`
    + `<span class="book-row__fig" aria-hidden="true"><b class="book-row__n">${n}</b><span class="book-row__bal">${bal}</span></span>`
    + `<span class="visually-hidden book-row__said">, ${said}</span>`
    + (href ? `<span class="glist__chevron" aria-hidden="true">${mark("chevron")}</span>` : "")
    + `</${tag}></li>`;
}
/* Rows grouped under a heading each, in the order given. */
function groupsHtml(groups, prefix) {
  return groups.map(([key, title, rows], i) => `<section class="glist__group" aria-labelledby="${prefix}-g${i}"><h2 class="glist__title" id="${prefix}-g${i}">${htmlEscape(title)}</h2><ul class="glist__rows">${rows.join("")}</ul></section>`).join("");
}
function groupBy(items, keyOf) {
  const out = new Map();
  for (const it of items) { const k = keyOf(it); if (!out.has(k)) out.set(k, []); out.get(k).push(it); }
  return out;
}

/* ── The Pay book ────────────────────────────────────────────────── */
let names = null;
const pay = { way: "all", kind: "", shown: PAGE, entries: [] };
/* The achievements' names, fetched before the book is built when the
   profile holds an achievement (earned, or banked), so the book is
   built once, not again when the names arrive (release 395). */
const holdsAchievement = (p) => !!p && ((Array.isArray(p.achievements) && p.achievements.length > 0) || Object.keys((p.depot && p.depot.banked) || {}).some((k) => k.startsWith("ach:")));
async function paintPay() {
  const now = new Date();
  const p = profileNow(now);
  if (!names && holdsAchievement(p)) {
    try {
      const { ALL_ACHIEVEMENTS } = await import("../engine/achievements.js");
      names = Object.fromEntries(ALL_ACHIEVEMENTS.map((a) => [a.id, a.name]));
    } catch { names = {}; }
  }
  const here = coinsNow();
  const book = payBook(p, now, { modeName, names: names || {}, account: here.kept ? here : null });
  pay.entries = book.entries;
  setFig("balance", fmt(book.summary.balance));
  setFig("earned", fmt(book.summary.earned));
  setFig("spent", fmt(book.summary.spent));
  setFig("traded", book.summary.traded ? signed(book.summary.traded) : "0");
  showFull(book.entries.length > 0);
  drawPay();
  paintSpendable();
}
/* Signed in, once the account keeps the coins and some are still on their
   way (release 612b): a line under the figures says how many, and when. */
function paintSpendable() {
  if (!document.querySelector('meta[name="gt-api"]')) return;
  import("../social/trade-sync.js").then((m) => {
    const text = m.comingLine(m.keptPurse());
    let el = root.querySelector("[data-pay-coming]");
    if (text && !el) {
      el = document.createElement("p");
      el.className = "book-coming";
      el.setAttribute("data-pay-coming", "");
      root.querySelector(".book-tools").before(el);
    }
    if (el) { el.textContent = text; el.hidden = !text; }
  }).catch(() => {});
}
const payShown = () => pay.entries.filter((e) => (pay.way === "all" || (e.kind !== "way" && e.kind !== "count" && (pay.way === "in" ? e.coins > 0 : e.coins < 0))) && (!pay.kind || e.kind === pay.kind));
function drawPay() {
  const list = root.querySelector("[data-book-list]");
  const shown = payShown();
  root.querySelector("[data-book-none]").hidden = shown.length > 0 || !pay.entries.length;
  const some = shown.slice(0, pay.shown);
  const groups = [...groupBy(some, (e) => dayKey(e.at))].map(([key, es]) => [key, dayTitle(key), es.map((e) => rowHtml({
    href: e.href,
    mark: itemMark(e),
    what: htmlEscape(e.what),
    sub: [e.at ? timeOf(e.at) : "", htmlEscape(e.sub)],
    n: signed(e.coins),
    bal: fmt(e.bal),
    said: `${fmt(e.coins)} ${Math.abs(e.coins) === 1 ? "coin" : "coins"} ${e.kind === "way" ? "on the way" : e.kind === "count" ? (e.coins < 0 ? "taken off" : "added") : e.coins < 0 ? "spent" : "earned"}, balance ${fmt(e.bal)} after`,
  }))]);
  list.innerHTML = (some.length ? `<p class="book-heads" aria-hidden="true"><span>Coins<br>Balance after</span></p>` : "")
    + groupsHtml(groups, "pay")
    + (shown.length > some.length ? `<button type="button" class="btn btn--quiet book-more" data-book-more>Show more</button>` : "");
  fillMarks(list);
}
function wirePay() {
  for (const b of root.querySelectorAll(".seg__opt[data-way]")) {
    b.addEventListener("click", () => {
      pay.way = b.dataset.way;
      pay.shown = PAGE;
      for (const o of root.querySelectorAll(".seg__opt[data-way]")) o.setAttribute("aria-pressed", String(o === b));
      drawPay();
    });
  }
  root.querySelector("[data-book-kind]").addEventListener("change", (e) => { pay.kind = e.target.value; pay.shown = PAGE; drawPay(); });
  root.querySelector("[data-book-csv]").addEventListener("click", () => download(payCsv(payShown()), "pay-book"));
  root.querySelector("[data-book-list]").addEventListener("click", (e) => {
    if (!e.target.closest("[data-book-more]")) return;
    const at = pay.shown;
    pay.shown += PAGE;
    drawPay();
    const rows = root.querySelectorAll("[data-book-list] .book-row");
    if (rows[at]) rows[at].focus();
  });
}

/* ── The Service book ────────────────────────────────────────────── */
const svc = { shown: PAGE, weeksAll: false, book: null };
function chartSvg(chart, wide) {
  const W = wide ? 672 : 326, H = wide ? 220 : 190;
  const padL = 4, padR = 4, padT = 22, padB = 24;
  const cap = MILESTONE_POINTS * MILESTONES_A_WEEK;
  const top = Math.max(cap * 1.1, ...chart.map((w) => w.pts));
  const iw = W - padL - padR, ih = H - padT - padB;
  const slot = iw / chart.length, bw = Math.min(wide ? 34 : 16, slot * 0.62);
  const y = (v) => padT + ih - (v / top) * ih;
  const fs = wide ? 12 : 11;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Service points a week, the last twelve weeks. The same figures are in the table under it." focusable="false">`;
  s += `<line class="base" x1="${padL}" x2="${W - padR}" y1="${y(0)}" y2="${y(0)}"/>`;
  chart.forEach((w, i) => {
    const cx = padL + slot * i + slot / 2, x = cx - bw / 2;
    const tip = `Week of ${w.long}: ${fmt(w.pts)} service points.${w.ms ? ` ${w.ms === MILESTONES_A_WEEK ? "All five milestones" : `${w.ms} ${w.ms === 1 ? "milestone" : "milestones"}`}, ${fmt(w.coins)} coins.` : ""}${w.now ? " This week, still running." : ""}`;
    s += `<g class="svc-week" data-tip="${htmlEscape(tip)}"><rect class="hit" x="${(cx - slot / 2 + 1).toFixed(1)}" y="${padT - 4}" width="${(slot - 2).toFixed(1)}" height="${ih + 4}" rx="4"/>`;
    if (w.pts > 0) {
      s += `<rect class="bar${w.now ? " bar--now" : ""}" x="${x.toFixed(1)}" y="${y(w.pts).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(0) - y(w.pts)).toFixed(1)}" rx="2"/>`;
      for (let k = MILESTONE_POINTS; k <= Math.min(w.pts, cap); k += MILESTONE_POINTS) s += `<line class="tick" x1="${x.toFixed(1)}" x2="${(x + bw).toFixed(1)}" y1="${y(k).toFixed(1)}" y2="${y(k).toFixed(1)}"/>`;
    } else {
      s += `<line class="none" x1="${(cx - 3).toFixed(1)}" x2="${(cx + 3).toFixed(1)}" y1="${y(0) - 3}" y2="${y(0) - 3}"/>`;
    }
    s += `</g>`;
    if (wide || i % 2 === 1) s += `<text x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="${fs}">${w.now && wide ? "This week" : htmlEscape(w.short)}</text>`;
  });
  s += `<line class="cap" x1="${padL}" x2="${W - padR}" y1="${y(cap)}" y2="${y(cap)}"/>`;
  s += `<text class="cap-label" x="${padL}" y="${y(cap) - 6}" font-size="${fs}">Weekly cap: ${WEEK_COIN_CAP} coins</text>`;
  return s + `</svg>`;
}
const wideNow = () => matchMedia("(min-width: 900px)").matches;
function drawChart() {
  const b = svc.book;
  if (!b) return;
  root.querySelector("[data-svc-chart]").innerHTML = chartSvg(b.chart, wideNow());
}
function paintService() {
  const now = Date.now();
  const p = profileNow(new Date(now));
  const b = serviceBook(p, now, { modeName });
  svc.book = b;
  const s = b.summary;
  const msText = (n) => `points, ${n} ${n === 1 ? "milestone" : "milestones"}`;
  setFig("week", fmt(s.week));
  setFig("week-sub", s.weekMs ? msText(s.weekMs) : "points");
  setFig("last", fmt(s.last));
  setFig("last-sub", s.lastMs ? msText(s.lastMs) : "points");
  setFig("all", fmt(s.all));
  if (s.next.capped) {
    setFig("next", "None");
    setFig("next-sub", `all ${MILESTONES_A_WEEK} this week, ${WEEK_COIN_CAP} coins`);
  } else {
    setFig("next", fmt(s.next.left));
    setFig("next-sub", `points to go, +${MILESTONE_COINS} coins at ${fmt(s.next.next)}`);
  }
  const goal = root.querySelector('[data-fig="goal"]');
  if (goal) goal.style.width = `${s.next.capped ? 100 : s.next.pct}%`;
  root.querySelector("[data-svc-rows]").innerHTML = [...b.chart].reverse().map((w) => `<tr><th scope="row">${htmlEscape(w.long)}${w.now ? " (this week)" : ""}</th><td>${fmt(w.pts)}</td><td>${w.ms}</td><td>${fmt(w.coins)}</td></tr>`).join("");
  showFull(s.all > 0 || b.runs.length > 0);
  drawChart();
  drawService();
}
function drawService() {
  const b = svc.book;
  const list = root.querySelector("[data-book-list]");
  const thisWeek = b.chart[b.chart.length - 1].week;
  const some = b.runs.slice(0, svc.shown);
  const groups = [...groupBy(some, (r) => (r.at ? dayKey(r.at) : `w:${r.week}`))].map(([key, rs]) => [key, key.startsWith("w:") ? (rs[0].week === thisWeek ? "This week" : `Week of ${weekLabel(rs[0].week)}`) : dayTitle(key), rs.map((r) => {
    const ms = r.ms ? `${r.ms.n === 1 ? `Milestone ${r.ms.from}` : `Milestones ${r.ms.from} to ${r.ms.from + r.ms.n - 1}`}, +${r.ms.coins} coins` : "";
    return rowHtml({
      href: r.rest ? "" : r.href,
      what: htmlEscape(r.what),
      sub: r.rest ? [htmlEscape(r.sub || "")] : [timeOf(r.at), ms],
      n: `+${fmt(r.pts)}`,
      bal: fmt(r.after),
      said: `${fmt(r.pts)} ${r.pts === 1 ? "point" : "points"}, ${fmt(r.after)} that week after`,
    });
  })]);
  const weeks = svc.weeksAll ? b.weeks : b.weeks.slice(0, 4);
  let html = some.length ? `<p class="book-heads" aria-hidden="true"><span>Points<br>Week after</span></p>` + groupsHtml(groups, "svc") : "";
  if (b.runs.length > some.length) html += `<button type="button" class="btn btn--quiet book-more" data-book-more>Show more</button>`;
  const since = b.since ? longDay(localDayIso(new Date(b.since))) : "";
  if (b.weeks.length) {
    html += `<section class="glist__group" id="svc-weeks" aria-labelledby="svc-weeks-h"><h2 class="glist__title" id="svc-weeks-h">Earlier weeks</h2><ul class="glist__rows">`
      + weeks.map((w) => `<li><div class="glist__row book-row book-row--plain"><span class="glist__label">Week of ${htmlEscape(weekLabel(w.week))}</span><span class="glist__value">${fmt(w.pts)} points</span></div></li>`).join("")
      + (b.weeks.length > weeks.length ? `<li><button type="button" class="glist__row book-more" data-book-weeks><span class="glist__label">Show earlier weeks</span></button></li>` : "")
      + `</ul><p class="glist__footnote">${since ? `Runs before ${since} show by the week.` : "Older runs show by the week."}</p></section>`;
  }
  list.innerHTML = html;
}
function wireService() {
  root.querySelector("[data-book-csv]").addEventListener("click", () => svc.book && download(serviceCsv(svc.book), "service-book"));
  root.querySelector("[data-book-list]").addEventListener("click", (e) => {
    if (e.target.closest("[data-book-more]")) {
      const at = svc.shown;
      svc.shown += PAGE;
      drawService();
      const rows = root.querySelectorAll("[data-book-list] .book-row");
      if (rows[at]) (rows[at].matches("a") ? rows[at] : rows[at].closest("section").querySelector("h2")).focus();
    } else if (e.target.closest("[data-book-weeks]")) {
      const n = svc.book.weeks.length > 4 ? 4 : 0;
      svc.weeksAll = true;
      drawService();
      const rows = root.querySelectorAll("#svc-weeks .book-row");
      const h = root.querySelector("#svc-weeks-h");
      if (rows[n]) { rows[n].setAttribute("tabindex", "-1"); rows[n].focus(); } else if (h) h.focus();
    }
  });
  const mq = matchMedia("(min-width: 900px)");
  mq.addEventListener("change", drawChart);
}

/* ── Both ────────────────────────────────────────────────────────── */
if (root && (which === "pay" || which === "service")) {
  const paint = which === "pay" ? paintPay : paintService;
  (which === "pay" ? wirePay : wireService)();
  paint();
  /* Again when the profile changes, here or in another tab; never while
     its own save is being made (updateActive fires gt:profiles-saved). */
  let busy = false;
  const again = () => { if (busy || ownSave) return; busy = true; setTimeout(() => { busy = false; paint(); }, 50); };
  for (const ev of ["gt:profiles-saved", "gt:synced", "gt:purse", "storage"]) window.addEventListener(ev, again);
  /* Signed in, the account's own count, asked for as the Shop does, so
     the balance here is the one there. */
  if (which === "pay" && document.documentElement.hasAttribute("data-signed-in") && document.querySelector('meta[name="gt-api"]')) {
    import("../social/trade-sync.js").then((m) => m.refreshFromService()).then((v) => { if (v) again(); }).catch(() => {});
  }
}
