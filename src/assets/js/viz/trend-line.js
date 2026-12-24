/* The last runs of one test as a small line, oldest first, on the results
   card (Against your record): the usual speed drawn across it, dashed, and
   the run just typed at its end, marked. A key under it names the two
   marks and gives their figures; a screen reader hears every run in one
   sentence. Drawn as a string, at once: no library and no motion. */
import { htmlEscape } from "../util/dom.js";

const W = 320, H = 72, PAD = 7;

/* before: the earlier speeds, oldest first; now: this run's; usual: their
   middle; say(v): a speed as the card shows it; unit: its name. */
export function trendHtml({ before, now, usual, say, unit }) {
  const all = [...before, now];
  const lo = Math.min(...all, usual), hi = Math.max(...all, usual);
  const x = (i) => (PAD + (i / (all.length - 1)) * (W - 2 * PAD)).toFixed(1);
  const y = (v) => (hi > lo ? H - PAD - ((v - lo) / (hi - lo)) * (H - 2 * PAD) : H / 2).toFixed(1);
  const said = `Your last ${before.length} ${before.length === 1 ? "run" : "runs"} of this test before this one, oldest first: ${before.map(say).join(", ")} ${unit}. Your usual is ${say(usual)}, and this run is ${say(now)}.`;
  return `<div class="results__trend" id="tt-compare-speed">
    <svg class="results__trend-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="${htmlEscape(said)}" focusable="false">
      <line class="results__trend-usual" x1="0" x2="${W}" y1="${y(usual)}" y2="${y(usual)}"/>
      <polyline class="results__trend-runs" points="${all.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/>
      <circle class="results__trend-now" cx="${x(all.length - 1)}" cy="${y(now)}" r="5"/>
    </svg>
    <p class="results__trend-key" aria-hidden="true"><span class="results__trend-item results__trend-item--usual">Usual <b>${htmlEscape(say(usual))}</b></span> <span class="results__trend-item results__trend-item--now">This run <b>${htmlEscape(say(now))}</b></span></p>
  </div>`;
}
