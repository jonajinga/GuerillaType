/* Everything in a section (src/everything.njk, and You's page): the find
   field. It shows only where this script runs, and narrows the page to
   the rows and choices whose name, tooltip or search words hold what was
   typed. A group with nothing left goes with its rows; with nothing left
   at all one line offers the site's search with the same words. Nothing
   is stored, and clearing the field brings the whole page back. */
const box = document.querySelector("[data-everything-find]");
const field = document.getElementById("ev-find");
const root = document.querySelector("[data-everything-groups]");
const none = document.querySelector("[data-everything-none]");
const jump = document.querySelector(".ev-jump");

function narrow() {
  const q = field.value.trim().toLowerCase();
  let any = false;
  for (const g of root.querySelectorAll("[data-everything-group]")) {
    let n = 0;
    for (const el of g.querySelectorAll("[data-find]")) {
      const ok = !q || el.getAttribute("data-find").includes(q);
      el.hidden = !ok;
      if (ok) n++;
    }
    for (const c of g.querySelectorAll(".mc-choice")) c.hidden = !c.querySelector(".mc-chip:not([hidden])");
    const ch = g.querySelector(".ev-choices");
    if (ch) ch.hidden = !ch.querySelector(".mc-choice:not([hidden])");
    g.hidden = !n;
    if (n) any = true;
  }
  if (jump) jump.hidden = !!q;
  if (none) {
    none.hidden = any;
    const a = none.querySelector("[data-everything-search]");
    if (a) a.href = q ? `/search/?q=${encodeURIComponent(q)}` : "/search/";
  }
}

if (box && field && root) {
  box.hidden = false;
  field.addEventListener("input", narrow);
  /* A page restored from the back-forward cache keeps what was typed. */
  if (field.value) narrow();
}
