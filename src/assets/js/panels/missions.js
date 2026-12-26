/* Missions, /you/missions/ (src/you-missions.njk; plans/guerrilla-
   theme.md, item 3). Both builds.

   Writes in what engine/missions.js works out from the open profile:
   today's mission large, each task a row with its count ("7 of 15
   minutes", or Done with a check), a link to where it is done; the
   week's campaign as seven marks, Monday first; then the week's, the
   month's and the year's missions as plain rows. Drawn again after
   every save of the profile (a run in another tab, a sync) and when the
   page comes back into view, so a page left open past midnight shows
   the new day's mission.

   Release 223 (plans/missions.md, M1): beside each mission and the
   campaign, its reward (in the page's markup, from the rewards table);
   under each mission not done yet, one row, Swap mission, which opens a
   small window (#missions-swap-confirm) naming the period's second
   mission, with Swap and Cancel; Swap makes it, once (engine/depot.js,
   withSwap). Cancel and Escape give focus back to the row.

   Release 270 (M2): the week's operation and its dispatch, and the
   season's mission with its badge and the badges earned.

   Release 391 (the owner, December 10, 2026: "the missions page loads
   slowly and shifts a lot"): each drawing is kept on this device
   (gt:missions-paint), and the page's inline script puts it in before
   the first paint when it is still today's (src/you-missions.njk).
   A drawing changes only the parts that differ, and the swap's code
   (engine/depot.js and its catalogs) loads only when a swap is asked. */

import { getActive, updateActive } from "../profiles.js";
import { missionsNow, DAY_NAMES, USUAL_MIN, GAMES } from "../engine/missions.js";
import { localDayIso } from "../util/format.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { tipButton } from "../util/tip-button.js";
import { countHtml, countWords } from "../util/short-count.js";
import { marksHtml } from "../util/figures.js";
import { modeName } from "../stats/mode-names.js";
import { definePanel } from "./host.js";

/* Set in start(): the panel's own element, and the swap window. */
let root, dlg;
const q = (sel) => root.querySelector(sel);
const KIND_ENDS = { daily: "today", weekly: "by Sunday", monthly: "by the end of the month", annual: "by the end of your year" };
const KIND_DONE = { weekly: "this week", monthly: "this month", annual: "your year" };
const SHORT = ["M", "T", "W", "T", "F", "S", "S"];
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven"];
const longDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); };
const num = (n) => WORDS[n] || n.toLocaleString("en-US");

/* The words under a task, beyond its count: the usual speed it is
   measured against, and the kinds of typing done so far. */
function detail(t, speed, kind) {
  if (t.t === "usual") {
    return t.usual == null ? `With fewer than ${num(USUAL_MIN)} runs before ${kind === "daily" ? "today" : "it began"}, any run counts.` : `Your usual speed: ${speed(t.usual)}.`;
  }
  if (t.t === "kinds" && t.kinds && t.kinds.length) return `So far: ${t.kinds.map((k) => (k === "game" ? "Games" : modeName(k))).join(", ")}.`;
  /* A task against your own record with no record yet says so. */
  if (t.note) return t.note;
  if (t.t === "lastacc" && t.bar != null) return t.last > t.bar ? `Last week's accuracy: ${Math.floor(t.last)}%, so ${t.bar}% counts.` : `Last week's accuracy: ${t.bar}%.`;
  if (t.t === "pb") return "Each test that sets one counts: your fastest of its kind, or your first.";
  if (t.t === "gameKinds" && t.games && t.games.length) return `So far: ${t.games.map((g) => (GAMES[g] ? GAMES[g].name : g)).join(", ")}.`;
  return "";
}

/* A task is its short name and its count, "0/15", or marks up to seven (said in full to a
   screen reader, "0 of 2 rounds"); a task done is a check, and the word
   Done is for the screen reader. The full wording and what a task is
   measured against are the row's tooltip (the declutter, December 9,
   2026). */
/* A task under way has a slim bar along the foot of its row, as far
   along as its count (the owner, December 12, 2026: progress as a bar).
   A task not begun has none, and a task done has its check. The bar is
   for the eye only: the count beside it says the same in figures. */
/* A count of seven or fewer is as many marks, those done filled, with
   its words for a screen reader (util/figures.js). */
