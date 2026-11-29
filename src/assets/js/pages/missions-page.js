/* Missions, /you/missions/ (src/you-missions.njk; plans/guerrilla-
   theme.md, item 3). Both builds.

   Writes in what engine/missions.js works out from the open profile:
   today's mission large, each task a row with its count ("7 of 15
   minutes", or Done with a check), a link to where it is done; the
   week's campaign as seven marks, Monday first; then the week's, the
   month's and the year's missions as plain rows. Drawn again after
   every save of the profile (a run in another tab, a sync) and when the
   page comes back into view, so a page left open past midnight shows
   the new day's mission. */

import { getActive } from "../profiles.js";
import { missionsNow, DAY_NAMES, USUAL_MIN } from "../engine/missions.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { modeName } from "../stats/mode-names.js";

const root = document.querySelector("[data-missions]");
const q = (sel) => root.querySelector(sel);
const KIND_ENDS = { daily: "today", weekly: "by Sunday", monthly: "by the end of the month", annual: "by the end of the year" };
const KIND_DONE = { weekly: "this week", monthly: "this month", annual: "this year" };
const SHORT = ["M", "T", "W", "T", "F", "S", "S"];
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven"];
const num = (n) => WORDS[n] || n.toLocaleString("en-US");

/* The words under a task, beyond its count: the usual speed it is
   measured against, and the kinds of typing done so far. */
function detail(t, speed, kind) {
  if (t.t === "usual") {
    return t.usual == null ? `With fewer than ${num(USUAL_MIN)} runs before ${kind === "daily" ? "today" : "it began"}, any run counts.` : `Your usual speed: ${speed(t.usual)}.`;
  }
  if (t.t === "kinds" && t.kinds && t.kinds.length) return `So far: ${t.kinds.map((k) => (k === "game" ? "Games" : modeName(k))).join(", ")}.`;
  return "";
}

function rows(m, speed, big) {
  return m.tasks.map((t) => {
    const more = detail(t, speed, m.kind);
    const inner = `<span class="glist__label"><span class="missions-task__text">${htmlEscape(t.text)}</span>${more ? `<span class="glist__sub">${htmlEscape(more)}</span>` : ""}</span>`
      + `<span class="glist__value missions-task__count"${t.met ? " data-met" : ""}>${t.met ? `${icon("check")}<span>Done</span>` : htmlEscape(t.progress)}</span>`
      + (t.href ? `<span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span>` : "");
    const cls = `glist__row missions-task${big ? " missions-task--big" : ""}`;
    return `<li${t.met ? " data-met" : ""}>${t.href ? `<a class="${cls}" href="${htmlEscape(t.href)}">${inner}</a>` : `<div class="${cls}">${inner}</div>`}</li>`;
  }).join("");
}

function paint() {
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
  /* "Do all of these" from ALL_FROM (engine/missions.js); a period
     before it was done by any one task. */
  const which = (x) => (x.all ? "all" : "one");
  q("[data-missions-state]").textContent = d.done ? "Done for today." : `Do ${which(d)} of these today.`;
  q("[data-missions-state]").toggleAttribute("data-met", d.done);
  q('[data-missions-tasks="daily"]').innerHTML = rows(d, speed, true);

  /* The campaign. */
  const c = m.campaign;
  q("[data-missions-marks]").innerHTML = c.marks.map((mk, i) => {
    const state = mk.done ? "done" : mk.future ? "ahead" : mk.today ? "today" : "missed";
    const said = mk.done ? "done" : mk.future ? "still ahead" : mk.today ? "today, not done yet" : "not done";
    return `<li class="missions-mark" data-state="${state}"${mk.today ? ' aria-current="date"' : ""}>`
      + `<span class="missions-mark__dot" aria-hidden="true">${mk.done ? icon("check") : ""}</span>`
      + `<span class="missions-mark__day" aria-hidden="true">${SHORT[i]}</span>`
      + `<span class="visually-hidden">${DAY_NAMES[i]}: ${said}</span></li>`;
  }).join("");
  q("[data-missions-campaign]").textContent = c.done
    ? "Complete: the daily mission on all seven days."
    : `${c.count ? `${c.count} of 7 days done. ` : ""}Finish the daily mission every day from Monday to Sunday to complete it.`;

  /* The week, the month and the year. */
  for (const k of ["weekly", "monthly", "annual"]) {
    q(`[data-missions-tasks="${k}"]`).innerHTML = rows(m[k], speed, false);
    q(`[data-missions-note="${k}"]`).textContent = m[k].done ? `Done for ${KIND_DONE[k]}.` : `Do ${which(m[k])} of these ${KIND_ENDS[k]}.`;
  }

  /* Campaigns completed, from the days the profile keeps. */
  const won = q("[data-missions-won]");
  won.textContent = m.campaignsWon ? `Campaigns completed: ${m.campaignsWon.toLocaleString("en-US")}.` : "";
  won.hidden = !m.campaignsWon;
}

if (root) {
  paint();
  let raf = 0;
  const again = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  for (const ev of ["gt:profiles-saved", "gt:synced", "storage"]) window.addEventListener(ev, again);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") again(); });
  /* Signing in or out shows a ranked task or its equal. */
  try { new MutationObserver(again).observe(document.documentElement, { attributes: true, attributeFilter: ["data-signed-in"] }); } catch {}
}
