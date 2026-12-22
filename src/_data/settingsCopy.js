/* The words of every setting, for templates: the Settings page
   (partials/settings/), Test rules and the More menu beside a test
   (partials/practice/shell/). Read from the one file that holds them
   (assets/js/util/settings-copy.js), so a page cannot name a setting in
   words of its own. scripts/check-settings-copy.mjs fails a Settings
   part that tries.

   Each reader returns HTML as the template would have written it, so
   print it with `| safe`:

     {{ settingsCopy.label("pref-minWpm") | safe }}
     {{ settingsCopy.hint("pref-typingFont", { fonts: typingFonts.length - 1 }) | safe }}
     {{ settingsCopy.options("pref-textIndent", "0") | safe }}
     {{ settingsCopy.title("cursor") | safe }}

   A reader throws on an id it does not know, so a mistyped id stops the
   build and never prints an empty label. */
import { categories, groups, controls, renames, labelOf, choiceOf, titleOf, fill } from "../assets/js/util/settings-copy.js";
import site from "./site.js";
import settingsGroups from "./settingsGroups.js";
import { helpShows } from "../../scripts/lib/help-switch.mjs";

const accounts = site.accounts.enabled;

function control(id) {
  const c = controls[id];
  if (!c) throw new Error(`settingsCopy: no control "${id}"`);
  return c;
}
function titled(id) {
  const row = groups[id] || categories.find((c) => c.id === id);
  if (!row) throw new Error(`settingsCopy: no group or category "${id}"`);
  return row;
}

/* A control's name as its row prints it: the name, the speed unit where
   it takes one, and the words only a screen reader says. `where` asks
   for the name alone ("plain"), or the name another place uses ("start",
   "quick", "header"; labelOf in settings-copy.js). */
function label(id, where) {
  const c = control(id);
  if (where) return labelOf(id, where === "plain" ? undefined : where);
  return c.label
    + (c.unit === "speed" ? " (<span data-speed-unit>wpm</span>)" : "")
    + (c.spoken ? `<span class="visually-hidden">${c.spoken}</span>` : "");
}

/* A control's explanation, in this build's words, with the numbers the
   template counted put in. */
function hint(id, vars) {
  const c = control(id);
  /* A build with no Umami id counts no visits (site.umami): the one row
     whose words name Umami says what is left, the site totals. */
  const text = (accounts && !site.umami.enabled && c.hintNoUmami) || (accounts && c.hintAccounts) || c.hint;
  if (!text) throw new Error(`settingsCopy: "${id}" has no hint`);
  return fill(text, vars);
}

/* The <option> elements of a list whose choices are all in the data,
   one to a line at `indent` spaces (the first line's indent is the
   template's own), under an <optgroup> for each heading; -1 puts them
   on one line. `selected` is the value the page starts on. */
function options(id, selected, indent = 10) {
  const c = control(id);
  if (!c.choices || !c.choices.length) throw new Error(`settingsCopy: "${id}" has no choices`);
  /* A choice marked accountsOnly is in the list only in a build with
     accounts (release 51's The typical typist). */
  const choices = c.choices.filter((o) => accounts || !o.accountsOnly);
  /* The closed list shows a choice's short words when it has them, so a
     name stays on one line; the full words are its title. */
  const option = (o) => `<option value="${o.value}"${selected != null && String(selected) === o.value ? " selected" : ""}${o.short && o.short !== o.label ? ` title="${o.label.replace(/"/g, "&quot;")}"` : ""}>${o.short || o.label}</option>`;
  if (indent < 0) return choices.map(option).join("");
  const pad = " ".repeat(indent);
  const lines = [];
  let open = null;
  for (const o of choices) {
    const g = o.group || null;
    if (g !== open) {
      if (open) lines.push(`${pad}</optgroup>`);
      if (g) lines.push(`${pad}<optgroup label="${g}">`);
      open = g;
    }
    lines.push(`${pad}${g ? "  " : ""}${option(o)}`);
  }
  if (open) lines.push(`${pad}</optgroup>`);
  return lines.join("\n").slice(indent);
}

/* A group's or a category's line under its heading, in this build's
   words. */
