/* The tour (release 120): a card for each step of tour/steps.js, beside
   the control it describes, across the site's pages.

   What it promises (scripts/check-tour.mjs holds each one):
   - The card is a non-modal dialog with a heading. Focus moves to the
     heading when a step shows, and the page stays usable around it.
   - The card never covers its target: on a computer it sits below,
     beside or above the target, wherever it fits; on a phone it sits at
     the bottom of the screen, above the tab bar, and the page scrolls
     the target into the space above it.
   - The target gets an outline, and is described by the card's text.
   - Next and Back move between steps, and between pages; Leave and Esc
     end the tour at any step. Where it stopped is kept in this browser
     (tt:tour), so a reload, or Take the tour later, picks up there.
   - Nothing moves with an animation, so reduced motion needs nothing.

   main.js loads this only while a tour is going, or when a Take the tour
   link is pressed: no page pays for it otherwise. */

import { stepsFor, onPage } from "./steps.js";
import { icon } from "../util/icons.js";
import { setCount } from "../util/count.js";

const KEY = "tt:tour";
const PHONE = "(max-width: 767.98px)";
const GAP = 12;
const EDGE = 8;

const isPhone = () => window.matchMedia(PHONE).matches;
const targetsOf = (s) => (isPhone() && s.phoneTargets) || s.targets;
const textOf = (s) => (isPhone() && s.phoneText) || s.text;
const accounts = () => !!document.querySelector('meta[name="gt-api"]');
const steps = () => stepsFor(accounts());

/* { on, step }: whether a tour is going, and the step it is on (or
   stopped at). */
function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    if (v && typeof v === "object") return { on: !!v.on, step: Number.isInteger(v.step) ? v.step : 0 };
  } catch {}
  return { on: false, step: 0 };
}
function write(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}

const clampStep = (n) => Math.max(0, Math.min(steps().length - 1, n | 0));

/* The first of a step's selectors that is on the page and drawn. */
function find(selectors) {
  for (const sel of selectors || []) {
    for (const el of document.querySelectorAll(sel)) {
      if (el.closest("[hidden]")) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

let card = null;
let target = null;
let targetDescribed = null;
let step = 0;
let watch = null;
let raf = 0;
let ro = null;

function cssReady() {
  if (document.getElementById("tour-css")) return Promise.resolve();
  return new Promise((done) => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.id = "tour-css";
    l.href = `/assets/js/tour/tour.css?v=${window.__cssVersion || ""}`;
    l.onload = l.onerror = () => done();
    document.head.appendChild(l);
  });
}

function build() {
  const c = document.createElement("div");
  c.className = "tour-card";
  c.id = "tour-card";
  c.setAttribute("role", "dialog");
  c.setAttribute("aria-modal", "false");
  c.setAttribute("aria-labelledby", "tour-title");
  c.setAttribute("aria-describedby", "tour-text");
  c.innerHTML = `
    <p class="tour-card__count" id="tour-count"></p>
    <h2 class="tour-card__title" id="tour-title" tabindex="-1"></h2>
    <p class="tour-card__text" id="tour-text"></p>
    <p class="tour-card__more" id="tour-more-line"><a id="tour-more" href="/guide/">More in the guide</a></p>
    <div class="tour-card__actions">
      <button type="button" class="btn tour-card__back" id="tour-back">Back</button>
      <button type="button" class="btn btn--primary tour-card__next" id="tour-next">Next</button>
      <button type="button" class="btn btn--quiet tour-card__leave" id="tour-leave" aria-label="Leave the tour">${icon("x")}<span>Leave</span></button>
    </div>`;
  c.querySelector("#tour-next").addEventListener("click", () => (c.dataset.step === "away" ? location.assign(steps()[step].path) : go(step + 1)));
  c.querySelector("#tour-back").addEventListener("click", () => go(step - 1));
  c.querySelector("#tour-leave").addEventListener("click", leave);
  c.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); leave(); }
  });
  document.body.appendChild(c);
  return c;
}

/* Esc with nothing else in hand (focus on the page itself) leaves too;
   Esc in the test still ends the test. */
function onKey(e) {
  if (e.key !== "Escape" || !card) return;
  const a = document.activeElement;
  if (!a || a === document.body || a === document.documentElement) { e.preventDefault(); leave(); }
}

function untarget() {
  if (!target) return;
  target.classList.remove("tour-target");
  if (targetDescribed === null) target.removeAttribute("aria-describedby");
  else target.setAttribute("aria-describedby", targetDescribed);
  target = null;
  targetDescribed = null;
}

