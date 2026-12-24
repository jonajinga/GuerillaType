/* The Fn key and the knob of the keyboard under the typing text, as the
   workbench has them (keyboards/fn-layer.js, jobs.js). Hold the drawn Fn key, or
   the key a person chose to hold, and the caps show their jobs; a press does
   one. The knob of a 75 percent board turns what was chosen for it. Neither
   takes the focus from the text, and a pointer opens no jobs while a run is
   going. Loaded once the keyboard is on the page, never for a key. */
import { getActive } from "../profiles.js";
import { mountFnLayer, mountKnob } from "./fn-layer.js";
import { JOBS, KNOBS, keyJobsOf } from "./jobs.js";
import { ownJobs, showLayer } from "./jobs-keys.js";
import { BRIGHTNESS, BRIGHT_NAMES, resolveBuild, withSetting } from "./build.js";
import { wornFor } from "./parts.js";
import { setKeyboardBuild } from "../viz/live-keyboard.js";

const running = () => document.body.hasAttribute("data-running");
const prefs = () => ((getActive() || {}).preferences) || {};
const jobs = () => keyJobsOf(prefs());
let fn = null, knob = null, svgWas = null, mod = null;
const work = () => import("./jobs-run.js").then((m) => (mod = m));

const bright = () => BRIGHTNESS.indexOf(resolveBuild(prefs(), undefined, wornFor(getActive())).light.brightness);
async function setBright(v) {
  const i = Math.round(v * (BRIGHTNESS.length - 1));
  if (i === bright()) return "";
  const { buildsNow, saveKeyboard } = await import("../social/my-keyboard.js"), kb = buildsNow();
  if (!saveKeyboard(withSetting(kb, kb.active, { light: { brightness: BRIGHTNESS[i] } }))) return "";
  setKeyboardBuild(resolveBuild(prefs(), undefined, wornFor(getActive())));
  return `Lights: ${BRIGHT_NAMES[BRIGHTNESS[i]].toLowerCase()}`;
}
const turned = () => { const k = jobs().knob; return k === "light" ? bright() / (BRIGHTNESS.length - 1) : mod ? mod.KNOB[k].get() : 0; };
const turn = (v) => { const k = jobs().knob; return k === "light" ? setBright(v) : mod.KNOB[k].set(v); };

/* After the keyboard is drawn: put the words of the jobs on its caps, and the
   knob beside the line under it. */
export async function showControls(host, svg, { knobbed = false } = {}) {
  if (!fn || svgWas !== svg) {
    if (fn) fn.destroy();
    svgWas = svg;
    fn = mountFnLayer({ host, svg, busy: running, keepFocus: true, onShow: showLayer,
      onAction: (code) => { const l = jobs().keys[code]; if (l) work().then((m) => m.runJobs(l, { running: running() })); },
      jobs: () => Object.fromEntries(Object.entries(jobs().keys).map(([c, l]) => [c, { short: JOBS[l[0]].short }])) });
    ownJobs({ onHold: (on) => fn.setSwitch(on) });
  }
  fn.paint();
  if (!knobbed) { if (knob) knob.remove(); return; }
  await work();
  if (!knob) knob = mountKnob({ host, keepFocus: true, label: () => KNOBS[jobs().knob], get: turned, set: turn });
  knob.draw();
}
