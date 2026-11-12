/* Settings > After a run > Daily goal (src/settings.njk;
   engine/daily-goal.js): the kind of goal and how much of it. The
   second list holds the amounts for the kind chosen, and is off while
   the goal is. Each kind keeps its own amount (dailyGoalMinutes,
   dailyGoalWords, dailyGoalRuns), its usual one until another is
   chosen. */

import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { GOAL_KINDS, GOAL_AMOUNTS, GOAL_DEFAULT, AMOUNT_KEY, goalOf, amountText } from "../engine/daily-goal.js";

export function mountGoalSettings() {
  const kindEl = document.getElementById("pref-dailyGoal");
  const amountEl = document.getElementById("goal-amount");
  if (!kindEl || !amountEl) return null;
  /* The amounts of a kind, with the one held now among them. */
  function fill(kind, amount) {
    const k = kind === "off" ? "minutes" : kind;
    const list = GOAL_AMOUNTS[k].slice();
    if (amount && !list.includes(amount)) { list.push(amount); list.sort((a, b) => a - b); }
    const html = list.map((n) => `<option value="${n}">${amountText(k, n)}</option>`).join("");
    if (amountEl.dataset.kind !== k || amountEl.options.length !== list.length) { amountEl.innerHTML = html; amountEl.dataset.kind = k; }
    amountEl.value = String(amount || GOAL_DEFAULT[k]);
    amountEl.disabled = kind === "off";
  }
  function sync() {
    const g = goalOf(getActive() || {});
    kindEl.value = g ? g.kind : "off";
    fill(g ? g.kind : "off", g ? g.amount : GOAL_DEFAULT.minutes);
  }
  sync();
  kindEl.addEventListener("change", () => {
    const kind = GOAL_KINDS.includes(kindEl.value) ? kindEl.value : "off";
    writePreference("dailyGoal", kind);
    sync();
  });
  amountEl.addEventListener("change", () => {
    const g = goalOf(getActive() || {});
    const n = Number(amountEl.value);
    if (g && Number.isFinite(n) && n > 0) writePreference(AMOUNT_KEY[g.kind], n);
  });
  addEventListener("gt:profiles-saved", () => { if (![kindEl, amountEl].includes(document.activeElement)) sync(); });
  return { sync };
}
