/* Settings in short pages (release 128, plans/menus.md, answer 3): what
   the build knows about them, read from the built group pages, so it
   cannot drift from them.

     settingsWhere(pages)   { ids, aliases, groups }: the group page each
                            id inside a group is on (ids), the ids that
                            left the page and the id each now leads to
                            (scripts/lib/anchors/settings-ids.json), and
                            the groups. /settings/ sends an old address,
                            /settings/#<id>, to its page with it; the
                            Settings dialog does the same (panels.js).
     settingsFind(pages, copy, meta, { themes })
                            the settings Find a setting looks through,
                            in page order: { name, id, group, words },
                            id being the element its link lands on, and
                            words every other word it is found by (what
                            the page used to say under it, the names it
                            had, its search words, its choices, its
                            group's and category's titles).

     settingsState(pages, meta, { themes, values })
                            what the list of groups shows at each row's
                            right without its controls: for each list a
                            row names (`values`, from settingsGroups.js),
                            its choices' short names ("English 1k", up
                            to the first colon or comma, as the one page
                            showed them) and its default; and each
                            theme's name. Written into /settings/
                            (#settings-state) for pages/settings-changed.js.

   `pages` is [[group id, the page's HTML], ...]. Written by
   eleventy.config.js to /data/settings.json and into /settings/
   itself; read by the gates through settingsPath() below. */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "./command-index.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

function* walk(node) {
  for (const k of node.kids) if (typeof k !== "string") { yield k; yield* walk(k); }
}
const hasClass = (n, c) => (" " + (n.attrs.class || "") + " ").includes(" " + c + " ");
const closest = (n, test) => { for (let p = n; p; p = p.parent) if (test(p)) return p; return null; };
function text(node, skip = () => false) {
  let s = "";
  for (const k of node.kids) {
    if (typeof k === "string") s += k;
    else if (!skip(k) && k.tag !== "script" && k.tag !== "style") s += text(k, skip);
  }
  return s;
}
const clean = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const paneOf = (root) => [...walk(root)].find((n) => n.attrs["data-settings-pane"]);

export function settingsWhere(pages) {
  const list = JSON.parse(readFileSync(join(ROOT, "scripts/lib/anchors/settings-ids.json"), "utf8"));
  const ids = {};
  for (const [group, html] of pages) {
    const pane = paneOf(parse(html));
    if (!pane) throw new Error(`settings: the page of ${group} has no group in it`);
    for (const n of walk(pane)) if (n.attrs.id && !(n.attrs.id in ids)) ids[n.attrs.id] = group;
  }
  /* Only the aliases that lead to a page of this build: without accounts
     the old Account card's ids lead nowhere, and are not named. */
  const aliases = Object.fromEntries(Object.entries(list.aliases).filter(([, to]) => to in ids));
  return { ids, aliases, groups: pages.map(([g]) => g) };
}

export function settingsState(pages, meta, { themes = [], values = [] } = {}) {
  const want = new Set(values.filter((v) => /^(set|pref)-/.test(v)));
  const out = { values: {}, defaults: {}, themes: Object.fromEntries(themes.map((t) => [t.id, t.name])) };
  for (const [, html] of pages) {
    for (const n of walk(parse(html))) {
      if (n.tag !== "select" || !want.has(n.attrs.id) || out.values[n.attrs.id]) continue;
      const names = {};
      for (const o of walk(n)) if (o.tag === "option" && (o.attrs["data-find"] === undefined || o.attrs.value)) names[o.attrs.value ?? clean(text(o))] = clean(text(o)).split(/[:,]/)[0].trim();
      out.values[n.attrs.id] = names;
      const d = meta.DEFAULTS[n.attrs.id];
      if (typeof d === "string" && d !== meta.AUTO && d !== meta.MARKUP) out.defaults[n.attrs.id] = d;
    }
  }
  const missing = [...want].filter((id) => !out.values[id]);
  if (missing.length) throw new Error(`settings: no group page has the list ${missing.join(", ")}, which a row of the list shows`);
  return out;
}

