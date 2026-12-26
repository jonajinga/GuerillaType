/* The Earned section's tallies (release 346; plans/earned-tallies.md, "The
   board, approved"): each total the run added to, as a row of its mark,
   the new total and the gain.

     [coin]    1,666 coins                 +5
               5 from a supply drop.       (Pay book)
     [compass] 62.20 wpm measured speed    +0.40 wpm
               (the level bar, sliding from the speed before the run)
     [logbook] 52,340 · 2,196 service points this week    +28
     [medal]   Achievements                +2
               Night owl, Speed demon

   A row with no gain is left out. Each total carries its words in a
   tooltip (the site's Tippy, data-tip), which a tap opens on a phone: "GuerillaCoin balance: 1,661
   before this run, 1,666 now." A screen reader reads the same words, once,
   from a hidden sentence with the final numbers; the figures that move
   are hidden from it.

   The roll runs once, when the section first shows (rollWhenShown): about
   0.6 s, the rows 0.12 s apart, each total counting up from the one
   before the run, the gains fading in, the level bar sliding from where
   it was, and one glint across the medal near 0.4 s. Never with reduced
   motion, and never under automation unless a gate asks
   (window.__ttTallies), as fx/count-up.js does; then the rows are drawn
   at once in their final state, which is how they are written. */

import { reducedMotion, motionToken } from "../util/motion.js";
import { loadAnime, COUNT_MS } from "./count-up.js";
import { coinMark, compassMark, logbookMark, honorMark } from "./coin-line.js";
import { ribbonSvg } from "../honors/ribbon-art.js";
import { miniSvg } from "../honors/medal-art.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const reduced = () => reducedMotion();

/* A mark, drawn for a screen reader as nothing: the words beside it say
   what it is. */
function markHtml(node, kind) {
  if (!node) return `<span class="results__tally-mark" aria-hidden="true"></span>`;
  const svg = node.querySelector("svg");
  if (svg) { svg.removeAttribute("role"); svg.removeAttribute("aria-label"); svg.setAttribute("aria-hidden", "true"); }
  return `<span class="results__tally-mark results__tally-mark--${kind}" aria-hidden="true">${node.innerHTML}${kind === "honor" ? `<span class="results__glint"></span>` : ""}</span>`;
}

/* One row. `t` is { id, kind, mark, from, to, gain, tip, said, unit,
   lead, bar, under, attrs, why, go }: `why` is what the gain was for, in
   words on the row, and `go`, { href, label }, a small button to its book
   (release 349). Until December 22, 2026 the total was itself the link
   and the reasons its tooltip, so a tap on a phone left the page and
   showed nothing. `lead` is a figure shown before the total (the
   service's all time), `bar` the level bar's two places in percent,
   `under` a line under the row (the new achievements' names). */
function rowHtml(t) {
  const lead = t.lead ? `<span class="results__tally-lead" data-from="${t.lead.from}" data-to="${t.lead.to}">${fmt(t.lead.to)}</span><span class="results__tally-sep"> · </span>` : "";
  const bar = t.bar ? `<span class="results__tally-bar xp-meter" aria-hidden="true"><span class="xp-meter__fill" data-from="${t.bar.from.toFixed(1)}" style="width:${t.bar.to.toFixed(1)}%"></span></span>` : "";
  return `<div class="results__row results__tally" id="${t.id}" data-tally="${t.kind}"${t.attrs ? " " + t.attrs : ""}>`
    + markHtml(t.mark, t.kind)
    + `<span class="results__tally-main" tabindex="0" data-tip="${esc(t.tip)}">`
    + `<span class="results__tally-fig" aria-hidden="true">${t.label ? `<b class="results__tally-label">${esc(t.label)}</b>` : `${lead}<b class="results__tally-n" data-from="${t.from}" data-to="${t.to}">${fmt(t.to)}</b>`}${t.unit ? ` <span class="results__tally-unit">${esc(t.unit)}</span>` : ""}</span>`
    + `<span class="visually-hidden">${esc(t.said)}</span></span>`
    + `<span class="results__tally-gain" aria-hidden="true">${t.gainText != null ? esc(t.gainText) : `+${fmt(t.gain)}`}</span>`
    + bar
    + (t.why || t.go ? `<div class="results__tally-foot">${t.why ? `<span class="results__tally-why">${esc(t.why)}</span>` : ""}${t.go ? `<a class="btn btn--small results__more-btn" href="${esc(t.go.href)}">${esc(t.go.label)}</a>` : ""}</div>` : "")
    + (t.under || "")
    + `</div>`;
}

