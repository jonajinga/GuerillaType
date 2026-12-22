/* The Settings and Sound windows of your picture's menu (release 200;
   partials/nav/picture-menu.njk). Loaded the first time one opens.

   Each is a small modal <dialog> over the menu: beside it from 768 px,
   a sheet below. Escape or Close shuts the window alone, with focus back
   on the button that opened it; the menu stays open under it.

   One source of truth for each control. A control here changes the same
   setting, in the same field, by the same writer as Settings: the
   command line's (command-line.js, changeSetting), which saves through
   util/pref-write.js and then tells the page ("gt:settings-changed"),
   so a test on screen follows at once. What each list offers, and the
   names of its choices, are the Settings page's own, read from the file
   built from it (/data/commands.json), the list the command line reads.

   Settings: Theme (Light and Dark switch sides as the light and dark
   button does, main.js toggleTheme; System is Follow my system,
   theme-auto.js), Keyboard layout, Word list, Typing font, Live speed,
   and All settings, which opens Settings over the page.
   Sound: every sound on or off (the Sound switch, util/sound-switch.js,
   which nav.js works), Key sound and its volume, the background sound,
   its volume, and Play or Pause for it (bg-sound-ui.js). */

import { getActive } from "./profiles.js";
import { changeSetting, readSetting } from "./command-line.js";
import { writePreference, applyPreference } from "./util/pref-write.js";
import { listOption } from "./word-mixes.js";
import { modeNow } from "./util/theme-pair.js";
import { keepTabInside } from "./picture-menu.js";

const doc = document;

/* The windows' own controls, styled here rather than in global.css,
   which every page loads (its size is held by check-theme-grid): the
   rows, the pop-ups, the switches and the sliders. The windows' frames
   are in navigation.css. Put on the page once, before a window first
   opens. */
