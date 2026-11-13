/* The header's sound and theme panels (TODO.md, section 0b; release 21,
   13 November 2026; the owner chose a speaker button of its own in the
   header).

   From 768 px the speaker and the sun or moon in the header each open a
   small panel under them; on a phone, Sound and Theme in the menu open
   the same panel as a sheet. nav.js loads this file at the first press.

   SOUND: the key sound (off or a set) and its volume, the error sound,
   and the background sound with Play or Pause and its own volume, then a
   link to all of Sound in Settings.
   THEME: Light or Dark, and Follow my system; the theme for each side, with
   favorites and recent themes first; a search of every theme; Random
   theme after each run; then a link to all of Look in Settings.

   Every control is a plain form control (a radio, a list, a slider, a
   button, a search field), so it works from the keyboard and reads to a
   screen reader as itself. Each choice saves the very preference
   Settings saves, through the same code (util/pref-write.js,
   util/theme-choose.js), so Settings and Quick settings show it next
   time they open. Esc closes a panel and puts focus back on its button;
   so does a click outside it. Quick settings, in the test's More menu,
   keeps its short lists of the same choices: it is where they are while
   typing, and on a phone. */

import { getActive } from "./profiles.js";
import { writePreference, applyPreference } from "./util/pref-write.js";
import { SOUND_THEMES, ERROR_SOUNDS, playKey, previewError } from "./engine/sounds.js";
import { BG_SOUNDS, bgName, bgPrefsOf } from "./engine/bg-catalog.js";
import { playBg, pauseBg, bgStatus, applyBgPrefs } from "./bg-sound-ui.js";
import { chooseTheme, recentThemes } from "./util/theme-choose.js";
import { readPair, rememberSide, modeNow } from "./util/theme-pair.js";
import { favoriteThemes } from "./theme-auto.js";
import { isCustomThemeChoice } from "./util/custom-theme.js";
import { toast, htmlEscape } from "./util/dom.js";
import { icon } from "./util/icons.js";
/* The words of the settings these panels hold, from the one file that
   has them (util/settings-copy.js), in the words it keeps for the
   header where they differ from the Settings page. This file is loaded
   at the first press, so that one comes with it and not with the page. */
import { controls as COPY, labelOf, titleOf } from "./util/settings-copy.js";
const named = (id) => labelOf(id, "header");

/* The panels' styles, put in the page at the first press (they used to
   be in global.css, which has a budget of 40 KB compressed). */
const PANEL_CSS = `.header-pop .hpanel{position:absolute;top:calc(100% + 6px);right:0;z-index:60;width:min(20rem,calc(100vw - 2rem))}.hpanel{background:var(--bg-0);color:var(--fg-0);border:1px solid var(--rule);border-radius:var(--radius);box-shadow:0 8px 24px rgb(0 0 0 / .14);padding:var(--space-3) var(--space-4);display:grid;gap:var(--space-2);max-height:calc(100vh - 6rem);overflow-y:auto;font-size:var(--fs-300)}.hpanel__title{font-size:var(--fs-400);margin:0}.hpanel__field{display:grid;gap:.25rem}.hpanel__field label{display:flex;justify-content:space-between;gap:.5rem;color:var(--fg-1)}.hpanel__field select,.hpanel__field input[type=search]{width:100%;min-height:2.5rem}.hpanel__field input[type=range]{width:100%}.hpanel__set{border:0;margin:0;padding:0}.hpanel__set legend{color:var(--fg-1);padding:0;margin-bottom:.25rem}.hpanel__radios{display:flex;flex-wrap:wrap;gap:.25rem 1rem}.hpanel__radio{display:inline-flex;align-items:center;gap:.35rem;min-height:2.25rem}.hpanel__row{display:flex;gap:.5rem}.hpanel__row .btn .icon{width:1em;height:1em}.hpanel__count{margin:0;min-height:1.4em;font-size:var(--fs-200);color:var(--fg-2);max-width:none}.hpanel__found{list-style:none;margin:0;padding:0;display:grid;gap:2px}.hpanel__hit{display:flex;justify-content:space-between;width:100%;padding:.4rem .5rem;border:0;border-radius:var(--radius);background:transparent;color:var(--fg-0);text-align:left;cursor:pointer;min-height:2.25rem}.hpanel__hit:hover,.hpanel__hit:focus-visible{background:var(--bg-2)}.hpanel__kind{color:var(--fg-2);font-size:var(--fs-200)}.hpanel__more{color:var(--fg-0);text-underline-offset:3px;margin-top:.25rem}.hpanel-sheet{border:0;padding:0;margin:auto auto 0;width:100%;max-width:32rem;background:transparent}.hpanel-sheet::backdrop{background:rgb(0 0 0 / .35)}.hpanel-sheet .hpanel{border-radius:var(--radius) var(--radius) 0 0;max-height:80vh;box-shadow:none}.hpanel-sheet__close{display:block;width:100%;border-radius:0;min-height:44px}`;
function addStyles() {
  if (document.getElementById("hpanel-css")) return;
  const st = document.createElement("style");
  st.id = "hpanel-css";
  st.textContent = PANEL_CSS;
  document.head.appendChild(st);
}
const esc = htmlEscape;
const prefs = () => ((getActive() || {}).preferences) || {};
const NOT_SAVED = "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.";

