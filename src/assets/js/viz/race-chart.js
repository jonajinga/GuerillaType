/* The race, word by word: one line for each racer (release RR4;
   plans/race-results.md, section 6). Drawn by hand as SVG, as the run chart
   is (stats/run-detail.js), and loaded only at a finish or a replay.

   createRaceChart({ id, story, unfinished, hidden, onWord })
     story       engine/race-story.js raceStory's answer, its racers in
                 place order, each with `handle`, `you`, `rec` and `mark`
     unfinished  the codenames of racers who did not finish: they have no
                 log and no line, and the i says so; the list above the
                 chart already says who
     hidden      how many more racers have no line to show
     onWord      (word) when a word is pressed, to move the replay there
   -> { el, setWord(word), destroy() }

   Two views, by a segmented control. Speed: each racer's speed so far at
   the end of each word, so a line's last point is the figure in the list.
   Gap: seconds behind whoever reached the word first; where two lines
   cross, the lead changed hands. A cross marks a word with a mistake.

   One stop for the keyboard, a slider: left and right move a word, Home
   and End jump, up and down bring a racer forward, Escape puts the chart
   back at rest, and what the readout shows is its spoken value. The
   readout is above the chart by touch, clear of the finger. Where there is
   a pointer it opens under the chart, as wide as the chart and over what
   follows, so nothing moves and no room stands empty for it. At rest
   it says nothing; how to read the chart is behind the i beside its name. By touch a press sets the rule and a
   drag along the chart moves it, while the page still scrolls up and down.
   The same figures open as a table, from the icon beside the i. */
import { drawnInFull, figureEvery, niceSpan } from "../engine/race-story.js";
import { markColor, markName, markNode, markShape } from "../util/racer-mark.js";
import { speedText, speedUnit, speedValue, toUnit } from "../util/speed-unit.js";
import { gapTime } from "../util/exact-time.js";
import { tipButton } from "../util/tip-button.js";
import { icon } from "../util/icons.js";

const NS = "http://www.w3.org/2000/svg";
const H = 268, TOP = 26, FOOT = 26, NAME_GAP = 11, NAME_LINE = 16;
/* Names stand at the lines' ends from this width; below it, the marks do,
   since the list above the chart is the legend. */
const NAMES_FROM = 560;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};
const svg = (tag, attrs = {}, text) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text !== undefined) n.textContent = text;
  return n;
};
const whole = (n) => (Math.abs(n - Math.round(n)) < 1e-6 ? String(Math.round(n)) : String(Math.round(n * 100) / 100));

