/* The making of a gorilla's body: a working model for the design boards, in a
   phone's frame and laid out for a computer. It is a board's own page and
   never part of the site.

   Every figure is drawn by whole() from live.mjs, and the heads it points at
   are on the page already. One body is shared by both makers, so what is
   chosen in one shows in the other; each maker keeps its own theme. */
import { whole } from "./live.mjs";
import { BUILDS, BUILD_IDS, KINDS, COATS, SLIDERS, STANCE3 } from "./rig.mjs";

/* The words, each a whole phrase. */
const WHO = [
  ["gorilla", "Gorilla", "Gorilla."], ["female", "Female gorilla", "Female gorilla."],
  ["female-tuft", "Female gorilla with a tuft", "Female gorilla with a tuft."], ["orangutan", "Orangutan", "Orangutan."],
  ["orangutan-pads", "Orangutan with cheek pads", "Orangutan with cheek pads."], ["chimpanzee", "Chimpanzee", "Chimpanzee."],
].filter(([id]) => KINDS[id]);
const SHAPE = { height: "Height", shoulders: "Shoulders", belly: "Belly", arms: "Arms", legs: "Legs" };
const STANCE = { ready: "Ready", typing: "Typing", proud: "Proud", relaxed: "Relaxed" };
/* A kind's own choice: the value kept, its name, and what is said. The plain
   value says nothing. */
const SADDLE = { key: "saddle", base: "", items: [["", "No silver", ""], ["saddle", "Silver back", "Silver back."], ["broad", "Silver to the hip", "Silver to the hip."]] };
const HAIR = { key: "hair", base: "long", items: [["short", "Short hair", "Short hair."], ["long", "Long hair", ""], ["longest", "Longest hair", "Longest hair."]] };
const choiceOf = (who) => (who === "gorilla" ? SADDLE : who.startsWith("orangutan") ? HAIR : null);
/* An orangutan's hair keeps its own color, so it has no coat to choose. */
const takesCoat = (who) => !(KINDS[who] && KINDS[who].fur);
const INK = { light: "#111111", dark: "#ededed" };

/* The body chosen. */
const fresh = () => ({ who: "gorilla", build: "oak", shape: { height: 0, shoulders: 0, belly: 0, arms: 0, legs: 0 }, coat: "", own: {}, stance: "ready" });
function restored() {
  const s = fresh(), d = window.claude?.hot?.data;
  if (!d || typeof d !== "object") return s;
  if (WHO.some(([id]) => id === d.who)) s.who = d.who;
  if (BUILDS[d.build]) s.build = d.build;
  for (const k of Object.keys(s.shape)) s.shape[k] = Math.max(-1, Math.min(1, Number(d.shape?.[k]) || 0));
  if (COATS[d.coat]) s.coat = d.coat;
  if (STANCE3[d.stance]) s.stance = d.stance;
  const c = choiceOf(s.who);
  if (c && c.items.some(([v]) => v && v === d.own?.[c.key])) s.own = { [c.key]: d.own[c.key] };
  return s;
}

