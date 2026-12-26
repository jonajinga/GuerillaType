/* By work (the owner, 23 November 2026: "track accuracy, wpm and other
   stats per book/work"): every work this profile has typed, with its
   average speed, accuracy, and time, each linking to its page, sorted by
   the last typed, the speed, the accuracy or the time, and narrowed by
   kind. The figures are the work's totals (engine/work-stats.js), all
   time, which outlast the thousand runs Stats keeps.

   A work's name is not kept with its totals: it is read from the site's
   own files when the report opens (namesFor below), so a total is a few
   numbers and a title can never go stale. */

import { isShared, poemHref } from "../engine/poem-id.js";
import { allWorkTotals, kindOfKey, idOfKey } from "../engine/work-stats.js";
import { timeText } from "./accuracy-view.js";
import { statsIcon } from "./icons.js";

import { wholeAccuracy } from "../util/number-look.js";
import { dataUrl } from "../engine/data-url.js";
const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* Each kind: what one is called, and the filter's name for them all. */
export const WORK_KINDS = [
  ["book", "Book", "Books"], ["story", "Story", "Stories"], ["speech", "Speech", "Speeches"], ["play", "Play", "Plays"],
  ["wiki", "Wikipedia article", "Wikipedia"], ["poem", "Poem", "Poems"], ["song", "Song", "Songs"], ["rhyme", "Rhyme", "Rhymes"],
  ["twister", "Tongue twister", "Tongue twisters"], ["parable", "Parable", "Parables and fables"], ["idiom", "Idiom", "Idioms"],
  ["quote", "Quote", "Quotes"], ["selftalk", "Self-talk", "Self-talk"], ["fact", "Fact", "Facts"],
];
const ONE = Object.fromEntries(WORK_KINDS.map(([k, one]) => [k, one]));
export const SORTS = { recent: "Recent", speed: "Speed", accuracy: "Accuracy", time: "Time" };

/* The rows, for a kind ("" for every kind) and a sort. `names` maps a
   key to { title, by, kind, href, words } (namesFor); a work with no
   name yet is listed under its kind with its key's id. */
export function worksReport(profile, { kind = "", sort = "recent" } = {}, names = new Map()) {
  const all = allWorkTotals(profile).map((t) => {
    const n = names.get(t.key) || {};
    return { ...t, kind: n.kind || (t.kind === "book" ? "book" : t.kind), title: n.title || "", by: n.by || "", href: n.href || "", words: !!n.words };
  });
  const kinds = WORK_KINDS.map(([k]) => k).filter((k) => all.some((r) => r.kind === k));
  const rows = all.filter((r) => !kind || r.kind === kind);
  const by = {
    recent: (a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : 0),
    speed: (a, b) => b.wpm - a.wpm,
    accuracy: (a, b) => b.acc - a.acc,
    time: (a, b) => b.ms - a.ms,
  }[sort] || (() => 0);
  rows.sort((a, b) => by(a, b) || b.runs - a.runs || (a.key < b.key ? -1 : 1));
  return { works: all.length, kinds, rows };
}

/* The row's figure on the list of reports. */
export const worksPreview = (n) => (n ? `${n.toLocaleString("en-US")} ${n === 1 ? "work" : "works"}` : "");

/* ---------------- names, from the site's own files ---------------- */

