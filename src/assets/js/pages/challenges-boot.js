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

const root = document.querySelector('[data-lc="challenges"]');
if (root) {
  const tierEls = [...document.querySelectorAll(".ch-tier[data-tier]")];
  const tierInfo = new Map(tierEls.map((a) => [a.dataset.tier, { el: a, wpm: Number(a.dataset.wpm), acc: Number(a.dataset.acc), href: a.getAttribute("href"), label: a.textContent }]));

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
      for (const row of root.ownerDocument.querySelectorAll("[data-lc-results] .challenge-card")) {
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
          ? `<span class="lc-done" data-tip="${cleared} of ${tiers.length} cleared. Your best: ${speedText(best.wpm, unit)} at ${Math.round(best.acc)}%${when}">${cleared === tiers.length ? icon("check") : ""}<span><span class="visually-hidden">Cleared </span>${cleared} of ${tiers.length}</span></span>`
          : `<span class="lc-tried" data-tip="Not cleared yet${when}">Tried</span>`;
        out.set(row.dataset.id, { status, best: best ? best.wpm : null, recent: recent || null, html });
      }
      drawDaily(p);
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
      const row = t.el.closest(".challenge-card");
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
}
