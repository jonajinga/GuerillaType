/* The page of subjects (src/courses.njk): what this browser knows of each
   unit, and the switch that keeps checks from coming back. */
import { getActive } from "../profiles.js";
import { dueUnits } from "../story/check.js";
import { writePreference } from "../util/pref-write.js";

const back = document.getElementById("checks-back");
function paint() {
  const p = getActive() || {}, units = p.courseUnits || {}, on = (p.preferences || {}).checksBack !== false;
  const due = on ? dueUnits(units, p.courseTerms, Date.now()) : [];
  back.setAttribute("aria-checked", String(on));
  for (const row of document.querySelectorAll("[data-unit]")) {
    const u = units[row.dataset.unit];
    row.querySelector("[data-unit-state]").textContent = due.includes(row.dataset.unit) ? "Check due" : u && u.at ? `${u.right} of ${u.of}` : u ? "Typed" : "";
  }
}
back.addEventListener("click", () => { writePreference("checksBack", back.getAttribute("aria-checked") !== "true"); paint(); });
paint();