function point(el) {
  if (el === target) return;
  untarget();
  target = el;
  if (!el) return;
  targetDescribed = el.getAttribute("aria-describedby");
  el.setAttribute("aria-describedby", [targetDescribed, "tour-text"].filter(Boolean).join(" "));
  el.classList.add("tour-target");
}

/* The page's header, where it stays on screen, and the phone's tab bar:
   the card and the target keep clear of both. */
function topEdge() {
  const h = document.getElementById("site-header");
  if (!h) return EDGE;
  const cs = getComputedStyle(h);
  if (cs.position !== "fixed" && cs.position !== "sticky") return EDGE;
  const r = h.getBoundingClientRect();
  return r.bottom > 0 ? r.bottom + EDGE : EDGE;
}
function barTop() {
  const b = document.getElementById("tab-bar");
  if (!b || getComputedStyle(b).display === "none") return window.innerHeight;
  return b.getBoundingClientRect().top;
}

/* Scrolls the page so the target sits in the space from `top` to
   `bottom`, its top first when it is too tall to fit. */
function bring(el, top, bottom) {
  const r = el.getBoundingClientRect();
  if (r.top >= top && r.bottom <= bottom) return;
  window.scrollBy({ top: r.top - top, behavior: "instant" });
}

function place() {
  raf = 0;
  if (!card) return;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const top = topEdge();
  const phone = window.matchMedia(PHONE).matches;
  card.classList.toggle("tour-card--phone", phone);
  if (phone) {
    const bottom = barTop() - EDGE;
    card.style.left = `${EDGE}px`;
    card.style.right = `${EDGE}px`;
    card.style.top = "auto";
    card.style.bottom = `${Math.max(EDGE, vh - bottom)}px`;
    return;
  }
  card.style.right = "auto";
  card.style.bottom = "auto";
  const cw = card.offsetWidth;
  const ch = card.offsetHeight;
  if (!target) {
    card.style.left = `${Math.max(EDGE, vw - cw - 24)}px`;
    card.style.top = `${Math.max(top, vh - ch - 24)}px`;
    return;
  }
  const r = target.getBoundingClientRect();
  const hx = (x) => Math.max(EDGE, Math.min(x, vw - cw - EDGE));
  const vy = (y) => Math.max(top, Math.min(y, vh - ch - EDGE));
  const spots = [
    r.bottom + GAP + ch <= vh - EDGE && { left: hx(r.left), top: r.bottom + GAP },
    r.right + GAP + cw <= vw - EDGE && { left: r.right + GAP, top: vy(r.top) },
    r.top - GAP - ch >= top && { left: hx(r.left), top: r.top - GAP - ch },
    r.left - GAP - cw >= EDGE && { left: r.left - GAP - cw, top: vy(r.top) },
  ].filter(Boolean);
  const at = spots[0] || { left: hx(vw - cw - 24), top: vy(vh - ch - 24) };
  card.style.left = `${at.left}px`;
  card.style.top = `${at.top}px`;
}
const later = () => { if (!raf) raf = requestAnimationFrame(place); };

/* Shows the step on this page: points at its target, says it, places
   the card and brings the target into view beside it. */
function show(n, { focus = true } = {}) {
  const list = steps();
  step = clampStep(n);
  const s = list[step];
  if (!card) card = build();
  const finished = s.then && document.getElementById("tt-stage")?.dataset.state === "done";
  const el = (finished && find(s.then)) || find(targetsOf(s));
  point(el);
  setCount(card.querySelector("#tour-count"), `${step + 1}/${list.length}`, `Step ${step + 1} of ${list.length}`);
  card.querySelector("#tour-title").textContent = s.title;
  card.querySelector("#tour-text").textContent = finished && s.thenText ? s.thenText : textOf(s);
  const more = card.querySelector("#tour-more");
  more.href = s.guide || "/guide/";
  card.querySelector("#tour-more-line").hidden = !s.guide;
  const back = card.querySelector("#tour-back");
  back.disabled = step === 0;
  const last = step === list.length - 1;
  card.querySelector("#tour-next").textContent = last ? "Done" : "Next";
  card.dataset.step = s.id;
  /* Beside the text to type, a letter pressed while the card has focus
     belongs to the test (engine/input-capture.js reads this), so the
     words "starts with your first key" are true. Enter, Space and the
     arrows stay the card's. */
  card.toggleAttribute("data-keys-through", !!s.types && !finished);
  card.hidden = false;
  if (el) {
    const phone = window.matchMedia(PHONE).matches;
    const bottom = phone ? barTop() - EDGE - card.offsetHeight - EDGE : window.innerHeight - EDGE;
    bring(el, topEdge() + 4, bottom);
  }
  place();
  /* The tab bar and the page's own late layout can still move once the
     page has settled. */
  setTimeout(later, 300);
  setTimeout(later, 1200);
  if (focus) card.querySelector("#tour-title").focus({ preventScroll: true });
  watchFinish(s);
}

