/* The Coach page (src/coach.njk; release 408, plans/coach.md): what your
   stats say, and (release C2) what to work on, the week's plan and last
   week's result, worked out in this browser from the open profile, in both
   builds, and sent nowhere. engine/coach/ writes every sentence; this file
   draws them and writes none of its own beyond the page's fixed words.

   Fewer than 10 counted runs, or a Coach that cannot read the profile, and
   the page stays its empty state. Otherwise the three strongest findings
   open in place, and "More findings" opens the rest in the same list. */

import { getActive, updateActive } from "../profiles.js";
import { speedUnit } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { coach, NEW_RUNS } from "../engine/coach/index.js";
import { AIM_IDS } from "../engine/coach/kinds.js";
import { coachState, advance, remake, progress, lastWeek } from "../engine/coach/plan.js";
import { AIM_LABELS, PAGE, lastWeekWords, altWords } from "../engine/coach/words.js";

const SHOWN = 3;
const NEEDED = NEW_RUNS;

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
/* A finding's second line with its figures in bold (the owner, December
   12, 2026): "81% on 8, against 95% on all keys." The words are the
   coach's own (engine/coach/words.js), unchanged. */
const figs = (s) => esc(s).replace(/(\d[\d,.]*\s?(?:%|ms\b|wpm\b|cpm\b|wps\b|cps\b|wph\b))/g, '<b class="coach-fig">$1</b>');

const findingHtml = (f) => {
  const facts = (f.facts || []).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("");
  return `<li><details class="coach-finding" id="coach-f-${esc(f.id)}" data-finding="${esc(f.id)}">
  <summary class="glist__row"><span class="glist__label">${esc(f.title)}<span class="glist__sub">${figs(f.sub)}</span></span>${icon("chevron-down")}</summary>
  <div class="coach-finding__body">
    ${facts ? `<dl class="coach-facts">${facts}</dl>` : ""}
    ${f.go ? `<a class="btn btn--primary btn--block coach-finding__go" href="${esc(f.go.href)}">${esc(f.go.label)}</a>` : ""}
    ${f.stats ? `<a class="coach-finding__more" href="${esc(f.stats.href)}">${esc(f.stats.label)}</a>` : ""}
  </div>
</details></li>`;
};

const moreHtml = (n) => `<li class="coach-more"><button type="button" class="glist__row" data-coach-more><span class="glist__label">More findings</span><span class="glist__value">${n}</span>${icon("chevron-down")}</button></li>`;

let revealed = false;
let saving = false;

const AIMS = AIM_IDS;

/* Save the Coach's state to the open profile, once, and only when the
   engine says it changed. The repaint the save causes changes nothing,
   so it saves nothing more. */
function keep(next) {
  saving = true;
  try { updateActive((p) => { p.coach = next; return p; }); } finally { saving = false; }
}

const stepHtml = (step, i, done) => `<li><a class="glist__row coach-step-row" href="${esc(step.href)}" data-step="${esc(step.id)}"><span class="coach-step"${done ? " data-done" : ""} aria-hidden="true">${done ? icon("check") : i + 1}</span>${done ? `<span class="visually-hidden">Done. </span>` : ""}<span class="glist__label">${esc(step.label)}</span>${step.value ? `<span class="glist__value">${esc(step.value)}</span>` : ""}<span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></a></li>`;

function paintAim(root, c) {
  const wrap = root.querySelector("[data-coach-aim]");
  const sel = root.querySelector("[data-coach-select]");
  if (!wrap || !sel) return;
  root.querySelector("#coach-aim-label").textContent = PAGE.workingOn;
  if (!sel.options.length) sel.innerHTML = AIMS.map((id) => `<option value="${esc(id)}">${esc(AIM_LABELS[id])}</option>`).join("");
  sel.value = AIMS.includes(c.aim) ? c.aim : "auto";
  wrap.querySelector(".pop__text").textContent = AIM_LABELS[sel.value];
  wrap.hidden = false;
}