function save(key, value) {
  if (!writePreference(key, value)) { toast(NOT_SAVED, "bad"); return Promise.resolve(false); }
  return Promise.resolve(applyPreference(key)).then(() => true);
}
const options = (rows, now, name = (r) => r.name) => rows.map((r) => `<option value="${esc(r.id)}"${r.id === now ? " selected" : ""}>${esc(name(r))}</option>`).join("");
const pct = (v) => `${Math.round(v * 100)}%`;

/* ── Sound ───────────────────────────────────────────────────────── */
function soundHtml() {
  const p = prefs();
  const key = SOUND_THEMES.some((t) => t.id === p.soundTheme) ? p.soundTheme : "off";
  const vol = typeof p.soundVolume === "number" ? p.soundVolume : 0.5;
  const err = ERROR_SOUNDS.some((t) => t.id === p.errorSound) ? p.errorSound : "thud";
  const bg = bgPrefsOf(p);
  const playing = bgStatus().playing;
  const twin = (r) => (SOUND_THEMES.some((t) => t !== r && t.name === r.name) && r.kind === "recorded" ? `${r.name}, recorded` : r.name);
  return `
    <h2 class="hpanel__title" id="hpanel-sound-title">${titleOf("sound")}</h2>
    <div class="hpanel__field"><label for="hp-key">${named("pref-soundTheme")}</label><select id="hp-key" data-hp="soundTheme">${options(SOUND_THEMES, key, twin)}</select></div>
    <div class="hpanel__field"><label for="hp-vol">${named("pref-soundVolume")} <output for="hp-vol" data-hp-out="hp-vol">${pct(vol)}</output></label><input type="range" id="hp-vol" min="0" max="1" step="0.05" value="${vol}" data-hp="soundVolume"${key === "off" ? " disabled" : ""}></div>
    <div class="hpanel__field"><label for="hp-err">${named("pref-errorSound")}</label><select id="hp-err" data-hp="errorSound">${options(ERROR_SOUNDS, err)}</select></div>
    <div class="hpanel__field"><label for="hp-bg">${named("pref-bgSound")}</label><select id="hp-bg" data-hp="bgSound">${options(BG_SOUNDS, bg.sound, bgName)}</select></div>
    <div class="hpanel__row">
      <button type="button" class="btn btn--small" data-hp-act="bg-toggle"${bg.sound === "off" ? " disabled" : ""}>${icon(playing ? "pause" : "play")}<span>${playing ? "Pause" : "Play"}</span></button>
    </div>
    <div class="hpanel__field"><label for="hp-bgvol">${named("pref-bgVolume")} <output for="hp-bgvol" data-hp-out="hp-bgvol">${pct(bg.volume)}</output></label><input type="range" id="hp-bgvol" min="0" max="1" step="0.05" value="${bg.volume}" data-hp="bgVolume"${bg.sound === "off" ? " disabled" : ""}></div>
    <a class="hpanel__more" href="/settings/#sound">All sound settings</a>`;
}
function wireSound(root, redraw) {
  root.addEventListener("change", (e) => {
    const el = e.target.closest("[data-hp]");
    if (!el) return;
    const k = el.dataset.hp;
    if (k === "soundTheme") save(k, el.value).then((ok) => { if (ok) playKey(); redraw(); });
    else if (k === "errorSound") save(k, el.value).then((ok) => { if (ok && el.value !== "off") previewError(el.value); });
    else if (k === "soundVolume") save(k, Number(el.value)).then((ok) => { if (ok) playKey(); });
    else if (k === "bgVolume") save(k, Number(el.value));
    else if (k === "bgSound") {
      if (!writePreference("bgSound", el.value)) { toast(NOT_SAVED, "bad"); redraw(); return; }
      /* A pick is a press, so the browser lets it start; Off stops it. */
      Promise.resolve(applyBgPrefs("bgSound", { play: el.value !== "off" })).then(redraw, redraw);
    }
  });
  root.addEventListener("input", (e) => {
    const el = e.target;
    if (el.type !== "range") return;
    const out = root.querySelector(`[data-hp-out="${el.id}"]`);
    if (out) out.textContent = pct(Number(el.value));
  });
  root.addEventListener("click", (e) => {
    if (!e.target.closest('[data-hp-act="bg-toggle"]')) return;
    const p = bgStatus().playing ? pauseBg() : playBg();
    Promise.resolve(p).then(redraw, redraw);
  });
}

