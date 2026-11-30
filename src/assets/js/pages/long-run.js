/* A long run in full (src/endurance-run.njk; release 33, plans/boards.md,
   E1 and E6): the run is found in this browser's profile by the id in
   the address, and drawn from what was kept with it. A run recorded
   before release 33 kept its minutes but not its keys; it shows
   everything but the keys. */

import { getActive } from "../profiles.js";
import { htmlEscape as esc } from "../util/dom.js";
import { speedUnit, speedText, speedValue } from "../util/speed-unit.js";
import { readSplits, fatigueOf, fatigueWords, steadiestOf, barsOf, keptKeys, slowedBy } from "../engine/endurance-analysis.js";
import { lengthName, spanName, typedLine } from "./endurance-run.js";
import { wholeAccuracy } from "../util/number-look.js";

const $ = (id) => document.getElementById(id);

/* Back returns to the page that opened this one (the results card, or
   Stats), when it was this site; the link's own address otherwise. */
const back = $("long-run-back");
if (back) back.addEventListener("click", (e) => {
  let same = false;
  try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
  if (same && history.length > 1) { e.preventDefault(); history.back(); }
});

const id = new URLSearchParams(location.search).get("id") || "";
const profile = getActive() || {};
const run = id ? (profile.sessions || []).find((s) => s && s.id === id && Array.isArray(s.sp) && s.sp.length) : null;

if (!run) {
  $("long-run-missing").hidden = false;
} else {
  const unit = speedUnit(profile);
  const st = (w) => speedText(w, unit);
  const sv = (w) => speedValue(w, unit);
  const en = run.en && typeof run.en === "object" ? run.en : {};
  const { splits, spm } = readSplits(run);
  const total = run.mode === "time" ? Number(run.duration) || 0 : 0;
  const title = `Endurance, ${lengthName(total)}`;
  $("long-run-title").textContent = title;
  document.title = document.title.replace(/^A long run/, title);

  /* When, how fast, and how long, with the breaks. */
  const at = new Date(run.at);
  const when = `${at.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}, ${at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase()}`;
  $("long-run-when").textContent = `${when}. ${st(run.wpm)} at ${wholeAccuracy(Number(run.acc) || 0)}%. ${typedLine({ typedMs: run.ms, breaks: en.b, breakMs: en.bm })}`;

  /* Three figures: fatigue, the steadiest stretch, the second half. */
  const f = fatigueWords(fatigueOf(splits, spm === 1 ? run.ms : 0), sv, st);
  const steady = steadiestOf(splits, spm);
  const figs = [];
  if (f) figs.push([f.label, f.value, f.line]);
  if (steady) figs.push(["Steadiest", spanName(steady.minutes * 60000), `Minutes ${steady.from} to ${steady.to}.`]);
  if (splits.length >= 2) {
    const h = Math.floor(splits.length / 2);
    const avg = (a) => a.reduce((x, s) => x + s.wpm, 0) / a.length;
    const d = avg(splits.slice(splits.length - h)) - avg(splits.slice(0, h));
    figs.push(["Second half", d > 0 ? "Faster" : d < 0 ? "Slower" : "The same", d > 0 ? "A negative split." : ""]);
  }
  $("long-run-figs").innerHTML = figs.map(([l, v, s]) => `<div class="long-run__fig"><dt>${esc(l)}</dt><dd class="long-run__value">${esc(v)}</dd>${s ? `<dd class="long-run__sub">${esc(s)}</dd>` : ""}</div>`).join("");

  /* The bars (E5), the steadiest stretch solid. */
  const b = barsOf(splits, spm);
  const top = Math.max(1, ...b.bars.map((x) => x.wpm));
  $("long-run-bars").innerHTML = b.bars.map((x) => `<span class="endurance-bars__bar${steady && x.from >= steady.from && x.to <= steady.to ? " endurance-bars__bar--steady" : ""}" style="--h:${(x.wpm / top).toFixed(3)}"></span>`).join("");
  const bn = $("long-run-bars-note");
  bn.textContent = `${b.width > 1 ? `Each bar is ${b.width} minutes. ` : ""}${steady ? "The steadiest stretch is drawn solid." : ""}`.trim();
  bn.hidden = !bn.textContent;

  /* The keys that tired first (E4). */
  const keys = keptKeys(en);
  if (keys.length) {
    const w = Math.max(1, Math.min(10, Number(en.tw) || 0));
    $("long-run-keys-line").textContent = `The time before each key, the first ${w === 1 ? "minute" : `${w} minutes`} against the last ${w === 1 ? "one" : w}.`;
    $("long-run-keys-rows").innerHTML = keys.map((k) => `<li><div class="glist__row"><span class="glist__label"><kbd class="key-cap">${esc(k[0])}</kbd></span><span class="glist__value">${k[1]} to ${k[2]} ms, +${slowedBy(k)}%</span></div></li>`).join("");
    $("long-run-keys").hidden = false;
  }

  /* Each minute, or each 5 or 15 past 240 minutes. */
  if (spm > 1) $("long-run-minute-col").textContent = "Minutes";
  $("long-run-minutes").innerHTML = splits.map((s, i) => `<tr><th scope="row">${spm > 1 ? `${i * spm + 1} to ${(i + 1) * spm}` : i + 1}</th><td class="r">${esc(st(s.wpm))}</td><td class="r">${s.acc}%</td></tr>`).join("");
  $("long-run-body").hidden = false;
}
