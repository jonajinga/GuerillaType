/* The Coach page (src/coach.njk; release 408, plans/coach.md): what your
   stats say, worked out in this browser from the open profile, in both
   builds, and sent nowhere. engine/coach/ writes every sentence; this file
   draws them and writes none of its own beyond the page's fixed words.

   Fewer than 10 counted runs, or a Coach that cannot read the profile, and
   the page stays its empty state. Otherwise the three strongest findings
   open in place, and "More findings" opens the rest in the same list. */

import { getActive } from "../profiles.js";
import { speedUnit } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { coach, NEW_RUNS } from "../engine/coach/index.js";

const SHOWN = 3;
const NEEDED = NEW_RUNS;

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

const findingHtml = (f) => {
  const facts = (f.facts || []).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("");
  return `<li><details class="coach-finding" id="coach-f-${esc(f.id)}" data-finding="${esc(f.id)}">
  <summary class="glist__row"><span class="glist__label">${esc(f.title)}<span class="glist__sub">${esc(f.sub)}</span></span>${icon("chevron-down")}</summary>
  <div class="coach-finding__body">
    ${facts ? `<dl class="coach-facts">${facts}</dl>` : ""}
    ${f.go ? `<a class="btn btn--primary btn--block coach-finding__go" href="${esc(f.go.href)}">${esc(f.go.label)}</a>` : ""}
    ${f.stats ? `<a class="coach-finding__more" href="${esc(f.stats.href)}">${esc(f.stats.label)}</a>` : ""}
  </div>
</details></li>`;
};

const moreHtml = (n) => `<li class="coach-more"><button type="button" class="glist__row" data-coach-more><span class="glist__label">More findings</span><span class="glist__value">${n}</span>${icon("chevron-down")}</button></li>`;

let revealed = false;

export function paintCoach(root = document, profile = getActive()) {
  const empty = root.querySelector("#coach-empty");
  const wrap = root.querySelector("[data-coach-findings]");
  const list = root.querySelector("[data-coach-list]");
  if (!empty || !wrap || !list) return null;
  let r = null;
  try {
    r = profile ? coach(profile, { now: Date.now(), layout: profile.settings && profile.settings.layout, unit: speedUnit(profile) }) : null;
  } catch (e) {
    r = null;
  }
  const line = empty.querySelector(".ap-empty__line");
  if (!r || !r.enough || !r.findings || !r.findings.length) {
    const have = r ? Math.max(0, NEEDED - (Number(r.runsToGo) || 0)) : 0;
    if (r && r.enough) line.textContent = "Nothing stands out in your runs yet.";
    else line.textContent = have > 0 ? `The coach reads your runs. It needs ${NEEDED} to say anything true, and you have ${have}.` : `The coach reads your runs. It needs ${NEEDED} to say anything true.`;
    empty.hidden = false;
    wrap.hidden = true;
    list.innerHTML = "";
    return r;
  }
  const open = new Set([...list.querySelectorAll("details[open]")].map((d) => d.dataset.finding));
  const all = r.findings;
  const rest = all.length - SHOWN;
  const showAll = revealed || rest <= 0;
  list.innerHTML = (showAll ? all : all.slice(0, SHOWN)).map(findingHtml).join("") + (showAll ? "" : moreHtml(rest));
  for (const d of list.querySelectorAll("details")) if (open.has(d.dataset.finding)) d.open = true;
  empty.hidden = true;
  wrap.hidden = false;
  return r;
}

document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-coach-more]");
  if (!b) return;
  revealed = true;
  const list = document.querySelector("[data-coach-list]");
  const had = list.querySelectorAll("details").length;
  paintCoach();
  const first = list.querySelectorAll("details")[had];
  if (first) first.querySelector("summary").focus();
});

paintCoach();
for (const ev of ["gt:profiles-saved", "gt:synced", "storage"]) window.addEventListener(ev, () => paintCoach());
