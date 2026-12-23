/* Building a board key by key, on the workbench (viz/free-board.js;
   plans/keyboards-free.md, releases 3 and 4). keyboard-page.js loads this when
   a board of the person's own is worn, or when they ask to make one, and hands
   it what it needs; this draws the choices under Board and answers a hand on
   the drawn keys. Every change is kept as it is made and can be undone there.

   A press on a key chooses it, or its row, its hand, or all of them, and a drag
   moves what is chosen, a quarter of a key at a time. The buttons, and the
   arrows and brackets with the keyboard in focus, do the same without a drag. */
import { placesOf, plainKeys, BOARD_FORMS } from "../viz/board-forms.js";
import { readPlaces, writePlaces, lineOf, turned, bounds, cover, UNIT, KEYS_MIN, KEYS_MAX, FREE_MAX } from "../viz/free-board.js";
import { handPlaces, HAND_LIMITS, USUAL } from "../keyboards/hand-form.js";
import { getLayout } from "../engine/layouts.js";
import { saveFree, dropFree, newFreeId, freeNow } from "../social/my-keyboard.js";

const Q = UNIT / 4, TURN = 5;
const FORM_WORDS = { hands: "Shaped to the hands", 60: "60 percent", 75: "75 percent", tkl: "Tenkeyless", full: "Full size", split: "Split", ortho: "Straight columns", typewriter: "Typewriter" };
const SCOPES = { key: "Key", row: "Row", hand: "Hand", all: "All" };