/* ── Theme ───────────────────────────────────────────────────────── */
let themeRows = null;
function loadThemes() {
  if (themeRows) return Promise.resolve(themeRows);
  return fetch("/data/themes.json").then((r) => (r.ok ? r.json() : [])).then((rows) => {
    themeRows = (Array.isArray(rows) ? rows : []).filter((t) => t && t.id && t.name && (t.mode === "light" || t.mode === "dark"));
    return themeRows;
  }).catch(() => []);
}
const nameOf = (id) => (themeRows && (themeRows.find((t) => t.id === id) || {}).name) || id;
function sideNow(side) {
  if (modeNow() === side) {
    const p = prefs();
    if (isCustomThemeChoice(p)) return null;
    return document.documentElement.getAttribute("data-theme") || side;
  }
  const kept = readPair()[side];
  return kept && typeof kept.theme === "string" ? kept.theme : side;
}
function sideSelect(side) {
  const rows = (themeRows || []).filter((t) => t.mode === side);
  const ids = new Set(rows.map((t) => t.id));
  const now = sideNow(side);
  const favs = favoriteThemes(prefs()).filter((id) => ids.has(id));
  const recent = recentThemes().filter((id) => ids.has(id) && !favs.includes(id)).slice(0, 6);
  const opt = (id) => `<option value="${esc(id)}"${id === now ? " selected" : ""}>${esc(nameOf(id))}</option>`;
  const built = now === null ? `<option value="" selected>The theme you built</option>` : "";
  return `${built}${favs.length ? `<optgroup label="Favorites">${favs.map(opt).join("")}</optgroup>` : ""}${recent.length ? `<optgroup label="Recent">${recent.map(opt).join("")}</optgroup>` : ""}<optgroup label="All ${side} themes">${rows.map((t) => opt(t.id)).join("")}</optgroup>`;
}
function themeHtml() {
  const p = prefs();
  const follow = p.themeFollowSystem === true;
  const mode = modeNow();
  const show = mode;
  const rnd = ["off", "any", "light", "dark", "favorites"].includes(p.randomTheme) ? p.randomTheme : "off";
  const radio = (v, label) => `<label class="hpanel__radio"><input type="radio" name="hp-show" value="${v}"${show === v ? " checked" : ""}> ${label}</label>`;
  return `
    <h2 class="hpanel__title" id="hpanel-theme-title">${titleOf("theme")}</h2>
    <fieldset class="hpanel__set"><legend>Show</legend><div class="hpanel__radios">${radio("light", "Light")}${radio("dark", "Dark")}</div></fieldset>
    <label class="hpanel__radio"><input type="checkbox" id="hp-follow"${follow ? " checked" : ""}> ${named("pref-themeFollowSystem")}</label>
    <div class="hpanel__field"><label for="hp-light">Light theme</label><select id="hp-light" data-hp-side="light">${sideSelect("light")}</select></div>
    <div class="hpanel__field"><label for="hp-dark">Dark theme</label><select id="hp-dark" data-hp-side="dark">${sideSelect("dark")}</select></div>
    <div class="hpanel__field"><label for="hp-find">Find a theme</label><input type="search" id="hp-find" autocomplete="off" spellcheck="false" aria-describedby="hp-find-count" placeholder="Name of a theme"><p class="hpanel__count" id="hp-find-count" aria-live="polite"></p><ul class="hpanel__found" data-hp-found></ul></div>
    <div class="hpanel__field"><label for="hp-rnd">${named("pref-randomTheme")}</label><select id="hp-rnd" data-hp="randomTheme">${options(COPY["pref-randomTheme"].choices.map((c) => ({ id: c.value, name: c.label })), rnd)}</select></div>
    <a class="hpanel__more" href="/settings/#theme">All look settings</a>`;
}
/* Put a theme on its side: on screen when that side shows, else kept
   for the light and dark switch to come back to. */
