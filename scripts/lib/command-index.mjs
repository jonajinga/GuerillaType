/* The command line's index (src/assets/js/command-line.js; plans/
   options.md, section 8), read from the built pages themselves, so it
   cannot drift from them: every setting is the row Settings shows, with
   its name, its section and group and the choices its list offers, and
   the tests are the ones the practice page's mode bar offers, with the
   limits of its custom fields. Written to /data/commands.json at the
   end of each build (eleventy.config.js).

   What each setting means, what it is called besides its name, and how
   it is saved are not here: the runtime reads those from
   util/settings-meta.js, the same table the Settings page uses.

   The pages are this site's own markup, minified (optional end tags
   left out, attributes unquoted), so a small reader is enough: tags
   become a tree, with the end tags HTML allows to be left out closed
   where the browser would close them. */

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const RAW = new Set(["script", "style", "textarea", "title"]);
/* A start tag of one of these closes an open <p>, as in a browser. */
const CLOSES_P = new Set(["address", "article", "aside", "blockquote", "details", "div", "dl", "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "main", "menu", "nav", "ol", "p", "pre", "section", "table", "ul"]);

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ", "#39": "'" };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (m, e) => {
  if (e[0] === "#") {
    const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return Number.isFinite(n) ? String.fromCodePoint(n) : m;
  }
  return ENTITIES[e.toLowerCase()] ?? m;
});

function attrsOf(s) {
  const out = {};
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m;
  while ((m = re.exec(s))) out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  return out;
}

/* The page as a tree of { tag, attrs, kids, parent } and strings.
   { tables: true } also reads a table whose end tags the minifier left out
   (<tr><td>a<td>b<tr>...): a cell, a row and a section of a table end where
   the next begins, as the browser reads them. The other callers get the
   tree they always had. */
export function parse(html, { tables = false } = {}) {
  const root = { tag: "#root", attrs: {}, kids: [], parent: null };
  let cur = root;
  const open = (tag) => { for (let n = cur; n; n = n.parent) if (n.tag === tag) return n; return null; };
  const closeTo = (node) => { if (node) cur = node.parent || root; };
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)|</gi;
  let m;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined || m[0] === "<") {
      cur.kids.push(decode(m[4] ?? "<"));
    } else if (m[1]) {
      const tag = m[1].toLowerCase();
      closeTo(open(tag));
    } else if (m[2]) {
      const tag = m[2].toLowerCase();
      if (CLOSES_P.has(tag) && cur.tag === "p") closeTo(cur);
      if (tag === "li") closeTo(listItem(cur, "li", ["ul", "ol"]));
      if (tag === "dt" || tag === "dd") { closeTo(listItem(cur, "dt", ["dl"])); closeTo(listItem(cur, "dd", ["dl"])); }
      if (tables) {
        if (tag === "td" || tag === "th") closeTo(enclosing(cur, ["td", "th"], ["tr", "table"]));
        else if (tag === "tr") closeTo(enclosing(cur, ["tr"], ["table"]));
        else if (tag === "thead" || tag === "tbody" || tag === "tfoot") closeTo(enclosing(cur, ["thead", "tbody", "tfoot"], ["table"]));
      }
      if (tag === "option" || tag === "optgroup") { if (cur.tag === "option") closeTo(cur); }
      if (tag === "optgroup" && cur.tag === "optgroup") closeTo(cur);
      const node = { tag, attrs: attrsOf(m[3] || ""), kids: [], parent: cur };
      cur.kids.push(node);
      const selfClosed = /\/\s*$/.test(m[3] || "");
      if (VOID.has(tag) || selfClosed) continue;
      if (RAW.has(tag)) {
        const end = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
        const stop = end < 0 ? html.length : end;
        node.kids.push(decode(html.slice(re.lastIndex, stop)));
        re.lastIndex = stop;
        const close = html.indexOf(">", stop);
        re.lastIndex = close < 0 ? html.length : close + 1;
        continue;
      }
      cur = node;
    }
  }
  return root;
}
/* The nearest open element of one of `tags` that is not beyond one of `stops`. */
function enclosing(cur, tags, stops) {
  for (let n = cur; n; n = n.parent) {
    if (tags.includes(n.tag)) return n;
    if (stops.includes(n.tag)) return null;
  }
  return null;
}
/* An open <li> (or <dt>, <dd>) in the list now open, for a new one to close. */
function listItem(cur, tag, lists) {
  for (let n = cur; n; n = n.parent) {
    if (n.tag === tag) return n;
    if (lists.includes(n.tag)) return null;
  }
  return null;
}

/* ---- reading the tree ---- */

function* walk(node) {
  for (const k of node.kids) {
    if (typeof k === "string") continue;
    yield k;
    yield* walk(k);
  }
}
const hasClass = (n, c) => (" " + (n.attrs.class || "") + " ").includes(" " + c + " ");
function text(node, skip = () => false) {
  let s = "";
  for (const k of node.kids) {
    if (typeof k === "string") s += k;
    else if (!skip(k) && k.tag !== "script" && k.tag !== "style") s += text(k, skip);
  }
  return s;
}
const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();
function closest(node, test) {
  for (let n = node.parent; n; n = n.parent) if (test(n)) return n;
  return null;
}
function byId(root) {
  const map = new Map();
  for (const n of walk(root)) if (n.attrs.id) map.set(n.attrs.id, n);
  return map;
}

/* ---- Settings ---- */

/* Every setting on the Settings page: its control's id, its name, the
   section and group it sits in, what kind of control it is, and for a
   list its choices ({ value, label, group }) and the one the markup
   starts on. Sections and groups are listed too, each with its id and
   title, for "Settings at" commands. */