export function createRaceChart({ id, story, unfinished = [], hidden = 0, onWord = null }) {
  const { words, from, racers: lines } = story;
  const last = words.length - 1;
  const unit = speedUnit();
  const nameOf = (r) => (r.you ? "You" : r.handle);
  const full = drawnInFull(lines);
  let view = "speed", word = null, front = null, drawn = null, observer = null;

  const root = el("section", "race-chart");
  root.id = id;
  const head = el("div", "race-chart__head");
  const title = el("h3", "race-chart__title", "Word by word");
  title.id = `${id}-title`;
  root.setAttribute("aria-labelledby", title.id);
  const seg = el("div", "seg");
  seg.setAttribute("role", "group");
  seg.setAttribute("aria-label", "What the chart shows");
  const views = [["speed", "Speed"], ["gap", "Gap"]].map(([key, name]) => {
    const b = el("button", "seg__opt", name);
    b.type = "button";
    b.id = `${id}-${key}`;
    b.addEventListener("click", () => { view = key; paint(); });
    seg.append(b);
    return [key, b];
  });
  const name = el("div", "race-chart__name-row");
  name.innerHTML = tipButton(`Each line is one racer's speed so far at every word, and ends in their mark. A cross is a mistake.${lines.length > 1 ? " Gap shows the seconds behind whoever reached the word first." : ""}${unfinished.length ? " A racer who did not finish has no line." : ""} Point at a word, press it, or use the arrow keys to read it.`, "How to read the chart");
  name.prepend(title);
  head.append(name);
  if (lines.length > 1) head.append(seg);

  const read = el("div", "race-chart__read");
  read.id = `${id}-read`;
  read.setAttribute("aria-hidden", "true");
  const box = el("div", "race-chart__box");
  box.id = `${id}-box`;
  box.tabIndex = 0;
  box.setAttribute("role", "slider");
  box.setAttribute("aria-label", "The race, word by word");
  box.setAttribute("aria-valuemin", "1");
  box.setAttribute("aria-valuemax", String(last + 1));
  const hint = el("p", "visually-hidden", "The left and right arrow keys move a word. The up and down arrow keys choose a racer.");
  hint.id = `${id}-hint`;
  box.setAttribute("aria-describedby", hint.id);
  const pic = svg("svg", { class: "race-chart__svg", "aria-hidden": "true", focusable: "false" });
  box.append(pic);

  /* An icon beside the i, named in full: the figures as a table are for a
     few readers, and its words stood on every result. */
  const tableBtn = el("button", "info-btn race-chart__table-btn");
  tableBtn.innerHTML = icon("table");
  tableBtn.setAttribute("aria-label", "Show as a table");
  tableBtn.dataset.tip = "Show as a table";
  tableBtn.type = "button";
  tableBtn.id = `${id}-table-btn`;
  tableBtn.setAttribute("aria-expanded", "false");
  tableBtn.setAttribute("aria-controls", `${id}-table`);
  const tableBox = el("div", "race-chart__table");
  tableBox.id = `${id}-table`;
  tableBox.hidden = true;
  tableBtn.addEventListener("click", () => {
    tableBox.hidden = !tableBox.hidden;
    tableBtn.setAttribute("aria-expanded", tableBox.hidden ? "false" : "true");
    const say = tableBox.hidden ? "Show as a table" : "Hide the table";
    tableBtn.setAttribute("aria-label", say);
    tableBtn.dataset.tip = say;
    paintTable();
  });
  name.append(tableBtn);
  const why = [
    ...(hidden === 1 ? ["One racer is not shown."] : hidden > 1 ? [`${hidden} racers are not shown.`] : []),
  ];
  root.append(head, read, box, hint);
  if (why.length) { const p = el("p", "race-chart__why", why.join(" ")); p.id = `${id}-why`; root.append(p); }
  root.append(tableBox);

  /* ---- the figures at a word ---- */
  const valueOf = (r, w) => (view === "gap" ? r.gap[w] / 1000 : r.speed[w] === null || w < from ? null : toUnit(r.speed[w], unit));
  /* In the order they stood at that word. */
  const orderAt = (w) => [...lines].sort((a, b) => a.at[w] - b.at[w] || (a.n === story.leaders[w] ? -1 : b.n === story.leaders[w] ? 1 : 0));
  const figure = (r, w) => {
    const sp = r.speed[w] === null || w < from ? "" : speedText(r.speed[w], unit);
    const lead = r.n === story.leaders[w];
    const behind = lines.length < 2 ? "" : lead ? "leads" : r.gap[w] === 0 ? "level" : `${gapTime(r.gap[w])} behind`;
    return [sp, behind].filter(Boolean).join(", ");
  };
  const spoken = (w) => {
    const list = front === null ? orderAt(w) : [...orderAt(w)].sort((a, b) => (a.n === front ? -1 : b.n === front ? 1 : 0));
    return `Word ${w + 1}, ${words[w]}. ${list.map((r) => {
      const slip = r.slips.includes(w) ? ", a mistake" : "";
      return `${nameOf(r)}${r.you ? "" : `, ${markName(r.mark || 0)}`}, ${figure(r, w).replace(/(\d) s behind/, "$1 seconds behind").replace("leads", "leading")}${slip}`;
    }).join(". ")}.`;
  };
  function paintRead() {
    read.replaceChildren();
    if (word === null) {
      read.dataset.rest = "";
      box.setAttribute("aria-valuenow", String(last + 1));
      box.setAttribute("aria-valuetext", spoken(last));
      return;
    }
    delete read.dataset.rest;
    const p = el("p", "", `Word ${word + 1} of ${last + 1}, `);
    p.append(el("span", "race-chart__word", words[word]));
    const ul = el("ul");
    for (const r of orderAt(word)) {
      const li = el("li");
      if (front === r.n) li.dataset.front = "";
      const who = el("span", "race-chart__who");
      who.append(markNode(r.mark || 0), el("span", "", nameOf(r)));
      li.append(who, el("span", "race-chart__fig", figure(r, word)));
      ul.append(li);
    }
    read.append(p, ul);
    box.setAttribute("aria-valuenow", String(word + 1));
    box.setAttribute("aria-valuetext", spoken(word));
  }

  /* The readout keeps its room where there is a pointer, so what is under
     it never moves: the height its fullest state needs. By
     touch it grows when it is asked for, and the page moves with it, so
     the chart stays under the finger. */
  const hovers = !!(window.matchMedia && window.matchMedia("(hover: hover)").matches);
  let readAt = 0;
  function reserve() {
    /* On a narrow screen no room is kept: the readout opens under the chart,
       which stays where it is, and only the rows below move. */
    if (window.innerWidth < 768) { read.style.minHeight = ""; readAt = 0; return; }
    if (!hovers || !read.clientWidth || readAt === read.clientWidth) return;
    readAt = read.clientWidth;
    const was = [word, front];
    read.style.minHeight = "";
    word = last; front = null;
    paintRead();
    const h = read.offsetHeight;
    [word, front] = was;
    paintRead();
    read.style.minHeight = `${h}px`;
  }

  /* ---- the drawing ---- */
  function draw() {
    const W = Math.max(260, Math.round(box.clientWidth) || 0);
    if (!box.clientWidth) return;
    const named = W >= NAMES_FROM;
    pic.replaceChildren();
    pic.setAttribute("viewBox", `0 0 ${W} ${H}`);
    pic.setAttribute("width", String(W));
    pic.setAttribute("height", String(H));
    /* The span of what is drawn. */
    const all = lines.flatMap((r) => r.at.map((_, w) => valueOf(r, w)).filter((v) => v !== null));
    const span = view === "gap" ? { lo: 0, ...(({ hi, step }) => ({ hi, step }))(niceSpan(0, Math.max(...all, 0.1))) } : niceSpan(Math.min(...all), Math.max(...all));
    const ticks = [];
    for (let v = span.lo; v <= span.hi + span.step / 1e6; v += span.step) ticks.push(v);
    const tickText = (v) => (view === "gap" && span.step < 1 ? v.toFixed(1) : whole(v));
    /* Measured, so no tick and no name is ever cut. */
    const widthOf = (text, cls) => { const t = svg("text", { class: cls, x: 0, y: -100 }, text); pic.append(t); const w = t.getComputedTextLength(); t.remove(); return Math.ceil(w); };
    const left = Math.max(...ticks.map((v) => widthOf(tickText(v), "race-chart__tick"))) + 10;
    const right = named ? Math.max(...lines.map((r) => widthOf(nameOf(r), "race-chart__name"))) + NAME_GAP + 8 : 14;
    const X = (w) => left + (last ? (w / last) * (W - left - right) : 0);
    /* In Gap the leader runs along the top. */
    const Y = (v) => { const t = (v - span.lo) / (span.hi - span.lo); return TOP + (view === "gap" ? t : 1 - t) * (H - TOP - FOOT); };
    drawn = { W, left, right, X, Y };
    pic.append(svg("text", { class: "race-chart__tick", x: 0, y: 12 }, view === "gap" ? "seconds behind" : unit));
    const figured = figureEvery(ticks.length);
    for (const [k, v] of ticks.entries()) {
      pic.append(svg("line", { class: "race-chart__grid", x1: left, x2: X(last), y1: Y(v), y2: Y(v) }));
      if (k % figured === 0) pic.append(svg("text", { class: "race-chart__tick", x: left - 8, y: Y(v) + 4, "text-anchor": "end" }, tickText(v)));
    }
    const base = H - FOOT;
    pic.append(svg("line", { class: "race-chart__axis", x1: left, x2: X(last), y1: base, y2: base }));
    const every = last + 1 > 60 && !named ? 20 : last + 1 > 30 ? 10 : 5;
    for (let w = every - 1; w <= last; w += every) {
      pic.append(svg("line", { class: "race-chart__axis", x1: X(w), x2: X(w), y1: base, y2: base + 4 }));
      pic.append(svg("text", { class: "race-chart__tick", x: X(w), y: base + 18, "text-anchor": w === last ? "end" : "middle" }, String(w + 1)));
    }
    /* You last, so your line is on top; whoever is brought forward, over
       that. */
    const order = [...lines].sort((a, b) => Number(a.n === front) - Number(b.n === front) || Number(!!a.you) - Number(!!b.you));
    for (const r of order) {
      const g = svg("g", { class: "race-chart__line", "data-n": r.n });
      g.style.color = markColor(r.mark || 0);
      const thin = !full.has(r.n) && r.n !== front;
      if (r.you) g.dataset.you = "";
      if (thin) g.dataset.thin = "";
      if (front !== null) g.dataset[r.n === front ? "front" : "back"] = "";
      let d = "";
      for (let w = 0; w <= last; w++) { const v = valueOf(r, w); if (v !== null) d += `${d ? "L" : "M"}${X(w).toFixed(1)} ${Y(v).toFixed(1)}`; }
      g.append(svg("path", { d, fill: "none" }));
      if (!thin) for (const w of r.slips) {
        const v = valueOf(r, w);
        if (v === null) continue;
        const x = X(w), y = Y(v);
        g.append(svg("path", { class: "race-chart__slip", d: `M${x - 4} ${y - 4}L${x + 4} ${y + 4}M${x + 4} ${y - 4}L${x - 4} ${y + 4}` }));
      }
      const end = svg("g", { class: "race-chart__end", transform: `translate(${X(last) - 5.6} ${Y(valueOf(r, last)) - 5.6}) scale(.7)` });
      end.innerHTML = markShape(r.mark || 0);
      g.append(end);
      pic.append(g);
    }
    /* The names, moved apart where two lines end together. */
    if (named) {
      const at = lines.map((r) => ({ r, y: Y(valueOf(r, last)) })).sort((a, b) => a.y - b.y);
      for (let k = 1; k < at.length; k++) at[k].y = Math.max(at[k].y, at[k - 1].y + NAME_LINE);
      const over = at.length ? at[at.length - 1].y - (H - 6) : 0;
      if (over > 0) for (let k = at.length - 1; k >= 0; k--) at[k].y = Math.min(at[k].y, k === at.length - 1 ? H - 6 : at[k + 1].y - NAME_LINE);
      for (const { r, y } of at) {
        const t = svg("text", { class: "race-chart__name", x: X(last) + NAME_GAP, y: y + 4 }, nameOf(r));
        if (r.you) t.dataset.you = "";
        pic.append(t);
      }
    }
    if (word !== null) {
      pic.append(svg("line", { class: "race-chart__rule", x1: X(word), x2: X(word), y1: TOP, y2: base }));
      for (const r of order) {
        const v = valueOf(r, word);
        if (v === null) continue;
        const c = svg("circle", { class: "race-chart__dot", cx: X(word), cy: Y(v), r: 4 });
        c.style.color = markColor(r.mark || 0);
        pic.append(c);
      }
    }
  }

  function paintTable() {
    if (tableBox.hidden) return;
    const t = el("table");
    t.append(el("caption", "", view === "gap" ? "Seconds behind the leader at each word" : `Speed so far at each word, in ${unit}`));
    const hr = el("tr");
    const h0 = el("th", "", "Word"); h0.scope = "col"; hr.append(h0);
    for (const r of lines) { const th = el("th"); th.scope = "col"; const w = el("span", "race-chart__who"); w.append(markNode(r.mark || 0), el("span", "", nameOf(r))); th.append(w); hr.append(th); }
    const thead = el("thead"); thead.append(hr);
    const tb = el("tbody");
    words.forEach((text, w) => {
      const tr = el("tr");
      const th = el("th", "", `${w + 1}, `); th.scope = "row"; th.append(el("span", "race-chart__word", text));
      tr.append(th);
      for (const r of lines) {
        const td = el("td", "", view === "gap" ? (r.gap[w] / 1000).toFixed(3) : r.speed[w] === null || w < from ? "" : speedValue(r.speed[w], unit));
        if (r.slips.includes(w)) td.append(el("span", "race-chart__slipped", " a mistake"));
        tr.append(td);
      }
      tb.append(tr);
    });
    t.append(thead, tb);
    tableBox.replaceChildren(t);
    tableBox.tabIndex = tableBox.scrollWidth > tableBox.clientWidth + 1 ? 0 : -1;
    tableBox.setAttribute("role", "region");
    tableBox.setAttribute("aria-label", "The race as a table");
  }
  function paint() {
    for (const [k, b] of views) b.setAttribute("aria-pressed", k === view ? "true" : "false");
    root.dataset.view = view;
    draw();
    paintRead();
    paintTable();
  }

  /* ---- pointing, pressing and keys ---- */
  let held = false;
  const set = (w, f = front) => {
    const next = w === null ? null : Math.max(0, Math.min(last, w));
    if (next === word && f === front) return;
    word = next; front = f;
    const top = held ? box.getBoundingClientRect().top : 0;
    draw(); paintRead();
    if (held) { const by = box.getBoundingClientRect().top - top; if (by) window.scrollBy(0, by); }
  };
  const spot = (ev) => {
    const b = box.getBoundingClientRect();
    const x = ev.clientX - b.left, y = ev.clientY - b.top;
    const w = Math.max(0, Math.min(last, Math.round(((x - drawn.left) / Math.max(1, drawn.W - drawn.left - drawn.right)) * last)));
    /* The line under the pointer, if one is near. */
    let near = null, best = 18;
    for (const r of lines) {
      const v = valueOf(r, w);
      if (v === null) continue;
      const d = Math.abs(drawn.Y(v) - y);
      if (d < best) { best = d; near = r.n; }
    }
    return { w, near };
  };
  box.addEventListener("pointerdown", (ev) => {
    if (!drawn) return;
    held = true;
    const s = spot(ev);
    set(s.w, s.near);
    if (onWord) onWord(s.w);
  });
  box.addEventListener("pointermove", (ev) => {
    if (!drawn || (ev.pointerType !== "mouse" && !held)) return;
    const s = spot(ev);
    set(s.w, ev.pointerType === "mouse" ? s.near : front);
  });
  const release = () => { held = false; };
  box.addEventListener("pointerup", release);
  box.addEventListener("pointercancel", release);
  box.addEventListener("pointerleave", (ev) => { held = false; if (ev.pointerType === "mouse" && document.activeElement !== box) set(null, null); });
  box.addEventListener("blur", () => set(null, null));
  box.addEventListener("keydown", (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const here = word === null ? last : word;
    let w = here, f = front;
    if (ev.key === "ArrowLeft") w = word === null ? last : here - 1;
    else if (ev.key === "ArrowRight") w = word === null ? 0 : here + 1;
    else if (ev.key === "Home") w = 0;
    else if (ev.key === "End") w = last;
    else if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
      const list = orderAt(here).map((r) => r.n);
      const at = list.indexOf(front);
      f = list[at < 0 ? (ev.key === "ArrowDown" ? 0 : list.length - 1) : (at + (ev.key === "ArrowDown" ? 1 : -1) + list.length) % list.length];
    } else if (ev.key === "Escape" && word !== null) { ev.preventDefault(); ev.stopPropagation(); set(null, null); return; }
    else return;
    ev.preventDefault();
    ev.stopPropagation();
    set(w, f);
    if (onWord && w !== here) onWord(Math.max(0, Math.min(last, w)));
  });

  if (typeof ResizeObserver === "function") { observer = new ResizeObserver(() => { reserve(); draw(); }); observer.observe(box); }
  paint();
  return {
    el: root,
    /* The replay's word, so the rule follows it; null puts it at rest. */
    setWord: (w) => set(w, front),
    redraw: draw,
    destroy() { if (observer) observer.disconnect(); root.remove(); },
  };
}
