/* The settings page's own behavior (the quiet redesign of 13 November
   2026, plans/quiet.md, S1 and S2): the ten groups and the one that
   shows, sub-pages one level down, the search, "Show only changed", the
   changed marks with their Reset buttons, links to any setting
   (/settings/#<id>), the values on the list's rows, and the preview.

   The page is one document. Each group is a pane
   ([data-settings-pane]) that holds one or more categories
   (.settings-section); a sub-page ([data-settings-sub]) is a part of a
   category shown in its place. What shows is three attributes, which
   pages/settings-list.css reads:

     #settings-shell[data-view]   "list"     the list of groups (a phone)
                                  "group"    one group, or one sub-page
                                  "results"  every setting the search or
                                             Show only changed leaves
     .settings-pane[data-current] the group that shows
     [data-settings-sub][data-current]   the sub-page that shows

   On a computer the list is a sidebar that stays, so the view is never
   "list" there. The address follows: /settings/#look is the Look group,
   /settings/#theme-picker its theme picker, and /settings/#<a control>
   that control, in its group, lit for a moment.

   It saves nothing itself. Reset sets a control back to its default and
   fires the same input and change events a person's own change fires,
   so settings-boot.js saves it and previews it exactly as it would any
   change. Nothing here writes to storage, so a visit still stores
   nothing (check-polish-fixes E).

   settings-boot.js calls mountSettingsPage() once every control shows
   the profile's values, and calls refresh() after a preset has changed
   many of them at once.

   The page also opens over any other page, in the Settings dialog
   (panels.js). There the dialog's box scrolls instead of the window
   (util/scroller.js), and the `signal` settings-boot.js passes takes
   every listener on the window and the document off again, and stops
   every timer, when the dialog closes. */

import { getActive } from "../profiles.js";
import { isCustomThemeChoice } from "../util/custom-theme.js";
import { readableAccent } from "../util/text-look.js";
import { cursorLook, applyCursorLook } from "../util/cursor-look.js";
import { WordEffects, wordEffectOf, MOVING_EFFECTS } from "../engine/word-effects.js";
import { scrollerOf, addressHash } from "../util/scroller.js";
import { speedUnit, inputValue } from "../util/speed-unit.js";
import { DEFAULTS, KEYWORDS, AUTO, MARKUP } from "../util/settings-meta.js";


const SKIP_TEXT = "select, option, script, style, textarea, output, .settings-reset";
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = window.matchMedia("(min-width: 1024px)");
const normalize = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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
  "own-picture-hint": "own-picture",
  "card-parts-hint": "card-parts",
  /* Release 43: the Presets group is one line to You, then Pinned. */
  "preset-slot": "presets",
  "preset-practice": "presets",
  "preset-naming": "presets",
  "preset-save": "presets",
  "preset-list": "presets",
  "preset-status": "presets",
};

