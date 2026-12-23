/* The settings keys: the Fn layer and the knob (release K6;
   plans/keyboards.md, "Settings keys").

   The workbench draws a key called Fn on the bottom row, left of the space
   bar, or takes the board's own Fn key where it has one. While it is held, or while the workbench's switch is on, the number
   row shows second legends, and each of its first eight keys changes one
   setting at once:

     1 Dim        2 Lit        brightness down and up
     3 Prev       4 Next       the light before and after, among those the
                               person may use
     5 Soft       6 Loud       volume down and up
     7 Off        8 On         sound off and on

   A browser cannot read a real keyboard's Fn key, so no real key is
   borrowed for it: the layer opens by holding the drawn key, by the switch,
   and with the layer shown the real keys 1 to 8 (and a click on the cap)
   do what their second legends say. Nothing here is loaded by the typing
   page, so no Fn shortcut can ever act during a run.

   The knob is for a 75 percent keyboard (a keyboard on the desk of the
   person's quarters, since the workbench's own forms do not include one).
   It is a slider to a screen reader: arrow keys, Home and End move it, and
   dragging it turns it. 44 px, so a finger can find it.

   This module draws onto the keyboard the live keyboard has drawn (it reads
   attributes, never layout), and is drawn again after each redraw. */

const NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};

/* The eight actions, by the digit key that does them. */
export const FN_ACTIONS = [
  { code: "Digit1", legend: "Dim", name: "Brightness down" },
  { code: "Digit2", legend: "Lit", name: "Brightness up" },
  { code: "Digit3", legend: "Prev", name: "Previous light" },
  { code: "Digit4", legend: "Next", name: "Next light" },
  { code: "Digit5", legend: "Soft", name: "Volume down" },
  { code: "Digit6", legend: "Loud", name: "Volume up" },
  { code: "Digit7", legend: "Off", name: "Sound off" },
  { code: "Digit8", legend: "On", name: "Sound on" },
];

/* env: { host, svg, onAction(index), onHold(on) }. */
export function mountFnLayer(env) {
  const { host, svg } = env;
  let shown = false, held = false, switched = false;

  const apply = () => {
    const on = held || switched;
    if (on === shown) return;
    shown = on;
    if (env.onShow) env.onShow(on);
    if (on) host.setAttribute("data-fn", "on"); else host.removeAttribute("data-fn");
    const fn = svg.querySelector(".live-kb__fn");
    if (fn) fn.setAttribute("data-held", on ? "true" : "false");
  };

  /* The layer is open while this key is held. */
  function holds(g) {
    g.addEventListener("pointerdown", (e) => { e.preventDefault(); held = true; try { g.setPointerCapture(e.pointerId); } catch {} apply(); env.onHold && env.onHold(true); });
    const up = () => { if (!held) return; held = false; apply(); env.onHold && env.onHold(false); };
    g.addEventListener("pointerup", up);
    g.addEventListener("pointercancel", up);
    g.addEventListener("lostpointercapture", up);
  }

  /* Draw the key and the second legends, after the keyboard is drawn. */
  function paint() {
    svg.querySelectorAll(".live-kb__fnlbl").forEach((n) => n.remove());
    svg.querySelectorAll(".live-kb__fn").forEach((n) => { if (n.dataset.own === undefined) n.remove(); });
    /* A whole keyboard has an Fn key of its own: it is the one that holds the layer. */
    const own = svg.querySelector('[data-key="_fn"]:not(.live-kb__fn)');
    if (own) { own.classList.add("live-kb__fn"); own.dataset.own = ""; own.setAttribute("data-held", shown ? "true" : "false"); holds(own); }
    const space = own || svg.querySelector('[data-key="_fn"]') ? null : svg.querySelector('.live-kb__key--space .live-kb__cap, [data-key="_space"] .live-kb__cap');
    if (space) {
      /* It stands on a base like the space bar's, in the same profile. */
      const num = (e, a) => +e.getAttribute(a), base = space.parentNode.querySelector(".live-kb__wall") || space;
      const x = num(base, "x"), y = num(space, "y"), h = num(space, "height"), side = num(space, "x") - x;
      const keyW = 56, left = x - keyW - 6;
      if (left >= 0) {
        const g = el("g", { class: "live-kb__key live-kb__key--mod live-kb__fn", "data-key": "_fn", "data-finger": "", "data-hand": "left", "data-held": shown ? "true" : "false" });
        /* turned with the space bar beside it (Alice) */
        const turn = space.parentNode.getAttribute("transform");
        if (turn) g.setAttribute("transform", turn);
        g.appendChild(el("rect", { x: left, y: num(base, "y"), width: keyW, height: num(base, "height"), rx: num(base, "rx"), ry: num(base, "ry"), class: "live-kb__wall" }));
        g.appendChild(el("rect", { x: left + side, y, width: keyW - 2 * side, height: h, rx: num(space, "rx"), ry: num(space, "ry"), class: "live-kb__cap" }));
        const t = el("text", { x: left + keyW / 2, y: y + h / 2 + 1, "text-anchor": "middle", class: "live-kb__lbl live-kb__lbl--mod" });
        t.textContent = "Fn";
        t.dataset.room = String(keyW - 6);
        g.appendChild(t);
        holds(g);
        svg.appendChild(g);
      }
    }
    FN_ACTIONS.forEach((a, i) => {
      const key = svg.querySelector(`[data-code="${a.code}"]`);
      const cap = key && key.querySelector(".live-kb__cap");
      if (!cap || cap.tagName.toLowerCase() !== "rect") return;
      const x = +cap.getAttribute("x"), y = +cap.getAttribute("y"), w = +cap.getAttribute("width"), h = +cap.getAttribute("height");
      const t = el("text", { x: x + w / 2, y: y + h / 2 + 5, "text-anchor": "middle", class: "live-kb__fnlbl", "data-fn-index": String(i) });
      t.textContent = a.legend;
      key.appendChild(t);
      key.setAttribute("data-fn-action", String(i));
    });
  }

  /* A click on a cap with the layer shown. */
  const onClick = (e) => {
    if (!shown) return;
    const key = e.target.closest && e.target.closest("[data-fn-action]");
    if (!key || !svg.contains(key)) return;
    e.preventDefault();
    env.onAction(Number(key.getAttribute("data-fn-action")));
  };
  svg.addEventListener("click", onClick);

  return {
    paint,
    /* The workbench's switch. */
    setSwitch(on) { switched = !!on; apply(); },
    get shown() { return shown; },
    /* The action of a real key while the layer is shown, or -1. */
    actionOf(code) { return shown ? FN_ACTIONS.findIndex((a) => a.code === code) : -1; },
    destroy() { svg.removeEventListener("click", onClick); },
  };
}

