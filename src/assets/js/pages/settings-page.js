/* The behavior of Settings' pages (release 128, plans/menus.md, answer
   3: Settings in short pages; before it the one page of the quiet
   redesign, plans/quiet.md, S1 and S2).

   /settings/ is the list of the groups, with Find a setting above it:
   that page is pages/settings-find.js, which mountSettingsPage() hands
   over to. Each group is a page of its own, /settings/<group>/, and
   this file is that page's: sub-pages one level down, the changed marks
   with their Reset buttons, links to any setting (/settings/look/#<id>),
   the values on the rows that open a picker, the preview, and Show only
   changed, turned on on the list (pages/settings-changed.js keeps it).

   A group's page holds one pane ([data-settings-pane]) of one or more
   categories (.settings-section); a sub-page ([data-settings-sub]) is a
   part of a category shown in its place. What shows is two attributes,
   which pages/settings-list.css reads:

     [data-settings-sub][data-current]   the sub-page that shows
     .settings-pane[data-sub-open]       a sub-page is open

   The address follows: /settings/look/#theme-picker is its theme
   picker, and /settings/look/#<a control> that control, lit for a
   moment. An address of an id on another group's page is sent there
   (the map is /data/settings.json).

   It saves nothing itself. Reset sets a control back to its default and
   fires the same input and change events a person's own change fires,
   so settings-boot.js saves it and previews it exactly as it would any
   change. Nothing here writes to storage, so a visit still stores
   nothing (check-polish-fixes E).

   settings-boot.js calls mountSettingsPage() once every control shows
   the profile's values, and calls refresh() after a preset has changed
   many of them at once.

   The pages also open over any other page, in the Settings dialog
   (panels.js). There the dialog's box scrolls instead of the window
   (util/scroller.js), and the `signal` settings-boot.js passes takes
   every listener on the window and the document off again, and stops
   every timer, when the dialog closes. */

import { reducedMotion } from "../util/motion.js";
import { GLIDE_MS, glideFrames } from "../engine/caret-glide.js";
import { getActive } from "../profiles.js";
import { dailyOn } from "../engine/daily-picture.js";
import { fitCursor } from "../engine/cursor-fit.js";
import { isCustomThemeChoice } from "../util/custom-theme.js";
import { readableAccent } from "../util/text-look.js";
import { cursorLook, applyCursorLook, CARET_SPEED } from "../util/cursor-look.js";
import { showDepotCursor } from "../util/depot-cursor.js";
import { isDepotCursor } from "../util/pref-write.js";
import { WordEffects, wordEffectOf, wordEffectOnOf, MOVING_EFFECTS } from "../engine/word-effects.js";
import { scrollerOf, addressHash } from "../util/scroller.js";
import { speedUnit, inputValue } from "../util/speed-unit.js";
import { DEFAULTS, AUTO, MARKUP } from "../util/settings-meta.js";
import { mountFind, settingAddress } from "./settings-find.js";
import { changedOnly, setChangedOnly, mountSideList } from "./settings-changed.js";


const reduceMotion = () => reducedMotion();
/* Ids that left the page with the redesign, and the id each address
   now leads to (scripts/lib/anchors/settings-ids.json, "aliases", holds
   the same list; check-anchors keeps the two together). A hint's id
   (<control>-hint) leads to its control without being listed. */
const ALIASES = {
  "start-here-title": "start-here",
  "settings-sections-toggle": "start-here",
  "settings-sheet": "start-here",
  "settings-sheet-title": "start-here",
  "theme-grid-hint": "theme-grid",
  "bg-grid-hint": "bg-grid",
  "bg-grid-scroll": "bg-grid-pictures",
  "own-picture-hint": "own-picture",
  "card-parts-hint": "card-parts",
  /* Release 43: the Presets group is one line to You, then Pinned. */
  "preset-slot": "presets",
  "preset-practice": "presets",
  "preset-naming": "presets",
  "preset-save": "presets",
  "preset-list": "presets",
  "preset-status": "presets",
  /* Release 227: Your picture on a new best is gone (the card says the
     words alone); its address leads to the fireworks beside it. */
  "pref-cardMascot": "pref-bestFireworks",
  "pref-cardMascot-name": "pref-bestFireworks",
  /* December 22, 2026: What to train has one switch, Keys is a row of it,
     and Missions a part of Earned. */
  "pref-coachCard": "pref-cardSection-coaching",
  "pref-coachCard-name": "pref-cardSection-coaching",
  "pref-cardSection-keys": "pref-cardSection-coaching",
  "pref-cardSection-keys-name": "pref-cardSection-coaching",
  /* Release 653: Mixed languages, a modifier, gave way to choosing up to
     ten lists in Word list, and its settings' addresses lead there. */
  "pref-modList1": "set-language",
  "pref-modList2": "set-language",
  "pref-modList3": "set-language",
  "pref-modList4": "set-language",
  "pref-mod-mixed": "set-language",
  "pref-mod-mixed-name": "set-language",
  "pref-mod-mixed-hint": "set-language",
};