/* Text an element shows, without what its lists and readouts hold. */
function visibleText(root) {
  let out = "";
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP_TEXT) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (walker.nextNode()) out += " " + walker.currentNode.data;
  return out;
}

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
  const main = document.getElementById("settings-main");
  const bar = document.getElementById("settings-bar");
  const shell = document.getElementById("settings-shell");
  if (!main || !bar || !shell) return { refresh() {}, settle() {}, reveal() {} };
  const scroller = scrollerOf(main);
  const on = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { ...(typeof opts === "boolean" ? { capture: opts } : opts), signal });
  /* Timers that outlive a closed dialog would paint markup that is gone. */
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  if (signal) signal.addEventListener("abort", () => { for (const t of timers) clearTimeout(t); timers.clear(); });
  const search = document.getElementById("settings-search");
  const status = document.getElementById("settings-search-status");
  const announcer = document.getElementById("settings-announce");
  const empty = document.getElementById("settings-empty");
  const emptyText = document.getElementById("settings-empty-text");
  const emptyButton = document.getElementById("settings-empty-clear");
  const changedButton = document.getElementById("settings-changed-only");
  const clearButton = document.getElementById("settings-search-clear");
  const showAll = document.getElementById("settings-show-all");
  const changedCount = document.getElementById("settings-changed-count");
  const back = document.getElementById("settings-back");
  const backLabel = document.getElementById("settings-back-label");
  const sections = [...main.querySelectorAll(".settings-section")];
  const panes = [...main.querySelectorAll("[data-settings-pane]")];
  const subs = [...main.querySelectorAll("[data-settings-sub]")];
  const groupLinks = [...bar.querySelectorAll("[data-settings-group]")];

  /* ---------------- the settings, one item each ---------------- */

  /* An item is a row, or a box that is one thing (a card of its own
     controls, the preview). */
  const items = [];
  for (const section of sections) {
    const sectionTitle = (section.querySelector("h2") || {}).textContent || "";
    const els = [...section.querySelectorAll(".settings__row, .settings-card, #look-preview")]
      .filter((el) => el.matches(".settings-card") || !el.closest(".settings-card"));
    for (const el of els) {
      const group = el.closest(".settings-group, .settings__group") || el;
      const groupTitle = (group.querySelector(".settings-group__title") || {}).textContent || "";
      const control = CUSTOM[el.id] ? null : [...el.querySelectorAll("input, select, textarea")].find((c) => c.id in DEFAULTS) || null;
      if (el.matches(".settings__row") && el.querySelector(":scope > label.toggle")) el.dataset.kind = "toggle";
      items.push({ el, section, group, control, custom: CUSTOM[el.id] || null, sectionTitle, groupTitle, reset: null, changed: false, note: null });
    }
  }
  const groupsOf = new Map();
  for (const it of items) {
    if (!groupsOf.has(it.group)) groupsOf.set(it.group, []);
    groupsOf.get(it.group).push(it);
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
  /* What a setting used to say under its name, and the names it has had
     (util/settings-copy.js: `hint`, `oldNames`). Neither is on the page
     now, and Search still finds a setting by them. The file is large,
     so it is asked for when the search is first used. */
  let copyWords = null, copyAsked = false;
  function loadCopy() {
    if (copyAsked) return;
    copyAsked = true;
    import("../util/settings-copy.js").then((m) => {
      copyWords = {};
      const text = (s) => String(s || "").replace(/<[^>]+>/g, " ");
      for (const [id, c] of Object.entries(m.controls)) copyWords[id] = [text(c.hint), text(c.hintAccounts), (c.oldNames || []).join(" "), c.shortLabel || "", c.startLabel || ""].join(" ");
      for (const [id, g] of Object.entries(m.groups)) copyWords[id] = [text(g.sub), text(g.footnote)].join(" ");
      if (search.value.trim()) apply();
    }).catch(() => { copyAsked = false; });
  }
  function keywordsOf(it) {
    /* A row that opens a picker answers for what the picker holds
       (Choose a picture, Use this picture), by their search words. */
    const opener = it.el.querySelector("[data-settings-open]");
    const page = opener && document.getElementById(opener.dataset.settingsOpen);
    const inside = page ? [...page.querySelectorAll("button[id], input[id]")].filter((c) => !c.closest(".settings__row")) : [];
    const ids = [it.el.id, it.group.id].concat([...it.el.querySelectorAll("input, select, button, a"), ...inside].map((c) => c.id)).filter(Boolean);
    if (it.custom && it.custom.words && it.words == null) it.words = it.custom.words();
    return [it.el.dataset.keywords || "", it.group.dataset ? it.group.dataset.keywords || "" : "", it.words || ""]
      .concat(ids.map((id) => KEYWORDS[id] || ""))
      .concat(copyWords ? ids.filter((id) => id !== it.group.id || groupsOf.get(it.group).length === 1).map((id) => copyWords[id] || "") : []).join(" ");
  }
  function optionsOf(it) {
    /* The covers' options in the background's select (over a thousand
       book titles, added when its picker is drawn) are not searched:
       the picker's own search finds a cover. */
    return [...it.el.querySelectorAll("select option:not([value^='cover:'])")].map((o) => o.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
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
    const d = defaultOf(c);
    if (d === AUTO) {
      /* Unset is Automatic. 0 is Automatic for a size or a width, and a
         choice for the room after a paragraph (none at all). */
      const key = c.id.replace(/^pref-/, ""), v = profilePrefs()[key];
      return key === "paraGap" ? v != null && v !== "" : !!v;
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
    if (d === AUTO) {
      const auto = document.querySelector(`[data-pref-auto="${c.id.replace(/^pref-/, "")}"]`);
      if (auto) auto.click();
    } else if (c.type === "checkbox") {
      c.checked = d;
      fire(c);
    } else {
      c.value = d;
      fire(c);
    }
    refresh();
    announce(`${nameOf(it)} is back to its default.`);
    /* With "Show only changed" on, the setting has just left the list:
       focus goes to the next one still in it, or to the search. */
    let f = c;
    if (it.el.closest("[data-settings-hidden]") || c.matches("[aria-hidden='true']")) {
      const next = items.slice(items.indexOf(it) + 1).concat(items).find((x) => x.changed && x.reset && !x.el.closest("[data-settings-hidden]"));
      f = next ? next.reset : search;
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
    changedCount.textContent = String(n);
    return n;
  }

  /* ---------------- which group shows ---------------- */

  const paneOf = (id) => panes.find((p) => p.dataset.settingsPane === id) || null;
  const titleOfPane = (pane) => { const a = groupLinks.find((x) => x.dataset.settingsGroup === pane.dataset.settingsPane); return a ? a.querySelector(".glist__label").textContent.trim() : "Settings"; };
  let filtering = false;
  let current = panes.find((p) => p.hasAttribute("data-current")) || null;
  let sub = null;
  /* The view before the search or Show only changed took the page. */
  let viewBefore = shell.dataset.view === "list" ? "list" : "group";

  function paintView() {
    const view = filtering ? "results" : (current && (wide.matches || viewBefore === "group") ? "group" : "list");
    shell.dataset.view = view;
    shell.removeAttribute("data-pending");
    for (const p of panes) p.toggleAttribute("data-current", p === current);
    for (const s of subs) s.toggleAttribute("data-current", s === sub && !filtering);
    for (const p of panes) p.toggleAttribute("data-sub-open", !filtering && !!sub && p.contains(sub));
    for (const s of sections) s.toggleAttribute("data-sub-holder", !filtering && !!sub && s.contains(sub));
    for (const a of groupLinks) {
      if (current && a.dataset.settingsGroup === current.dataset.settingsPane && view !== "results") a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
    /* Back: from a sub-page to its group, and on a phone from a group
       to the list. */
    const canBack = view === "group" && (!!sub || !wide.matches);
    back.hidden = !canBack;
    if (canBack) backLabel.textContent = sub && current ? titleOfPane(current) : "Settings";
  }
  /* Show one group (and one of its sub-pages), from the top. */
  function show(pane, { subPage = null, top = true } = {}) {
    current = pane;
    sub = subPage && pane && pane.contains(subPage) ? subPage : null;
    viewBefore = pane ? "group" : "list";
    paintView();
    if (top) toTop();
  }
  function toTop() {
    const y = shell.getBoundingClientRect().top + scroller.top - scroller.coverBottom();
    if (scroller.top > y) scroller.to(y);
  }
  for (const a of groupLinks) {
    a.addEventListener("click", (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const pane = paneOf(a.dataset.settingsGroup);
      if (!pane) return;
      e.preventDefault();
      if (filtering) clearFilters();
      addressHash("#" + a.dataset.settingsGroup, main);
      show(pane);
      /* On a phone the group took the list's place: focus goes with it. */
      if (!wide.matches) focusTitle(pane);
    });
  }
  function focusTitle(root) {
    const h = root.querySelector(":scope > .settings-sub__title, .settings-section h2");
    if (!h) return;
    if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
    try { h.focus({ preventScroll: true }); } catch {}
  }
  back.addEventListener("click", () => {
    if (sub) {
      const opener = main.querySelector(`[data-settings-open="${CSS.escape(sub.id)}"]`);
      addressHash("#" + current.dataset.settingsPane, main);
      show(current, { top: false });
      if (opener) { opener.scrollIntoView({ block: "center" }); try { opener.focus({ preventScroll: true }); } catch {} }
      return;
    }
    const was = current;
    addressHash("#start-here", main);
    viewBefore = "list";
    paintView();
    toTop();
    const a = was && groupLinks.find((x) => x.dataset.settingsGroup === was.dataset.settingsPane);
    if (a) { try { a.focus({ preventScroll: true }); } catch {} }
  });
  /* A row that opens a sub-page. */
  main.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-settings-open]");
    if (!b) return;
    const page = document.getElementById(b.dataset.settingsOpen);
    const pane = page && page.closest("[data-settings-pane]");
    if (!page || !pane) return;
    e.preventDefault();
    if (filtering) clearFilters();
    addressHash("#" + page.id, main);
    show(pane, { subPage: page });
    focusTitle(page);
  });
  /* The window grew or shrank past the sidebar's width. */
  const onWide = () => { if (!current && wide.matches) current = paneOf("typing-test") || panes[0]; paintView(); };
  if (wide.addEventListener) wide.addEventListener("change", onWide, { signal });

  /* ---------------- search and "Show only changed" ---------------- */

  let changedOnly = false;
  let announceTimer = 0;

  function clearMarks() {
    for (const m of main.querySelectorAll("mark.settings-mark")) {
      const parent = m.parentNode;
      m.replaceWith(document.createTextNode(m.textContent));
      parent.normalize();
    }
    for (const it of items) if (it.note) { it.note.remove(); it.note = null; }
  }
  function mark(root, re) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP_TEXT) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const text = node.data;
      re.lastIndex = 0;
      if (!re.test(text)) continue;
      re.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0;
      for (let m = re.exec(text); m; m = re.exec(text)) {
        if (!m[0]) { re.lastIndex++; continue; }
        if (m.index > last) frag.append(text.slice(last, m.index));
        const el = document.createElement("mark");
        el.className = "settings-mark";
        el.textContent = m[0];
        frag.append(el);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.append(text.slice(last));
      node.replaceWith(frag);
    }
  }
  function noteFor(it, choices) {
    const note = document.createElement("span");
    note.className = "settings-match-note";
    const shown = choices.slice(0, 3).map((t) => t.split(":")[0].trim());
    const more = choices.length - shown.length;
    note.textContent = `${choices.length === 1 ? "Matching choice" : "Matching choices"}: ${shown.join(", ")}${more > 0 ? ` and ${more} more` : ""}`;
    (it.el.querySelector(".field") || it.el).append(note);
    it.note = note;
  }

  function apply({ announceNow = false } = {}) {
    const raw = search.value.replace(/\s+/g, " ").trim();
    const words = normalize(raw).split(" ").filter(Boolean);
    filtering = words.length > 0 || changedOnly;
    if (words.length) loadCopy();
    clearMarks();
    const re = words.length ? new RegExp(words.map(escapeRe).join("|"), "gi") : null;
    let shown = 0;
    for (const it of items) {
      let ok = present(it);
      let onlyChoices = null;
      if (ok && words.length) {
        const seen = normalize(visibleText(it.el));
        const own = seen + " " + normalize([keywordsOf(it), it.groupTitle, it.sectionTitle].join(" "));
        const opts = optionsOf(it);
        const optsN = opts.map(normalize);
        ok = words.every((w) => own.includes(w) || optsN.some((o) => o.includes(w)));
        /* A word the setting does not show, but one of its choices
           holds: say which choice, since it cannot be highlighted. */
        const unseen = words.filter((w) => !seen.includes(w));
        if (ok && unseen.length) onlyChoices = opts.filter((o, i) => unseen.every((w) => optsN[i].includes(w)));
      }
      if (ok && changedOnly) ok = it.changed;
      if (ok) {
        delete it.el.dataset.settingsHidden;
        shown++;
        if (re) {
          mark(it.el, re);
          if (onlyChoices && onlyChoices.length) noteFor(it, onlyChoices);
        }
      } else if (present(it)) {
        it.el.dataset.settingsHidden = "";
      }
    }
    /* A box or a category with nothing left in it goes too. */
    for (const [group, list] of groupsOf) {
      if (list.some((it) => it.el === group)) continue;
      const any = list.some((it) => present(it) && !("settingsHidden" in it.el.dataset));
      if (filtering && !any) group.dataset.settingsHidden = "";
      else delete group.dataset.settingsHidden;
      if (re && any) for (const t of group.querySelectorAll(".settings-group__title")) mark(t, re);
    }
    for (const section of sections) {
      const any = items.some((it) => it.section === section && present(it) && !("settingsHidden" in it.el.dataset));
      if (filtering && !any) section.dataset.settingsHidden = "";
      else delete section.dataset.settingsHidden;
    }
    for (const s of subs) {
      const any = items.some((it) => s.contains(it.el) && present(it) && !("settingsHidden" in it.el.dataset));
      if (filtering && !any) s.dataset.settingsHidden = "";
      else delete s.dataset.settingsHidden;
    }
    /* Folds open while a match is inside them, and close again after;
       a fold with no match in it is hidden while the page is filtered. */
    for (const d of main.querySelectorAll("details.settings-more")) {
      delete d.dataset.settingsHidden;
      const hasMatch = filtering && [...d.querySelectorAll(".settings__row, .theme-builder")].some((el) => !el.closest("[data-settings-hidden]"))
        && !d.closest("[data-settings-hidden]");
      if (hasMatch && !d.open) { d.open = true; openedByFilter.add(d); }
      if (!filtering && openedByFilter.has(d)) { d.open = false; }
      if (filtering && !hasMatch && !d.closest(".settings-card")) d.dataset.settingsHidden = "";
      else delete d.dataset.settingsHidden;
    }
    if (!filtering) openedByFilter.clear();
    main.toggleAttribute("data-changed-only", changedOnly);
    clearButton.hidden = !search.value;
    showAll.hidden = !changedOnly || !shown;

    /* What the status line and the empty box say. */
    const q = `“${raw}”`;
    let line = "";
    if (words.length && changedOnly) line = shown ? `${shown} changed ${shown === 1 ? "setting matches" : "settings match"} ${q}.` : `No changed settings match ${q}.`;
    else if (words.length) line = shown ? `${shown} ${shown === 1 ? "setting matches" : "settings match"} ${q}.` : `No settings match ${q}.`;
    else if (changedOnly) line = shown ? `${shown} ${shown === 1 ? "setting is" : "settings are"} changed from ${shown === 1 ? "its default" : "their defaults"}.` : "Every setting is at its default.";
    if (filtering && !shown) {
      emptyText.textContent = words.length
        ? `${line} Try a shorter word, or another word for the same thing, such as font, sound or keyboard.`
        : "Every setting is at its default. Change one and it shows here.";
      emptyButton.textContent = words.length ? "Clear search" : "Show all settings";
      empty.hidden = false;
    } else {
      empty.hidden = true;
    }
    clearTimeout(announceTimer);
    const say = () => { status.textContent = line; };
    if (announceNow || !line) say();
    else announceTimer = later(say, 450);
    paintView();
    return shown;
  }
  const openedByFilter = new Set();

  function clearFilters() {
    let changed = false;
    if (search.value) { search.value = ""; changed = true; }
    if (changedOnly) { changedOnly = false; changedButton.setAttribute("aria-pressed", "false"); changed = true; }
    if (changed) apply({ announceNow: true });
  }

  search.addEventListener("input", () => apply());
  search.addEventListener("focus", loadCopy);
  search.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && search.value) {
      e.preventDefault();
      e.stopPropagation();
      search.value = "";
      apply({ announceNow: true });
    } else if (e.key === "Enter") {
      e.preventDefault();
      const first = items.find((it) => present(it) && !it.el.closest("[data-settings-hidden]"));
      if (!first || !search.value.trim()) return;
      const target = first.el.querySelector("input:not([type=hidden]):not([hidden]):not([aria-hidden='true']), select:not([aria-hidden='true']), textarea, button:not(.settings-reset), a[href]") || first.el;
      reveal(target, { flash: true, keepFilter: true });
    }
  });
  changedButton.addEventListener("click", () => {
    changedOnly = !changedOnly;
    changedButton.setAttribute("aria-pressed", String(changedOnly));
    apply({ announceNow: true });
    if (changedOnly) toTop();
  });
  clearButton.addEventListener("click", () => {
    search.value = "";
    apply({ announceNow: true });
    search.focus();
  });
  showAll.addEventListener("click", () => {
    clearFilters();
    changedButton.focus({ preventScroll: true });
  });
  emptyButton.addEventListener("click", () => {
    clearFilters();
    search.focus();
  });

  /* "/" puts focus in the search on this page, as Ctrl+K opens the
     site's own. A one-key shortcut, so the switch that turns those off
     turns this off too (WCAG 2.1.4). Registered on window, in the
     capture phase, so it runs before shortcuts.js. */
  const singleKeyOff = () => !!(document.getElementById("pref-singleKeyShortcutsOff") || {}).checked;
  const keyHint = document.getElementById("settings-search-key");
  function paintKeyHint() {
    const off = singleKeyOff();
    if (keyHint) keyHint.hidden = off;
    if (off) search.removeAttribute("aria-keyshortcuts");
    else search.setAttribute("aria-keyshortcuts", "/");
  }
  /* Not over another dialog; in the Settings dialog, not over one other
     than itself. */
  const overDialog = () => [...document.querySelectorAll("dialog[open]")].some((d) => !d.contains(main));
  on(window, "keydown", (e) => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    const tag = (t && t.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
    if (singleKeyOff() || overDialog()) return;
    e.preventDefault();
    e.stopPropagation();
    /* On a phone the search is on the list. */
    if (!filtering && shell.dataset.view === "group" && !wide.matches) { viewBefore = "list"; paintView(); }
    search.focus();
    search.select();
  }, true);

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
  /* Show the group (and the sub-page) that holds it, scroll it clear of
     the header, put focus on it and, for a setting or a box, light it
     up briefly. */
  function reveal(target, { focus = true, flash: doFlash = true, smooth = false, keepFilter = false } = {}) {
    if (!target || !document.contains(target)) return;
    /* The list itself: on a phone, back to it. */
    if (bar.contains(target)) {
      if (filtering) clearFilters();
      if (!wide.matches) { viewBefore = "list"; paintView(); toTop(); }
      if (focus) { const a = groupLinks[0]; try { if (a) a.focus({ preventScroll: true }); } catch {} }
      return;
    }
    if (filtering && (!keepFilter || target.closest("[data-settings-hidden]"))) clearFilters();
    for (let d = target.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    const pane = target.closest("[data-settings-pane]");
    const page = target.closest("[data-settings-sub]");
    if (pane && !filtering && (pane !== current || page !== sub || shell.dataset.view !== "group")) show(pane, { subPage: page, top: false });
    const isPane = target === pane;
    const isSub = target === page;
    const section = target.matches(".settings-section") ? target : null;
    /* The first category of a group is the group: from its top. */
    const first = isPane || isSub || (section && pane && section === pane.querySelector(".settings-section"));
    const box = section || isPane || isSub ? null : target.closest(".settings__row, .settings-card, .settings-group, .settings-section");
    const anchor = first ? (isSub ? page : pane) : section || box || target;
    const y = (first ? shell : anchor).getBoundingClientRect().top + scroller.top - obscuredTop() - (first ? 0 : 12);
    if (!first || scroller.top > y) scroller.to(y, smooth && !reduceMotion() ? "smooth" : "auto");
    if (focus) {
      const FOCUSABLE = "input:not([type=hidden]):not([hidden]):not([aria-hidden='true']), select:not([aria-hidden='true']), textarea, button:not(.settings-reset), a[href], summary";
      let f = target;
      if (first || section || !target.matches(FOCUSABLE + ", [tabindex]")) {
        f = (box && box.matches(".settings__row") && box.querySelector(FOCUSABLE))
          || anchor.querySelector(":scope > .settings-sub__title, h2[tabindex], h3, h2") || anchor;
        if (!f.matches(FOCUSABLE + ", [tabindex]")) f.setAttribute("tabindex", "-1");
      }
      try { f.focus({ preventScroll: true }); } catch {}
    }
    if (doFlash && box && !box.matches(".settings-section")) flash(box);
  }
  /* The element an address names: the id itself, or the one an id that
     has left the page now leads to. */
  const byHash = (hash) => {
    if (!hash || hash.length < 2) return null;
    let id = "";
    try { id = decodeURIComponent(hash.slice(1)); } catch { return null; }
    return document.getElementById(id)
      || (ALIASES[id] && document.getElementById(ALIASES[id]))
      || (/-hint$/.test(id) && (document.getElementById(id.replace(/-hint$/, "")) || document.getElementById(id.replace(/-hint$/, "-name"))))
      || null;
  };
  const ours = (el) => !!el && (main.contains(el) || bar.contains(el));
  on(document, "click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !ours(a) || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = byHash(a.hash);
    if (!ours(el)) return;
    e.preventDefault();
    addressHash(a.hash, main);
    reveal(el, { smooth: true });
  });
  const follow = (opts) => {
    const el = byHash(location.hash);
    if (ours(el)) { reveal(el, opts); return; }
    /* No part named: the list on a phone, the first group on a computer. */
    if (location.hash.length > 1 || filtering) return;
    if (wide.matches) show(paneOf("typing-test") || panes[0]);
    else { viewBefore = "list"; paintView(); }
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
  /* What a row of the list, or a row that opens a picker, shows at its
     right: the value of the control it names. */
  const VALUES = {
    theme: () => themeName(),
    profile: () => shortValue(document.getElementById("profile-select")),
    account: () => { const out = document.getElementById("account-signed-out"); return out && !out.hidden ? "Signed out" : out ? "Signed in" : ""; },
  };
  function paintStart() {
    for (const v of shell.querySelectorAll("[data-start-for]")) {
      const f = VALUES[v.dataset.startFor];
      v.textContent = f ? f() : shortValue(document.getElementById(v.dataset.startFor));
    }
    const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    set("settings-theme-name", themeName());
    set("pref-background-value", shortValue(document.getElementById("pref-background")));
    set("results-card-value", shortValue(document.getElementById("pref-resultsCard")));
  }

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
    paintStart();
    paintKeyHint();
    preview.paint();
    if (search.value.trim() || changedOnly) apply();
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(refresh); } };
  main.addEventListener("change", queue);
  main.addEventListener("input", queue);
  main.addEventListener("click", (e) => { if (e.target.closest("[data-pref-auto], .toggle, .theme-card, .bg-card, .btn")) later(queue, 0); });

  /* The group that shows as the page opens: the one the address names,
     else, on a computer, Typing test. */
  if (!current && wide.matches) current = paneOf("typing-test") || panes[0];
  refresh();
  paintView();
  /* A link to a setting (/settings/#result-tags): the page is still
     filling in when it opens (presets and tags, rows that show only for
     another choice, the fonts), and what grows above the target would
     push it under the header. Put it back each time something has
     filled in, until the reader moves the page themselves. */
  const first = byHash(location.hash);
  let settle = () => {};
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
     system changes the mark, the list's value and the preview's colors. */
  const themeWatch = new MutationObserver(queue);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (signal) signal.addEventListener("abort", () => themeWatch.disconnect());
  /* Signing in or out changes the Account row's value. */
  const signedOut = document.getElementById("account-signed-out");
  if (signedOut) {
    const accountWatch = new MutationObserver(queue);
    accountWatch.observe(signedOut, { attributes: true, attributeFilter: ["hidden"] });
    if (signal) signal.addEventListener("abort", () => accountWatch.disconnect());
  }

  return { refresh, reveal, items, settle: () => settle() };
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
  const val = (id) => { const el = document.getElementById(id); return el ? (el.type === "checkbox" ? el.checked : el.value) : null; };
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
    if (t.animate) t.animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: 320, easing: "ease-out" });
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
    caret.style.left = c.offsetLeft + "px";
    caret.style.top = c.offsetTop + "px";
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
    box.dataset.smooth = val("set-smooth-caret") === false ? "off" : (val("pref-caretSmoothSpeed") || "medium");
    const l = cursorNow();
    caret.className = "tt-caret tt-caret--" + l.shape;
    applyCursorLook(box, l);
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
  for (const id of ["set-caret", "set-smooth-caret", "pref-caretSmoothSpeed", "pref-cursorColor", "pref-cursorBlink", "pref-wordEffect",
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
  return { paint };
}
