/* Populate "Best:" labels from profile.challengeBests. */
import { getActive } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
const p = getActive();
/* In the person's speed unit (util/speed-unit.js). */
const unit = speedUnit(p);
const bests = p.challengeBests || {};
document.querySelectorAll("[data-best]").forEach((el) => {
  const id = el.dataset.best;
  const b = bests[id];
  if (b) el.textContent = `Best: ${speedText(b.wpm, unit)} · ${Math.round(b.acc)}%`;
});
