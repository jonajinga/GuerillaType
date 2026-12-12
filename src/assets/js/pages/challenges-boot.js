/* The challenges page (src/challenges.njk): the list controls
   (util/list-controls.js) over the ladders, each ladder's record from the
   active profile, and today's challenge and this week's.

   A tier is cleared when challengeBests holds it, or holds an old id that
   opens it with a run that meets its goal (engine/catalog.js,
   challengeBestFor). Tried: a run of it that cleared nothing
   (challengeTries, kept after the run has left history, or a run in
   history). A ladder is done when every tier is cleared; its Start opens
   the first tier not cleared, and its best is its fastest cleared tier.
   In the person's speed unit (util/speed-unit.js). */
import { getActive } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { mountListControls, fromHistory, whenText } from "../util/list-controls.js";
import { resolveChallengeId, aliasesOf, dayKey, weekKey, dayRuns, hash } from "../engine/catalog.js";
import { monthKey, yearKey, monthProgress, yearProgress, monthsMet, yearsPracticed, totalsFor, goalText, doneText, doneShort, amountText, endsText, monthEnd, yearEnd } from "../engine/periodic.js";
import { wholeAccuracy } from "../util/number-look.js";

const root = document.querySelector('[data-lc="challenges"]');
if (root) {
  const tierEls = [...document.querySelectorAll(".ch-tier[data-tier]")];
  const tierInfo = new Map(tierEls.map((a) => [a.dataset.tier, { el: a, wpm: Number(a.dataset.wpm), acc: Number(a.dataset.acc), href: a.getAttribute("href"), label: a.textContent }]));

  /* The text of each year (/data/year-texts.json), fetched once. */
  let yearTexts = null;

  /* A tier's best: its own, or an old id's whose run meets its goal. */
  function bestOf(bests, id) {
    const t = tierInfo.get(id);
    let best = bests[id] || null;
    for (const old of aliasesOf(id)) {
      const o = bests[old];
      if (!o || (t && (o.wpm < t.wpm || o.acc < t.acc))) continue;
      if (!best || o.wpm > best.wpm) best = o;
    }
    return best;
  }

  mountListControls({
    root,
    results: document.querySelector("[data-lc-results]"),
    progress() {
      const p = getActive() || {};
      const unit = speedUnit(p);
      const bests = p.challengeBests || {};
      const tries = p.challengeTries && typeof p.challengeTries === "object" ? p.challengeTries : {};
      const runs = fromHistory(p.sessions, (s) => (s.link && s.link.challengeId ? resolveChallengeId(s.link.challengeId) : null));
      const triedAt = new Map();
      for (const [id, t] of Object.entries(tries)) {
        const k = resolveChallengeId(id);
        triedAt.set(k, Math.max(triedAt.get(k) || 0, Date.parse(t && t.at) || 1));
      }
      const out = new Map();
      for (const row of root.ownerDocument.querySelectorAll("[data-lc-results] .challenge-row")) {
        const tiers = [...row.querySelectorAll(".ch-tier[data-tier]")];
        let cleared = 0, best = null, recent = 0, next = null, tried = false;
        for (const a of tiers) {
          const id = a.dataset.tier;
          const b = bestOf(bests, id);
          const h = runs.get(id);
          recent = Math.max(recent, b ? Date.parse(b.at) || 0 : 0, h ? h.recent || 0 : 0, triedAt.get(id) || 0);
          if (h || triedAt.has(id)) tried = true;
          a.classList.toggle("is-cleared", !!b);
          const st = a.querySelector("[data-tier-state]");
          if (st) st.textContent = b ? ", cleared" : "";
          if (b) { cleared++; if (!best || b.wpm > best.wpm) best = b; } else if (!next) next = a;
        }
        for (const a of tiers) a.classList.toggle("is-next", a === next && cleared > 0);
        /* Start opens the first tier not cleared (the last, once all
           are). */
        const start = row.querySelector("[data-next]");
        const go = next || tiers[tiers.length - 1];
        if (start && go && start.getAttribute("href") !== go.getAttribute("href")) start.setAttribute("href", go.getAttribute("href"));
        if (!cleared && !tried) continue;
        const when = recent ? `, last played ${whenText(recent)}` : "";
        const status = cleared === tiers.length ? ["done", "some"] : cleared ? ["some", "todo"] : ["todo", "tried"];
        const html = cleared
          ? `<span class="lc-done" data-tip="${cleared} of ${tiers.length} cleared. Your best: ${speedText(best.wpm, unit)} at ${wholeAccuracy(best.acc)}%${when}">${cleared === tiers.length ? icon("check") : ""}<span><span aria-hidden="true">${cleared}/${tiers.length}</span><span class="visually-hidden">Cleared ${cleared} of ${tiers.length}</span></span></span>`
          : `<span class="lc-tried" data-tip="Not cleared yet${when}">Tried</span>`;
        out.set(row.dataset.id, { status, best: best ? best.wpm : null, recent: recent || null, html });
      }
      drawDaily(p);
      drawPeriod(p);
      return out;
    },
    tally(matched) {
      const tiers = matched.reduce((n, r) => n + r.el.querySelectorAll(".ch-tier").length, 0);
      const done = matched.reduce((n, r) => n + r.el.querySelectorAll(".ch-tier.is-cleared").length, 0);
      return ` · ${tiers.toLocaleString("en-US")} challenges${done ? ` · ${done.toLocaleString("en-US")} cleared` : ""}`;
    },
  });

  /* Today's challenge and this week's: the same pick as the practice page
     makes (engine/catalog.js), from the pools the build wrote here. */
  function drawDaily(p) {
    const box = document.querySelector("[data-daily]");
    if (!box) return;
    const dc = (p && p.dailyChallenges) || {};
    const now = new Date();
    for (const [sel, pool, key, store] of [["[data-daily-day]", box.dataset.poolDay, `day ${dayKey(now)}`, (dc.d || {})[dayKey(now)]], ["[data-daily-week]", box.dataset.poolWeek, `week ${weekKey(now)}`, (dc.w || {})[weekKey(now)]]]) {
      const line = box.querySelector(sel);
      const ids = String(pool || "").split(" ").filter(Boolean);
      if (!line || !ids.length) continue;
      const id = ids[hash(key) % ids.length];
      const t = tierInfo.get(id);
      if (!t) continue;
      const row = t.el.closest(".challenge-row");
      const name = `${row ? row.querySelector(".lib-item__title").textContent.trim() : ""}, ${t.el.textContent.replace(/, cleared$/, "").trim()}`;
      const link = line.querySelector("[data-daily-link]");
      link.textContent = name;
      link.setAttribute("href", t.href);
      const state = line.querySelector("[data-daily-state]");
      if (sel === "[data-daily-day]") {
        const run = dayRuns(Object.keys(dc.d || {}), dayKey(now)).current;
        state.innerHTML = store ? `${icon("check")} Cleared${run > 1 ? `, ${run} days in a row` : ""}` : run ? `${run} ${run === 1 ? "day" : "days"} in a row so far` : "";
      } else {
        state.innerHTML = store ? `${icon("check")} Cleared` : "";
      }
    }
  }

  /* This month and this year (engine/periodic.js), at the visitor's own
     date: the month's goal and how far it has come, the year's ladders,
     the text of the year and its best run, then the earlier years. The
     countdowns tick each minute. */
  function drawPeriod(p) {
    const box = document.querySelector("[data-period]");
    if (!box) return;
    const now = new Date();
    const set = (sel, html) => { const el = box.querySelector(sel); if (el && el.innerHTML !== html) el.innerHTML = html; };
    const m = monthProgress(p, monthKey(now));
    set("[data-month-goal]", goalText(m.goal));
    set("[data-month-done]", m.met ? `Met: ${amountText(m.goal.kind, m.done)} so far.` : `${doneText(m.goal.kind, m.done, m.goal.amount)}.`);
    set("[data-month-short]", m.met ? `<span class="ch-met">${icon("check")} Met</span>` : doneShort(m.goal.kind, m.done, m.goal.amount));
    const ends = endsText(monthEnd(now), now);
    set("[data-month-ends]", ends);
    tipOf(box.querySelector("[data-month-tip]"), m.met ? `${amountText(m.goal.kind, m.done)} so far. ${ends}` : ends);
    barOf(box.querySelector("[data-month]"), m.met ? 1 : m.done / (m.goal.amount || 1), m.met);
    set("[data-year-ends]", endsText(yearEnd(now), now));
    for (const l of yearProgress(p, yearKey(now)).ladders) {
      const line = box.querySelector(`[data-ladder="${l.kind}"]`);
      if (!line) continue;
      const done = line.querySelector("[data-ladder-done]");
      const tiers = line.querySelector("[data-ladder-tiers]");
      const short = line.querySelector("[data-ladder-short]");
      const html = l.next == null ? amountText(l.kind, l.done) : doneText(l.kind, l.done, l.next);
      if (done.innerHTML !== html) done.innerHTML = html;
      /* How far toward the next tier, short. A check shows only once the
         last tier is reached: beside an unfinished "236,553/500,000" it
         read as done (December 12, 2026). The tiers reached are in the
         tooltip, and the bar under the row shows the way to the next. */
      const sh = `${l.next == null ? `${icon("check")} ` : ""}${l.next == null ? amountText(l.kind, l.done) : doneShort(l.kind, l.done, l.next)}`;
      if (short && short.innerHTML !== sh) short.innerHTML = sh;
      const t = `${l.reached} of ${l.tiers.length} tiers.`;
      if (tiers.textContent !== t) tiers.textContent = t;
      tipOf(line.querySelector("[data-ladder-tip]"), `${l.reached} of ${l.tiers.length} tiers reached`);
      barOf(line, l.next == null ? 1 : l.done / (l.next || 1), l.next == null);
    }
    drawYearText(p, now);
    drawPast(p, now);
  }
  /* A goal's bar under its row: how far, from 0 to 1, green once met. */
  function barOf(row, frac, met) {
    if (!row) return;
    const f = Math.max(0, Math.min(1, Number(frac) || 0));
    const v = `${Math.round(f * 1000) / 10}%`;
    if (row.style.getPropertyValue("--ch-p") !== v) row.style.setProperty("--ch-p", v);
    row.classList.toggle("is-met", !!met);
  }
  /* A tooltip's words, and the open one's with them. */
  function tipOf(el, t) {
    if (!el || el.getAttribute("data-tip") === t) return;
    el.setAttribute("data-tip", t);
    if (el._tippy) el._tippy.setContent(t);
  }
  function quoteTitle(t) {
    const esc = (x) => String(x || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const src = t.source ? (t.part ? `\u201c${esc(t.source)}\u201d` : `<i>${esc(t.source)}</i>`) : "";
    return src ? `${src}, by ${esc(t.author)}` : esc(t.author);
  }
  function drawYearText(p, now) {
    const line = document.querySelector("[data-year-text]");
    const best = document.querySelector("[data-year-best]");
    if (!line || !best) return;
    const y = yearKey(now);
    /* The build's year is the one on the page; a new year asks the file. */
    if (!yearTexts) {
      yearTexts = {};
      fetch("/data/year-texts.json").then((r) => (r.ok ? r.json() : {})).then((j) => { yearTexts = j || {}; drawYearText(getActive() || {}, new Date()); }).catch(() => {});
    }
    const t = yearTexts[y];
    if (t && t.id && line.dataset.yearText !== t.id) {
      line.dataset.yearText = t.id;
      const a = line.querySelector("[data-year-text-link]");
      a.setAttribute("href", `/practice/?mode=quote&quote=id&qid=${encodeURIComponent(t.id)}`);
      a.innerHTML = quoteTitle(t);
    }
    const rec = ((p && p.yearText) || {})[y];
    const unit = speedUnit(p);
    const html = rec && rec.id === line.dataset.yearText
      ? `${icon("check")} Best ${speedText(rec.wpm, unit)} at ${wholeAccuracy(Number(rec.acc) || 0)}%`
      : "";
    if (best.innerHTML !== html) best.innerHTML = html;
  }
  function drawPast(p, now) {
    const box = document.querySelector("[data-past]");
    const list = box && box.querySelector("[data-past-list]");
    if (!list) return;
    const years = yearsPracticed(p).filter((y) => y < yearKey(now));
    const unit = speedUnit(p);
    list.innerHTML = years.map((y) => {
      const t = totalsFor(p, y);
      const met = monthsMet(p, y).length;
      const rec = ((p && p.yearText) || {})[y];
      const parts = [amountText("words", t.words), amountText("hours", t.hours), `${amountText("days", t.days)} practiced`, met ? `the month's goal met ${met === 1 ? "once" : `${met} times`}` : "no month's goal met"];
      if (rec) parts.push(`text of the year at ${speedText(rec.wpm, unit)}`);
      return `<li><strong>${y}:</strong> ${parts.join(", ")}.</li>`;
    }).join("");
    box.hidden = !years.length;
  }
  setInterval(() => { if (!document.hidden) drawPeriod(getActive() || {}); }, 60000);
}
