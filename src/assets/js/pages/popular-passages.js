/* Popular passages on a book's details (release 74; plans/boards.md,
   "Release 74, popular passages"). Only in the build with accounts:
   partials/book-reader.njk prints the section, hidden, and loads this.

   The first time the details open, the page asks the account service
   for the book's three most counted passages (engine/popular-passages.js,
   topPassages), without a cookie. With none counted 10 times or more,
   no answer, or an older service, the section stays hidden and nothing
   is said. Otherwise each passage is one row: its first words, whole and
   with no ellipsis, from the book's own text (loaded as the reader loads
   it), how many times it was counted, in words ("Counted once"), and a link that opens a test of that passage alone
   (74.6 A). A passage the book no longer has is passed over. */

import { topPassages, passageLabel, timesText, passageHref } from "../engine/popular-passages.js";
import { iconNode } from "../util/icons.js";
import { readingForm } from "../util/typeset.js";

export function mountPopular({ slug, details, loadChapter, chapters, win } = {}) {
  const w = win || window;
  const doc = w.document;
  const section = doc.getElementById("book-popular");
  const list = doc.getElementById("book-popular-list");
  if (!section || !list || !details) return;
  let asked = false;

  async function draw() {
    if (asked) return;
    asked = true;
    const top = await topPassages(slug, { win: w });
    const rows = [];
    for (const { c, p, n } of top) {
      if (c >= chapters) continue;
      let text = null;
      try {
        const paras = await loadChapter(c);
        const para = Array.isArray(paras) ? paras[p] : null;
        text = para && typeof para === "object" ? para.text : para;
      } catch { text = null; }
      if (typeof text !== "string" || !text.trim()) continue;
      rows.push({ c, p, n, label: passageLabel(readingForm(text)) });
    }
    if (!rows.length) return;
    list.textContent = "";
    for (const r of rows) {
      const li = doc.createElement("li");
      const a = doc.createElement("a");
      a.className = "glist__row";
      a.href = passageHref(slug, r.c, r.p);
      const label = doc.createElement("span");
      label.className = "glist__label";
      label.textContent = r.label;
      const value = doc.createElement("span");
      value.className = "glist__value";
      value.textContent = timesText(r.n);
      const chev = doc.createElement("span");
      chev.className = "glist__chevron";
      chev.appendChild(iconNode("chevron-right"));
      a.append(label, value, chev);
      li.appendChild(a);
      list.appendChild(li);
    }
    section.hidden = false;
  }

  if (details.open) void draw();
  else {
    const seen = new MutationObserver(() => {
      if (!details.open) return;
      seen.disconnect();
      void draw();
    });
    seen.observe(details, { attributes: true, attributeFilter: ["open"] });
  }
}
