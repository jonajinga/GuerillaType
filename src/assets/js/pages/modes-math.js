/* The mental math form on /modes/ (puzzles/math.js). The form works
   with no script, as a plain GET form; this file sets it, as the page
   opens, to the choices of the last run started from it, which the
   profile keeps in preferences.mentalMath (so they sync like any other
   preference), and keeps a run from starting with no operation chosen. */

import { getActive, updateActive } from "../profiles.js";
import { normalChoices, OPS } from "../puzzles/math.js";

const form = document.getElementById("modes-math");
if (form) {
  const note = document.getElementById("modes-math-note");
  const plain = note ? note.textContent : "";
  const box = (k) => form.querySelector(`input[name="ops"][value="${k}"]`);
  const chosen = () => OPS.filter((k) => box(k) && box(k).checked);

  /* The choices kept, set into the form. */
  try {
    const p = getActive();
    const kept = p && p.preferences && p.preferences.mentalMath;
    if (kept && typeof kept === "object") {
      const c = normalChoices(kept);
      for (const k of OPS) if (box(k)) box(k).checked = c.ops.includes(k);
      form.elements.size.value = String(c.size);
      form.elements.neg.checked = c.neg;
      form.elements.len.value = c.len;
    }
  } catch { /* the form keeps its defaults */ }

  form.addEventListener("change", () => { if (note && chosen().length) note.textContent = plain; });
  form.addEventListener("submit", (e) => {
    const ops = chosen();
    if (!ops.length) {
      e.preventDefault();
      if (note) note.textContent = "Choose at least one operation, then start again.";
      if (box(OPS[0])) box(OPS[0]).focus();
      return;
    }
    const c = normalChoices({ ops, size: form.elements.size.value, neg: form.elements.neg.checked, len: form.elements.len.value });
    try {
      updateActive((p) => {
        p.preferences = p.preferences || {};
        p.preferences.mentalMath = c;
        return p;
      });
    } catch { /* the run starts all the same */ }
  });
}