const asMarks = (t) => Number.isInteger(t.n) && t.n > 0 && t.n <= 7 && Number.isInteger(t.count);
function countOf(t) {
  const c = Math.min(t.count, t.n);
  return asMarks(t) ? marksHtml(c, t.n, { words: countWords(c, t.n, t.unit) }) : countHtml(c, t.n, t.unit);
}
function bar(t) {
  const n = Number(t.n) || 0, c = Math.min(Number(t.count) || 0, n);
  if (t.met || !(n > 0) || !(c > 0) || asMarks(t)) return "";
  return `<span class="glist__bar" aria-hidden="true" style="--p:${Math.round((c / n) * 1000) / 10}%"></span>`;
}
function rows(m, speed, big) {
  return m.tasks.map((t) => {
    const more = detail(t, speed, m.kind);
    const tip = [t.full && t.full !== t.text ? `${t.full}.` : "", more].filter(Boolean).join(" ");
    const inner = `<span class="glist__label"><span class="missions-task__text">${htmlEscape(t.text)}</span></span>`
      + `<span class="glist__value missions-task__count"${t.met ? " data-met" : ""}>${t.met ? `${icon("check")}<span class="visually-hidden">Done</span>` : countOf(t)}</span>`
      + (t.href ? `<span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span>` : "")
      + bar(t);
    const cls = `glist__row missions-task${big ? " missions-task--big" : ""}`;
    const tipAttr = tip ? ` data-tip="${htmlEscape(tip)}"` : "";
    return `<li${t.met ? " data-met" : ""}>${t.href ? `<a class="${cls}" href="${htmlEscape(t.href)}"${tipAttr}>${inner}</a>` : `<div class="${cls}"${tipAttr}>${inner}</div>`}</li>`;
  }).join("");
}

/* The row that opens the swap's window; nothing once the mission is
   swapped or done. Its name says which mission ("Swap mission for
   today"). */
const FOR = { daily: "for today", weekly: "for this week", monthly: "for this month", annual: "for your year" };
const WHOSE = { daily: "today's", weekly: "this week's", monthly: "this month's", annual: "your year's" };
const PERIOD = { daily: "today", weekly: "this week", monthly: "this month", annual: "your year" };
let others = {};
/* One shuffle button at the heading of each mission still to do, in
   place of a row under it (the declutter, December 9, 2026). */
function swapButton(m) {
  if (!m.canSwap || !m.other) return "";
  others[m.kind] = m.other;
  return `<button type="button" class="info-btn missions-swap__btn" data-swap="${m.kind}" aria-haspopup="dialog" aria-label="Swap mission ${FOR[m.kind]}" data-tip="Swap ${WHOSE[m.kind]} mission for another.">${icon("shuffle")}</button>`;
}
const SWAPPED = "Swapped for the second mission.";

/* Writes only what differs, so a drawing the same as the one kept on
   the device (or the last one) changes nothing on the page. */
const tpl = document.createElement("template");
function put(el, html) {
  /* Set against the browser's own writing of the same markup. */
  tpl.innerHTML = html;
  if (el.innerHTML !== tpl.innerHTML) el.innerHTML = html;
}
function say(el, text) { if (el.textContent !== text) el.textContent = text; }

/* The drawing, kept for the next visit's first paint (read by the
   inline script in src/you-missions.njk, which checks the same day,
   profile, sign-in, unit and build). Only the parts this file writes are
   kept, in the page's order: each one's class, hidden and data-met, and
   its markup when no other such part is inside it. Only on the page
   itself. */
const SLOTS = "[data-missions-state],[data-missions-tasks],[data-missions-swapbtn],[data-missions-marks],[data-missions-campaign],[data-missions-op],[data-missions-dispatch],[data-missions-note],[data-missions-season],[data-missions-season-tip],[data-missions-badge],[data-missions-season-note],[data-missions-won],[data-missions-badges]";
function keep() {
  if (!root.matches("main [data-missions]")) return;
  try {
    const s = [...root.querySelectorAll(SLOTS)].map((el) => [el.className, el.hidden ? 1 : 0, el.hasAttribute("data-met") ? 1 : 0, el.querySelector(SLOTS) ? null : el.innerHTML]);
    const who = [localStorage.getItem("tt:active-profile") || "", document.documentElement.hasAttribute("data-signed-in") ? 1 : 0, window.__gtUnit || "wpm"].join("|");
    localStorage.setItem("gt:missions-paint", JSON.stringify({ v: 1, ver: window.__cssVersion || "", day: localDayIso(new Date()), who, s }));
  } catch { /* storage full or off: the next visit waits for the drawing */ }
}