/* On the results step, the card moves to the results once the run ends,
   and back to the text when a new one starts. */
function watchFinish(s) {
  if (watch) { watch.disconnect(); watch = null; }
  const stage = document.getElementById("tt-stage");
  if (!s.then || !stage) return;
  let was = stage.dataset.state;
  watch = new MutationObserver(() => {
    const now = stage.dataset.state;
    if (now === was) return;
    const ended = now === "done" || was === "done";
    was = now;
    /* The results are drawn a moment after the run ends. */
    if (ended) waitFor(now === "done" ? s.then : targetsOf(s)).then(() => show(step, { focus: false }));
  });
  watch.observe(stage, { attributes: true, attributeFilter: ["data-state"] });
}

/* Goes to step n: on this page, or on its own page. Past the last
   step, the tour is done and starts from the beginning next time. */
function go(n) {
  const list = steps();
  if (n >= list.length) { write({ on: false, step: 0, done: true }); close(); return; }
  const to = clampStep(n);
  write({ on: true, step: to });
  if (onPage(list[to], location)) show(to);
  else location.assign(list[to].path);
}

function close() {
  untarget();
  if (watch) { watch.disconnect(); watch = null; }
  if (card) { card.remove(); card = null; }
  window.removeEventListener("scroll", later);
  window.removeEventListener("resize", later);
  document.removeEventListener("keydown", onKey);
  if (ro) { ro.disconnect(); ro = null; }
}

/* Leave: the tour ends here, and keeps its step for next time. */
function leave() {
  const s = read();
  write({ on: false, step: s.step });
  close();
  const main = document.getElementById("main") || document.querySelector("main");
  if (main) { if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1"); main.focus({ preventScroll: true }); }
}

/* The tour going on this page: its step if this is the step's page;
   elsewhere, a card that leads back to it. */
async function open() {
  await cssReady();
  window.addEventListener("scroll", later, { passive: true });
  window.addEventListener("resize", later);
  document.addEventListener("keydown", onKey);
  /* The phone's tab bar comes and goes on the typing page (it hides
     while a run has focus): the card moves with it. */
  if (!ro && window.ResizeObserver) {
    ro = new ResizeObserver(later);
    const bar = document.getElementById("tab-bar");
    if (bar) ro.observe(bar);
    ro.observe(document.documentElement);
  }
  const s = read();
  const list = steps();
  const n = clampStep(s.step);
  if (onPage(list[n], location)) {
    /* The test draws its text after the page loads. */
    await targetReady(list[n]);
    show(n);
    return;
  }
  if (!card) card = build();
  step = n;
  point(null);
  setCount(card.querySelector("#tour-count"), `${n + 1}/${list.length}`, `Step ${n + 1} of ${list.length}`);
  card.querySelector("#tour-title").textContent = "The tour";
  card.querySelector("#tour-text").textContent = `Next goes back to the tour, at step ${n + 1}: ${list[n].title}.`;
  card.querySelector("#tour-more-line").hidden = true;
  card.querySelector("#tour-back").disabled = true;
  card.querySelector("#tour-next").textContent = "Next";
  card.dataset.step = "away";
  place();
  card.querySelector("#tour-title").focus({ preventScroll: true });
}

function waitFor(selectors) {
  return new Promise((done) => {
    const t0 = Date.now();
    const tick = () => (find(selectors) || Date.now() - t0 > 4000 ? done() : setTimeout(tick, 60));
    tick();
  });
}
const targetReady = (s) => waitFor(targetsOf(s));

/* From a page load: go on with a tour that is going, or start one from
   a Take the tour link's address (?tour). */
export function boot() {
  const params = new URLSearchParams(location.search);
  if (params.has("tour")) {
    params.delete("tour");
    const q = params.toString();
    history.replaceState(history.state, "", location.pathname + (q ? `?${q}` : "") + location.hash);
    start();
    return;
  }
  if (read().on) open();
}

/* Take the tour: from where it last stopped, or from the start. */
export function start() {
  const s = read();
  const n = clampStep(s.step);
  write({ on: true, step: n });
  if (onPage(steps()[n], location)) open();
  else location.assign(steps()[n].path);
}