const CSS = `
.makers { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 28px; min-width: 0; }
.makers > [data-maker] { display: flex; justify-content: center; width: 100%; min-width: 0; }
.gbk-root { min-width: 0; background: var(--card); color: var(--fg); border: 1px solid var(--rule); font-size: 1rem; line-height: 1.4; }
.gbk-root *, .gbk-root *::before { box-sizing: border-box; }
.gbk-root button { font: inherit; color: inherit; cursor: pointer; margin: 0; -webkit-tap-highlight-color: transparent; }
.gbk-root button:focus-visible, .gbk-root input:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
/* The phone is never taller than the screen. Its figure and two places give
   up height on a short one, so the choices keep room under them. */
.gbk-phone { --h: min(800px, 100vh - 16px); --stage: clamp(150px, var(--h) - 484px, 290px); --places: clamp(76px, var(--h) * 0.2 - 48px, 112px); width: 100%; max-width: 390px; height: var(--h); border-radius: 36px; border-width: 2px; padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; overflow: hidden; container-type: inline-size; }
@supports (height: 100dvh) { .gbk-phone { --h: min(800px, 100dvh - 16px); } }
.gbk-wide { width: 100%; max-width: 960px; border-radius: 16px; padding: 20px; container-type: inline-size; }
.gbk-cols { display: grid; grid-template-columns: minmax(0, 380px) minmax(0, 1fr); gap: 24px; }
.gbk-side { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.gbk-phone .gbk-side { flex: none; gap: 8px; }
.gbk-stage.panel { position: relative; padding: 8px; flex: none; }
.gbk-phone .gbk-stage.panel { height: var(--stage); border-radius: 26px 26px 10px 10px; }
.gbk-wide .gbk-stage.panel { flex: 3 1 0; min-height: 420px; }
.gbk-fig { position: relative; display: block; min-width: 0; }
.gbk-stage > .gbk-fig { width: 100%; height: 100%; }
.gbk-stage svg, .gbk-card svg, .gbk-lane svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.gbk-theme { position: absolute; top: 6px; right: 6px; width: 44px; height: 44px; padding: 10px; border: 0; border-radius: 50%; background: transparent; }
.gbk-theme svg { display: block; width: 24px; height: 24px; }
.gbk-places { display: grid; gap: 8px; }
.gbk-phone .gbk-places { grid-template-columns: minmax(0, 11fr) minmax(0, 10fr); grid-template-rows: var(--places); }
.gbk-wide .gbk-places { flex: 2 1 0; min-height: 300px; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) minmax(0, 1fr); }
.gbk-card.panel, .gbk-lane.panel { padding: 6px; overflow: hidden; }
.gbk-card.panel { display: flex; align-items: stretch; gap: 6px; box-shadow: 0 2px 8px rgb(0 0 0 / 0.14); }
.gbk-card .gbk-fig { flex: 1 1 0; }
.gbk-score { flex: none; align-self: center; display: grid; justify-items: start; line-height: 1; padding-right: 8px; }
.gbk-score b { font-family: var(--display); font-size: 4rem; font-variant-numeric: tabular-nums; }
.gbk-score span { font-size: 1.1rem; opacity: 0.72; }
.gbk-phone .gbk-score b { font-size: min(2.5rem, var(--places) * 0.42); }
.gbk-phone .gbk-score span { font-size: min(0.875rem, var(--places) * 0.2); }
.gbk-lane.panel { position: relative; }
.gbk-lane .gbk-fig { position: absolute; inset: 6px 6px 12px; }
.gbk-track { position: absolute; left: 0; right: 0; bottom: 8px; height: 6px; overflow: hidden; }
.gbk-track i { position: absolute; left: -40px; right: -40px; top: 0; border-top: 2px solid currentColor; opacity: 0.55; }
.gbk-track i + i { top: 4px; border-top: 2px dashed currentColor; opacity: 0.3; border-image: repeating-linear-gradient(90deg, currentColor 0 14px, transparent 14px 40px) 2 0 0 0; }
@container (max-width: 780px) {
  .gbk-cols { grid-template-columns: minmax(0, 1fr); }
  .gbk-wide .gbk-stage.panel { flex: none; height: 320px; min-height: 0; }
  .gbk-wide .gbk-places { flex: none; min-height: 0; grid-template-columns: minmax(0, 11fr) minmax(0, 10fr); grid-template-rows: 120px; }
  .gbk-wide .gbk-score b { font-size: 2.5rem; }
  .gbk-wide .gbk-score span { font-size: 0.875rem; }
}
.gbk-tabs { display: flex; flex-wrap: wrap; column-gap: 6px; flex: none; }
.gbk-tabs button { flex: 1 0 auto; min-width: 44px; min-height: 44px; padding: 4px 6px; border: 0; border-bottom: 3px solid var(--rule); background: transparent; font-weight: 600; }
/* With large text the four names stand two and two. */
@container (max-width: 16em) { .gbk-tabs button { flex: 1 0 40%; } }
.gbk-root .gbk-tabs button[aria-selected="true"] { border-bottom-color: var(--fg); }
.gbk-tabs button[aria-selected="false"] { color: var(--dim); }
.gbk-steps { min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; align-content: start; }
.gbk-phone .gbk-steps { flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 6px; }
.gbk-step { min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; align-content: start; }
.gbk-step[hidden] { display: none; }
.gbk-root .gbk-head { font-size: 1rem; margin: 0; }
.gbk-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(max(14%, 4.6em), 1fr)); gap: 8px; }
.gbk-phone .gbk-row { grid-template-columns: repeat(auto-fill, minmax(max(28%, 4.6em), 1fr)); }
.gbk-row.gbk-own, .gbk-phone .gbk-row.gbk-own { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.gbk-row.gbk-stances, .gbk-phone .gbk-row.gbk-stances { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.gbk-pick.panel { min-width: 0; min-height: 56px; padding: 4px 2px; border-radius: 10px; display: grid; justify-items: center; align-content: end; gap: 2px; line-height: 1.2; font-size: 0.85rem; }
.gbk-pick .gbk-fig { width: 100%; }
.gbk-pick svg { display: block; width: 100%; height: 66px; }
.gbk-stances svg { height: 68px; }
.gbk-own svg { height: 84px; }
.gbk-pick > span:last-child:not(.gbk-fig) { overflow-wrap: anywhere; text-align: center; }
.gbk-root button[aria-pressed="true"].gbk-pick { box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--fg); }
.gbk-root button.gbk-pick:focus-visible { outline-offset: 5px; }
.gbk-sliders { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
.gbk-slider { display: flex; flex-wrap: wrap; align-items: center; column-gap: 12px; min-height: 44px; }
.gbk-slider label { flex: 0 0 5.6em; }
.gbk-slider input { flex: 1 1 9em; min-width: 0; height: 44px; margin: 0; accent-color: var(--fg); cursor: pointer; background: transparent; }
.gbk-coats.panel { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 8px; }
.gbk-coats[hidden], .gbk-own[hidden] { display: none; }
.gbk-swatch { width: 44px; height: 44px; flex: none; padding: 0; border-radius: 50%; border: 4px solid transparent; background-clip: padding-box; }
.gbk-root .gbk-swatch[aria-pressed="true"] { box-shadow: 0 0 0 2px currentColor; border-width: 6px; }
.gbk-foot { display: flex; justify-content: flex-end; flex: none; }
.gbk-phone .gbk-foot { display: grid; }
.gbk-root button.gbk-save { min-height: 44px; min-width: 160px; padding: 8px 24px; border: 0; border-radius: 10px; background: var(--fg); color: var(--bg); font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; }
.gbk-phone button.gbk-save { border-radius: 10px 10px 26px 26px; }
.gbk-save svg { width: 20px; height: 20px; visibility: hidden; }
.gbk-save.gbk-done svg { visibility: visible; }
.gbk-save i { width: 20px; flex: none; }
.gbk-unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`;

