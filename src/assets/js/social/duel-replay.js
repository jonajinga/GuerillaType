/* Watch the replay of a duel (release 583): the two runs of a duel played
   back together, both cursors on one clock, with the live race's replay
   view (live/replay-view.js), never a second one. Offered on a duel's own
   page once both have typed it, open or ended: a friends' duel
   (/practice/?duel=<id>, pages/duel-run.js) and an open duel (/d/<code>,
   pages/open-duel-page.js). A row of Your record opens these pages
   (social/duel-record-sheet.js).

   offerDuelReplay(box, load, { id }) asks once, quietly, for the replay
   (`load` resolves to the service's answer); when there is one, it adds a
   row with one button, Watch the replay, to `box`, which opens the replay
   under it, and Close in the replay puts the button back. When there is
   none (a duel typed before its runs were kept, or either of the two
   turned off Let others replay my races), it adds nothing and says
   nothing, as elsewhere.

   With the replay comes the chart of the two runs, word by word (release
   RR8; viz/race-chart.js), open under the button: it follows the replay,
   and a press on a word takes an open replay there. "duel-chart" on `box`
   says it is drawn, so the list above wears the lines' marks. */

import { speedText, speedUnit } from "../util/speed-unit.js";

const speed = (w) => speedText(Number(w) || 0, speedUnit());

export async function offerDuelReplay(box, load, { id = "duel-replay" } = {}) {
  if (!box || document.getElementById(`${id}-open`)) return null;
  let data;
  try { data = await load(); } catch { return null; }
  if (!data || !Array.isArray(data.racers) || data.racers.length < 2) return null;
  /* A duel on a quote's own board plays that quote, loaded first. */
  if (/^q-/.test(String(data.board || "")) && !data.text) {
    const ok = await import("../lb/quote-board.js").then((m) => m.loadQuoteBoards()).catch(() => false);
    if (!ok) return null;
  }
  const row = document.createElement("p");
  row.className = "ranked-result__actions duel-replay__actions";
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn";
  b.id = `${id}-open`;
  b.textContent = "Watch the replay";
  row.append(b);
  const host = document.createElement("div");
  host.className = "duel-replay";
  host.id = `${id}-host`;
  const said = document.createElement("p");
  said.className = "visually-hidden";
  said.setAttribute("role", "status");
  said.setAttribute("aria-live", "polite");
  const chartHost = document.createElement("div");
  chartHost.id = `${id}-chart-host`;
  box.append(row, host, chartHost, said);
  let view = null, chart = null, tools = null, story = null;
  /* The chart, quietly: the duel stands without it. */
  const drawn = (async () => {
    const [race, { createRaceChart }] = await Promise.all([import("../live/race-data.js"), import("../viz/race-chart.js")]);
    await race.prepareRace(data);
    story = race.storyOf(data);
    if (story.racers.length < 2) return;
    tools = race;
    chart = createRaceChart({ id: `${id}-chart`, story, onWord: (w) => { if (view) view.seek(race.timeOf(story, w)); } });
    chartHost.replaceChildren(chart.el);
    chart.redraw();
    box.dispatchEvent(new Event("duel-chart"));
  })().catch(() => {});
  const close = () => {
    if (view) { view.destroy(); view = null; }
    if (chart) chart.setWord(null);
    row.hidden = false;
    b.focus({ preventScroll: true });
  };
  b.addEventListener("click", async () => {
    if (view) return;
    const { createReplayView } = await import("../live/replay-view.js");
    await drawn;
    if (view) return;
    view = createReplayView({
      id, data, speed, say: (t) => { said.textContent = t; },
      back: "Duel", onClose: close,
      onTime: (t, total) => { if (chart) chart.setWord(t <= 0 || t >= total ? null : tools.wordAt(story, t)); },
    });
    row.hidden = true;
    host.replaceChildren(view.el);
    await view.ready;
    view.focus();
  });
  return b;
}