export function settingsFind(pages, copy, meta, { themes = [] } = {}) {
  /* The words util/settings-copy.js keeps for an id. */
  const copyWords = {};
  for (const [id, c] of Object.entries(copy.controls)) copyWords[id] = [clean(c.hint), clean(c.hintAccounts), (c.oldNames || []).join(" "), c.shortLabel || "", c.startLabel || ""].join(" ");
  for (const [id, g] of Object.entries(copy.groups)) copyWords[id] = [clean(g.sub), clean(g.footnote)].join(" ");
  const out = [];
  for (const [group, html] of pages) {
    const root = parse(html);
    const pane = paneOf(root);
    const groupTitle = clean(text([...walk(pane)].find((n) => /^h[12]$/.test(n.tag)) || { kids: [] }));
    const all = [...walk(pane)];
    const labels = new Map();
    for (const n of all) if (n.tag === "label" && n.attrs.for) labels.set(n.attrs.for, n);
    const rows = all.filter((n) => (hasClass(n, "settings__row") || hasClass(n, "settings-card") || n.attrs.id === "look-preview")
      && (hasClass(n, "settings-card") || !closest(n.parent, (p) => hasClass(p, "settings-card"))));
    for (const el of rows) {
      const inside = [...walk(el)];
      const section = closest(el, (p) => hasClass(p, "settings-section"));
      const sectionTitle = section ? clean(text([...walk(section)].find((n) => /^h[12]$/.test(n.tag)) || { kids: [] })) : "";
      const box = closest(el.parent, (p) => hasClass(p, "settings-group") || hasClass(p, "settings__group"));
      const boxTitleNode = box && [...walk(box)].find((n) => hasClass(n, "settings-group__title"));
      const boxTitle = boxTitleNode ? clean(text(boxTitleNode)) : "";
      /* The control a link lands on: the one with a default, else the first. */
      const controls = inside.filter((n) => ["input", "select", "textarea", "button", "a"].includes(n.tag) && n.attrs.id);
      const control = controls.find((n) => n.attrs.id in meta.DEFAULTS) || controls.find((n) => n.tag !== "button" || !hasClass(n, "settings-reset")) || null;
      /* Its name, as the page shows it. */
      let name = "";
      const label = inside.find((n) => hasClass(n, "glist__label") || (n.tag === "label" && n.parent && hasClass(n.parent, "field")));
      if (el.attrs.id === "settings-theme-row") name = "Theme";
      else if (label) name = clean(text(label, (k) => k.tag === "output" || "data-speed-unit" in k.attrs || hasClass(k, "visually-hidden"))).replace(/\s*\(\s*\)/g, "");
      if (!name) { const named = inside.find((n) => /-name$/.test(n.attrs.id || "")); if (named) name = clean(text(named)); }
      if (!name) { const h = inside.find((n) => ["h2", "h3", "a", "button"].includes(n.tag)); if (h) name = clean(text(h)); }
      if (!name) continue;
      const target = (control && control.attrs.id) || el.attrs.id || (box && box.attrs.id) || "";
      if (!target) continue;
      /* A row that opens a picker answers for what the picker holds. */
      const opener = inside.find((n) => n.attrs["data-settings-open"]);
      const page = opener && all.find((n) => n.attrs.id === opener.attrs["data-settings-open"]);
      const more = page ? [...walk(page)].filter((n) => ["button", "input"].includes(n.tag) && n.attrs.id && !closest(n, (p) => hasClass(p, "settings__row"))) : [];
      const ids = [el.attrs.id, box && box.attrs.id, ...controls.map((n) => n.attrs.id), ...more.map((n) => n.attrs.id)].filter(Boolean);
      const options = inside.filter((n) => n.tag === "option" && !String(n.attrs.value || "").startsWith("cover:")).map((n) => clean(text(n)));
      /* The Theme row answers for every theme's name, though the cards are
         drawn by a script. */
      const themeNames = el.attrs.id === "settings-theme-row" ? themes : [];
      const words = [el.attrs["data-keywords"] || "", box ? box.attrs["data-keywords"] || "" : "", boxTitle, sectionTitle, groupTitle,
        ...ids.map((id) => meta.KEYWORDS[id] || ""), ...ids.map((id) => copyWords[id] || ""), ...options, ...themeNames]
        .map(clean).filter(Boolean).join(" ");
      out.push({ name, id: target, group, where: boxTitle && boxTitle !== name ? `${groupTitle}, ${boxTitle}` : groupTitle, words });
    }
  }
  return out;
}

/* For the gates: the page of Settings that holds an id, from the built
   site's /data/settings.json ("/settings/look/"), or /settings/ for an
   id that is on no group's page. */
let where = null;
export function settingsPath(id, site = process.env.SITE || join(ROOT, "_site")) {
  if (!where) {
    const f = join(site, "data", "settings.json");
    if (!existsSync(f)) throw new Error("settingsPath: no _site/data/settings.json. Build first: OG_SKIP=1 npm run build");
    where = JSON.parse(readFileSync(f, "utf8")).where;
  }
  const id2 = where.ids[id] ? id : where.aliases[id];
  const g = where.ids[id2];
  return g ? `/settings/${g}/` : "/settings/";
}
/* The address of a setting, on its page: "/settings/look/#pref-background". */
export const settingsAt = (id) => settingsPath(id) + "#" + id;

/* For a gate that reads Settings as text: /settings/ and every group's
   page under it, one after another, as the one page was read before
   release 128. "" when the site is not built. */
export function settingsPagesHtml(site = process.env.SITE || join(ROOT, "_site")) {
  const dir = join(site, "settings");
  if (!existsSync(join(dir, "index.html"))) return "";
  const out = [readFileSync(join(dir, "index.html"), "utf8")];
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, d.name, "index.html");
    if (d.isDirectory() && existsSync(f)) out.push(readFileSync(f, "utf8"));
  }
  return out.join("\n");
}

/* For a gate in a browser: does Find a setting, on /settings/, list the
   setting `id` for `query`? It matches as pages/settings-find.js does:
   every word of the query among the setting's name, group and words, as
   /data/settings.json has them. */
export function findsSetting(page, query, id) {
  return page.evaluate(async ([q, i]) => {
    const d = await (await fetch("/data/settings.json")).json();
    const norm = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
    const words = norm(q).split(" ").filter(Boolean);
    return d.find.some((f) => f.id === i && words.every((w) => norm(f.name + " " + f.where + " " + f.words).includes(w)));
  }, [query, id]);
}