const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SUN = icon('<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.500V22M2 12h2.5M19.500 12H22M4.9 4.9l1.8 1.8M17.300 17.300l1.8 1.8M4.9 19.100l1.8-1.8M17.300 6.700l1.8-1.8"/>');
const MOON = icon('<path d="M19.500 14.500A8.500 8.500 0 0 1 9.500 4.500a8.500 8.500 0 1 0 10 10Z"/>');
const CHECK = icon('<path d="M4 12.500l5 5L20 6.500"/>');

function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
  n.append(...kids);
  return n;
}
const button = (attrs, ...kids) => el("button", { type: "button", ...attrs }, ...kids);

/* ---- Frames. A figure's own box grows and shrinks with its body, which
   would hide a change of height, so figures that are compared share one
   frame, measured from the drawings themselves. ---- */
let ruler = null;
const measured = new Map();
/* What shows of one figure: [left, top, right, bottom]. A browser measures a
   cut shape whole, so cut shapes are left out, and the head is taken as the
   square it is drawn in. */
function extent(opts) {
  const k = JSON.stringify(opts);
  if (measured.has(k)) return measured.get(k);
  if (!ruler) {
    ruler = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    ruler.setAttribute("aria-hidden", "true");
    ruler.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden";
    document.body.append(ruler);
  }
  const r = whole({ ...opts, size: 400 }), H = r.fig.head;
  ruler.innerHTML = `<g>${r.inner}</g>`;
  ruler.firstChild.lastElementChild?.remove();
  for (const n of ruler.querySelectorAll("[clip-path]")) n.remove();
  const b = ruler.firstChild.getBBox?.();
  const out = !b || !b.width ? [r.box[0], r.box[1], r.box[0] + r.box[2], r.box[1] + r.box[3]]
    : [Math.min(b.x, H.x - 100 * H.s), Math.min(b.y, H.y - 100 * H.s), Math.max(b.x + b.width, H.x + 100 * H.s), Math.max(b.y + b.height, H.y + 90 * H.s)];
  ruler.replaceChildren();
  if (measured.size > 3000) measured.clear();
  measured.set(k, out);
  return out;
}
/* One frame round a list of figures, reaching at least as high as "top". */
function frame(list, top = 0) {
  const u = [Infinity, top, -Infinity, 0];
  for (const o of list) { const e = extent(o); for (let i = 0; i < 4; i++) u[i] = i < 2 ? Math.min(u[i], e[i]) : Math.max(u[i], e[i]); }
  return [Math.floor(u[0] - 6), Math.floor(u[1] - 6), Math.ceil(u[2] - u[0] + 12), Math.ceil(u[3] - u[1] + 12)];
}
const STRIDE = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
/* How high each frame reaches at least. A shorter body then stands lower in
   its frame, so a change of height shows, and a taller one still fits. The
   large figure leaves room for a tall build; the two places are small, so
   they leave room for the Oak as it comes. */
