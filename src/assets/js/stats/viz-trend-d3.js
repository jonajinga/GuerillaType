/* D3-powered WPM trend chart. Phase 1 of the D3 stats rollout.
   Lazy-loads d3 (served from this site) (~25 KB) on first call -- only paid when
   the user visits /stats/. Renders:
     - WPM line (one point per session, oldest -> newest)
     - Area fill below the line (accent at 22% alpha)
     - 7-session rolling mean as a second contrasting line
     - Hover tooltip with session date + wpm + acc + mode
   It is one picture (role=img) whose name gives the range of the runs,
   with a table out of sight under it, one row a run (viz-trend.js,
   trendWords; release 255). There is no brush: one was promised here
   and never drawn, and went from this comment in release 255.
   Falls back to the existing hand-rolled viz-trend if D3 fails to
   load (offline, network blocked, etc.). */

import { loadD3 } from "./d3-loader.js";
import { trendRuns, trendNote, trendWords, rollingSeven, TREND_RUNS } from "./viz-trend.js";
import { modeName } from "./mode-names.js";
import { speedUnit, toUnit, speedText, unitValueText, runWpm } from "../util/speed-unit.js";
import { wholeAccuracy, axisFloor } from "../util/number-look.js";

/* `opts.n`: how many runs (the page passes site.trendRuns, which its
   heading names). `opts.noteEl`: where to say what was left out.
   `opts.fromZero`: false fits the speed axis to the runs drawn
   (Settings > After a run > Charts start at zero). */
export async function renderTrendD3(svg, sessions, opts = {}) {
  const d3 = await loadD3();
  if (!d3) {
    // Fallback to the legacy viz so the chart still renders.
    const fallback = await import("./viz-trend.js");
    fallback.renderTrend(svg, sessions, opts);
    return;
  }
  /* Picked and filtered first, numbered after: numbering before the
     filter sized the x axis to fewer runs than the indexes ran to, and
     the newest dot was drawn off the right edge. */
  const picked = trendRuns(sessions, opts.n || TREND_RUNS);
  if (opts.noteEl) opts.noteEl.textContent = trendNote(picked, opts.n || TREND_RUNS);
  trendWords(svg, picked, opts);
  /* Drawn in the person's speed unit (util/speed-unit.js); `w` keeps
     the run's own wpm for the tip, rounded as the card rounds it. */
  const unit = speedUnit();
  const data = picked.runs.map((s, i) => ({
    idx: i,
    w: runWpm(s, unit),
    wpm: toUnit(Number(s.wpm) || 0, unit),
    acc: Number(s.acc) || 0,
    mode: s.mode || "?",
    at: s.at ? new Date(s.at) : new Date(),
  }));

  // Clear + size.
  /* Drawn at the width of its own box, so its words are 12 px on a
     phone as on a computer (plans/quiet.md, standard 3). */
  const W = Math.round(Math.max(300, Math.min(1100, svg.clientWidth || 720))), H = 220;
  const M = { top: 12, right: 16, bottom: 36, left: 40 };
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.innerHTML = "";
  const sel = d3.select(svg);

  if (!data.length) {
    sel.append("text")
      .attr("x", W / 2).attr("y", H / 2)
      .attr("text-anchor", "middle")
      .attr("class", "chart__tick")
      .text("Not enough data yet");
    return;
  }

  // Scales -- use index on x for even spacing across irregular session
  // intervals. One run sits in the middle.
  const x = d3.scaleLinear()
    .domain(data.length > 1 ? [0, data.length - 1] : [-1, 1])
    .range([M.left, W - M.right]);
  const yMax = d3.max(data, (d) => d.wpm) + toUnit(5, unit);
  const yMin = axisFloor(data.map((d) => d.wpm), opts.fromZero !== false);
  svg.setAttribute("data-axis-min", String(yMin));
  const y = d3.scaleLinear()
    .domain([yMin, yMax])
    .range([H - M.bottom, M.top]);

  // Y gridlines + ticks.
  const yTicks = y.ticks(5);
  sel.append("g")
    .attr("class", "chart__grid")
    .selectAll("line")
    .data(yTicks)
    .enter()
    .append("line")
    .attr("x1", M.left).attr("x2", W - M.right)
    .attr("y1", (d) => y(d)).attr("y2", (d) => y(d))
    .attr("stroke", "var(--rule)")
    .attr("stroke-opacity", ".25")
    .attr("stroke-dasharray", "2,4");
  sel.append("g")
    .selectAll("text")
    .data(yTicks)
    .enter()
    .append("text")
    .attr("x", M.left - 6).attr("y", (d) => y(d) + 3)
    .attr("text-anchor", "end")
    .attr("class", "chart__tick")
    .text((d) => unitValueText(d, unit));

  // Area below the line.
  const area = d3.area()
    .x((d) => x(d.idx))
    .y0(y(yMin))
    .y1((d) => y(d.wpm))
    .curve(d3.curveMonotoneX);
  sel.append("path")
    .datum(data)
    .attr("class", "chart__area")
    .attr("fill", "var(--accent)")
    .attr("fill-opacity", ".18")
    .attr("d", area);

  // Main line.
  const line = d3.line()
    .x((d) => x(d.idx))
    .y((d) => y(d.wpm))
    .curve(d3.curveMonotoneX);
  sel.append("path")
    .datum(data)
    .attr("class", "chart__line")
    .attr("fill", "none")
    .attr("stroke", "var(--accent)")
    .attr("stroke-width", 2)
    .attr("d", line);

  // Rolling mean (7 sessions) -- gives a sense of trend through noise.
  if (data.length >= 7) {
    const means = rollingSeven(data.map((d) => d.wpm));
    const rolling = data.map((d, i) => ({ idx: i, wpm: means[i] }));
    sel.append("path")
      .datum(rolling)
      .attr("fill", "none")
      .attr("stroke", "var(--fg-1)")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "4,3")
      .attr("opacity", ".7")
      .attr("d", line);
  }

  // Hover dots.
  const dots = sel.append("g")
    .selectAll("circle")
    .data(data)
    .enter()
    .append("circle")
    .attr("cx", (d) => x(d.idx))
    .attr("cy", (d) => y(d.wpm))
    .attr("r", 2.5)
    .attr("fill", "var(--accent)")
    .attr("stroke", "var(--bg-0)")
    .attr("stroke-width", 1);

  // Hover tooltip via title element (browser-native, no DOM overlay).
  // One formatter for every dot; toLocaleDateString builds one per call.
  const dotFmt = new Intl.DateTimeFormat();
  dots.append("title")
    .text((d) => `${dotFmt.format(d.at)}: ${speedText(d.w, unit)}, ${wholeAccuracy(d.acc)}% accuracy, ${modeName(d.mode)}`);

  // X-axis label: range of dates.
  const first = data[0].at;
  const last = data[data.length - 1].at;
  const fmt = (d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  sel.append("text")
    .attr("x", M.left).attr("y", H - 8)
    .attr("class", "chart__tick")
    .attr("text-anchor", "start")
    .text(fmt(first));
  sel.append("text")
    .attr("x", W - M.right).attr("y", H - 8)
    .attr("class", "chart__tick")
    .attr("text-anchor", "end")
    .text(fmt(last));
}