function setSide(side, id) {
  if (!id) return Promise.resolve();
  if (modeNow() === side) {
    return chooseTheme(id).then((how) => { if (how === "failed") toast("This theme could not be loaded. Check your connection, then choose it again.", "bad"); });
  }
  rememberSide(side, id, null);
  return Promise.resolve();
}
function wireTheme(root, redraw) {
  root.addEventListener("change", (e) => {
    const el = e.target;
    /* Light or Dark switches sides as the old button did, each side
       keeping its theme; with Follow my system on, a side chosen by hand
       holds until the system changes again (theme-auto.js). */
    if (el.name === "hp-show") {
      const v = el.value;
      const go = modeNow() !== v && window.toggleTheme ? Promise.resolve(window.toggleTheme()) : Promise.resolve();
      go.then(() => setTimeout(redraw, 60));
      return;
    }
    if (el.id === "hp-follow") {
      save("themeFollowSystem", el.checked).then(() => { if (el.checked) window.dispatchEvent(new Event("gt:theme-follow")); setTimeout(redraw, 60); });
      return;
    }
    if (el.dataset.hpSide) { setSide(el.dataset.hpSide, el.value).then(() => setTimeout(redraw, 60)); return; }
    if (el.dataset.hp === "randomTheme") save("randomTheme", el.value);
  });
  root.addEventListener("input", (e) => {
    if (e.target.id !== "hp-find") return;
    const q = e.target.value.trim().toLowerCase();
    const list = root.querySelector("[data-hp-found]");
    const count = root.querySelector("#hp-find-count");
    if (!q) { list.innerHTML = ""; count.textContent = ""; return; }
    const hits = (themeRows || []).filter((t) => t.name.toLowerCase().includes(q));
    list.innerHTML = hits.slice(0, 8).map((t) => `<li><button type="button" class="hpanel__hit" data-hp-pick="${esc(t.id)}" data-hp-mode="${t.mode}">${esc(t.name)}<span class="hpanel__kind">${t.mode}</span></button></li>`).join("");
    count.textContent = hits.length ? (hits.length > 8 ? `${hits.length} themes; the first 8 are shown.` : `${hits.length} ${hits.length === 1 ? "theme" : "themes"}.`) : "No theme by that name.";
  });
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-hp-pick]");
    if (!b) return;
    const side = b.dataset.hpMode;
    /* A theme found is put on screen: its side shows, so the switch
       comes along when it is the other kind. */
    const go = modeNow() === side ? Promise.resolve() : Promise.resolve(window.toggleTheme && window.toggleTheme());
    go.then(() => chooseTheme(b.dataset.hpPick)).then(() => setTimeout(() => { redraw(); const f = root.querySelector("#hp-find"); if (f) f.focus(); }, 60));
  });
}