/* Settings that are not one control. The theme: changed when the theme
   in use is not the site's own Light or Dark (or is one you built);
   Reset presses the Light or Dark card of the same kind in the picker,
   so the picker itself puts it on and saves it, as a person's press
   would. */
const themeNow = () => document.documentElement.getAttribute("data-theme") || "light";
function themeCard(id) { return document.querySelector(`#theme-grid .theme-card[data-theme-id="${CSS.escape(id)}"]`); }
function themeName() {
  try { if (isCustomThemeChoice(getActive().preferences || {})) return "Your own"; } catch {}
  const card = themeCard(themeNow());
  return card ? card.querySelector(".theme-card__name").textContent.trim() : themeNow();
}
const CUSTOM = {
  "settings-theme-row": {
    name: "Theme",
    changed: () => {
      try { if (isCustomThemeChoice(getActive().preferences || {})) return true; } catch {}
      return !["light", "dark"].includes(themeNow());
    },
    reset: () => {
      const card = themeCard(themeNow());
      const side = card && card.dataset.mode === "dark" ? "dark" : "light";
      const target = themeCard(side);
      const pick = target && target.querySelector(".theme-card__pick");
      if (pick) pick.click();
      return document.getElementById("settings-theme-open");
    },
    /* Every theme's name, so a search for one finds the row that opens
       the picker. */
    words: () => [...document.querySelectorAll("#theme-grid .theme-card__name")].map((n) => n.textContent).join(" "),
  },
};