/* THE KNOB. A round control on the top right of the keyboard that turns the
   volume. env: { host, label, get(): 0..1, set(v) }. Returns { draw(), remove() }. */
export function mountKnob(env) {
  const { host } = env;
  let node = null, drag = null;
  const STEP = 0.05;
  const clamp = (v) => Math.max(0, Math.min(1, Math.round(v * 100) / 100));
  const text = (v) => `${Math.round(v * 100)} percent`;

  function paint() {
    if (!node) return;
    const v = clamp(env.get());
    node.setAttribute("aria-valuenow", String(Math.round(v * 100)));
    node.setAttribute("aria-valuetext", text(v));
    node.style.setProperty("--knob-turn", `${-135 + v * 270}deg`);
  }
  function make() {
    node = document.createElement("div");
    node.className = "live-kb__knob";
    node.setAttribute("role", "slider");
    node.setAttribute("tabindex", "0");
    node.setAttribute("aria-label", env.label || "Volume");
    node.setAttribute("aria-valuemin", "0");
    node.setAttribute("aria-valuemax", "100");
    node.setAttribute("aria-orientation", "horizontal");
    node.innerHTML = '<span class="live-kb__knob-dial" aria-hidden="true"><span class="live-kb__knob-mark"></span></span>';
    node.addEventListener("keydown", (e) => {
      const v = clamp(env.get());
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") next = v + STEP;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = v - STEP;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 1;
      else if (e.key === "PageUp") next = v + 0.2;
      else if (e.key === "PageDown") next = v - 0.2;
      if (next === null) return;
      e.preventDefault();
      env.set(clamp(next));
      paint();
    });
    /* Dragging turns it: the angle of the pointer around the knob's
       center, from its bottom left (0) to its bottom right (1). */
    node.addEventListener("pointerdown", (e) => { e.preventDefault(); node.focus(); drag = true; try { node.setPointerCapture(e.pointerId); } catch {} move(e); });
    node.addEventListener("pointermove", (e) => { if (drag) move(e); });
    const end = () => { drag = null; };
    node.addEventListener("pointerup", end);
    node.addEventListener("pointercancel", end);
  }
  function move(e) {
    const r = node.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < 4) return;
    /* 0 degrees at the top, clockwise; the dial runs from -135 to 135. */
    let a = (Math.atan2(dx, -dy) * 180) / Math.PI;
    a = Math.max(-135, Math.min(135, a));
    env.set(clamp((a + 135) / 270));
    paint();
  }
  return {
    draw() {
      if (!node) make();
      if (!node.isConnected) host.appendChild(node);
      paint();
    },
    refresh: paint,
    remove() { if (node) node.remove(); },
  };
}
