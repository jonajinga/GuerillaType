/* Find a setting, on /settings/ (release 128, plans/menus.md, answer 3:
   "Search at the top finds any setting and opens its page at it").

   The settings it looks through are /data/settings.json, written at the
   end of the build from the group pages themselves
   (scripts/lib/settings-pages.mjs): each setting's name, its group's
   page, the id its link lands on, and every other word it is found by
   (what the page used to say under it, the names it had, its search
   words, its choices). The file is asked for when the search is first
   used. A match is a link to its group's page at the setting, which
   settings-page.js scrolls to, focuses and lights for a moment.

   While the search has words in it, the matches take the list's place;
   Escape or Clear search brings the list back. Enter opens the first
   match. "/" puts focus in the search, as Ctrl+K opens the site's own;
   a one-key shortcut, so the switch that turns those off turns this off
   too (WCAG 2.1.4).

   Under the list, Show only changed, and at each group's right its
   value: pages/settings-changed.js.

   settingAddress(id) is the page of any id, for a link to a setting
   that is not on the page it is followed from. */
import { getActive } from "../profiles.js";
import { mountGroupList } from "./settings-changed.js";

const normalize = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
const V = window.__cssVersion ? "?v=" + window.__cssVersion : "";

let data = null;
export function loadSettingsData() {
  if (!data) {
    data = fetch("/data/settings.json" + V, { credentials: "same-origin" })
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
    data.catch(() => { data = null; });
  }
  return data;
}

/* The address of the page that holds an id: "/settings/look/#pref-theme",
   or "/settings/" when no group's page has it. */
export function whereIn(where, id) {
  if (!where || !id) return null;
  const ids = where.ids || {}, aliases = where.aliases || {};
  const to = ids[id] ? id : ids[aliases[id]] ? aliases[id] : ids[id.replace(/-hint$/, "")] ? id.replace(/-hint$/, "") : ids[id.replace(/-hint$/, "-name")] ? id.replace(/-hint$/, "-name") : null;
  if (!to) return null;
  return `/settings/${ids[to]}/` + ((where.groups || []).includes(to) ? "" : "#" + to);
}
export function settingAddress(id) {
  return loadSettingsData().then((d) => whereIn(d.where, id) || "/settings/").catch(() => null);
}