export function mountSettingsPage({ signal } = {}) {
  const shell = document.getElementById("settings-shell");
  if (shell && shell.hasAttribute("data-settings-hub")) return mountFind({ signal });
  const main = document.getElementById("settings-main");
  if (!main || !shell) return { refresh() {}, settle() {}, reveal() {} };
  const scroller = scrollerOf(main);
  const on = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { ...(typeof opts === "boolean" ? { capture: opts } : opts), signal });
  /* Timers that outlive a closed dialog would paint markup that is gone. */
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  if (signal) signal.addEventListener("abort", () => { for (const t of timers) clearTimeout(t); timers.clear(); });
  /* The groups beside the page, on a computer. */
  mountSideList({ signal });
  const announcer = document.getElementById("settings-announce");
  const back = document.getElementById("settings-back");
  const backLabel = document.getElementById("settings-back-label");
  const sections = [...main.querySelectorAll(".settings-section")];
  const pane = main.querySelector("[data-settings-pane]");
  const subs = [...main.querySelectorAll("[data-settings-sub]")];
  const groupTitle = (() => { const h = pane && pane.querySelector(".settings-section h2"); return h ? h.textContent.trim() : "Settings"; })();

  /* ---------------- the settings, one item each ---------------- */

  /* An item is a row, or a box that is one thing (a card of its own
     controls, the preview). */
  const items = [];
  for (const section of sections) {
    const els = [...section.querySelectorAll(".settings__row, .settings-card, #look-preview")]
      .filter((el) => el.matches(".settings-card") || !el.closest(".settings-card"));
    for (const el of els) {
      const group = el.closest(".settings-group, .settings__group") || el;
      const control = CUSTOM[el.id] ? null : [...el.querySelectorAll("input, select, textarea")].find((c) => c.id in DEFAULTS) || null;
      if (el.matches(".settings__row") && el.querySelector(":scope > label.toggle")) el.dataset.kind = "toggle";
      items.push({ el, section, group, control, custom: CUSTOM[el.id] || null, reset: null, changed: false });
    }
  }
  const present = (it) => !(it.el.hidden || it.el.closest("[hidden]:not(details)"));

  function nameOf(it) {
    if (it.custom) return it.custom.name;
    const label = it.el.querySelector(".glist__label, .field > label");
    if (label) {
      /* Without the live value a slider's label carries ("2.2 rem"),
         or the speed unit a speed's label names, which can change while
         the page is open: "Pace cursor speed", not "(cpm)". */
      const c = label.cloneNode(true);
      c.querySelectorAll("output, [data-speed-unit], .visually-hidden").forEach((x) => x.remove());
      return c.textContent.replace(/\s*\(\s*\)/g, "").replace(/\s+/g, " ").trim();
    }
    const named = it.el.querySelector('[id$="-name"]');
    if (named) return named.textContent.trim();
    const h = it.el.querySelector("h2, h3, a, button");
    if (h) return h.textContent.trim();
    return (it.el.textContent || "").trim().split(/\s{2,}/)[0];
  }

  /* ---------------- changed markers and Reset ---------------- */

  function profilePrefs() {
    try { return getActive().preferences || {}; } catch { return {}; }
  }
  function defaultOf(c) {
    const d = DEFAULTS[c.id];
    /* A speed input shows the person's unit; its default is kept in wpm. */
    if (c.dataset && c.dataset.speedInput !== undefined && d !== "" && d !== MARKUP) return inputValue(d, speedUnit());
    if (d !== MARKUP) return d;
    const o = [...c.options].find((x) => x.defaultSelected) || c.options[0];
    return o ? o.value : "";
  }
  function isChanged(c) {
    /* At rest on a build, which nobody changed (settings-keyboard.js). */
    if (c.dataset.resting !== undefined) return false;
    const d = defaultOf(c);
    if (d === AUTO) {
      /* Unset is Automatic. 0 is Automatic for a size or a width, and a
         choice for the room after a paragraph (none at all). */
      const key = c.id.replace(/^pref-/, ""), v = profilePrefs()[key];
      return key === "paraGap" ? v != null && v !== "" : !!v && v !== AUTO;
    }
    if (c.type === "checkbox") return c.checked !== d;
    if (c.type === "number") return !["", "0"].includes(String(c.value).trim()) && String(c.value).trim() !== d;
    return String(c.value) !== String(d);
  }
  function fire(c) {
    c.dispatchEvent(new Event("input", { bubbles: true }));
    c.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function resetItem(it) {
    if (it.custom) {
      const f = it.custom.reset();
      announce(`${nameOf(it)} is back to its default.`);
      try { if (f) f.focus({ preventScroll: true }); } catch {}
      return;
    }
    const c = it.control;
    const d = defaultOf(c);
    const auto = d === AUTO && document.querySelector(`[data-pref-auto="${c.id.replace(/^pref-/, "")}"]`);
    if (auto) {
      auto.click();
    } else if (c.type === "checkbox") {
      c.checked = d;
      fire(c);
    } else {
      c.value = d;
      fire(c);
      /* The picture's default is a new one each day, not None, which is
         what the empty value alone would say. One after each run stays. */
      const daily = document.getElementById("pref-dailyPicture");
      if (c.id === "pref-background" && daily && !daily.checked && (profilePrefs().randomBackground || "off") === "off") { daily.checked = true; fire(daily); }
    }
    refresh();
    announce(`${nameOf(it)} is back to its default.`);
    /* With Show only changed on, the setting has just left the page:
       focus goes to the next changed one's Reset, or to the switch. */
    let f = c;
    if (it.el.closest("[data-settings-hidden]")) {
      const next = items.slice(items.indexOf(it) + 1).concat(items).find((x) => x.changed && x.reset && !x.el.closest("[data-settings-hidden]"));
      f = next ? next.reset : changedBox;
    }
    try { f.focus({ preventScroll: true }); } catch {}
  }
  function resetButton(it) {
    if (it.reset) return it.reset;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "settings-reset";
    b.hidden = true;
    b.append("Reset");
    const sr = document.createElement("span");
    sr.className = "visually-hidden";
    sr.textContent = ` ${nameOf(it)} to its default`;
    b.append(sr);
    b.addEventListener("click", () => resetItem(it));
    it.el.append(b);
    it.reset = b;
    return b;
  }
  function paintChanged() {
    let n = 0;
    for (const it of items) {
      if (!it.control && !it.custom) continue;
      const changed = (it.custom ? it.custom.changed() : isChanged(it.control)) && present(it);
      it.changed = changed;
      if (changed) n++;
      if (changed) it.el.dataset.changed = "";
      else delete it.el.dataset.changed;
      if (changed || it.reset) resetButton(it).hidden = !changed;
    }
    return n;
  }

  /* ---------------- sub-pages ---------------- */

  let sub = subs.find((s) => s.hasAttribute("data-current")) || null;
  function paintView() {
    shell.removeAttribute("data-pending");
    for (const s of subs) s.toggleAttribute("data-current", s === sub);
    if (pane) pane.toggleAttribute("data-sub-open", !!sub);
    for (const s of sections) s.toggleAttribute("data-sub-holder", !!sub && s.contains(sub));
    /* Back: from a sub-page to its group, else to the list of groups. */
    backLabel.textContent = sub ? groupTitle : "Settings";
  }
  function show(subPage, { top = true } = {}) {
    sub = subPage || null;
    paintView();
    if (top) toTop();
  }
  function toTop() {
    const y = shell.getBoundingClientRect().top + scroller.top - scroller.coverBottom();
    if (scroller.top > y) scroller.to(y);
  }
  function focusTitle(root) {
    const h = root.querySelector(":scope > .settings-sub__title, .settings-section h2");
    if (!h) return;
    if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
    try { h.focus({ preventScroll: true }); } catch {}
  }
  back.addEventListener("click", (e) => {
    if (!sub || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    const opener = main.querySelector(`[data-settings-open="${CSS.escape(sub.id)}"]`);
    addressHash(location.pathname + location.search, main);
    show(null, { top: false });
    if (opener) { opener.scrollIntoView({ block: "center" }); try { opener.focus({ preventScroll: true }); } catch {} }
  });
  /* A row that opens a sub-page. */
  main.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-settings-open]");
    if (!b) return;
    const page = document.getElementById(b.dataset.settingsOpen);
    if (!page || !main.contains(page)) return;
    e.preventDefault();
    addressHash("#" + page.id, main);
    show(page);
    focusTitle(page);
  });

  /* The header, or in the dialog its bar. */
  const obscuredTop = () => scroller.coverBottom();

  /* ---------------- links to a setting ---------------- */

  let flashTimer = 0;
  function flash(el) {
    for (const f of main.querySelectorAll(".settings-flash")) f.classList.remove("settings-flash");
    clearTimeout(flashTimer);
    void el.offsetWidth;
    el.classList.add("settings-flash");
    flashTimer = later(() => el.classList.remove("settings-flash"), 2600);
  }
  /* Show the sub-page that holds it, scroll it clear of the header, put
     focus on it and, for a setting or a box, light it up briefly. */
  const drawn = (el) => !!el && el.getClientRects().length > 0;
  const FOCUSABLE = "input:not([type=hidden]):not([hidden]):not([aria-hidden='true']), select:not([aria-hidden='true']), textarea, button:not(.settings-reset), a[href], summary";
  /* A setting that is not drawn, since it waits for another: a
     modifier's choice for its modifier, a picture's dimming for a
     picture. The address leads to the setting it waits for: the
     modifier's own row, the Picture row, or the last row drawn before it. */
  const OVER_PICTURE = /^pref-background(Dim|Blur|Brightness|Saturation|Opacity|Fit)\b/;
  const pictureOn = () => { const p = profilePrefs(); return dailyOn(p) || !!p.background; };
  function standIn(target) {
    const row = target.closest(".settings__row") || target;
    if (drawn(row)) return row.querySelector(FOCUSABLE) || row;
    const mod = row.dataset.optsFor && main.querySelector(`[data-mod-row="${CSS.escape(row.dataset.optsFor)}"]`);
    if (drawn(mod)) return mod.querySelector("input");
    const home = row.closest("[data-settings-sub], .settings-section") || main;
    const before = [...home.querySelectorAll(".settings__row")].filter((r) => drawn(r) && r.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING).pop();
    return before ? before.querySelector(FOCUSABLE) || before : target;
  }
  function reveal(target, { focus = true, flash: doFlash = true, smooth = false } = {}) {
    if (!target || !document.contains(target)) return;
    /* The picture's own control is hidden; the row that opens the chooser
       and says the choice stands for it. */
    if (target.id === "pref-background" || (OVER_PICTURE.test(target.id) && !pictureOn())) target = document.getElementById("pref-background-open") || target;
    for (let d = target.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    const page = target.closest("[data-settings-sub]");
    if (page !== sub) show(page, { top: false });
    /* A group of modifiers is closed until it is pressed (mods-picker.js). */
    const mods = target.closest("[data-mods-group]");
    const toggle = mods && mods.querySelector(".mods__toggle[aria-expanded='false']");
    if (toggle) toggle.click();
    if (mods && !target.closest(".settings__row")) target = mods.querySelector(".mods__toggle") || target;
    if (!drawn(target)) target = standIn(target);
    const isPane = target === pane;
    const isSub = target === page;
    const section = target.matches(".settings-section") ? target : null;
    /* The first category of the page is the page: from its top. */
    const first = isPane || isSub || (section && pane && section === pane.querySelector(".settings-section"));
    const box = section || isPane || isSub ? null : target.closest(".settings__row, .settings-card, .settings-group");
    const anchor = first ? (isSub ? page : pane) : section || box || target;
    const y = (first ? shell : anchor).getBoundingClientRect().top + scroller.top - obscuredTop() - (first ? 0 : 12);
    if (!first || scroller.top > y) scroller.to(y, smooth && !reduceMotion() ? "smooth" : "auto");
    if (focus) {
      let f = target;
      if (first || section || !target.matches(FOCUSABLE + ", [tabindex]")) {
        f = (box && box.matches(".settings__row") && box.querySelector(FOCUSABLE))
          || [...anchor.querySelectorAll(":scope > .settings-sub__title, h2[tabindex], h3, h2")].find(drawn) || (drawn(anchor) ? anchor : target);
        if (!f.matches(FOCUSABLE + ", [tabindex]")) f.setAttribute("tabindex", "-1");
      }
      try { f.focus({ preventScroll: true }); } catch {}
    }
    if (doFlash && box) flash(box);
  }
  /* The element an address names: the id itself, or the one an id that
     has left the page now leads to. */
  const idOf = (hash) => { try { return decodeURIComponent(String(hash || "").slice(1)); } catch { return ""; } };
  const byHash = (hash) => {
    if (!hash || hash.length < 2) return null;
    const id = idOf(hash);
    if (!id) return null;
    return document.getElementById(id)
      || (ALIASES[id] && document.getElementById(ALIASES[id]))
      || (/-hint$/.test(id) && (document.getElementById(id.replace(/-hint$/, "")) || document.getElementById(id.replace(/-hint$/, "-name"))))
      || null;
  };
  const ours = (el) => !!el && main.contains(el);
  /* An id on another group's page: that page, at it. */
  function elsewhere(id) {
    if (!id) return;
    settingAddress(id).then((href) => {
      if (!href || (signal && signal.aborted)) return;
      if (main.closest("dialog") && window.gtOpenPanel && window.gtOpenPanel(href, null)) return;
      /* A forward, not a page chosen: it leaves without the page
         change's fade (base.njk, pageswap), so the setting is in place
         as soon as its page is. */
      document.documentElement.setAttribute("data-plain-leave", "");
      location.href = href;
    });
  }
  on(document, "click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !main.contains(a) || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = byHash(a.hash);
    e.preventDefault();
    if (!ours(el)) { elsewhere(idOf(a.hash)); return; }
    addressHash(a.hash, main);
    reveal(el, { smooth: true });
  });
  const follow = (opts) => {
    if (main.closest("dialog")) return;
    const el = byHash(location.hash);
    if (ours(el)) { reveal(el, opts); return; }
    if (location.hash.length > 1) { elsewhere(idOf(location.hash)); return; }
    if (sub) show(null);
  };
  on(window, "hashchange", () => follow({}));
  on(window, "popstate", () => follow({ flash: false }));

  /* A focused control is never left under the header (WCAG 2.4.11); the
     scroll padding covers Tab, and this covers focus moved by a script,
     such as the site search's same-page results. */
  main.addEventListener("focusin", (e) => {
    requestAnimationFrame(() => {
      const r = e.target.getBoundingClientRect();
      const top = obscuredTop();
      if (r.height && r.top < top) scroller.by(r.top - top - 12);
      const row = e.target.closest(".settings__row");
      if (row && location.hash === "#" + e.target.id && !row.dataset.flashedFor) {
        row.dataset.flashedFor = location.hash;
        flash(row);
      }
    });
  });

  /* ---------------- the values on the rows ---------------- */

  function shortValue(c) {
    if (!c) return "";
    if (c.type === "checkbox") return c.checked ? "On" : "Off";
    if (c.tagName === "SELECT") {
      const o = c.options[c.selectedIndex];
      return o ? o.textContent.split(/[:,]/)[0].replace(/\s+/g, " ").trim() : "";
    }
    return String(c.value || "");
  }
  function paintStart() {
    const set = (id, text) => { const el = document.getElementById(id); if (el && main.contains(el)) el.textContent = text; };
    set("settings-theme-name", themeName());
    const daily = document.getElementById("pref-dailyPicture");
    set("pref-background-value", daily && daily.checked ? "Daily" : shortValue(document.getElementById("pref-background")));
    set("results-card-value", shortValue(document.getElementById("pref-resultsCard")));
    { const show = document.getElementById("pref-bestFireworks"); if (show) set("best-show-value", show.checked ? "On" : "Off"); }
  }

  /* ---------------- Show only changed ---------------- */

  /* Turned on on the list, it holds here (pages/settings-changed.js):
     only the changed settings show, each with its Reset, and every
     sub-page with one in it shows in its category's place. Its row
     shows while it is on, so it can be turned off here. */
  const changedBar = document.getElementById("settings-changed-bar");
  const changedBox = document.getElementById("settings-changed-only");
  const changedNone = document.getElementById("settings-changed-none");
  let onlyChanged = changedOnly();
  if (changedBar && onlyChanged) { changedBar.hidden = false; changedBox.checked = true; }
  function paintOnly() {
    const on = onlyChanged;
    shell.toggleAttribute("data-changed-only", on);
    let shown = 0;
    for (const it of items) {
      const keep = !on || (it.changed && present(it));
      if (keep) { delete it.el.dataset.settingsHidden; if (it.changed) shown++; }
      else it.el.dataset.settingsHidden = "";
    }
    /* A box, a sub-page, a fold or a category with nothing left in it
       goes too. */
    const left = (root) => items.some((it) => root.contains(it.el) && !("settingsHidden" in it.el.dataset) && present(it));
    for (const el of main.querySelectorAll(".settings-group, .settings__group, [data-settings-sub], details.settings-more, .settings-section")) {
      if (items.some((it) => it.el === el)) continue;
      if (on && !left(el)) el.dataset.settingsHidden = "";
      else delete el.dataset.settingsHidden;
      if (on && el.matches("details") && left(el)) el.open = true;
    }
    if (changedNone) changedNone.hidden = !on || shown > 0;
    return shown;
  }
  if (changedBox) changedBox.addEventListener("change", () => {
    onlyChanged = changedBox.checked;
    setChangedOnly(onlyChanged);
    if (onlyChanged && sub) show(null, { top: false });
    paintOnly();
    announce(onlyChanged ? "Only the changed settings show." : "Every setting shows.");
  });

  /* ---------------- the preview ---------------- */

  const preview = mountPreview({ signal, later });

  /* ---------------- one place that repaints ---------------- */

  function announce(msg) {
    announcer.textContent = "";
    later(() => { announcer.textContent = msg; }, 30);
  }
  let queued = false;
  function refresh() {
    queued = false;
    paintChanged();
    paintOnly();
    paintStart();
    preview.paint();
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(refresh); } };
  /* And once more just after: a list that shows other settings (Rule
     level, from the rules under it; pages/settings-typing.js) takes its
     new value a moment after the change, without an event of its own. */
  main.addEventListener("change", () => { queue(); later(queue, 30); });
  main.addEventListener("input", queue);
  main.addEventListener("click", (e) => { if (e.target.closest("[data-pref-auto], .toggle, .theme-card, .bg-card, .btn")) later(queue, 0); });

  refresh();
  paintView();
  /* A link to a setting (/settings/after-a-run/#result-tags): the page
     is still filling in when it opens (presets and tags, rows that show
     only for another choice, the fonts), and what grows above the
     target would push it under the header. Put it back each time
     something has filled in, until the reader moves the page themselves.
     In the dialog, panels.js asks for it once the page is drawn. */
  const first = main.closest("dialog") ? null : byHash(location.hash);
  let settle = () => {};
  if (!main.closest("dialog") && location.hash.length > 1 && !ours(first)) elsewhere(idOf(location.hash));
  if (ours(first)) {
    reveal(first);
    let moved = false;
    for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) on(window, ev, () => { moved = true; }, { once: true, passive: true });
    if (signal) signal.addEventListener("abort", () => { moved = true; });
    settle = () => requestAnimationFrame(() => { if (!moved && document.contains(first)) reveal(first, { focus: false, flash: false }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
    if (document.readyState === "complete") later(settle, 300);
    else on(window, "load", () => later(settle, 300), { once: true });
  }

  /* A theme put on by the picker, the header's button or Follow my
     system changes the mark, the row's value and the preview's colors. */
  const themeWatch = new MutationObserver(queue);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (signal) signal.addEventListener("abort", () => themeWatch.disconnect());

  /* Every control shows the profile's values, and the page is wired. */
  shell.setAttribute("data-mounted", "");
  return { refresh, reveal, items, byHash, settle: () => settle() };
}

/* A few words drawn with the practice page's own classes (.tt-char,
   .tt-caret--<style>), in the typing font and size, so a change to the
   font, size, line width, cursor, whitespace mark or typo display shows
   here as it will there. After a change to the cursor it types a few
   letters, for about two seconds, so the glide can be seen; Play runs it
   again. With reduced motion it holds still. */
function mountPreview({ signal, later = setTimeout } = {}) {
  const box = document.getElementById("settings-preview-text");
  const play = document.getElementById("settings-preview-play");
  if (!box) return { paint() {} };
  const SAMPLE = "the quick brown fox jumps over the lazy dog";
  const WRONG = SAMPLE.indexOf("brown") + 2;   // the "o" of brown, typed as "i"
  const TYPED_WRONG = "i";
  const REST = SAMPLE.indexOf("fox");          // where the cursor waits
  const chars = [];
  let word = null;
  for (const ch of SAMPLE) {
    const s = document.createElement("span");
    s.className = "tt-char";
    s.textContent = ch;
    if (ch === " ") {
      s.classList.add("tt-char--space");
      box.append(s);
      word = null;
    } else {
      if (!word) { word = document.createElement("span"); word.className = "tt-word"; box.append(word); }
      word.append(s);
    }
    chars.push(s);
  }
  const caret = document.createElement("span");
  box.append(caret);
  let pos = REST;
  let timer = 0;
  let rest = 0;
  /* A control on another group's page (the typo display and blind mode
     are on Typing test's): the profile's own value. */
  const val = (id) => {
    const el = document.getElementById(id);
    if (el) return el.type === "checkbox" ? el.checked : el.value;
    if (!/^pref-/.test(id)) return null;
    try { const v = (getActive().preferences || {})[id.slice(5)]; return v === undefined ? null : v; } catch { return null; }
  };
  /* The cursor's look as the controls show it now (util/cursor-look.js),
     whether or not it has been saved yet. */
  const cursorNow = () => cursorLook({
    cursorColor: val("pref-cursorColor"), cursorColorCustom: val("pref-cursorColorCustom"),
    cursorBlink: val("pref-cursorBlink"), cursorThickness: val("pref-cursorThickness"), cursorHeight: val("pref-cursorHeight"),
    cursorLetter: val("pref-cursorLetter"), cursorShowsErrors: val("pref-cursorShowsErrors"), cursorTrail: val("pref-cursorTrail"),
  }, { caret: val("set-caret") });
  /* The trail, as the practice page draws it (engine/renderer.js). */
  const trail = [];
  let trailNext = 0;
  function leaveTrail() {
    if (!cursorNow().trail || reduceMotion() || !caret.style.left) return;
    if (!trail.length) for (let k = 0; k < 4; k++) { const t = document.createElement("span"); box.append(t); trail.push(t); }
    const t = trail[trailNext];
    trailNext = (trailNext + 1) % trail.length;
    t.className = caret.className.replace(/\s*tt-caret--wrong/, "") + " tt-caret--trail";
    t.style.left = caret.style.left;
    t.style.top = caret.style.top;
    if (t.animate) t.animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: 350, easing: "ease-out" });
  }

  /* Finished words, as the practice page plays them (engine/word-effects.js):
     the words before the cursor are finished, and during Play each one
     plays its effect as the space after it is typed. The effect reads
     the letters' places from a small stand-in for the renderer. */
  const fxNow = () => wordEffectOf(val("pref-wordEffect"));
  let fx = null;
  function fxRenderer() {
    const p = new Float32Array(chars.length * 4);
    chars.forEach((c, i) => { p[i * 4] = c.offsetLeft; p[i * 4 + 1] = c.offsetTop; p[i * 4 + 2] = c.offsetWidth; p[i * 4 + 3] = c.offsetHeight; });
    return { inner: box, chars: chars.map((el) => ({ el, isSpace: el.classList.contains("tt-char--space") })), _pos: p, _dirty: false };
  }
  function paintWords(played) {
    const eff = fxNow();
    /* Play on: Each letter. Every right letter before the cursor is
       finished, and during Play the one just typed plays its effect. */
    if (wordEffectOnOf(val("pref-wordEffectOn")) === "letter") {
      box.querySelectorAll(".tt-word--done").forEach((w) => w.classList.remove("tt-word--done", "tt-word--wrong"));
      chars.forEach((c, i) => {
        const done = eff !== "keep" && i < pos && i !== WRONG && !c.classList.contains("tt-char--space");
        if (done && played && i === pos - 1 && MOVING_EFFECTS.includes(eff) && !reduceMotion()) {
          if (!fx) fx = new WordEffects(fxRenderer(), eff, "letter");
          fx.r = fxRenderer();
          fx.setEffect(eff, "letter");
          fx.finishLetter(i, false);
          return;
        }
        c.classList.toggle("tt-char--done", done);
      });
      return;
    }
    chars.forEach((c) => c.classList.remove("tt-char--done"));
    box.querySelectorAll(".tt-word").forEach((w) => {
      const letters = [...w.querySelectorAll(".tt-char")];
      const space = chars.indexOf(letters[letters.length - 1]) + 1;   // the space after the word
      const done = eff !== "keep" && pos > space;
      if (done && played && pos === space + 1 && MOVING_EFFECTS.includes(eff) && !reduceMotion()) {
        if (!fx) fx = new WordEffects(fxRenderer(), eff);
        fx.r = fxRenderer();
        fx.setEffect(eff);
        fx.finish(w, chars.indexOf(letters[0]), space - 1, space, false);
        return;
      }
      w.classList.toggle("tt-word--done", done);
      w.classList.toggle("tt-word--wrong", done && letters.includes(chars[WRONG]));
    });
  }

  function place() {
    const c = chars[Math.min(pos, chars.length - 1)];
    fitCursor(box, getComputedStyle(box), chars[0].offsetHeight);
    const dx = caret.offsetLeft - c.offsetLeft, line = Math.abs(caret.offsetTop - c.offsetTop) > c.offsetHeight / 2;
    caret.style.left = c.offsetLeft + "px";
    caret.style.top = c.offsetTop + "px";
    /* The test's own glide, placed and not slid from line to line. */
    const ms = GLIDE_MS[box.dataset.smooth] || 0;
    if (ms && dx && !line && !reduceMotion() && caret.animate) caret.animate(glideFrames(dx, 0, 0, 0, ms).frames, { duration: ms, easing: "linear", composite: "add" });
  }
  /* The cursor holds still while letters arrive, and blinks again a
     second after the last, as on the practice page. */
  function typing() {
    caret.setAttribute("data-typing", "");
    clearTimeout(rest);
    rest = setTimeout(() => caret.removeAttribute("data-typing"), 1000);
  }
  function paintChars() {
    const typos = val("pref-indicateTypos") || "below";
    /* Blind mode paints a wrong key as a right one, as the test does
       (engine/renderer.js, setIncorrect). */
    const blind = !!val("pref-blindMode");
    const current = chars[Math.min(pos, chars.length - 1)].closest(".tt-word");
    for (const w of box.querySelectorAll(".tt-word")) w.classList.toggle("tt-word--current", w === current);
    /* The next character, and a mistake in the word being typed. */
    const l = cursorNow();
    chars.forEach((c, i) => c.classList.toggle("tt-char--cursor", l.letter && i === pos));
    const wrongWord = chars[WRONG].closest(".tt-word");
    caret.classList.toggle("tt-caret--wrong", l.wrong && pos > WRONG && current === wrongWord);
    chars.forEach((c, i) => {
      const done = i < pos;
      const wrong = done && i === WRONG && !blind;
      c.classList.toggle("tt-char--correct", done && !wrong);
      c.classList.toggle("tt-char--incorrect", wrong);
      c.textContent = wrong && (typos === "replace" || typos === "both") ? TYPED_WRONG : SAMPLE[i];
      if (wrong) c.dataset.typed = TYPED_WRONG;
      else delete c.dataset.typed;
      if (wrong && typos === "both") c.dataset.target = SAMPLE[i];
      else delete c.dataset.target;
    });
  }
  function paint() {
    box.dataset.typos = val("pref-indicateTypos") || "below";
    box.dataset.smooth = val("set-smooth-caret") === false ? "off" : (val("pref-caretSmoothSpeed") || CARET_SPEED);
    const l = cursorNow();
    caret.className = "tt-caret tt-caret--" + l.shape;
    applyCursorLook(box, l);
    /* A Depot cursor chosen in Cursor style is drawn as it is on the
       practice page (util/depot-cursor.js), in place of the shape. */
    showDepotCursor(box, isDepotCursor(val("set-caret")) ? val("set-caret") : "");
    /* How the text looks: the same tokens the practice page puts on its
       stage (util/text-look.js), and the accent colorful words use. */
    const look = [];
    /* Highlight: the current word, and the words after it. */
    const hl = val("pref-highlightWord");
    if (hl && hl !== "off") look.push("word");
    const ahead = { next: "next-one", next2: "next-two", next3: "next-three" }[hl];
    if (ahead) look.push(ahead);
    if (val("pref-flipColors")) look.push("flip");
    if (val("pref-colorfulWords")) look.push("colorful");
    const fx = val("pref-typedEffect");
    if (fx === "fade" || fx === "glow") look.push("fx-" + fx);
    box.dataset.look = look.join(" ");
    if (val("pref-colorfulWords")) {
      const cs = getComputedStyle(document.documentElement);
      const v = (k) => cs.getPropertyValue(k).trim();
      const c = readableAccent(v("--accent"), v("--fg-0"), [v("--bg-0"), v("--bg-1"), v("--bg-2")]);
      if (c) box.style.setProperty("--tt-colorful", c);
      else box.style.removeProperty("--tt-colorful");
    }
    /* The practice page reads the whitespace mark from <html> (main.js
       sets it from the profile on every page); set here too, so the
       preview follows the choice before the next page load. */
    const ws = val("pref-whitespaceMark");
    if (ws) document.documentElement.setAttribute("data-whitespace", ws);
    const eff = fxNow();
    if (eff === "keep") delete box.dataset.wordFx;
    else box.dataset.wordFx = eff;
    paintChars();
    paintWords(false);
    place();
  }
  function run() {
    clearTimeout(timer);
    if (reduceMotion()) { pos = REST; paint(); return; }
    pos = 0;
    paint();
    const step = () => {
      leaveTrail();
      pos++;
      paintChars();
      paintWords(true);
      place();
      typing();
      if (pos < REST) timer = later(step, 120);
    };
    timer = later(step, 250);
  }
  if (play) play.addEventListener("click", run);
  for (const id of ["set-caret", "set-smooth-caret", "pref-caretSmoothSpeed", "pref-cursorColor", "pref-cursorBlink", "pref-wordEffect", "pref-wordEffectOn",
    "pref-cursorThickness", "pref-cursorHeight", "pref-cursorLetter", "pref-cursorShowsErrors", "pref-cursorTrail"]) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", () => requestAnimationFrame(run));
  }
  /* Your own color shows as it is picked, without the letters typing. */
  const own = document.getElementById("pref-cursorColorCustom");
  if (own) own.addEventListener("input", () => requestAnimationFrame(paint));
  /* A theme changes what your own color is drawn as. */
  const lookWatch = new MutationObserver(() => requestAnimationFrame(paint));
  lookWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-backdrop-dim"] });
  if (signal) signal.addEventListener("abort", () => lookWatch.disconnect());
  /* A new font or size moves the letters: put the cursor back on its own. */
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => place());
    ro.observe(box);
    if (signal) signal.addEventListener("abort", () => ro.disconnect());
  }
  if (document.fonts) document.fonts.addEventListener("loadingdone", () => place(), { signal });
  /* A Depot cursor worn or taken off in the Depot changes the choice. */
  for (const ev of ["gt:outfit", "gt:synced"]) window.addEventListener(ev, () => requestAnimationFrame(paint), { signal });
  return { paint };
}