/* ── The panels ──────────────────────────────────────────────────── */
const KINDS = {
  sound: { html: soundHtml, wire: wireSound, ready: () => Promise.resolve() },
  theme: { html: themeHtml, wire: wireTheme, ready: loadThemes },
};
let openOne = null;

function draw(kind, box) {
  const focusId = box.contains(document.activeElement) ? document.activeElement.id : null;
  /* A search being typed survives the redraw a choice makes. */
  const find = box.querySelector("#hp-find");
  const q = find ? find.value : "";
  box.innerHTML = KINDS[kind].html();
  if (q) { const f = box.querySelector("#hp-find"); if (f) { f.value = q; f.dispatchEvent(new Event("input", { bubbles: true })); } }
  if (focusId) { const f = box.querySelector(`#${CSS.escape(focusId)}`); if (f) f.focus(); }
}

function close(restore = true) {
  if (!openOne) return;
  const { button, box, sheet } = openOne;
  openOne = null;
  if (sheet) { try { sheet.close(); } catch {} }
  else { box.hidden = true; button.setAttribute("aria-expanded", "false"); }
  document.removeEventListener("pointerdown", outside, true);
  document.removeEventListener("keydown", onKey, true);
  if (restore && button && button.isConnected) button.focus();
}
function outside(e) {
  if (!openOne) return;
  if (openOne.box.contains(e.target) || (openOne.button && openOne.button.contains(e.target))) return;
  close(false);
}
function onKey(e) {
  if (e.key === "Escape" && openOne) { e.preventDefault(); e.stopPropagation(); close(true); }
}

/* Open (or close) a kind's panel under its header button, or, with
   `sheet`, in the phone's sheet. */
export function togglePanel(kind, button, { sheet = false } = {}) {
  if (!KINDS[kind]) return;
  addStyles();
  if (openOne && openOne.kind === kind && !sheet) { close(true); return; }
  close(false);
  let box, dlg = null;
  if (sheet) {
    dlg = document.getElementById("hpanel-sheet");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "hpanel-sheet";
      dlg.className = "hpanel-sheet";
      dlg.innerHTML = `<div class="hpanel hpanel--sheet" role="document"></div><button type="button" class="hpanel-sheet__close btn btn--small">Close</button>`;
      document.body.appendChild(dlg);
      dlg.querySelector(".hpanel-sheet__close").addEventListener("click", () => close(true));
      dlg.addEventListener("close", () => { if (openOne && openOne.sheet === dlg) { openOne = null; } });
    }
    box = dlg.querySelector(".hpanel");
    box.replaceWith(box = box.cloneNode(false));
    dlg.setAttribute("aria-labelledby", `hpanel-${kind}-title`);
  } else {
    box = document.getElementById(`header-${kind}-panel`);
    if (!box) return;
    /* A fresh box each time, so no listener is wired twice. */
    const fresh = box.cloneNode(false);
    box.replaceWith(fresh);
    box = fresh;
  }
  openOne = { kind, button, box, sheet: dlg };
  const redraw = () => { if (openOne && openOne.box === box) draw(kind, box); };
  KINDS[kind].wire(box, redraw);
  KINDS[kind].ready().then(() => {
    if (!openOne || openOne.box !== box) return;
    draw(kind, box);
    if (dlg) dlg.showModal();
    else { box.hidden = false; button.setAttribute("aria-expanded", "true"); }
    const first = box.querySelector("input, select, button");
    if (first) first.focus();
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", onKey, true);
  });
}