export function mountFind({ signal } = {}) {
  const search = document.getElementById("settings-search");
  const status = document.getElementById("settings-search-status");
  const results = document.getElementById("settings-results");
  const list = document.getElementById("settings-results-list");
  const groupsList = document.getElementById("start-here");
  const empty = document.getElementById("settings-empty");
  const emptyText = document.getElementById("settings-empty-text");
  const emptyButton = document.getElementById("settings-empty-clear");
  const clearButton = document.getElementById("settings-search-clear");
  const keyHint = document.getElementById("settings-search-key");
  const changedSwitch = document.querySelector(".settings-hub__head .page-title__actions");
  if (!search || !list) return { refresh() {}, settle() {}, reveal() {} };
  let items = null;
  /* Enter pressed before the settings were here: the first match opens
     when they are. One pressed before this ran is marked on the field
     (settings.njk). */
  let enter = search.hasAttribute("data-enter");
  function openFirst() {
    enter = false;
    search.removeAttribute("data-enter");
    /* The first a person can see: in a child's place some are hidden. */
    const a = search.value.trim() ? [...list.querySelectorAll("a")].find((x) => x.getClientRects().length) : null;
    if (a) a.click();
  }
  let announceTimer = 0;
  if (signal) signal.addEventListener("abort", () => clearTimeout(announceTimer));
  const chevron = (groupsList && groupsList.querySelector(".glist__chevron")) || null;

  function load() {
    loadSettingsData().then((d) => {
      items = d.find.map((it) => ({ ...it, n: normalize(it.name), all: normalize(it.name + " " + it.where + " " + it.words) }));
      if (search.value.trim()) apply();
      if (enter) openFirst();
    }).catch(() => {
      if (search.value.trim()) say("The settings did not load. Check your connection, then try again.", true);
    });
  }
  function say(line, now) {
    clearTimeout(announceTimer);
    if (now || !line) status.textContent = line;
    else announceTimer = setTimeout(() => { status.textContent = line; }, 450);
  }
  function row(it) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "glist__row";
    a.href = `/settings/${it.group}/#${encodeURIComponent(it.id)}`;
    a.dataset.settingsMatch = it.id;
    const label = document.createElement("span");
    label.className = "glist__label";
    label.textContent = it.name;
    const sub = document.createElement("span");
    sub.className = "glist__sub";
    sub.textContent = it.where;
    label.append(sub);
    a.append(label);
    if (chevron) a.append(chevron.cloneNode(true));
    li.append(a);
    return li;
  }
  function apply({ now = false } = {}) {
    const raw = search.value.replace(/\s+/g, " ").trim();
    const words = normalize(raw).split(" ").filter(Boolean);
    clearButton.hidden = !search.value;
    const on = words.length > 0;
    if (groupsList) groupsList.hidden = on;
    /* Show only changed is for the list, which a search takes the place of. */
    if (changedSwitch) changedSwitch.hidden = on;
    if (!on) {
      results.hidden = true;
      empty.hidden = true;
      list.replaceChildren();
      say("", true);
      return 0;
    }
    if (!items) { load(); return 0; }
    /* A setting whose name holds the words comes first, then one found by
       its other words, each in page order. */
    const found = items.filter((it) => words.every((w) => it.all.includes(w)));
    const named = found.filter((it) => words.every((w) => it.n.includes(w)));
    const shown = [...named, ...found.filter((it) => !named.includes(it))];
    list.replaceChildren(...shown.map(row));
    results.hidden = !shown.length;
    const q = `“${raw}”`;
    const line = shown.length ? `${shown.length} ${shown.length === 1 ? "setting matches" : "settings match"} ${q}.` : `No settings match ${q}.`;
    if (!shown.length) emptyText.textContent = `${line} Try a shorter word, or another word for the same thing, such as font, sound or keyboard.`;
    empty.hidden = !!shown.length;
    say(line, now);
    return shown.length;
  }
  function clear() {
    search.value = "";
    apply({ now: true });
  }

  search.addEventListener("focus", load);
  search.addEventListener("input", () => { enter = false; apply(); });
  search.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && search.value) {
      e.preventDefault();
      e.stopPropagation();
      clear();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (items) openFirst();
      else enter = !!search.value.trim();
    }
  });
  clearButton.addEventListener("click", () => { clear(); search.focus(); });
  emptyButton.addEventListener("click", () => { clear(); search.focus(); });

  /* "/" puts focus in the search. Registered on window, in the capture
     phase, so it runs before shortcuts.js. Not over another dialog; in
     the Settings dialog, not over one other than itself. */
  const singleKeyOff = () => { try { return !!(getActive().preferences || {}).singleKeyShortcutsOff; } catch { return false; } };
  const off = singleKeyOff();
  if (keyHint) keyHint.hidden = off;
  if (off) search.removeAttribute("aria-keyshortcuts");
  else search.setAttribute("aria-keyshortcuts", "/");
  const overDialog = () => [...document.querySelectorAll("dialog[open]")].some((d) => !d.contains(search));
  window.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    const tag = (t && t.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
    if (singleKeyOff() || overDialog()) return;
    e.preventDefault();
    e.stopPropagation();
    search.focus();
    search.select();
  }, { capture: true, signal });

  /* The values on the groups' rows, and Show only changed
     (pages/settings-changed.js). */
  const groupList = mountGroupList({ signal });

  /* Words sent from the field beside a group's page on a computer
     (partials/settings/sidebar.njk): /settings/?q=font. */
  if (!search.value.trim() && !search.closest("dialog")) {
    const q = new URLSearchParams(location.search).get("q");
    if (q && q.trim()) search.value = q.trim().slice(0, 80);
  }
  /* Back to this page with words still in the field (the browser keeps them). */
  if (search.value.trim()) load();
  const shell = document.getElementById("settings-shell");
  if (shell) shell.setAttribute("data-mounted", "");
  return { refresh() { groupList.refresh(); }, settle() {}, reveal() {}, apply, items: [] };
}