function sub(id, vars) {
  const row = titled(id);
  const text = (accounts && row.subAccounts) || row.sub;
  if (!text) throw new Error(`settingsCopy: "${id}" has no line under its heading`);
  return fill(text, vars);
}

/* The one short note a group may keep under its rows (decision 3), in
   this build's words. */
function footnote(id, vars) {
  const g = groups[id];
  if (!g) throw new Error(`settingsCopy: no group "${id}"`);
  const text = (accounts && g.footnoteAccounts) || g.footnote;
  return text ? fill(text, vars) : "";
}

/* The heading in the guide (heading ids are on /guide/all/#id) that a group's information
   button opens: the group's own `guide`, else the one most of its
   controls name, else the guide's chapter on settings. */
function guide(id) {
  const g = groups[id];
  if (!g) throw new Error(`settingsCopy: no group "${id}"`);
  if (g.guide) return g.guide;
  const votes = new Map();
  for (const c of Object.values(controls)) if (c.group === id && c.guide) votes.set(c.guide, (votes.get(c.guide) || 0) + 1);
  const best = [...votes].sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : "settings";
}

/* The i box of a group's page (release 222; plans/quiet.md, "The quiet
   pass", item 1). Each group of Settings has one i button, beside its
   large title, in place of one on every titled group of rows, and the
   notes that stood under the rows are lines of its window, so the page
   shows names and controls. Returns { guide, html }:

     guide   the guide's heading the window's More in the Field Manual
             opens: the first group's, passing over the guide's general
             chapter on settings
     html    the window's words. First the opening of that heading of
             the guide; then, in page order, a line for each group that
             brings another heading of the guide or a note, led by its
             name: the category's title for the first group of a
             category that shares the page (Text and cursor, Privacy),
             else the group's `lead` or its own title. A group with no title of its
             own brings only its note, led by its category's title. The guide's words are not copied
             here: each <span data-guide-opening> is filled when the
             site is built, from the built guide (eleventy.config.js,
             scripts/lib/guide-sheets.mjs, fillOpenings), as every other
             information sheet is; a group's note rides on its span
             (data-note) and follows the opening, unless the opening
             already says it. A note that `beside` keeps under its
             rows is not repeated. */
function about(pageId) {
  const page = settingsGroups.groups.find((g) => g.id === pageId);
  if (!page) throw new Error(`settingsCopy: no group of Settings "${pageId}"`);
  const cats = page.parts.map((id) => categories.find((c) => c.id === id)).filter((c) => c && (accounts || !c.accountsOnly));
  const list = cats.flatMap((c, ci) => (c.groups || []).filter((g) => (accounts || !g.accountsOnly) && helpShows(g, accounts)).map((g, gi) => ({ c, g, lead: g.lead || (gi === 0 && ci > 0 ? c.title : g.title) })));
  const main = (list.find(({ g }) => guide(g.id) !== "settings") || list[0]).g;
  const top = guide(main.id);
  const seen = new Set([top]);
  const span = (id, note = "") => `<span data-guide-opening="${id}"${note ? ` data-note="${note.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[ch]))}"` : ""}></span>`;
  const items = [];
  for (const { c, g, lead } of list) {
    const sec = lead && guide(g.id) !== "settings" && !seen.has(guide(g.id)) ? guide(g.id) : null;
    const note = g.beside ? "" : footnote(g.id);
    if (!sec && !note) continue;
    if (sec) seen.add(sec);
    items.push(`<div class="settings-about__item"><dt>${lead || c.title}</dt><dd>${sec ? span(sec, note) : note}</dd></div>`);
  }
  return {
    guide: top,
    html: `<p>${span(top)}</p>` + (items.length ? `<dl class="settings-about">${items.join("")}</dl>` : ""),
  };
}

export default {
  categories,
  groups,
  controls,
  renames,
  label,
  hint,
  options,
  /* One choice's words, where the template writes the <option> itself. */
  choice: (id, value, short) => choiceOf(id, value, short),
  /* A group's or a category's heading; `short` for the words Quick
     settings uses. */
  title: (id, short) => titleOf(id, short),
  sub,
  footnote,
  guide,
  about,
};