const TALL = -540;
const PHONE_TALL = -470;
const OAK = -430;

function picture(opts, box, size) {
  const r = whole({ ...opts, size });
  return `<svg viewBox="${box.join(" ")}"${r.styleAttr} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${r.inner}</svg>`;
}
/* Draws into a place only when something it depends on has changed. */
function put(place, opts, box, size) {
  const k = JSON.stringify([opts, box, size]);
  if (place.gbkKey === k) return;
  place.gbkKey = k;
  place.innerHTML = picture(opts, box, size);
}

/* ---- The two makers. ---- */
const state = restored();
const makers = [];
let count = 0;
const body = () => ({ who: state.who, build: state.build, shape: state.shape, own: state.own, coat: takesCoat(state.who) ? state.coat : "" });
const spoken = () => {
  const c = choiceOf(state.who), own = c && c.items.find(([v]) => v === (state.own[c.key] ?? c.base));
  return [
    WHO.find(([id]) => id === state.who)[2], `${BUILDS[state.build].name}.`,
    takesCoat(state.who) ? (COATS[state.coat] ? `${COATS[state.coat].name} coat.` : "Ink coat.") : "",
    own ? own[2] : "", `${STANCE[state.stance]}.`,
  ].filter(Boolean).join(" ");
};
function change(from, edit) {
  edit();
  for (const m of makers) m.draw();
  from.say(spoken());
}
function setWho(who) {
  state.who = who;
  /* Only what belongs to the new kind is kept. */
  const c = choiceOf(who);
  state.own = c && state.own[c.key] ? { [c.key]: state.own[c.key] } : {};
}

