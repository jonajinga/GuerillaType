/* The desk's Keyboards (release 307, WQ8): the keyboards made with
   partners, kept by the account service (workers/api/src/social/
   partner-keyboards.ts) and shown to the owner alone. Each is one
   definition by art/keyboards/schema.json. This page holds none: it asks
   for the list, and the service checks every definition it is given.

   A row: the keyboard's name, its maker, its grade and whether it is on
   sale, with Edit (the definition fills the form) and Retire or Put on
   sale again. Retiring ends the sale only; everyone who has it keeps it. */

import { LIGHT_NAMES, COLOR_NAMES, BRIGHT_NAMES, SPEED_NAMES, SIZE_NAMES, POSITION_NAMES, SOLD_LIGHTS, LIGHT_COLORS, BRIGHTNESS, SPEEDS, LEGEND_SIZES, LEGEND_POSITIONS } from "../keyboards/build.js";
import { partsOfKind } from "../keyboards/parts.js";

const $ = (id) => document.getElementById(id);
const GRADES = { standard: "Standard", rare: "Rare", unique: "Unique" };

/* The build's controls (release K9). Every list is the site's own: the
   voices and profiles are the parts of the workbench (keyboards/parts.js),
   the lights are the three that are sold (an earned light is never given by
   a keyboard), the colors, brightness, speeds and legends are the build's
   (keyboards/build.js). Each control reads from the definition in the box
   and writes back into it; the service checks every value again. */
const cap = (v) => v.charAt(0).toUpperCase() + v.slice(1);
const LISTS = {
  voice: { none: "The feel's own", ids: partsOfKind("voice").map((p) => p.value), names: (v) => cap(v) },
  mode: { none: "None", ids: SOLD_LIGHTS, names: (v) => LIGHT_NAMES[v] },
  color: { none: "The site's color", ids: LIGHT_COLORS, names: (v) => COLOR_NAMES[v] },
  color2: { none: "The site's second color", ids: LIGHT_COLORS, names: (v) => COLOR_NAMES[v] },
  brightness: { none: "Medium", ids: BRIGHTNESS, names: (v) => BRIGHT_NAMES[v] },
  speed: { none: "Medium", ids: SPEEDS, names: (v) => SPEED_NAMES[v] },
  glow: { none: "Off", ids: LIGHT_COLORS, names: (v) => COLOR_NAMES[v] },
  profile: { none: "Low", ids: ["low", ...partsOfKind("profile").map((p) => p.value)], names: (v) => cap(v) },
  lsize: { none: "Medium", ids: LEGEND_SIZES, names: (v) => SIZE_NAMES[v] },
  lpos: { none: "Center", ids: LEGEND_POSITIONS, names: (v) => POSITION_NAMES[v] },
};
const ctl = (name) => document.querySelector(`[data-kb-ctl="${name}"]`);
function fillControls() {
  for (const [name, L] of Object.entries(LISTS)) {
    const sel = ctl(name);
    if (!sel || sel.options.length) continue;
    sel.append(new Option(L.none, ""), ...L.ids.map((id) => new Option(L.names(id), id)));
  }
}
/* The definition's values, put in the controls. */
function readControls(d) {
  const o = d && typeof d === "object" ? d : {};
  const set = (name, v) => { const el = ctl(name); if (el) el.value = typeof v === "string" && [...el.options].some((x) => x.value === v) ? v : ""; };
  set("voice", o.voice); set("profile", o.profile);
  set("mode", o.lights && o.lights.mode); set("color", o.lights && o.lights.color); set("color2", o.lights && o.lights.color2);
  set("brightness", o.lights && o.lights.brightness); set("speed", o.lights && o.lights.speed);
  set("glow", o.case && o.case.glow);
  set("lsize", o.legend && o.legend.size); set("lpos", o.legend && o.legend.position);
  ctl("shifted").checked = !!(o.legend && o.legend.shifted === true);
  const none = !ctl("mode").value;
  for (const n of ["color", "color2", "brightness", "speed"]) ctl(n).disabled = none;
}
/* The controls' values, written into the definition: a control left at its
   first choice takes its field out. */