/* The measured speed for a run that did not raise it (the owner,
   December 14, 2026: a fall shows "the new format with the users profile
   rank", as a rise does): the same row, the rank's insignia, the speed,
   and the change on the right, "\u22120.40 wpm" or "No change"; or, with no
   speed to show, a short word ("Not worked out") in its place, and `why`,
   a line under it that says when it will show.
   The words stay in its tooltip. `speed` is the figure with its unit, as
   the page says it ("61.80 wpm"); the row's `unit` names it. */
export function xpStillHtml({ speed, gain, label, tip, bar, why }) {
  return rowHtml({ id: "results-xp-said", kind: "compass", mark: compassMark(), label: label || speed || null, unit: label ? "" : "measured speed", gainText: label ? "" : gain || "", tip, said: tip, bar, why });
}

/* The rows, as HTML, from what the run added:
     coins:   { before, after, later, reasons: ["5 from a supply drop", ...] }
              (`later`: coins this run earned that arrive on a later day)
     xp:      { speed, gain, tip, bar: { from, to } }   (the measured speed
              and its rise, each with its unit: "62.20 wpm", "+0.40 wpm")
     service: { allBefore, all, week, gain, since }
     honor:   { before, after, lines: [{ text, desc }], more, since }
              (since: "your first run" on a second run's card, which
              carries the first's too; "this run" otherwise)
   each null when the run added nothing to it. */
export function talliesHtml({ coins, xp, service, honor }) {
  const rows = [];
  const later = (coins && coins.later) || 0;
  if (coins && coins.after + later > coins.before) {
    const reasons = (coins.reasons || []).filter(Boolean).join(", ");
    const tip = `GuerillaCoin balance: ${fmt(coins.before)} before this run, ${fmt(coins.after)} now.${later ? ` ${fmt(later)} more on the way.` : ""}`;
    const gain = coins.after - coins.before;
    rows.push(rowHtml({ id: "results-coins-row", kind: "coin", unit: "coins", why: reasons ? `${reasons}.` : "", go: { href: "/you/pay/", label: "Pay book" }, mark: coinMark(), from: coins.before, to: coins.after, gain, ...(later ? { gainText: `${gain ? `+${fmt(gain)}, ` : ""}+${fmt(later)} on the way` } : {}), tip, said: tip }));
  }
  if (xp && xp.speed && xp.gain) {
    /* Words, not a counted number: a speed has places, and the bar is
       what slides. */
    rows.push(rowHtml({ id: "results-xp-row", kind: "compass", mark: compassMark(), label: xp.speed, unit: "measured speed", gainText: xp.gain, tip: xp.tip, said: xp.tip, bar: xp.bar }));
  }
  if (service && service.gain > 0) {
    const tip = `Service points: ${fmt(service.allBefore)} before ${service.since || "this run"}, ${fmt(service.all)} now, all time. ${fmt(service.week)} this week.`;
    /* All time leads the row only when it differs from this week: in a
       first week the two are one number, said once (the owner's card
       rules, December 9, 2026). */
    rows.push(rowHtml({ id: "results-service-row", kind: "logbook", go: { href: "/you/service/", label: "Service book" }, mark: logbookMark(), lead: service.all !== service.week ? { from: service.allBefore, to: service.all } : null, from: service.week - service.gain, to: service.week, unit: "service points this week", gain: service.gain, tip, said: tip }));
  }
  if (honor && honor.after > honor.before) {
    const tip = `Achievements: ${fmt(honor.before)} before ${honor.since || "this run"}, ${fmt(honor.after)} now.`;
    /* A ribbon or a device the run added comes first, on one row of
       its own: each ribbon drawn with its devices and the family's short
       name beside it; a screen
       reader hears "a new Streaks ribbon" or "a third Speed device"
       (the ribbons and medals board, section 3d). A medal is drawn as its
       miniature, "A Speed medal". */
    const nth = ["first", "second", "third", "fourth"];
    const ribbons = (honor.ribbons || []).map((g) => {
      const said = g.kind === "ribbon" ? `A new ${g.family} ribbon` : g.kind === "medal" ? `A ${g.family} medal` : `A ${nth[g.devices - 1] || "new"} ${g.family} device`;
      return `<span class="results__ribbon" data-tip="${esc(said)}">${g.kind === "medal" ? miniSvg(g.id) : ribbonSvg(g.id, g.devices)}<span aria-hidden="true">${esc(g.name)}</span><span class="visually-hidden">${esc(said)}</span></span>`;
    }).join("");
    const lines = (ribbons ? `<span class="results__ribbons">${ribbons}</span>` : "") + (honor.lines || []).map((a) => `<span class="results__achievement-name" data-tip="${esc(a.desc || a.text)}">${a.badge ? `<span class="results__badge" data-badge="${esc(a.badge.family)}:${Number(a.badge.grade)}"></span>` : ""}${esc(a.text)}${a.count > 1 ? ` <span class="results__achievement-count">(${fmt(a.count)} new)</span>` : ""}</span>`).join("");
    const more = honor.more > 0 ? `<a class="btn btn--small results__more-btn results__achievement-more" href="/stats/#achievements">and ${fmt(honor.more)} more<span class="visually-hidden"> achievements, in Stats</span></a>` : "";
    rows.push(rowHtml({ id: "results-achievements-row", kind: "honor", mark: honorMark(), label: "Achievements", gain: honor.after - honor.before, tip, said: tip,
      under: lines || more ? `<p class="results__tally-names" id="tt-achievements"><span class="visually-hidden">New: </span>${lines}${more}</p>` : "" }));
  }
  if (honor && (honor.lines || []).some((a) => a.badge)) drawBadges();
  return rows.join("");
}