const get = (u) => fetch(u, { cache: "default" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const opening = (text, n = 60) => {
  const s = String(Array.isArray(text) ? text.join(" ") : text || "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s;
};

/* { key: { title, by, kind, href, words } } for the works given: a
   book's, story's, speech's or play's outline; Wikipedia's title from
   the profile; a song, rhyme, line or fact from its file; a quote from
   its file; a poem, a parable or an idiom from the list of them. `words`
   marks a name that is the text's own opening words, shown in quotation
   marks rather than as a title. A name that cannot be had is left out. */
export async function namesFor(profile, keys) {
  const out = new Map();
  const by = (k) => keys.filter((x) => kindOfKey(x) === k);
  const jobs = [];
  for (const key of by("book")) {
    const slug = idOfKey(key);
    jobs.push(get(dataUrl(`/data/books/${encodeURIComponent(slug)}/index.json`)).then((o) => {
      if (!o) return;
      const kind = ["story", "speech", "play"].includes(o.kind) ? o.kind : "book";
      out.set(key, { title: o.alone || o.title || slug, by: o.author || "", kind, href: typeof o.home === "string" && o.home ? o.home : `/library/${encodeURIComponent(slug)}/` });
    }));
  }
  const wiki = (profile && profile.wikipedia) || {};
  for (const key of by("wiki")) {
    const id = idOfKey(key);
    const r = wiki[id];
    out.set(key, { title: (r && r.title) || "", by: "", kind: "wiki", href: `/read/?wiki=${encodeURIComponent(id)}` });
  }
  if (by("song").length) {
    jobs.push(import("../songs/data.js").then((m) => Promise.all(by("song").map((key) => m.loadSong(idOfKey(key)).then((s) => {
      if (s) out.set(key, { title: s.title, by: s.writer || "", kind: "song", href: m.songReadUrl(idOfKey(key)) });
    }).catch(() => {})))).catch(() => {}));
  }
  const rhymes = [...by("rhyme"), ...by("twister")];
  if (rhymes.length) {
    jobs.push(import("../rhymes/data.js").then((m) => Promise.all(rhymes.map((key) => m.loadItem(kindOfKey(key), idOfKey(key)).then((s) => {
      if (s) out.set(key, { title: s.title, by: s.writer || "", kind: kindOfKey(key), href: m.readUrl(kindOfKey(key), idOfKey(key)) });
    }).catch(() => {})))).catch(() => {}));
  }
  const shorts = [...by("selftalk"), ...by("fact")];
  if (shorts.length) {
    jobs.push(import("../shorts/data.js").then((m) => Promise.all(shorts.map((key) => m.loadShort(kindOfKey(key), idOfKey(key)).then((s) => {
      if (s) out.set(key, { title: opening(s.text), by: kindOfKey(key) === "fact" ? s.title : s.writer || "", kind: kindOfKey(key), href: m.shortReadUrl(kindOfKey(key), idOfKey(key)), words: true });
    }).catch(() => {})))).catch(() => {}));
  }
  if (by("quote").length) {
    jobs.push(import("../engine/quotes.js").then((m) => Promise.all(by("quote").map((key) => m.quoteById(idOfKey(key)).then((q) => {
      if (q) out.set(key, { title: opening(q.text), by: q.author || "", kind: "quote", href: `/read/?quote=${encodeURIComponent(idOfKey(key))}`, words: true });
    }).catch(() => {})))).catch(() => {}));
  }
  const lists = { poem: ["/data/poetry.json", "poetry"], parable: ["/data/parables.json", "parables"], idiom: ["/data/idioms.json", "idioms"] };
  for (const [kind, [url, dir]] of Object.entries(lists)) {
    let want = by(kind);
    const shared = kind === "poem" ? want.filter((key) => isShared(idOfKey(key))) : [];
    if (shared.length) {
      want = want.filter((key) => !shared.includes(key));
      jobs.push(import("../engine/poem-store.js").then((m) => m.poemsByIds(shared.map(idOfKey))).then((map) => {
        for (const [id, x] of map) out.set(`poem:${id}`, { title: x.title, by: x.author, kind, href: poemHref(id), words: false });
      }).catch(() => {}));
    }
    if (!want.length) continue;
    jobs.push(get(url).then((all) => {
      const map = new Map((Array.isArray(all) ? all : []).map((x) => [x.id, x]));
      for (const key of want) {
        const x = map.get(idOfKey(key));
        if (!x) continue;
        const words = kind === "idiom";
        out.set(key, { title: words ? opening(x.text) : x.title || "", by: kind === "parable" && !x.author ? "Aesop" : x.author || "", kind, href: `/${dir}/${encodeURIComponent(x.id)}/`, words });
      }
    }));
  }
  await Promise.all(jobs);
  return out;
}

/* ---------------- the report on the page ---------------- */

export function mountWorks({ root = document, profile, sp, signal, onPreview } = {}) {
  const $ = (id) => root.querySelector("#" + id);
  const list = $("by-work-list");
  if (!list) return null;
  const pick = $("by-work-kind");
  const empty = root.querySelector('[data-report-empty="by-work"]');
  let kind = "", sort = "recent", names = new Map();
  const first = worksReport(profile, {}, names);
  if (onPreview) onPreview("by-work", worksPreview(first.works));

  const name = (r) => {
    if (!r.title) return esc(ONE[r.kind] || "Work");
    return r.words ? `“${esc(r.title)}”` : `<cite class="work">${esc(r.title)}</cite>`;
  };
  function paint() {
    const r = worksReport(profile, { kind, sort }, names);
    if (empty) empty.hidden = r.works > 0;
    $("by-work-tools").hidden = r.works === 0;
    /* The kinds typed, each once; Every kind first. */
    const opts = [["", "Every kind"], ...r.kinds.map((k) => [k, WORK_KINDS.find((x) => x[0] === k)[2]])];
    const want = opts.map((o) => o.join("=")).join("|");
    if (pick.dataset.opts !== want) {
      pick.innerHTML = opts.map(([k, label]) => `<option value="${k}">${esc(label)}</option>`).join("");
      pick.dataset.opts = want;
    }
    if (!r.kinds.includes(kind)) kind = "";
    pick.value = kind;
    pick.closest("label").hidden = r.kinds.length < 2;
    list.hidden = !r.rows.length;
    list.innerHTML = r.rows.map((x) => {
      const sub = [ONE[x.kind] || "", x.by, `${wholeAccuracy(x.acc)}%`, timeText(x.ms)].filter(Boolean).map((t) => `<span class="stats-work__bit">${esc(t)}</span>`).join(" · ");
      const inner = `<span class="glist__label">${name(x)}<span class="glist__sub">${sub}</span></span><span class="glist__value">${esc(sp(x.wpm))}</span>`;
      return x.href
        ? `<li><a class="glist__row stats-work__row" href="${esc(x.href)}">${inner}<span class="glist__chevron">${statsIcon("chevron-right")}</span></a></li>`
        : `<li><div class="glist__row stats-work__row">${inner}</div></li>`;
    }).join("");
    $("by-work-note").textContent = r.works ? "All time. A run counts toward the work it was typed from." : "";
    return r;
  }
  pick.addEventListener("change", () => { kind = pick.value; paint(); }, { signal });
  root.querySelectorAll("#by-work-sort [data-sort]").forEach((b) => b.addEventListener("click", () => {
    sort = b.dataset.sort;
    root.querySelectorAll("#by-work-sort [data-sort]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint();
  }, { signal }));
  paint();
  if (!first.works) return Promise.resolve(first);
  return namesFor(profile, first.rows.map((r) => r.key)).then((n) => { names = n; return paint(); });
}
