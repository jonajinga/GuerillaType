/* THE BUILD ON THE TYPING KEYBOARD, the one tapped on a phone in place of the
   phone's own (engine/virtual-keyboard.js; the owner, December 23, 2026, and
   again on December 25: a person's keyboard in the workbench and the one they
   tap are the same keyboard). Its keys keep the size a thumb needs, so its form
   stays its own; CANNOT, below, names every choice of the workbench that has no
   place here, and why. The rest is the build's: the colors of its keycaps and
   its case, the shape of a cap, the legends, the way a key goes down, its
   lights, its wear, and its artisan key, which stands on Enter, since there is
   no Escape. Its sound is the typing page's own, since every tap arrives there
   as a key.

   The glow is the live keyboard's own (keyboards/lights.js), drawn in a picture
   behind the keys whose units are the page's pixels. The places of the keys are
   read once each time the keys are drawn, never at a tap.

   dress(host, layout) puts the build on. The keyboard then says when its keys
   were drawn again (drawn), and when one is tapped (press). */
import { getActive } from "../profiles.js";
import { fingerForKey } from "../engine/layouts.js";
import { heatLetters } from "../viz/key-fade.js";
import { homeBumps } from "../viz/keyboard-geometry.js";
import { createFlashGuard } from "../viz/flash-guard.js";
import { effectiveLight } from "../viz/live-keyboard.js";
import { reducedMotion, onMotionChange } from "../util/motion.js";
import { resolveBuild, LIGHT_CSS, GLOW, TRAVEL, PRESS, GLOW_LIGHTS, PRESS_LIGHTS } from "./build.js";
import { wornFor } from "./parts.js";
import { skinNow, skinLater, aliveOf } from "./skin.js";
import { wearNow } from "./wear.js";

const NS = "http://www.w3.org/2000/svg";
let host = null, layout = "qwerty", svg = null, r = null, wear = null, calm = false, still = false, alive = null, aliveKind = "";
let lights = null, loading = null, cfg = null, frame = 0, heard = false;
/* What the workbench offers that these keys do not show. check-touch-keyboard
   holds every other choice to a change that can be seen. */
export const CANNOT = {
  form: "the keys are placed for thumbs, and have a left, right, and split form of their own",
  "legend.shifted": "each of those marks has a key of its own, under 123",
  cable: "a cable runs behind the case, and there is nothing behind a phone's keys",
  rest: "a wrist rest lies under the keys, where the screen ends",
  mat: "a mat lies round the case, and the case is as wide as the screen",
  carriage: "a carriage needs a rail under the keys, where the screen ends",
};
const guard = createFlashGuard();
const isStill = () => still || reducedMotion();

export function dress(box, id) {
  const who = getActive(), p = (who && who.preferences) || {}, worn = wornFor(who);
  if (host !== box) { undress(); host = box; }
  layout = id; r = resolveBuild(p, undefined, worn); wear = wearNow(p, worn);
  calm = p.keyboardEffects === "calm"; still = p.keyboardStill === true;
  const set = (n, v) => host.style.setProperty(n, v), press = PRESS[r.feel] || PRESS.linear;
  host.dataset.feel = r.feel;
  host.dataset.profile = worn.values.profile || "low";
  host.dataset.legendSize = r.legend.size; host.dataset.legendAt = r.legend.position;
  host.toggleAttribute("data-still", still);
  set("--kb-light", LIGHT_CSS[r.light.color] || LIGHT_CSS.accent); set("--kb-glow", String(GLOW[r.light.brightness] || GLOW.medium));
  /* There is room under a cap for the deepest press. */
  set("--kb-travel", `${TRAVEL[r.depth] || TRAVEL.normal}px`); set("--kb-down", `${press.down}ms`); set("--kb-up", `${press.up}ms`); set("--kb-ease-down", press.easeDown); set("--kb-ease-up", press.easeUp);
  const mine = host, kept = skinNow(who);
  wearSkin(kept);
  if (!kept) skinLater(who).then((s) => { if (host === mine) wearSkin(s); }).catch(() => {});
  aliveKind = aliveOf(who);
  if (aliveKind === "carriage") aliveKind = "";
  if (!heard) { heard = true; onMotionChange(light); new MutationObserver(() => { if (host && calm) light(); }).observe(document.body, { attributes: true, attributeFilter: ["data-running"] }); }
  drawn();
}
export function undress() {
  if (frame) cancelAnimationFrame(frame);
  if (lights) lights.destroy();
  if (alive) alive.destroy();
  host = svg = lights = loading = alive = null; frame = 0;
}

function wearSkin(s) {
  for (const n of [...host.style]) if (n.startsWith("--kbs-")) host.style.removeProperty(n);
  artisanKey(s && s.artisan);
  if (!s || !s.vars || !Object.keys(s.vars).length) { host.removeAttribute("data-skin"); return; }
  for (const [n, v] of Object.entries(s.vars)) host.style.setProperty(n, v);
  host.setAttribute("data-skin", s.id);
}

/* The artisan key's drawing, made once and put on Enter each time it is drawn.
   "gorilla" wears the person's own picture (keyboards/face-key.js). */