export function settingsIndex(html) {
  const root = parse(html);
  const ids = byId(root);
  const main = ids.get("settings-main");
  if (!main) throw new Error("command index: the Settings page has no #settings-main");
  const labels = new Map();
  for (const n of walk(main)) if (n.tag === "label" && n.attrs.for) labels.set(n.attrs.for, n);

  const sections = [];
  const groups = [];
  for (const n of walk(main)) {
    if (n.tag === "section" && hasClass(n, "settings-section") && n.attrs.id) {
      const h = [...walk(n)].find((k) => k.tag === "h1" || k.tag === "h2");
      sections.push({ id: n.attrs.id, title: clean(h ? text(h) : "") });
    }
    if (hasClass(n, "settings-group") && n.attrs.id) {
      const t = [...walk(n)].find((k) => hasClass(k, "settings-group__title"));
      const sec = closest(n, (p) => hasClass(p, "settings-section"));
      if (t) groups.push({ id: n.attrs.id, title: clean(text(t)), section: sec ? sec.attrs.id : "" });
    }
  }

  const rows = [];
  for (const n of walk(main)) {
    const id = n.attrs.id || "";
    if (!/^(pref|set)-/.test(id)) continue;
    if (n.tag !== "select" && n.tag !== "input") continue;
    const type = n.tag === "select" ? "select" : (n.attrs.type || "text").toLowerCase();
    const kind = type === "checkbox" ? "switch" : type;
    if (!["switch", "select", "range", "number", "text", "color"].includes(kind)) continue;
    const label = labels.get(id);
    const named = ids.get(`${id}-name`);
    const name = clean(label ? text(label, (k) => k.tag === "output") : named ? text(named) : (n.attrs["aria-label"] || ""));
    if (!name) continue;
    const sec = closest(n, (p) => hasClass(p, "settings-section"));
    const grp = closest(n, (p) => hasClass(p, "settings-group") && !!p.attrs.id);
    const row = { id, name, kind, section: sec ? sec.attrs.id : "", group: grp ? grp.attrs.id : "" };
    if (n.attrs["data-mod"]) row.mod = n.attrs["data-mod"];
    if (n.attrs["data-mod-option"]) row.modOption = n.attrs["data-mod-option"];
    if (kind === "select") {
      const options = [];
      let first = null, selected = null;
      /* A choice the page shows in short words keeps its full words as its
         title (settingsCopy.options); the command line names it by those. */
      for (const o of walk(n)) {
        /* Find a list opens a search; it is no choice of its own. (Its
           data-find is empty; a typing font's holds words to find it by.) */
        if (o.tag !== "option" || (o.attrs["data-find"] !== undefined && !o.attrs.value)) continue;
        const g = o.parent && o.parent.tag === "optgroup" ? o.parent.attrs.label || "" : "";
        const opt = { value: o.attrs.value ?? clean(text(o)), label: clean(o.attrs.title || text(o)) };
        if (g) opt.group = g;
        options.push(opt);
        if (first == null) first = opt.value;
        if ("selected" in o.attrs && selected == null) selected = opt.value;
      }
      row.options = options;
      row.markup = selected ?? first ?? "";
    }
    rows.push(row);
  }
  return { sections, groups, rows };
}

/* ---- the mode bar ---- */

/* The tests the practice page's mode bar starts: its modes (with the
   practice ones marked), the lengths of each, the custom fields' limits,
   and the names of its extras (punctuation, numbers) and of tape. The
   bar shows its names with a capital (Time, Punctuation; plans/quiet.md,
   S5) and the command line says them in lower case, as it always has.
   The tests are the rows of the Mode list's first group, marked data-test
   (release 193: the bar has no test buttons now), a practice mode is
   marked data-practice, and tape is a row of More. */
export function modeBarIndex(html) {
  const root = parse(html);
  const ids = byId(root);
  const bar = ids.get("tt-mode-bar");
  if (!bar) throw new Error("command index: the practice page has no #tt-mode-bar");
  const out = { modes: [], durations: [], words: [], quotes: [], dialogues: [], dictionaries: [], limits: {}, extras: {} };
  for (const n of walk(bar)) {
    const a = n.attrs;
    if (n.tag === "a" && a["data-mode-row"] && a["data-test"] !== undefined) out.modes.push({ id: a["data-mode-row"], name: clean(text(n)).toLowerCase(), practice: a["data-practice"] !== undefined });
    else if (n.tag === "button" && a["data-duration"]) out.durations.push(Number(a["data-duration"]));
    else if (n.tag === "button" && a["data-words"]) out.words.push(Number(a["data-words"]));
    else if (n.tag === "button" && a["data-quote"]) out.quotes.push(a["data-quote"]);
    else if (n.tag === "button" && a["data-dialogue"]) out.dialogues.push(a["data-dialogue"]);
    else if (n.tag === "button" && a["data-dictionary"]) out.dictionaries.push(a["data-dictionary"]);
    else if (n.tag === "input" && a["data-custom"]) out.limits[a["data-custom"]] = [Number(a["data-min"]), a["data-max"] == null ? null : Number(a["data-max"])]; /* no data-max: no upper limit (a time, since release 516) */
  }
  for (const [id, key] of [["tt-punct", "punctuation"], ["tt-nums", "numbers"], ["tt-tape", "tape"]]) {
    const n = ids.get(id);
    if (n) out.extras[key] = clean(text(n)).toLowerCase();
  }
  return out;
}