/* env: { h, say, svg, layout(), buildId(), mark(), keep(before), refresh(), picker(id, label, options, value, on), seg(list, value, names, on, label) } */
export function mountFree(env) {
  const { h, svg } = env;
  let id = "", chosen = new Set(), scope = "key", asking = false, start = "hands", drag = null;
  let hand = { angle: 12, gap: 2.5, fan: 1, thumb: 0, heights: USUAL };

  const places = () => readPlaces(lineOf(id)) || [];
  const extra = () => { const l = getLayout(env.layout()); return !!(l && l.codes.IntlBackslash && l.codes.IntlBackslash.base); };
  const nameOf = (key) => { const l = getLayout(env.layout()), c = l && l.codes[key]; if (c && c.base) return c.base.toLocaleUpperCase(); const k = plainKeys().get(key.replace(/\.\d$/, "")); return k ? (k.kind === "space" ? "Space" : k.sym && !k.label ? { up: "Up", down: "Down", left: "Left", right: "Right", diamond: "System" }[k.sym] : k.label.charAt(0).toUpperCase() + k.label.slice(1)) : key; };
  /* Keep a changed board, and draw it; `words` say what was done. */
  function put(next, words) {
    const before = env.mark();
    if (!saveFree(id, writePlaces(next))) { env.say("That could not be kept: a board has 10 to 120 keys, and none far from the rest.", true); env.refresh(); return false; }
    env.keep(before);
    env.refresh();
    env.say(words);
    return true;
  }
  const each = (f) => places().map((p) => (chosen.has(p.key) ? f(p) : p));

  /* What a press on `key` chooses. A row is the keys level with it, in its own
     turn, on the same hand. */
  function reach(key) {
    const all = places(), k = all.find((p) => p.key === key);
    if (!k || scope === "key") return new Set(k ? [key] : []);
    if (scope === "all") return new Set(all.map((p) => p.key));
    const right = new Set([...svg.querySelectorAll('[data-place][data-hand="right"]')].map((g) => g.dataset.place)), mine = all.filter((p) => right.has(p.key) === right.has(key));
    if (scope === "hand") return new Set(mine.map((p) => p.key));
    const a = (k.r * Math.PI) / 180, level = (p) => Math.abs(-(p.x - k.x) * Math.sin(a) + (p.y - k.y) * Math.cos(a)) < UNIT * 0.5 && Math.abs(p.r - k.r) < 3;
    return new Set(mine.filter(level).map((p) => p.key));
  }
  function choose(key) { chosen = reach(key); paint(); env.redraw(); env.say(words()); }
  const words = () => { const n = chosen.size; if (!n) return "No key is chosen."; if (n > 1) return `${n} keys are chosen.`; const k = places().find((p) => chosen.has(p.key)); return k ? `${nameOf(k.key)} is chosen. ${size(k.w)} wide${k.r ? `, turned ${Math.abs(k.r)} degrees to the ${k.r > 0 ? "right" : "left"}` : ""}.` : ""; };
  const size = (w) => (w === UNIT ? "1 key" : `${+(w / UNIT).toFixed(2)} keys`);

  const move = (dx, dy) => chosen.size && put(each((p) => ({ ...p, x: p.x + dx, y: p.y + dy })), `Moved ${dx ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"}.`);
  function turn(deg) {
    const mine = places().filter((p) => chosen.has(p.key)); if (!mine.length) return;
    const b = bounds(mine), t = new Map(turned(mine, deg, ((b.x0 + b.x1) / 2) * UNIT, ((b.y0 + b.y1) / 2) * UNIT).map((p) => [p.key, p]));
    put(each((p) => t.get(p.key)), `Turned ${deg > 0 ? "right" : "left"}.`);
  }
  const grow = (dw, dh) => chosen.size && put(each((p) => ({ ...p, w: Math.max(48, Math.min(8 * UNIT, p.w + dw)), h: Math.max(48, Math.min(3 * UNIT, p.h + dh)) })), dw ? (dw > 0 ? "Wider." : "Narrower.") : dh > 0 ? "Taller." : "Shorter.");
  function remove() {
    const left = places().filter((p) => !chosen.has(p.key));
    if (left.length < KEYS_MIN) { env.say(`A board keeps at least ${KEYS_MIN} keys.`, true); return; }
    const n = chosen.size; chosen = new Set();
    put(left, n === 1 ? "The key is off the board." : `${n} keys are off the board.`);
  }
  /* The keys that could stand on the board and do not: the layout's letters
     first, then the rest a keyboard has, then spare ones for jobs. */
  function missing() {
    const have = new Set(places().map((p) => p.key)), l = getLayout(env.layout());
    return [...Object.keys(l.codes).filter((c) => l.codes[c].base), ...plainKeys().keys()].filter((k) => !have.has(k));
  }
  function add(key) {
    const all = places(); if (all.length >= KEYS_MAX) { env.say(`A board has at most ${KEYS_MAX} keys.`, true); return; }
    const b = bounds(all); let x = b.x0 * UNIT + 32; const y = b.y0 * UNIT - 40;
    chosen = new Set([key]);
    put([...all, { key, x: Math.round(x), y: Math.round(y), w: UNIT, h: UNIT, r: 0 }], `${nameOf(key)} is on the board, at the top left. Move it where you want it.`);
  }

  /* ---- the hand on the drawn keys ---- */
  const editing = () => !!id && env.open();
  const perUnit = () => { const m = svg.getScreenCTM(); return m && m.a ? { x: (m.a * 70) / UNIT, y: (m.d * 62) / UNIT } : null; };
  svg.addEventListener("pointerdown", (e) => {
    if (!editing() || e.button) return;
    const g = e.target.closest && e.target.closest("[data-place]"); if (!g) return;
    e.preventDefault();
    if (!chosen.has(g.dataset.place)) choose(g.dataset.place);
    drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, key: g.dataset.place, per: perUnit() };
    try { svg.setPointerCapture(e.pointerId); } catch {}
  });
  svg.addEventListener("pointermove", (e) => {
    if (!drag || !drag.per) return;
    const dx = Math.round((e.clientX - drag.x) / drag.per.x / Q) * Q, dy = Math.round((e.clientY - drag.y) / drag.per.y / Q) * Q;
    if (dx === drag.dx && dy === drag.dy) return;
    drag.dx = dx; drag.dy = dy;
    for (const g of svg.querySelectorAll("[data-place]")) if (chosen.has(g.dataset.place)) g.style.translate = `${(dx * 70) / UNIT}px ${(dy * 62) / UNIT}px`;
  });
  const drop = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    for (const g of svg.querySelectorAll("[data-place]")) g.style.removeProperty("translate");
    if (e.type === "pointerup" && (d.dx || d.dy)) move(d.dx, d.dy);
  };
  svg.addEventListener("pointerup", drop);
  svg.addEventListener("pointercancel", drop);
  svg.addEventListener("keydown", (e) => {
    if (!editing() || e.ctrlKey || e.metaKey || e.altKey) return;
    const f = { ArrowLeft: () => move(-Q, 0), ArrowRight: () => move(Q, 0), ArrowUp: () => move(0, -Q), ArrowDown: () => move(0, Q), "[": () => turn(-TURN), "]": () => turn(TURN), Delete: remove }[e.key];
    if (f && chosen.size) { e.preventDefault(); e.stopPropagation(); f(); svg.focus({ preventScroll: true }); }
  });

  /* The chosen keys and those that cover another, marked after each drawing. */
  function paint() {
    const on = editing(), all = on ? places() : [], bad = new Set();
    if (on) for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) if (cover(all[i], all[j])) { bad.add(all[i].key); bad.add(all[j].key); }
    for (const g of svg.querySelectorAll("[data-place]")) { g.classList.toggle("is-chosen", on && chosen.has(g.dataset.place)); g.classList.toggle("is-covered", bad.has(g.dataset.place)); }
    svg.toggleAttribute("data-shaping", on);
    if (on) { svg.setAttribute("tabindex", "0"); svg.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown [ ]"); } else { svg.removeAttribute("tabindex"); svg.removeAttribute("aria-keyshortcuts"); }
    return bad.size;
  }

  /* ---- the choices under Board ---- */
  const btn = (bid, text, on, off) => { const b = h("button", { type: "button", class: "btn wb-listen", id: bid, text, disabled: off }); b.addEventListener("click", on); return b; };
  function make() {
    const from = start === "hands" ? handPlaces({ ...hand, extra: extra() }) : placesOf(start, env.layout()), before = env.mark(), next = newFreeId();
    if (!saveFree(next, writePlaces(from), env.buildId())) { env.say(Object.keys(freeNow()).length >= FREE_MAX ? `You have ${FREE_MAX} boards of your own. Delete one to make another.` : "This browser has no room left, so that was not kept.", true); return; }
    asking = false; id = next; chosen = new Set();
    env.keep(before); env.refresh();
    env.say("Your board is on the workbench. Press a key to choose it, and drag it where you want it.");
  }
  /* Before one is made: what to begin from. */
  function startFields() {
    const forms = ["hands", ...BOARD_FORMS];
    if (!asking) return [btn("wb-free-new", "Make a board of your own", () => { asking = true; env.redraw(); document.getElementById("wb-free-from")?.focus({ preventScroll: true }); })];
    return [env.picker("wb-free-from", "Begin with", forms.map((f) => h("option", { value: f, text: FORM_WORDS[f] })), start, (v) => { start = v; }),
      h("div", { class: "wb-pair" }, btn("wb-free-make", "Make it", make), btn("wb-free-not", "Not now", () => { asking = false; env.redraw(); document.getElementById("wb-free-new")?.focus({ preventScroll: true }); }))];
  }
  function slide(sid, label, lim, value, step, text, on) {
    const out = h("output", { text: text(value) }), i = h("input", { type: "range", id: sid, class: "wb-range", min: lim[0], max: lim[1], step, value });
    i.addEventListener("input", () => { out.textContent = text(Number(i.value)); });
    i.addEventListener("change", () => on(Number(i.value)));
    return h("div", { class: "wb-field" }, h("label", { class: "wb-field__name", for: sid }, `${label}: `, out), i);
  }
  const isHands = () => { const b = new Set(places().map((p) => p.key)); return b.has("_space.2") && b.has("_backspace") && !b.has("AltRight"); };
  const shape = (patch) => { hand = { ...hand, ...patch }; chosen = new Set(); put(handPlaces({ ...hand, extra: extra() }), "Shaped again."); };
  function editFields() {
    const none = !chosen.size, bad = paint(), more = missing();
    const out = [
      h("p", { class: "wb-note", id: "wb-free-line", text: none ? "Press a key on the keyboard to choose it. Drag it, or use the buttons, or the arrow keys." : words() }),
      env.seg(Object.keys(SCOPES), scope, SCOPES, (v) => { scope = v; const k = [...chosen][0]; if (k) choose(k); else env.redraw(); }, "A press chooses"),
      env.picker("wb-free-key", "Or choose by name", [h("option", { value: "", text: "No key" }), ...places().map((p) => h("option", { value: p.key, text: nameOf(p.key) }))], chosen.size === 1 ? [...chosen][0] : "", (v) => (v ? choose(v) : (chosen = new Set(), env.redraw()))),
      h("div", { class: "wb-field", role: "group", "aria-label": "Move" }, h("p", { class: "wb-field__name", text: "Move", "aria-hidden": "true" }), h("div", { class: "wb-pair" },
        btn("wb-free-left", "Left", () => move(-Q, 0), none), btn("wb-free-right", "Right", () => move(Q, 0), none), btn("wb-free-up", "Up", () => move(0, -Q), none), btn("wb-free-down", "Down", () => move(0, Q), none), btn("wb-free-ccw", "Turn left", () => turn(-TURN), none), btn("wb-free-cw", "Turn right", () => turn(TURN), none))),
      h("div", { class: "wb-field", role: "group", "aria-label": "Size" }, h("p", { class: "wb-field__name", text: "Size", "aria-hidden": "true" }), h("div", { class: "wb-pair" },
        btn("wb-free-narrow", "Narrower", () => grow(-Q, 0), none), btn("wb-free-wide", "Wider", () => grow(Q, 0), none), btn("wb-free-short", "Shorter", () => grow(0, -Q), none), btn("wb-free-tall", "Taller", () => grow(0, Q), none), btn("wb-free-off", "Take off", remove, none))),
      more.length ? env.picker("wb-free-add", "Add a key", [h("option", { value: "", text: "Choose a key" }), ...more.map((k) => h("option", { value: k, text: nameOf(k) }))], "", (v) => v && add(v)) : null,
      bad ? h("p", { class: "wb-note", id: "wb-free-bad", text: `${bad} keys cover one another. They are outlined.` }) : null,
    ];
    if (isHands()) out.push(h("div", { class: "wb-field", role: "group", "aria-label": "Fit your hands" },
      slide("wb-hand-angle", "Angle between the hands", HAND_LIMITS.angle, hand.angle, 1, (v) => `${v * 2} degrees`, (v) => shape({ angle: v })),
      slide("wb-hand-gap", "Space between the hands", HAND_LIMITS.gap, hand.gap, 0.25, (v) => `${v} keys`, (v) => shape({ gap: v })),
      slide("wb-hand-fan", "The columns follow the fingers", HAND_LIMITS.fan, hand.fan, 0.05, (v) => `${Math.round(v * 100)} percent`, (v) => shape({ fan: v })),
      env.measure ? env.measure((m) => shape(m)) : null,
      h("p", { class: "wb-note", text: "These set every key again, so use them before you move keys one by one." })));
    out.push(btn("wb-free-delete", "Delete this board", () => { const before = env.mark(), was = id; id = ""; chosen = new Set(); if (dropFree(was)) { env.keep(before); env.refresh(); env.say("Your board is deleted. Undo brings it back."); } }));
    return out;
  }
  return {
    /* The board worn now, or "" for none of the person's own. */
    wear(now) { if (now !== id) { id = now || ""; chosen = new Set(); } },
    fields: () => (id ? editFields() : startFields()),
    paint, names: (list) => list.map((_, i) => (i ? `Your board ${i + 1}` : "Your board")),
    get busy() { return editing(); },
  };
}