const CSS = `.picture-menu[data-view] .pm__inner > :not(.pm__top){display:none}.picture-menu > .pm-window{position:static;width:auto;max-width:none;max-height:none;margin:0;padding:0 var(--space-3) var(--space-4);border:0;border-radius:0;background:transparent;box-shadow:none;color:inherit;overflow:visible}.picture-menu > .pm-window .pm-window__top{flex-direction:row-reverse;justify-content:flex-end;gap:var(--space-1);min-height:44px}.pm-window .sheet__close .icon:first-child,.picture-menu > .pm-window .sheet__close .icon:last-child{display:none}.picture-menu > .pm-window .sheet__close .icon:first-child{display:block}@media (prefers-reduced-motion:no-preference){.picture-menu > .pm-window[open]{animation:pm-view-in var(--t-enter) var(--ease)}}@keyframes pm-view-in{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}.pm-set{margin:0 0 var(--space-3)}.pm-set__label{margin:0 0 var(--space-1);padding-left:var(--space-1);font-family:var(--font-sans);font-size:.8125rem;font-weight:var(--fw-semibold);color:var(--fg-2)}.pm-seg{background:var(--bg-2)}.pm-lines{border-radius:var(--radius);background:var(--bg-0)}.pm-line{display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);min-width:0;min-height:44px;padding:0 var(--space-3);color:var(--fg-0);font-family:var(--font-sans);font-size:.9375rem;text-decoration:none;white-space:nowrap;}.pm-line[hidden]{display:none}.pm-lines > .pm-line + .pm-line{border-top:1px solid var(--rule-soft)}.pm-line__label{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}.pm-line--link{border-radius:var(--radius);font-weight:var(--fw-medium)}.pm-line--link:hover{background:var(--bg-2)}.pm-line--link .icon{flex:none;width:16px;height:16px;color:var(--fg-2)}.pm-pop{position:relative;display:inline-flex;align-items:center;flex:0 1 auto;min-width:0;max-width:60%}.pm-pop__select{appearance:none;-webkit-appearance:none;min-width:0;max-width:100%;min-height:44px;margin:0;padding:0 1.5rem 0 .25rem;border:0;background:transparent;color:var(--fg-1);cursor:pointer;font-family:var(--font-sans);font-size:.9375rem;text-align:right;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;}.pm-pop__select:focus-visible{outline:2px solid var(--ring,var(--focus));outline-offset:-2px;border-radius:var(--radius-sm)}.pm-pop .icon{position:absolute;right:0;width:16px;height:16px;color:var(--fg-2);pointer-events:none}.pm-switch{display:inline-flex;align-items:center;justify-content:flex-end;min-width:44px;min-height:44px;padding:0;border:0;background:transparent;cursor:pointer}.pm-range{flex:0 1 55%;min-width:6rem;min-height:44px;accent-color:var(--fg-0)}.pm-bg-play{flex:none}@media (max-width:767.98px){.pm-lines{background:var(--bg-1)}.pm-line{min-height:var(--tap-row)}}.pm-window{--from:translateY(calc(-1 * var(--move-far)));position:fixed;inset:var(--pm-top, 64px) var(--pmw-right, 16px) auto auto;width:21rem;max-width:calc(100vw - 16px);max-height:calc(100dvh - var(--pm-top, 64px) - 12px);margin:0;padding:var(--space-3);border:0;border-radius:calc(var(--radius) * 1.5);background:var(--bg-1);color:var(--fg-0);box-shadow:var(--shadow-2);overflow-y:auto;overscroll-behavior:contain;}.pm-window::backdrop{background:transparent;backdrop-filter:none}.pm-window__top{display:flex;align-items:center;justify-content:space-between;gap:var(--space-2);margin-bottom:var(--space-2)}.pm-window__title{margin:0;padding-left:var(--space-1);font-family:var(--font-sans);font-size:1.0625rem;font-weight:var(--fw-semibold)}@media (max-width:767.98px){.pm-window{--from:translateY(100%);--from-o:1;--from-ease:var(--ease);inset:auto 0 0 0;width:100%;max-width:none;max-height:88vh;max-height:88svh;border-radius:calc(var(--radius) * 2) calc(var(--radius) * 2) 0 0;background:var(--bg-0);padding:var(--space-3) max(var(--space-3), env(safe-area-inset-right)) calc(var(--space-4) + env(safe-area-inset-bottom)) max(var(--space-3), env(safe-area-inset-left))}.pm-window::backdrop{background:rgba(0,0,0,.35)}}@media (forced-colors:active){.pm-window{border:1px solid CanvasText}}`;
if (!doc.getElementById("pm-window-css")) {
  const st = doc.createElement("style");
  st.id = "pm-window-css";
  st.textContent = CSS;
  doc.head.appendChild(st);
}
let rowsById = null;
const rows = () => rowsById || (rowsById = fetch("/data/commands.json")
  .then((r) => (r.ok ? r.json() : null))
  .then((d) => new Map(((d && d.rows) || []).map((r) => [r.id, r])))
  .catch(() => { rowsById = null; return new Map(); }));

const prefs = () => ((getActive() || {}).preferences) || {};

/* The short name of a choice, as Quick settings and the command line
   show it: "JetBrains Mono: default (Cyrillic, Greek)" is JetBrains Mono. */