function writeControls(o) {
  const v = (name) => ctl(name).value;
  if (v("voice")) o.voice = v("voice"); else delete o.voice;
  if (v("profile")) o.profile = v("profile"); else delete o.profile;
  if (v("mode")) {
    const li = { mode: v("mode") };
    for (const k of ["color", "color2", "brightness", "speed"]) if (v(k)) li[k] = v(k);
    o.lights = li;
  } else delete o.lights;
  if (v("glow")) o.case = { ...(o.case || {}), glow: v("glow") };
  else if (o.case) { delete o.case.glow; if (!Object.keys(o.case).length) delete o.case; }
  const lg = { ...(o.legend || {}) };
  for (const [k, name] of [["size", "lsize"], ["position", "lpos"]]) if (v(name)) lg[k] = v(name); else delete lg[k];
  if (ctl("shifted").checked) lg.shifted = true; else delete lg.shifted;
  if (Object.keys(lg).length) o.legend = lg; else delete o.legend;
  return o;
}

export function drawKeyboards(msgs, r, say) {
  const list = $("desk-kb-list"), form = $("desk-kb-form"), def = $("desk-kb-def"), save = $("desk-kb-save"), clear = $("desk-kb-clear"), line = $("desk-kb-line");
  let editingId = "";
  const rows = Array.isArray(r && r.keyboards) ? r.keyboards : [];
  line.textContent = rows.length ? `${rows.length} ${rows.length === 1 ? "keyboard" : "keyboards"}, ${rows.filter((k) => k.active).length} on sale.` : "No partner keyboards yet.";
  list.textContent = "";
  for (const k of rows) {
    const d = k.definition || {};
    const li = document.createElement("li");
    li.className = "desk-kb-row";
    const words = document.createElement("span");
    words.className = "desk-kb-row__words";
    words.textContent = `${d.name || d.id} (${d.id}), ${(d.maker && d.maker.name) || "no maker"}, ${GRADES[d.grade] || d.grade}, ${k.active ? "on sale" : "retired"}`;
    const edit = document.createElement("button");
    edit.type = "button"; edit.className = "btn"; edit.textContent = "Edit";
    edit.addEventListener("click", () => { editingId = d.id; def.value = JSON.stringify(d, null, 2); readControls(d); save.textContent = "Save keyboard"; clear.hidden = false; def.focus(); });
    const flip = document.createElement("button");
    flip.type = "button"; flip.className = "btn"; flip.textContent = k.active ? "Retire" : "Put on sale again";
    flip.addEventListener("click", async () => {
      try { await msgs.deskKeyboardActive(d.id, !k.active); say(k.active ? "Retired. Everyone who has it keeps it." : "On sale again."); drawKeyboards(msgs, await msgs.deskKeyboards(), say); }
      catch (e) { say(e.message || "That did not go through. Try again."); }
    });
    li.append(words, edit, flip);
    list.append(li);
  }
  const reset = () => { editingId = ""; def.value = ""; readControls({}); save.textContent = "Add keyboard"; clear.hidden = true; };
  clear.onclick = reset;
  /* A control writes into the definition; the definition read again sets the controls. */
  fillControls();
  const fromBox = () => { try { readControls(JSON.parse(def.value)); } catch { readControls({}); } };
  def.oninput = fromBox;
  for (const el of document.querySelectorAll("[data-kb-ctl]")) {
    el.onchange = () => {
      let o;
      try { o = JSON.parse(def.value); } catch { say("That is not valid JSON. Check the commas and quotes, then choose again."); fromBox(); return; }
      def.value = JSON.stringify(writeControls(o), null, 2);
      readControls(o);
    };
  }
  fromBox();
  form.onsubmit = async (e) => {
    e.preventDefault();
    let parsed;
    try { parsed = JSON.parse(def.value); } catch { say("That is not valid JSON. Check the commas and quotes."); def.focus(); return; }
    if (parsed && typeof parsed === "object") parsed = writeControls(parsed);
    try {
      if (editingId) await msgs.deskKeyboardEdit(editingId, parsed); else await msgs.deskKeyboardAdd(parsed);
      say(editingId ? "Saved." : "Added.");
      reset();
      drawKeyboards(msgs, await msgs.deskKeyboards(), say);
    } catch (err) { say(err.message || "That did not go through. Try again."); def.focus(); }
  };
}
