/* The list of Settings' groups, on /settings/ and in the Settings
   dialog: the value at the right of a group's row, and Show only
   changed (the owner, November 22, 2026: "Add back the show only changed
   and the values on its group rows", as the one page had them before
   release 128).

   The values. A row names what it shows (data-start-for): a control's
   id, or "theme", "profile" or "account". No control is on the list, so
   each is read from the profile, and a list's choice is named by the
   words its group's page shows for it, up to the first colon or comma
   ("English 1k", "JetBrains Mono"), from #settings-state, which the
   build writes from the group pages (scripts/lib/settings-pages.mjs,
   settingsState). A value that does not fit beside its group's name is
   left out, never cut.

   Show only changed, beside the title. On, the list keeps only the groups with a setting
   changed from its default, and a group's page only its changed
   settings, each with its Reset (pages/settings-page.js). A group is
   changed when one of its settings, read as the command line reads it
   (command-line.js, readSetting, from /data/commands.json), is not its
   default; check-settings-pages holds the list to what each group's own
   page marks. The switch holds while the tab is open, across the list
   and the group pages, as it held on the one page while it was open: it
   is kept in this tab's sessionStorage, written only when it is turned
   on, and gone when it is turned off or the tab is closed. */
import { getActive, testConfig } from "../profiles.js";
import { isCustomThemeChoice } from "../util/custom-theme.js";
import { themedName } from "../engine/themed-lists.js";
import { mixName } from "../word-mixes.js";
import { signedInAccount } from "../sync/keep-marks.js";

const KEY = "tt:settings-changed-only";
export function changedOnly() {
  try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; }
}
export function setChangedOnly(on) {
  try { if (on) sessionStorage.setItem(KEY, "1"); else sessionStorage.removeItem(KEY); } catch {}
}

function stateOf(root) {
  const el = root.querySelector("#settings-state");
  try { return JSON.parse(el ? el.textContent : "{}") || {}; } catch { return {}; }
}
const prefs = () => { try { return getActive().preferences || {}; } catch { return {}; } };

/* The theme's name: "Your own" for one built in Settings, else the name
   of the theme in use. */
function themeName(state) {
  try { if (isCustomThemeChoice(prefs())) return "Your own"; } catch {}
  const id = document.documentElement.getAttribute("data-theme") || "light";
  return (state.themes || {})[id] || "";
}
function themeChanged() {
  try { if (isCustomThemeChoice(prefs())) return true; } catch {}
  return !["light", "dark"].includes(document.documentElement.getAttribute("data-theme") || "light");
}
function valueOf(what, state) {
  if (what === "theme") return themeName(state);
  if (what === "profile") { try { return getActive().name || ""; } catch { return ""; } }
  if (what === "account") return signedInAccount() ? "Signed in" : "Signed out";
  let p = {};
  try { p = getActive() || {}; } catch {}
  const s = p.settings || {};
  const now = what === "set-language" ? s.language
    : what === "set-layout" ? s.layout
    : /^pref-/.test(what) ? (p.preferences || {})[what.slice(5)] : undefined;
  /* A font of your own, named on its page, is the font in use. */
  if (what === "pref-typingFont" && (p.preferences || {}).typingFontLocal) return String(p.preferences.typingFontLocal);
  const names = (state.values || {})[what] || {};
  const v = now == null || now === "" ? state.defaults && state.defaults[what] : now;
  return names[v] || (what === "set-language" ? themedName(v) || mixName(v) : "");
}

const FRACTIONS = new Set(["soundVolume", "gameSoundVolume", "gameMusicVolume", "bgVolume", "keyboardSize", "speechRate", "speechVolume"]);
/* What a group's page marks as changed, for the settings the command
   line cannot read (a slider, a number, a color). */
function otherChanged(row) {
  const key = row.id.replace(/^pref-/, "");
  const v = prefs()[key];
  if (row.dflt === undefined) {
    /* Automatic, unless chosen. 0 is Automatic for a size or a width,
       and a choice for the room after a paragraph. */
    return key === "paraGap" ? v != null && v !== "" : !!v;
  }
  if (/^min(Wpm|Acc|Burst)$/.test(key)) return !!testConfig()[key];
  if (v == null || v === "") return false;
  /* Kept as a fraction, shown as a percent. */
  if (FRACTIONS.has(key)) return Math.round(Number(v) * 100) !== Number(row.dflt);
  return String(v) !== String(row.dflt);
}

/* A list that shows two other settings, and saves them (pages/
   settings-typing.js): the test's bar, from Hide the bar and Hide the
   modes. */
const OWN = {
  "pref-testBar": () => !!(prefs().hideUI || prefs().hideToolbar),
};

