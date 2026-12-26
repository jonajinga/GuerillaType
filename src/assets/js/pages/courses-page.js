/* The page of subjects (src/courses.njk): what this browser knows of each
   unit, which subjects stand open, and the switch that keeps checks from
   coming back. */
import { getActive } from "../profiles.js";
import { dueUnits } from "../story/check.js";
import { keep, soon } from "../story/drawings.js";
import { writePreference } from "../util/pref-write.js";

const back = document.getElementById("checks-back"), subjects = [...document.querySelectorAll("[data-subject]")];
const prefs = () => (getActive() || {}).preferences || {};
function paint() {
  const p = getActive() || {}, units = p.courseUnits || {}, on = prefs().checksBack !== false;
  const due = on ? dueUnits(units, p.courseTerms, Date.now()) : [];
  back.setAttribute("aria-checked", String(on));
  /* Until a unit is done there is no check to come back. One already turned off can always be turned on. */
  document.getElementById("checks-set").hidden = on && !Object.values(units).some((u) => u && u.at);
  for (const s of subjects) {
    const cards = [...s.querySelectorAll("[data-unit]")], done = (c) => !!(units[c.dataset.unit] || {}).at, next = cards.find((c) => !done(c));
    for (const c of cards) {
      const mark = c.querySelector("[data-unit-state]"), state = due.includes(c.dataset.unit) ? "due" : done(c) ? "done" : c === next ? "next" : "";
      mark.dataset.unitState = state;
      /* One check is drawn in the page, and stands at the units done. */
      if (state === "done" && !mark.querySelector(".unit-card__tick")) mark.prepend(document.getElementById("unit-tick").content.cloneNode(true));
      const word = mark.querySelector("[data-unit-word]");
      word.textContent = { due: "Check due", done: "Done", next: "Next" }[state] || "";
      word.classList.toggle("visually-hidden", state !== "due");
    }
    const n = cards.filter(done).length, line = s.querySelector("[data-subject-done]");
    line.textContent = `${n}/${cards.length}`;
    line.hidden = !n;
    line.setAttribute("aria-label", `${n} of ${cards.length} units done`);
    s.querySelector("[data-subject-due]").hidden = !cards.some((c) => due.includes(c.dataset.unit));
  }
}
/* A subject alone stands open, and so does one with a check due, until somebody folds or opens it. */
function fold() {
  const kept = prefs().subjectsOpen || {};
  for (const s of subjects) s.open = kept[s.dataset.subject] ?? (subjects.length === 1 || !s.querySelector("[data-subject-due]").hidden);
}
for (const s of subjects) s.querySelector("summary").addEventListener("click", () => writePreference("subjectsOpen", { ...prefs().subjectsOpen, [s.dataset.subject]: !s.open }));
back.addEventListener("click", () => { writePreference("checksBack", back.getAttribute("aria-checked") !== "true"); paint(); });
paint();
fold();
for (const s of subjects) soon(s.querySelector("summary"), s);
keep();