function mount(host) {
  const phone = host.dataset.layout === "phone", uid = `gbk${++count}`;
  const dark = document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  let theme = dark ? "dark" : "light";
  const root = el("div", { class: `gbk-root ${phone ? "gbk-phone" : "gbk-wide"}` });
  const panels = [];
  const panel = (node) => { panels.push(node); node.classList.add("panel"); return node; };
  const pick = (attrs, label) => {
    const fig = el("span", { class: "gbk-fig" });
    const b = panel(button({ class: "gbk-pick", "aria-pressed": "false", ...attrs }, fig));
    if (label) b.append(el("span", {}, label));
    b.gbkFig = fig;
    return b;
  };

  /* The figure and the two places it will appear. */
  const big = el("span", { class: "gbk-fig" });
  const toggle = button({ class: "gbk-theme" });
  const stage = panel(el("div", { class: "gbk-stage" }, big, toggle));
  const cardFig = el("span", { class: "gbk-fig" });
  const card = panel(el("div", { class: "gbk-card" }, cardFig, el("span", { class: "gbk-score" }, el("b", {}, "74"), el("span", {}, "wpm"))));
  const runner = el("span", { class: "gbk-fig" });
  const dashes = el("i"), track = el("span", { class: "gbk-track", "aria-hidden": "true" }, el("i"), dashes);
  const lane = panel(el("div", { class: "gbk-lane" }, track, runner));
  const side = el("div", { class: "gbk-side" }, stage, el("div", { class: "gbk-places" }, card, lane));

  /* Who and build. */
  const whos = WHO.map(([id, name]) => { const b = pick({ "aria-label": name }); b.dataset.id = id; b.onclick = () => change(api, () => setWho(id)); return b; });
  const builds = BUILD_IDS.map((id) => { const b = pick({}, BUILDS[id].name); b.dataset.id = id; b.onclick = () => change(api, () => { state.build = id; }); return b; });

  /* Shape. */
  const ranges = Object.keys(SLIDERS).filter((k) => SHAPE[k]).map((k) => {
    const id = `${uid}-${k}`;
    const input = el("input", { type: "range", id, min: "-1", max: "1", step: "0.05" });
    input.dataset.key = k;
    input.oninput = () => change(api, () => { state.shape = { ...state.shape, [k]: Number(input.value) }; });
    return { k, input, row: el("div", { class: "gbk-slider" }, el("label", { for: id }, SHAPE[k]), input) };
  });
  const swatches = [["", "Ink"], ...Object.entries(COATS).map(([id, c]) => [id, c.name])].map(([id, name]) => {
    const b = button({ class: "gbk-swatch", "aria-label": name, "aria-pressed": "false" });
    b.dataset.id = id;
    b.onclick = () => change(api, () => { state.coat = id; });
    return b;
  });
  const coats = panel(el("div", { class: "gbk-coats", role: "group", "aria-label": "Coat" }, ...swatches));
  const own = el("div", { class: "gbk-row gbk-own", role: "group" });
  let owns = [], ownFor = null;
  const stances = Object.keys(STANCE3).map((id) => { const b = pick({ "aria-label": STANCE[id] || id }); b.dataset.id = id; b.onclick = () => change(api, () => { state.stance = id; }); return b; });

  const group = (label, cls, kids) => el("div", { class: cls, role: "group", "aria-label": label }, ...kids);
  const contents = [
    ["Character", [group("Character", "gbk-row", whos)]],
    ["Build", [group("Build", "gbk-row", builds)]],
    ["Shape", [el("div", { class: "gbk-sliders" }, ...ranges.map((r) => r.row)), own]],
    ["Look", [coats, group("Stance", "gbk-row gbk-stances", stances)]],
  ];
  const steps = el("div", { class: "gbk-steps" });
  const sections = contents.map(([name, kids], i) => {
    const s = el("div", { class: "gbk-step", id: `${uid}-step${i}` }, ...(phone ? [] : [el("h3", { class: "gbk-head" }, name)]), ...kids);
    steps.append(s);
    return s;
  });

  let tabs = null;
  if (phone) {
    const list = contents.map(([name], i) => button({ role: "tab", id: `${uid}-tab${i}`, "aria-controls": `${uid}-step${i}` }, name));
    const show = (i) => {
      list.forEach((t, j) => { t.setAttribute("aria-selected", String(i === j)); t.tabIndex = i === j ? 0 : -1; sections[j].hidden = i !== j; });
      steps.scrollTop = 0;
    };
    list.forEach((t, i) => {
      t.onclick = () => show(i);
      t.onkeydown = (e) => {
        const n = list.length, to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault(); show(to); list[to].focus();
      };
    });
    sections.forEach((s, i) => { s.setAttribute("role", "tabpanel"); s.setAttribute("aria-labelledby", `${uid}-tab${i}`); });
    tabs = el("div", { class: "gbk-tabs", role: "tablist" }, ...list);
    show(0);
  }

  const tick = el("span", { "aria-hidden": "true" });
  tick.innerHTML = CHECK;
  /* The empty box before the word balances the mark after it. */
  const save = button({ class: "gbk-save" }, el("i", { "aria-hidden": "true" }), "Save", tick);
  let timer = 0;
  save.onclick = () => {
    save.classList.add("gbk-done");
    clearTimeout(timer);
    timer = setTimeout(() => save.classList.remove("gbk-done"), 1000);
  };
  const foot = el("div", { class: "gbk-foot" }, save);
  const live = el("div", { class: "gbk-unseen", "aria-live": "polite" });

  if (phone) root.append(side, tabs, steps, foot, live);
  else root.append(el("div", { class: "gbk-cols" }, side, el("div", { class: "gbk-side" }, steps, foot)), live);
  host.replaceChildren(root);

  toggle.onclick = () => { theme = theme === "dark" ? "light" : "dark"; api.draw(); };

  /* The runner: the stride moves only while it is in sight and motion is welcome. */
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let t = 0.1, last = 0, raf = 0, seen = false, went = 0;
  let course = [0, OAK, 400, -OAK];
  /* The frame holds every part of the stride, so the runner does not jump. */
  const measure = () => { course = frame(STRIDE.map((at) => ({ ...body(), coat: "", view: "side", pose: "run", t: at })), OAK); };
  const run = () => {
    const r = whole({ ...body(), view: "side", pose: "run", t, theme, size: 72 });
    if (!runner.firstChild) runner.innerHTML = '<svg preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"></svg>';
    const s = runner.firstChild;
    s.setAttribute("viewBox", course.join(" "));
    const style = /style="([^"]*)"/.exec(r.styleAttr);
    s.setAttribute("style", style ? style[1] : "");
    s.innerHTML = r.inner;
  };
  const stepOn = (now) => {
    raf = 0;
    if (!seen || still?.matches) return;
    if (!last) last = now;
    const dt = Math.min(80, now - last);
    if (dt >= 30) {
      last = now;
      t = (t + dt / 1100) % 1;
      went = (went + dt * 0.06) % 40;
      dashes.style.transform = `translateX(${-went.toFixed(1)}px)`;
      run();
    }
    raf = requestAnimationFrame(stepOn);
  };
  const wake = () => { if (!raf && seen && !still?.matches) { last = 0; raf = requestAnimationFrame(stepOn); } };
  if (window.IntersectionObserver) new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; wake(); }).observe(lane);
  else { seen = true; }
  still?.addEventListener?.("change", wake);

  const press = (b, on) => b.setAttribute("aria-pressed", String(on));
  const api = {
    say(line) { live.textContent = line; },
    draw() {
      for (const p of panels) { p.classList.toggle("dark", theme === "dark"); p.classList.toggle("light", theme !== "dark"); }
      const other = theme === "dark" ? "Light" : "Dark";
      if (toggle.getAttribute("aria-label") !== other) { toggle.setAttribute("aria-label", other); toggle.innerHTML = theme === "dark" ? SUN : MOON; }
      const mine = body(), coat = mine.coat;
      const oaks = frame(WHO.map(([who]) => ({ who, build: "oak", stance: "ready" })));
      const sizes = frame(BUILD_IDS.map((build) => ({ who: state.who, build, stance: "ready" })));
      const poses = frame(Object.keys(STANCE3).map((stance) => ({ ...mine, coat: "", stance })));
      const posed = { ...mine, stance: state.stance };
      put(big, { ...posed, theme }, frame([{ ...posed, coat: "" }], phone ? PHONE_TALL : TALL), phone ? 220 : 460);
      put(cardFig, { ...posed, theme }, frame([{ ...posed, coat: "" }], OAK), 100);
      for (const b of whos) { const who = b.dataset.id; press(b, who === state.who); put(b.gbkFig, { who, build: "oak", stance: "ready", theme, coat: takesCoat(who) ? state.coat : "" }, oaks, 66); }
      for (const b of builds) { const build = b.dataset.id; press(b, build === state.build); put(b.gbkFig, { who: state.who, build, stance: "ready", theme, coat, own: state.own }, sizes, 66); }
      for (const b of stances) { const stance = b.dataset.id; press(b, stance === state.stance); put(b.gbkFig, { ...mine, stance, theme }, poses, 68); }
      const c = choiceOf(state.who);
      if (ownFor !== c) {
        ownFor = c;
        owns = c ? c.items.map(([v, name]) => { const b = pick({ "aria-label": name }); b.dataset.id = v; b.onclick = () => change(api, () => { state.own = v && v !== c.base ? { [c.key]: v } : {}; }); return b; }) : [];
        for (let i = panels.length - 1; i >= 0; i--) if (panels[i].parentNode === own) panels.splice(i, 1);
        own.replaceChildren(...owns);
        own.setAttribute("aria-label", c === HAIR ? "Hair" : "Silver");
        own.hidden = !c;
        for (const b of owns) b.classList.add(theme);
      }
      /* The silver shows most on the widest back, so it is shown on a Ridge. */
      const worn = c === SADDLE ? { ...mine, build: "ridge" } : mine;
      const choices = c ? c.items.map(([v]) => ({ ...worn, own: v ? { [c.key]: v } : {}, stance: "ready" })) : [];
      const kept = c ? frame(choices.map((o) => ({ ...o, coat: "" }))) : null;
      owns.forEach((b, i) => {
        const v = b.dataset.id;
        press(b, v === (state.own[c.key] ?? c.base));
        put(b.gbkFig, { ...choices[i], theme }, kept, 84);
      });
      coats.hidden = !takesCoat(state.who);
      for (const b of swatches) {
        const id = b.dataset.id;
        b.style.backgroundColor = id ? COATS[id][theme] : INK[theme];
        press(b, id === state.coat);
      }
      for (const r of ranges) if (Number(r.input.value) !== state.shape[r.k]) r.input.value = String(state.shape[r.k]);
      measure();
      run();
      wake();
    },
  };
  makers.push(api);
}

const hosts = document.querySelectorAll("[data-maker]");
if (hosts.length) {
  document.head.append(el("style", {}, CSS));
  for (const host of hosts) mount(host);
  for (const m of makers) m.draw();
  window.claude?.hot?.snapshot?.(() => state);
}