let commands = null;
function loadCommands() {
  if (!commands) {
    const V = window.__cssVersion ? "?v=" + window.__cssVersion : "";
    commands = Promise.all([
      fetch("/data/commands.json" + V, { credentials: "same-origin" }).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
      import("../command-line.js"),
    ]);
    commands.catch(() => { commands = null; });
  }
  return commands;
}

/* The groups with a setting changed from its default, by id. */
export function changedGroups() {
  return loadCommands().then(([data, cl]) => {
    const out = new Set();
    if (themeChanged()) out.add("look");
    for (const row of data.rows || []) {
      const g = (/^\/settings\/([a-z-]+)\/$/.exec(row.page || "") || [])[1];
      if (!g || out.has(g) || row.modOption) continue;
      let changed = false;
      if (OWN[row.id]) changed = OWN[row.id]();
      else if (row.kind === "switch" || row.kind === "select") {
        const now = cl.readSetting(row);
        if (now === undefined || row.dflt === undefined) continue;
        changed = row.kind === "switch" ? !!now !== row.dflt : String(now) !== String(row.dflt);
      } else {
        changed = otherChanged(row);
      }
      if (changed) out.add(g);
    }
    return out;
  });
}

/* The list: its values, and Show only changed. */
export function mountGroupList({ signal } = {}) {
  const list = document.getElementById("start-here");
  const box = document.getElementById("settings-changed-only");
  const none = document.getElementById("settings-changed-none");
  if (!list) return { refresh() {} };
  const state = stateOf(document);
  const rows = [...list.querySelectorAll("[data-settings-group]")];

  /* A value is left out where it would push the row past its width. */
  function fit() {
    for (const v of list.querySelectorAll("[data-start-for]")) {
      v.hidden = !v.textContent;
      if (v.hidden) continue;
      if (v.scrollWidth > v.clientWidth + 1) v.hidden = true;
    }
  }
  function paintValues() {
    for (const v of list.querySelectorAll("[data-start-for]")) v.textContent = valueOf(v.dataset.startFor, state);
    fit();
  }
  /* The rows of the groups: every one, or only those in `keep`. */
  const surface = rows.length ? rows[0].closest(".glist__group") : null;
  function show(keep) {
    for (const r of rows) r.closest("li").hidden = !!keep && !keep.has(r.dataset.settingsGroup);
    const empty = !!keep && keep.size === 0;
    if (surface) surface.hidden = empty;
    if (none) none.hidden = !empty;
    list.toggleAttribute("data-changed-only", !!keep);
    document.documentElement.removeAttribute("data-settings-changed-wait");
    fit();
  }
  let asked = 0;
  function paintFilter() {
    const ask = ++asked;
    if (!(box && box.checked)) { show(null); return Promise.resolve(); }
    return changedGroups().then((groups) => {
      if (ask === asked && !(signal && signal.aborted)) show(groups);
    }, () => {
      /* Not loaded (offline, with nothing cached): every group stays. */
      if (ask === asked) show(null);
    });
  }
  if (box) {
    box.checked = changedOnly();
    box.addEventListener("change", () => {
      setChangedOnly(box.checked);
      paintFilter();
    });
  }
  paintValues();
  paintFilter();
  window.addEventListener("resize", fit, { signal });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  /* A theme put on from the header changes the Look row's value. */
  const watch = new MutationObserver(() => { paintValues(); if (box && box.checked) paintFilter(); });
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (signal) signal.addEventListener("abort", () => watch.disconnect());
  return { refresh() { paintValues(); return paintFilter(); }, ready: () => paintFilter() };
}

/* The groups beside a group's page on a computer (partials/settings/
   sidebar.njk): each group's value, as the list shows it, painted again
   when a control of the page changes or the theme does. A value too
   long for its row is left out, never cut. */
export function mountSideList({ signal } = {}) {
  const side = document.getElementById("settings-side");
  if (!side) return { refresh() {} };
  const state = stateOf(side);
  function paint() {
    for (const v of side.querySelectorAll("[data-start-for]")) {
      v.textContent = valueOf(v.dataset.startFor, state);
      v.hidden = !v.textContent;
      if (!v.hidden && v.getClientRects().length && v.scrollWidth > v.clientWidth + 1) v.hidden = true;
    }
  }
  paint();
  let t = 0;
  const later = () => { clearTimeout(t); t = setTimeout(paint, 60); };
  const main = document.getElementById("settings-main");
  if (main) main.addEventListener("change", later, { signal });
  window.addEventListener("resize", later, { signal });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
  const watch = new MutationObserver(later);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (signal) signal.addEventListener("abort", () => { watch.disconnect(); clearTimeout(t); });
  return { refresh: paint };
}