function paint() {
  others = {};
  const p = getActive();
  const unit = speedUnit(p);
  const speed = (w) => speedText(w, unit);
  const now = new Date();
  /* A ranked task is shown as itself only with accounts and signed in
     (html[data-signed-in], set before the first paint); otherwise its
     equal is shown, and both count either way (engine/missions.js). */
  const accounts = !!document.querySelector('meta[name="gt-api"]') && document.documentElement.hasAttribute("data-signed-in");
  const m = missionsNow(p, now, { accounts });

  /* Today. */
  const d = m.daily;
  /* That every task completes a mission is the i box's to say
     (release 258, the quiet pass); a line says only what is not the
     rule: Done, or a period from before ALL_FROM (engine/missions.js),
     which any one task completes. */
  const rest = (x, when) => (x.all ? "" : `Do one of these ${when}.`);
  const st = q("[data-missions-state]");
  say(st, d.done ? "Done for today." : rest(d, "today"));
  st.toggleAttribute("data-met", d.done);
  /* Done is said by the checks; the words are for a screen reader. */
  st.classList.toggle("visually-hidden", d.done);
  st.hidden = !st.textContent;
  put(q('[data-missions-tasks="daily"]'), rows(d, speed, true));
  put(q('[data-missions-swapbtn="daily"]'), swapButton(d) + (d.swapped ? `<span class="visually-hidden">${SWAPPED}</span>` : ""));

  /* The campaign. */
  const c = m.campaign;
  put(q("[data-missions-marks]"), c.marks.map((mk, i) => {
    const state = mk.done ? "done" : mk.future ? "ahead" : mk.today ? "today" : "missed";
    const said = mk.done ? "done" : mk.future ? "still ahead" : mk.today ? "today, not done yet" : "not done";
    return `<li class="missions-mark" data-state="${state}"${mk.today ? ' aria-current="date"' : ""}>`
      + `<span class="missions-mark__dot" aria-hidden="true">${mk.done ? icon("check") : ""}</span>`
      + `<span class="missions-mark__day" aria-hidden="true">${SHORT[i]}</span>`
      + `<span class="visually-hidden">${DAY_NAMES[i]}: ${said}</span></li>`;
  }).join(""));
  /* The days done of the five that complete it, under the marks; before
     the first, nothing: that any five do is the i box's to say. */
  const ct = q("[data-missions-campaign]");
  put(ct, c.done ? "Complete." : c.count ? countHtml(c.count, c.need, "days done") : "");
  ct.hidden = !ct.textContent;

  /* The week, the month, and the year. */
  for (const k of ["weekly", "monthly", "annual"]) {
    put(q(`[data-missions-tasks="${k}"]`), rows(m[k], speed, false));
    put(q(`[data-missions-swapbtn="${k}"]`), swapButton(m[k]));
    const note = q(`[data-missions-note="${k}"]`);
    /* Your year is your own, so its last day is told where the i box
       tells of the year. */
    if (k === "annual") say(q("[data-missions-year-end]"), m.first ? ` Yours runs to ${longDate(m[k].to)}.` : "");
    say(note, [m[k].done ? `Done for ${KIND_DONE[k]}.` : rest(m[k], KIND_ENDS[k]), m[k].swapped ? SWAPPED : ""].filter(Boolean).join(" "));
    note.classList.toggle("visually-hidden", m[k].done || !rest(m[k], KIND_ENDS[k]));
    note.hidden = !note.textContent;
  }

  /* The week's operation and the season (release 270). */
  paintOperation(c);
  paintSeason(m, speed);

  /* Campaigns completed, from the days the profile keeps. */
  const won = q("[data-missions-won]");
  say(won, m.campaignsWon ? `Campaigns completed: ${m.campaignsWon.toLocaleString("en-US")}.` : "");
  won.hidden = !m.campaignsWon;

  root.removeAttribute("data-missions-pending");
  keep();
}

/* The week's operation (release 270; plans/missions.md, M2): its name
   and shape under the campaign's heading, and its dispatch once the
   campaign is complete. A week before the operations has none. */