function paintWeek(root, c, view, now) {
  const wrap = root.querySelector("[data-coach-week]");
  if (!wrap) return;
  const plan = c.plan;
  if (!plan || !plan.steps || !plan.steps.length) { wrap.hidden = true; return; }
  const pr = progress(plan, view, { now });
  wrap.querySelector("#coach-week-title").textContent = PAGE.thisWeek;
  const go = wrap.querySelector("[data-coach-go]");
  const next = pr.today && pr.today.next;
  go.innerHTML = next ? `<a class="btn btn--primary btn--block coach-week__go" href="${esc(next.href)}">${esc(PAGE.start)}</a>` : `<p class="coach-week__done">${esc(PAGE.doneToday)}</p>`;
  const counts = (pr.today && pr.today.steps) || [];
  wrap.querySelector("[data-coach-steps]").innerHTML = plan.steps.map((st, i) => stepHtml(st, i, (counts[i] || 0) >= (st.count || 1))).join("")
    + `<li><div class="glist__row"><span class="glist__label">${esc(PAGE.sittings)}</span><span class="glist__value">${esc(`${pr.sittings.done}/${pr.sittings.of}`)}</span>${pr.sittings.done > 0 && pr.sittings.of > 0 ? `<span class="glist__bar" aria-hidden="true"${pr.sittings.done >= pr.sittings.of ? " data-met" : ""} style="--p:${Math.min(100, Math.round((pr.sittings.done / pr.sittings.of) * 1000) / 10)}%"></span>` : ""}</div></li>`;
  const alt = plan.steps.find((st) => st && st.alt);
  const foot = wrap.querySelector("[data-coach-foot]");
  foot.textContent = alt ? altWords(alt) : "";
  foot.hidden = !alt;
  wrap.querySelector("[data-coach-remake]").textContent = PAGE.remake;
  wrap.hidden = false;
}

function paintLast(root, c, unit, now) {
  const wrap = root.querySelector("[data-coach-last]");
  if (!wrap) return;
  const lw = lastWeek(c, { now });
  if (!lw) { wrap.hidden = true; return; }
  const w = lastWeekWords(lw, unit);
  wrap.querySelector("#coach-last-title").textContent = PAGE.lastWeek;
  wrap.querySelector("[data-coach-last-list]").innerHTML = `<li><div class="glist__row"><span class="glist__label">${esc(w.title)}${w.sub ? `<span class="glist__sub">${esc(w.sub)}</span>` : ""}</span></div></li>`;
  wrap.hidden = false;
}

/* What the page last drew, for anything that works on the same page (the
   build with accounts adds a part of its own): the engine's answer, the
   profile with this week's plan, and the unit. Announced after each
   paint. */
function announce(r, view, unit, now) {
  window.gtCoach = { r, view, unit, now };
  document.dispatchEvent(new CustomEvent("gt:coach-painted"));
}

/* `change`: { aim } when the person chose a new aim, { remake: true } for
   Make a new plan; otherwise the page only reads, and makes this week's
   plan if it is the first visit of the week. */
export function paintCoach(root = document, profile = getActive(), change = null) {
  const empty = root.querySelector("#coach-empty");
  const wrap = root.querySelector("[data-coach-findings]");
  const list = root.querySelector("[data-coach-list]");
  if (!empty || !wrap || !list) return null;
  const now = Date.now();
  const unit = profile ? speedUnit(profile) : "wpm";
  const layout = profile && profile.settings && profile.settings.layout;
  let r = null;
  let c = null;
  let view = profile;
  try {
    if (profile) {
      const stored = coachState(profile);
      const aim = change && change.aim ? change.aim : stored.aim;
      r = coach(profile, { now, layout, unit, aim });
      if (r && r.enough) {
        const out = change && change.remake ? remake(profile, r, { now, aim }) : advance(profile, r, { now, aim });
        c = out.coach;
        if (out.changed && !saving) keep(c);
        view = { ...profile, coach: c };
      }
    }
  } catch (e) {
    r = r || null;
    c = null;
  }
  const line = empty.querySelector(".ap-empty__line");
  const hideCoach = () => {
    for (const sel of ["[data-coach-aim]", "[data-coach-week]", "[data-coach-last]"]) { const el = root.querySelector(sel); if (el) el.hidden = true; }
  };
  if (!r || !r.enough || !r.findings || !r.findings.length) {
    const have = r ? Math.max(0, NEEDED - (Number(r.runsToGo) || 0)) : 0;
    if (r && r.enough) line.textContent = "Nothing stands out in your runs yet.";
    else line.textContent = have > 0 ? `The coach needs ${NEEDED} runs before it can tell you what to practice. You have ${have} so far.` : `The coach needs ${NEEDED} runs before it can tell you what to practice.`;
    empty.hidden = false;
    wrap.hidden = true;
    list.innerHTML = "";
    hideCoach();
    announce(null, view, unit, now);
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
  if (c) {
    paintAim(root, c);
    paintWeek(root, c, view, now);
    paintLast(root, c, unit, now);
  } else hideCoach();
  announce(r, view, unit, now);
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

document.addEventListener("change", (e) => {
  const sel = e.target.closest && e.target.closest("[data-coach-select]");
  if (!sel || !AIMS.includes(sel.value)) return;
  paintCoach(document, getActive(), { aim: sel.value });
});
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-coach-remake]");
  if (b) paintCoach(document, getActive(), { remake: true });
});

paintCoach();
for (const ev of ["gt:profiles-saved", "gt:synced", "storage"]) window.addEventListener(ev, () => { if (!saving) paintCoach(); });