/* The badges' drawing comes with the first run that earns one, not with
   the typing page. Its room is kept (.results__badge), and nothing else
   waits on it. */
async function drawBadges() {
  const { badgeSvg } = await import("../honors/badge-art.js").catch(() => ({}));
  if (!badgeSvg) return;
  for (const el of document.querySelectorAll(".results__badge[data-badge]:empty")) {
    const [family, grade] = el.dataset.badge.split(":");
    el.innerHTML = badgeSvg(family, Number(grade), { size: 32 });
  }
}

/* Play the rows of a section once. */
export async function playTallies(sec) {
  if (!sec || reduced() || (navigator.webdriver && !window.__ttTallies)) return;
  const rows = [...sec.querySelectorAll(".results__tally")];
  if (!rows.length) return;
  const A = await loadAnime();
  if (!A || !A.animate || !sec.isConnected) return;
  window.__ttTalliesPlayed = true;
  const DUR = COUNT_MS, STEP = 120;
  rows.forEach((row, i) => {
    const delay = i * STEP;
    for (const el of row.querySelectorAll("[data-from][data-to]")) {
      const from = Number(el.dataset.from) || 0, to = Number(el.dataset.to) || 0;
      if (from === to) continue;
      const v = { n: from };
      const show = () => { el.textContent = fmt(v.n); };
      show();
      A.animate(v, { n: to, duration: DUR, delay, ease: "outExpo", onUpdate: show, onComplete: () => { v.n = to; show(); } });
    }
    const gain = row.querySelector(".results__tally-gain");
    if (gain) { gain.style.opacity = "0"; A.animate(gain, { opacity: [0, 1], duration: 350, delay: delay + 300, ease: "outQuad", onComplete: () => { gain.style.opacity = ""; } }); }
    const fill = row.querySelector(".xp-meter__fill[data-from]");
    if (fill) {
      /* Grown by a transform, which moves no layout. */
      const to = parseFloat(fill.style.width) || 0, from = Number(fill.dataset.from) || 0;
      if (to > 0 && fill.animate) fill.animate([{ transform: `scaleX(${from / to})`, transformOrigin: "left" }, { transform: "none", transformOrigin: "left" }], { duration: DUR, delay, easing: motionToken("--ease"), fill: "backwards" });
    }
    const glint = row.querySelector(".results__glint");
    if (glint) A.animate(glint, { translateX: ["-130%", "130%"], opacity: [0, 0.9, 0], duration: 350, delay: 400, ease: "inOutQuad" });
  });
}

/* Roll the section's tallies the first time it shows: Details
   and the section both open, the section not hidden. */
export function rollWhenShown(details, sec) {
  if (!details || !sec || !sec.querySelector(".results__tally")) return;
  let done = false;
  const go = () => {
    if (done || !details.open || !sec.open || sec.hidden || !sec.isConnected) return;
    done = true;
    details.removeEventListener("toggle", go);
    sec.removeEventListener("toggle", go);
    playTallies(sec);
  };
  details.addEventListener("toggle", go);
  sec.addEventListener("toggle", go);
  go();
}