let art = "", artOf = "";
async function artisanKey(shape) {
  const want = typeof shape === "string" ? shape : "";
  if (want === artOf) { putArt(); return; }
  artOf = want; art = "";
  putArt();
  if (!want) return;
  try {
    const got = want === "gorilla" ? await (await import("./face-key.js")).faceMark({ size: 40 })
      : `<svg viewBox="0 0 40 40" aria-hidden="true">${(await import("./art/qwerty.js")).artisan(want, { x: 2, y: 3.8, w: 36, h: 36 }, { ink: "currentColor", paper: "var(--vk-cap, var(--bg-2))" })}</svg>`;
    if (artOf !== want) return;
    art = got; putArt();
  } catch { /* Enter keeps its own mark */ }
}
function putArt() {
  const key = host && host.querySelector(".vkbd__key--return"), cap = key && key.firstElementChild;
  if (!cap) return;
  const was = cap.querySelector(".vkbd__artisan");
  if (was) was.remove();
  key.toggleAttribute("data-artisan", !!art);
  if (!art) return;
  cap.insertAdjacentHTML("afterbegin", art);
  cap.firstElementChild.setAttribute("class", "vkbd__artisan");
}

/* The keys were drawn again: another layer, or Shift. */
export function drawn() {
  if (!host) return;
  for (const b of host.querySelectorAll("[data-code]")) { const v = wear && wear[b.dataset.code]; if (v) b.style.setProperty("--shine", (v * 0.8).toFixed(2)); }
  for (const code of homeBumps(layout)) { const b = host.querySelector(`[data-code="${code}"]`), cap = b && b.firstElementChild; if (cap && !cap.querySelector(".vkbd__bump")) { const i = document.createElement("i"); i.className = "vkbd__bump"; cap.append(i); } }
  putArt();
  light();
  if (!frame) frame = requestAnimationFrame(() => { frame = 0; place(); });
}
/* The picture behind the keys, and where each key is in it. */
function place() {
  if (!host || !lights) return;
  const box = host.getBoundingClientRect(), keys = [];
  if (!box.width) return;
  if (!svg.isConnected) host.prepend(svg);
  svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  for (const b of host.querySelectorAll(".vkbd__row .vkbd__key")) {
    const cap = b.firstElementChild.getBoundingClientRect(), ch = b.dataset.k || "";
    keys.push({ g: b, x: cap.x - box.x, y: cap.y - box.y, w: cap.width, h: cap.height, transform: "", finger: ch === " " ? "R_thumb" : ch ? fingerForKey(ch, layout) || "" : "", ch: ch.toLowerCase(), id: b.dataset.code || b.dataset.action || b.dataset.pg || ch });
  }
  lights.rebuild(keys, box.width);
}
/* The light that shows now, by the rule of the keyboard under the text. */
function light() {
  if (!host) return;
  const run = document.body.hasAttribute("data-running"), mode = effectiveLight(r.light.mode, run, calm), glow = GLOW_LIGHTS.includes(mode), under = r.underglow || "";
  host.dataset.light = mode;
  let heat = {};
  if (mode === "heat") { try { heat = heatLetters(getActive(), layout); } catch { /* none yet */ } }
  cfg = { mode: glow ? mode : "off", color: r.light.color, color2: r.light.color2, brightness: r.light.brightness, speed: r.light.speed, still: isStill(), under, underMode: mode === "breathing" ? "breathing" : "steady", heat };
  if (lights) lights.configure(cfg);
  else if ((glow || under) && !loading) {
    const mine = host;
    loading = import("./lights.js").then((m) => {
      if (host !== mine) return;
      svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "vkbd__glow"); svg.setAttribute("aria-hidden", "true");
      host.prepend(svg);
      lights = m.createLights({ host, svg });
      place(); lights.configure(cfg);
    }).catch(() => { loading = null; });
  }
  const live = { kind: aliveKind, still: isStill(), rest: calm && run, under: !under };
  if (alive) alive.configure(live);
  else if (aliveKind) { const mine = host; import("./alive.js").then((m) => { if (host !== mine || alive) return; alive = m.createAlive({ host, svg: document.createElementNS(NS, "svg") }); alive.configure(live); }).catch(() => {}); }
}

/* A key is tapped: its ring, for the lights that ring a pressed key, or the
   glow that answers it. No key flashes a fourth time in a second. */
export function press(btn) {
  if (!host || !cfg) return;
  if (lights && PRESS_LIGHTS.includes(cfg.mode)) lights.press([btn]);
  if (alive) alive.press("KeyA");
  const mode = host.dataset.light;
  if (mode !== "press" && mode !== "trail") return;
  const id = btn.dataset.code || btn.dataset.action || btn.dataset.k || "", ms = mode === "trail" ? 120 : 180;
  if (guard.light(id, performance.now(), ms) === "refuse") return;
  btn.classList.add("is-lit");
  clearTimeout(btn._lit);
  btn._lit = setTimeout(() => btn.classList.remove("is-lit"), ms);
}
