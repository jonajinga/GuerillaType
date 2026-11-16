/* The site's book (src/site-book.njk; release 64): the season's progress
   from GET /totals/book on the account service (workers/api, src/totals;
   engine/site-book.js). Every place is in the markup already, so filling
   it moves nothing. An answer about another season or book (the site and
   the service changing books at different moments) is not shown. */

import { SITE_BOOK, readProgress, progressLine } from "../engine/site-book.js";

const root = document.querySelector("[data-site-book]");

function paint(p) {
  const $ = (s) => root.querySelector(s);
  $("[data-sb-line]").textContent = progressLine(p);
  $("[data-sb-fill]").style.setProperty("--p", p.pct === null ? "0" : String(p.pct / 100));
  const rows = root.querySelectorAll("[data-sb-ch]");
  rows.forEach((row, k) => {
    const state = p.open === null || k < p.open ? "Done" : k === p.open ? "Open" : "Not yet open";
    row.querySelector("[data-sb-state]").textContent = state;
    if (k === p.open) row.setAttribute("aria-current", "step"); else row.removeAttribute("aria-current");
  });
  const now = $("[data-sb-now]");
  if (p.open === null) { now.hidden = true; return; }
  const row = rows[p.open];
  $("[data-sb-open-name]").textContent = `Chapter ${p.open + 1}`;
  $("[data-sb-open-title]").textContent = row ? row.dataset.title || "" : "";
  $("[data-sb-open-pct]").textContent = p.chapterPct === null ? "" : `${p.chapterPct}% typed`;
  const type = $("[data-sb-type]");
  type.textContent = `Type chapter ${p.open + 1}`;
  type.href = `/practice/?book=${encodeURIComponent(SITE_BOOK.slug)}&ch=${p.open}&page=0`;
  now.hidden = false;
}

async function load() {
  const line = root.querySelector("[data-sb-line]");
  try {
    const r = await fetch(`${root.dataset.api}/totals/book`, { credentials: "omit", referrerPolicy: "no-referrer" });
    /* A service from before release 64 has no such address. */
    if (r.status === 404) { line.textContent = "The site’s book is not ready yet. Try again later."; return; }
    if (!r.ok) throw new Error(String(r.status));
    const p = readProgress(await r.json());
    if (!p) { line.textContent = "The book is changing. Try again in a few minutes."; return; }
    paint(p);
    if (p.open === null) line.textContent = `${progressLine(p)} The site has typed the whole book.`;
  } catch {
    line.textContent = "The progress could not be loaded. Try again in a few minutes.";
  }
}

if (root && SITE_BOOK) load();