function paintOperation(c) {
  const op = c.operation;
  const line = q("[data-missions-op]");
  put(line, op ? `<strong>${htmlEscape(op.name)}</strong>. ${htmlEscape(op.shape)}` : "");
  line.hidden = !op;
  const dis = q("[data-missions-dispatch]");
  say(dis, op && c.done ? `Dispatch: ${op.dispatch}` : "");
  dis.hidden = !dis.textContent;
}

/* The season's mission (release 270; M2): its tasks as the week's are
   drawn, its badge beside the heading in place of coins, and the
   season badges earned under the missions. */
const SEASON_ENDS = ["March 31", "June 30", "September 30", "December 31"];
function paintSeason(m, speed) {
  const sec = q("[data-missions-season]");
  const s = m.season;
  sec.hidden = !s;
  if (s) {
    put(q('[data-missions-tasks="season"]'), rows(s, speed, false));
    put(q("[data-missions-badge]"), `${icon("award")}<span>${htmlEscape(s.badge)}</span>`);
    /* What the season earns is a tooltip beside its heading. */
    const note = s.done
      ? `Done for this season. The ${s.badge} badge is yours.`
      : `Earns the ${s.badge} badge, not coins, by ${SEASON_ENDS[Number(s.key.slice(-1)) - 1]}.`;
    say(q("[data-missions-season-note]"), note);
    put(q("[data-missions-season-tip]"), tipButton(note, "More about this season's mission"));
  }
  const b = q("[data-missions-badges]");
  say(b, m.badges && m.badges.length ? `Season badges: ${m.badges.map((x) => x.name.replace(/ season$/, "")).join(", ")}.` : "");
  b.hidden = !b.textContent;
}

/* Swap: once, for this period, while its mission is not done. Focus
   goes to the mission's heading, since the row is gone. */
const depot = () => import("../engine/depot.js");
async function swap(kind) {
  const at = root;
  const { withSwap } = await depot();
  if (at !== root || !at.isConnected) return;
  let made = false;
  updateActive((p) => {
    const dep = withSwap(p, kind, new Date());
    if (dep) { p.depot = dep; made = true; }
    return p;
  });
  paint();
  if (!made) return;
  const h = document.getElementById(kind === "daily" ? "missions-today-h" : `missions-${kind}-h`);
  if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
}

/* The window: what the second mission is, that a swap is final, Swap
   and Cancel. */
let asked = null, swapped = false;
function ask(kind) {
  if (!dlg || !others[kind]) return;
  asked = kind; swapped = false;
  document.getElementById("missions-swap-title").textContent = `Swap ${WHOSE[kind]} mission?`;
  document.getElementById("missions-swap-other").textContent = others[kind];
  document.getElementById("missions-swap-text").textContent = `A swap is final for ${PERIOD[kind]}. The reward stays the same.`;
  /* The swap's code, asked for while the window is open. */
  depot().catch(() => {});
  dlg.showModal();
  document.getElementById("missions-swap-go").focus();
}

/* The panel: draws the page and keeps it drawn. */
export const mount = definePanel({ root: "[data-missions]", start });

function start(el, opts, scope) {
  root = el;
  dlg = document.getElementById("missions-swap-confirm");
  asked = null; swapped = false;
  paint();
  scope.on(root, "click", (e) => {
    const b = e.target.closest("[data-swap]");
    if (b && root.contains(b)) ask(b.dataset.swap);
  });
  if (dlg) {
    for (const b of dlg.querySelectorAll("[data-swap-cancel]")) scope.on(b, "click", () => dlg.close());
    scope.on(document.getElementById("missions-swap-go"), "click", () => { swapped = true; dlg.close(); });
    scope.on(dlg, "close", () => {
      const kind = asked;
      asked = null;
      if (!kind) return;
      if (swapped) { swap(kind); return; }
      const row = root.querySelector(`[data-swap="${kind}"]`);
      if (row) row.focus();
    });
  }
  let raf = 0;
  const again = () => { if (!raf) raf = scope.frame(() => { raf = 0; paint(); }); };
  /* The kept drawing (keep) is no reason to draw again, so two open
     Missions tabs never answer each other. */
  for (const ev of ["gt:profiles-saved", "gt:synced", "storage"]) scope.on(window, ev, (e) => { if (!(e && e.key === "gt:missions-paint")) again(); });
  scope.on(document, "visibilitychange", () => { if (document.visibilityState === "visible") again(); });
  /* Signing in or out shows a ranked task or its equal. */
  try { scope.observe(new MutationObserver(again)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-signed-in"] }); } catch {}
}
