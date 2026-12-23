/* The Coach page (src/coach.njk; release 408, plans/coach.md): what your
   stats say, and (release C2) what to work on, the week's plan and last
   week's result, worked out in this browser from the open profile, in both
   builds, and sent nowhere. engine/coach/ writes every sentence; this file
   draws them and writes none of its own beyond the page's fixed words.

   Fewer than 10 counted runs, or a Coach that cannot read the profile, and
   the page stays its empty state. Otherwise the week's plan comes first,
   with the page's one black button; the three strongest findings follow
   as drawings that open in place, and one more button shows the rest. */

import { getActive, updateActive } from "../profiles.js";
import { speedUnit } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { coach, NEW_RUNS } from "../engine/coach/index.js";
import { AIM_IDS } from "../engine/coach/kinds.js";
import { coachState, advance, remake, progress, lastWeek } from "../engine/coach/plan.js";
import { AIM_LABELS, PAGE, lastWeekWords, altWords, moreWords, toGoWords, countWords, sittingsText } from "../engine/coach/words.js";
import { viewHtml, boardHtml, marksHtml, capHtml, unitHtml } from "../util/figures.js";

const SHOWN = 3;
const NEEDED = NEW_RUNS;

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
/* A finding as a card: its title and its drawing, both on the button that
   opens it, and inside, the small keyboard, the figures the drawing does
   not hold, its own practice and its report. The drawing's words for a
   screen reader are the coach's sentence (engine/coach/words.js). */
const findingHtml = (f, layout) => {
  const v = f.view || {}, more = v.more || [];
  return `<li><details class="coach-finding" id="coach-f-${esc(f.id)}" data-finding="${esc(f.id)}">
  <summary><span class="coach-finding__title">${esc(f.title)}</span>${icon("chevron-down")}<span class="coach-finding__draw">${viewHtml(v, { words: f.sub, tag: "span" })}</span></summary>
  <div class="coach-finding__body">
    ${v.board ? boardHtml(layout, v.board) : ""}
    ${more.length ? `<dl class="coach-facts">${more.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${unitHtml(b)}</dd></div>`).join("")}</dl>` : ""}
    <div class="coach-finding__acts">
      ${f.go ? `<a class="btn coach-finding__go" href="${esc(f.go.href)}">${esc(f.go.label)}</a>` : ""}
      ${f.stats ? `<a class="btn coach-finding__more" href="${esc(f.stats.href)}" aria-label="${esc(f.stats.label)}">Stats</a>` : ""}
    </div>
  </div>
</details></li>`;
};
const nothingHtml = `<li class="coach-nothing"><span class="coach-step" data-done aria-hidden="true">${icon("check")}</span><span>${esc(PAGE.nothing)}</span></li>`;
const moreHtml = (n) => `<li class="coach-more"><button type="button" class="btn btn--block" data-coach-more>${esc(moreWords(n))}</button></li>`;
const sitHtml = (s) => { const [n, ...rest] = sittingsText(s).split(" "); return `${marksHtml(s.done, s.of, { wide: true })}<p><b>${esc(n)}</b> ${esc(rest.join(" "))}</p>`; };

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

const stepHtml = (step, i, count) => {
  const of = step.count || 1, done = count >= of;
  return `<li${done ? " data-done" : ""}><a class="coach-step-row" href="${esc(step.href)}" data-step="${esc(step.id)}"><span class="coach-step"${done ? " data-done" : ""} aria-hidden="true">${done ? icon("check") : i + 1}</span>${done ? `<span class="visually-hidden">Done. </span>` : ""}<span class="coach-step__label">${esc(step.label)}</span>${step.value && !done ? `<span class="coach-step__value">${esc(step.value)}</span>` : ""}${of > 1 ? marksHtml(Math.min(count, of), of, { words: countWords(Math.min(count, of), of) }) : ""}${done ? "" : icon("chevron-right")}</a></li>`;
};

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
  const next = pr.today && pr.today.next;
  const title = wrap.querySelector("#coach-week-title");
  title.textContent = next ? PAGE.thisWeek : PAGE.doneToday;
  title.classList.toggle("coach-week__done", !next);
  wrap.querySelector("[data-coach-sit]").innerHTML = sitHtml(pr.sittings);
  wrap.querySelector("[data-coach-go]").innerHTML = next ? `<a class="btn btn--primary btn--block coach-week__go" data-start-key href="${esc(next.href)}">${esc(PAGE.start)}</a>` : "";
  const counts = (pr.today && pr.today.steps) || [];
  wrap.querySelector("[data-coach-steps]").innerHTML = plan.steps.map((st, i) => stepHtml(st, i, counts[i] || 0)).join("");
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
const m = w.move;
  wrap.querySelector("[data-coach-last-list]").innerHTML = (m
    ? `<p class="coach-move"><span class="visually-hidden">${esc(w.title)}.</span><span class="coach-move__what" aria-hidden="true">${m.keys.length ? m.keys.map((k) => capHtml(k)).join("") : esc(m.name)}</span><span class="coach-move__figs" aria-hidden="true">${unitHtml(m.from)}<svg viewBox="0 0 24 12"><path d="M1 6h20M16 1.5 21.5 6 16 10.5"/></svg><b>${unitHtml(m.to)}</b></span></p>`
    : `<p class="coach-last__title">${esc(w.title)}</p>`)
    + `<div class="coach-sit">${sitHtml(lw.sittings)}</div>${w.also ? `<p class="coach-last__also">${esc(w.also)}</p>` : ""}`;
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
  /* The way to the ten runs, as marks, once there is a run to mark. */
  const marks = empty.querySelector(".fig-marks");
  if (marks) marks.remove();
  const hideCoach = () => {
    for (const sel of ["[data-coach-aim]", "[data-coach-week]", "[data-coach-last]"]) { const el = root.querySelector(sel); if (el) el.hidden = true; }
  };
  /* With runs enough and nothing that stands out, the week's plan still
     shows; without a plan either, one line says so. */
  if (!r || !r.enough || (!r.findings.length && !(c && c.plan))) {
    const have = r ? Math.max(0, NEEDED - (Number(r.runsToGo) || 0)) : 0;
    if (r && r.enough) line.textContent = `${PAGE.nothing}.`;
    else {
      line.textContent = have > 0 ? toGoWords(NEEDED - have) : `The coach needs ${NEEDED} runs before it can tell you what to practice.`;
      if (have > 0) line.insertAdjacentHTML("afterend", marksHtml(have, NEEDED, { wide: true }));
    }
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
  list.innerHTML = (showAll ? all : all.slice(0, SHOWN)).map((f) => findingHtml(f, layout || "qwerty")).join("") + (all.length ? "" : nothingHtml) + (showAll ? "" : moreHtml(rest));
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