const shortOf = (label) => {
  const s = String(label);
  const i = s.lastIndexOf(": ");
  return (i > 0 ? s.slice(0, i) : s).replace(/\s*\(default\)$/, "").trim();
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function fillSelect(sel, row) {
  if (!row || sel.dataset.filled) return;
  let html = "";
  let group = null;
  for (const o of row.options || []) {
    if ((o.group || null) !== group) {
      if (group) html += "</optgroup>";
      group = o.group || null;
      if (group) html += `<optgroup label="${esc(group)}">`;
    }
    html += `<option value="${esc(o.value)}">${esc(shortOf(o.label))}</option>`;
  }
  if (group) html += "</optgroup>";
  sel.innerHTML = html;
  sel.dataset.filled = "1";
}

/* Theme: System while Follow my system is on, otherwise the side on
   screen. */
const themeNow = () => (prefs().themeFollowSystem ? "system" : modeNow());

async function paint(win) {
  const map = await rows();
  for (const sel of win.querySelectorAll("[data-pm-select]")) {
    const row = map.get(sel.dataset.pmSelect);
    fillSelect(sel, row);
    sel.disabled = !row;
    if (row) {
      const v = readSetting(row);
      if (row.id === "set-language") listOption(sel, v);
      if (v != null && sel.value !== String(v)) sel.value = String(v);
    }
  }
  for (const sw of win.querySelectorAll("[data-pm-switch]")) {
    const row = map.get(sw.dataset.pmSwitch);
    sw.setAttribute("aria-checked", row && readSetting(row) ? "true" : "false");
  }
  const t = themeNow();
  for (const b of win.querySelectorAll("[data-pm-theme]")) b.setAttribute("aria-pressed", b.dataset.pmTheme === t ? "true" : "false");
  const p = prefs();
  for (const r of win.querySelectorAll("[data-pm-range]")) {
    const key = r.dataset.pmRange;
    const dflt = key === "bgVolume" ? 0.3 : 0.5;
    const v = Math.round((typeof p[key] === "number" ? p[key] : dflt) * 100);
    if (doc.activeElement !== r) r.value = String(v);
    r.setAttribute("aria-valuetext", `${r.value}%`);
  }
  paintBg(win);
}

/* The background sound's Play, shown while one is chosen. */
let bg = null;
let bgWatched = false;
function paintBg(win) {
  const row = win.querySelector("[data-pm-bg-row]");
  if (!row) return;
  const on = (prefs().bgSound || "off") !== "off";
  row.hidden = !on;
  if (!on) return;
  const go = (m) => {
    const s = m.bgStatus();
    const btn = row.querySelector("[data-pm-bg-play]");
    btn.textContent = s.playing ? "Pause" : "Play";
    btn.setAttribute("aria-pressed", s.playing ? "true" : "false");
    const sel = win.querySelector('[data-pm-select="pref-bgSound"]');
    const label = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : "";
    row.querySelector("[data-pm-bg-now]").textContent = label;
  };
  (bg || (bg = import("./bg-sound-ui.js"))).then((m) => {
    if (!bgWatched && m.watchBg) { bgWatched = true; m.watchBg(() => { for (const w of doc.querySelectorAll(".pm-window[open]")) paintBg(w); }); }
    go(m);
  }).catch(() => {});
}

function wire(win) {
  if (win.dataset.wired) return;
  win.dataset.wired = "1";
  keepTabInside(win);
  const repaint = () => paint(win);
  win.addEventListener("change", async (e) => {
    const sel = e.target.closest("[data-pm-select]");
    if (sel) {
      const row = (await rows()).get(sel.dataset.pmSelect);
      if (row) await changeSetting(row, sel.value);
      repaint();
      return;
    }
    const r = e.target.closest("[data-pm-range]");
    if (r) {
      const key = r.dataset.pmRange;
      writePreference(key, Math.max(0, Math.min(100, parseInt(r.value, 10) || 0)) / 100);
      applyPreference(key);
      window.dispatchEvent(new CustomEvent("gt:settings-changed", { detail: { key } }));
    }
  });
  win.addEventListener("input", (e) => {
    const r = e.target.closest("[data-pm-range]");
    if (!r) return;
    const key = r.dataset.pmRange;
    writePreference(key, Math.max(0, Math.min(100, parseInt(r.value, 10) || 0)) / 100, { quiet: true });
    applyPreference(key);
    r.setAttribute("aria-valuetext", `${r.value}%`);
  });
  win.addEventListener("click", async (e) => {
    if (e.target === win || e.target.closest("[data-pm-window-close]")) { win.close(); return; }
    const sw = e.target.closest("[data-pm-switch]");
    if (sw) {
      const row = (await rows()).get(sw.dataset.pmSwitch);
      if (row) await changeSetting(row, sw.getAttribute("aria-checked") !== "true");
      repaint();
      return;
    }
    const t = e.target.closest("[data-pm-theme]");
    if (t) { await chooseTheme(t.dataset.pmTheme); repaint(); return; }
    const play = e.target.closest("[data-pm-bg-play]");
    if (play) {
      const m = await (bg || (bg = import("./bg-sound-ui.js")));
      await m.toggleBg();
      paintBg(win);
      return;
    }
    const a = e.target.closest("a[href]");
    if (a && !a.target && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      /* All settings opens Settings over the page; the window and the
         menu close first, and your picture is the way back. */
      const pic = doc.getElementById("section-button-you");
      win.close();
      if (window.closePictureMenu) window.closePictureMenu();
      if (window.gtOpenPanel && window.gtOpenPanel(a.href, pic)) e.preventDefault();
    }
  });
  win.addEventListener("close", () => {
    leavePlace(win);
    const opener = doc.querySelector(`[data-pm-window="${win.dataset.pmWindowOf}"]`);
    if (opener) {
      opener.setAttribute("aria-expanded", "false");
      if (opener.getClientRects().length) opener.focus({ preventScroll: true });
    }
  });
  for (const ev of ["gt:profiles-saved", "gt:purse"]) window.addEventListener(ev, () => { if (win.open) repaint(); });
}

/* Light and Dark: Follow my system goes off, and the side is switched
   as the light and dark button switches it, each side keeping its own
   theme. System: Follow my system goes on, and the side follows. */
async function chooseTheme(want) {
  const map = await rows();
  const follow = map.get("pref-themeFollowSystem") || { id: "pref-themeFollowSystem", name: "Follow my system", kind: "switch", dflt: false };
  if (want === "system") { await changeSetting(follow, true); return; }
  if (prefs().themeFollowSystem) await changeSetting(follow, false);
  if (modeNow() !== want && window.toggleTheme) await window.toggleTheme();
}

/* On a phone a window opens in the sheet's own place (release 370;
   plans/menu-overhaul.md): no sheet over a sheet (plans/quiet.md,
   standard 6). The window moves inside your picture's menu and opens
   there, not as a second modal dialog; the menu's rows give way to it
   (picture-menu[data-view], below), its Close is the way back, and
   Escape goes back too (picture-menu.js). From 768 px it stays a small
   window of its own beside the menu. */
const phone = window.matchMedia ? window.matchMedia("(max-width: 767.98px)") : { matches: false, addEventListener() {} };
const WAS = new WeakMap();
function leavePlace(win) {
  const menu = doc.getElementById("picture-menu");
  if (menu && menu.dataset.view === win.dataset.pmWindowOf) { delete menu.dataset.view; menu.style.minHeight = ""; }
  const x = win.querySelector("[data-pm-window-close]");
  if (x && WAS.has(x)) { x.setAttribute("aria-label", WAS.get(x)); WAS.delete(x); }
}
phone.addEventListener("change", () => { for (const w of doc.querySelectorAll(".pm-window[open]")) w.close(); });

export function openWindow(kind, opener) {
  const win = doc.getElementById(`pm-${kind}`);
  if (!win) return;
  wire(win);
  const menu = doc.getElementById("picture-menu");
  if (!win.open) {
    if (phone.matches && menu && menu.open) {
      /* The sheet keeps the height it has: a window shorter than the menu
         dropped its top edge by some 180 px in one frame. */
      if (!menu.dataset.view) menu.style.minHeight = `${menu.offsetHeight}px`;
      if (win.parentNode !== menu) menu.append(win);
      menu.dataset.view = kind;
      const x = win.querySelector("[data-pm-window-close]");
      if (x && !WAS.has(x)) { WAS.set(x, x.getAttribute("aria-label")); x.setAttribute("aria-label", "Back to the menu"); }
      win.show();
      menu.scrollTop = 0;
      if (x) x.focus({ preventScroll: true });
    } else {
      if (menu && win.parentNode === menu) menu.after(win);
      win.showModal();
    }
  }
  if (opener) opener.setAttribute("aria-expanded", "true");
  paint(win);
}
