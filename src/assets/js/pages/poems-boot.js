/* The poetry page (src/poetry.njk): the list controls every list shares
   (util/list-controls.js), over rows from the shared files
   (engine/poem-store.js; lib/poems-shared.js says what each file holds).
   With nothing chosen the page's own short list stands. A search asks
   for the file of a word's first two letters and for the poets it
   names; a filter, for its shelf; a sort or a length alone, for the
   whole index. */
import { toast } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { icon } from "../util/icons.js";
import { localDayIso } from "../util/format.js";
import { foldText } from "../util/fold.js";
import { typeRowHtml } from "../util/time-text.js";
import { fillTimes } from "../util/time-fill.js";
import { readIds, clearReadOfKind } from "../engine/reading.js";
import { mountListControls } from "../util/list-controls.js";
import { itemFavoritesOf, itemRatingOf } from "../engine/social.js";
import { isShared, poemFile, poemHref, shardOf, findKey, SMALL_WORDS, poemWords, wordKey, placesOf, childsPlace } from "../engine/poem-store.js";

const host = document.getElementById("corpus-root"), root = document.querySelector('[data-lc="poem"]');
const own = document.getElementById("corpus-list");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const optionsOf = (key) => [...root.querySelector(`[data-lc-filter="${key}"]`).options].slice(1).map((o) => o.value);
const lengthOf = (n) => (n <= 14 ? "short" : n <= 40 ? "medium" : n <= 100 ? "long" : "longest");
const FORMS = optionsOf("form"), SUBJECTS = optionsOf("subject");

/* A row of a file, as the list controls take one; its element is drawn
   when it is first shown. */
function rowOf(r) {
  const [id, title, author, lines, form, subjects, child, chars] = r;
  return {
    id,
    facets: { subject: subjects.map((i) => SUBJECTS[i]), form: form ? [FORMS[form - 1]] : [], length: [lengthOf(lines)], for: child ? ["children"] : [], ...(isShared(id) ? { by: [id.split("--")[0]] } : {}) },
    hay: foldText(`${title} ${author}`),
    sv: { name: foldText(title).replace(/^[^a-z0-9]+/, "").replace(/^(the|a|an) /, ""), length: lines },
    by: author,
    make() {
      const li = document.createElement("li");
      li.className = "lib-item lc-row";
      li.dataset.id = id;
      li.innerHTML = `<div class="lib-item__main"><a class="lib-item__title" id="t-${id}" href="/practice/?mode=poem&amp;pid=${id}&amp;from=poem">${esc(title)}</a><p class="lib-item__line lib-item__line--timed"><span class="lib-item__by">${esc(author)}</span><span class="lib-item__when">&nbsp;·&nbsp;${typeRowHtml(chars)}</span></p></div><span class="lib-item__marks"></span><a class="btn btn--small lib-item__type" href="${poemHref(id)}" aria-describedby="t-${id}">Read</a>`;
      return li;
    },
  };
}
const kept = new Map();
const rowsOf = (list) => list.map((r) => kept.get(r[0]) || (kept.set(r[0], rowOf(r)), kept.get(r[0])));
const poetRows = (slug) => poemFile(`by/${shardOf(slug).slice(1)}`).then((f) => f[slug] || []);

/* Poems that hold every word searched for, wherever in the poem, after
   those whose title or poet has them: for a search of two words or more
   that are not in poems everywhere, so a line half remembered is enough.
   The last word may be still being typed, so one no poem has is let go. */
const MOST = 200;
async function byWords(q) {
  const ws = poemWords(foldText(q));
  if (ws.length < 2) return [];
  const lists = await Promise.all(ws.map((w) => poemFile(`w/${wordKey(w)}`).then((f) => (Object.hasOwn(f, w) ? f[w] : null))));
  if (lists.at(-1) === null) lists.pop();
  if (lists.includes(null)) return [];
  const found = lists.filter(Boolean).map((s) => new Set(placesOf(s))).sort((a, b) => a.size - b.size);
  if (!found.length || lists.length < 2) return [];
  const at = [...found[0]].filter((n) => found.every((s) => s.has(n))).slice(0, MOST), files = [...new Set(at.map((n) => n >> 8))];
  if (files.length > 24) { const all = await poemFile("index"); return at.map((n) => all[n]); }
  const got = new Map(await Promise.all(files.map(async (k) => [k, await poemFile(`r/${k}`)])));
  return at.map((n) => got.get(n >> 8)[n & 255]);
}
/* A row found by its words matches what was typed, whatever its title. */
const foundRow = (r, q) => ({ ...rowOf(r), hay: foldText(`${r[1]} ${r[2]} ${q}`) });

/* The files that can hold what is chosen, the narrowest first. */
async function load(state) {
  if (childsPlace()) return rowsOf(await poemFile("on/children"));
  const f = state.f, words = foldText(state.q).match(/[a-z0-9]+/g) || [];
  if (f.by) return rowsOf(await poetRows(f.by)).map((r) => (r.facets.by = [f.by], r));
  const long = words.filter((w) => w.length > 1 && !SMALL_WORDS.has(w)).sort((a, b) => b.length - a.length);
  if (long.length) {
    const ab = long[0].slice(0, 2);
    const [titles, poets] = await Promise.all([poemFile(`find/${findKey(ab)}`).then((x) => x[ab] || []), poemFile("poets")]);
    const named = poets.filter((p) => { const n = foldText(p[1]).match(/[a-z0-9]+/g) || []; return long.some((w) => n.some((x) => x.startsWith(w))); });
    /* A first name many poets share is searched for in the titles alone. */
    const theirs = named.length <= 120 ? (await Promise.all(named.map((p) => poetRows(p[0])))).flat() : [];
    const seen = new Set(), inNames = rowsOf([...theirs, ...titles].filter((r) => !seen.has(r[0]) && seen.add(r[0])));
    /* The shortest first: a line remembered is mostly from a short poem. */
    return [...inNames, ...(await byWords(state.q).catch(() => [])).sort((x, y) => x[7] - y[7]).filter((r) => !seen.has(r[0])).map((r) => foundRow(r, state.q))];
  }
  if (f.subject) return rowsOf(await poemFile(`on/subject-${f.subject}`));
  if (f.form) return rowsOf(await poemFile(`on/form-${f.form}`));
  if (f.for) return rowsOf(await poemFile("on/children"));
  if (words.length || f.length || f.status || state.sort) return rowsOf(await poemFile("index"));
  return null;
}

/* A poet with few poems is not in the Poet filter; an address that names
   one adds the choice before the controls read it. */
async function nameThePoet() {
  let slug = new URLSearchParams(location.search).get("by");
  if (!slug) try { slug = new URLSearchParams(location.search).size ? "" : new URLSearchParams(localStorage.getItem("tt:list:poem") || "").get("by"); } catch {}
  const sel = root.querySelector('[data-lc-filter="by"]');
  if (!slug || [...sel.options].some((o) => o.value === slug)) return;
  const p = (await poemFile("poets").catch(() => [])).find((x) => x[0] === slug);
  if (p) sel.append(new Option(p[1], p[0]));
}

/* The poem of the reader's own day, where the page was built on another
   (lib/poems-shared.js, days.json: id, title, poet, first lines). */
async function poemOfTheDay() {
  const box = document.querySelector(".kind-feature[data-day]"), day = localDayIso(new Date()).slice(5);
  if (!box || box.dataset.day === day) return;
  try {
    const [id, title, by, line] = (await poemFile("days"))[day], at = (s) => box.querySelector(`.kind-feature__${s}`), a = at("title").querySelector("a");
    a.textContent = title;
    a.href = poemHref(id);
    at("by").textContent = by;
    at("line").textContent = line;
    const [type, read] = at("go").querySelectorAll("a");
    type.href = `/practice/?mode=poem&pid=${id}&from=poem`;
    read.href = `/read/?poem=${id}&zen=1`;
    box.dataset.day = day;
  } catch { /* the poem the page was built with stays */ }
  box.classList.remove("is-waiting");
}
poemOfTheDay();

const progress = () => ((getActive().corpusProgress || {}).poem) || {};
const mark = (cls, label, tip, name) => `<span class="lib-item__mark lib-item__mark--${cls}" role="img" aria-label="${label}" data-tip="${tip}">${icon(name)}</span>`;
const clearBtn = document.getElementById("corpus-clear-marks");

await nameThePoet();
/* A child's place: the children's shelf is the list, with nothing over it. */
const child = childsPlace();
const shelfOfOne = child ? (await poemFile("on/children").catch(() => [])).length : 0;
if (child) {
  document.getElementById("kind-front").remove();
  root.querySelector('[data-lc-filter="for"]').closest("label").hidden = true;
}
const list = mountListControls({
  root, results: host, box: own, total: child ? shelfOfOne : Number(host.dataset.poemsTotal), load, keepOrder: true,
  progress() {
    const p = getActive(), done = progress(), read = readIds(p, "poem"), out = new Map();
    for (const id of new Set([...Object.keys(done), ...read])) out.set(id, { status: [done[id] ? "done" : "todo", ...(read.has(id) ? ["read"] : [])], best: null, recent: done[id] ? Date.parse(done[id].at) || null : null });
    clearBtn.hidden = !out.size;
    return out;
  },
  tally(matched) {
    const typed = matched.filter((r) => r.prog && r.prog.status.includes("done")).length;
    const read = matched.filter((r) => r.prog && r.prog.status.includes("read")).length;
    return (typed ? ` · ${typed} typed` : "") + (read ? ` · ${read} read` : "");
  },
  onRender(matched, shown) {
    const p = getActive(), done = progress(), read = readIds(p, "poem");
    const favs = new Set(itemFavoritesOf(p).filter((f) => f.id.startsWith("poem:")).map((f) => f.id.slice(5)));
    for (const { el, id } of shown) {
      const rating = favs.has(id) ? itemRatingOf(p, "poem", id) : 0;
      el.querySelector(".lib-item__marks").innerHTML = (done[id] ? mark("done", "Typed", "You typed this", "check") : "") + (read.has(id) ? mark("read", "Read", "You read this to the end", "book-open-check") : "") + (favs.has(id) ? mark("fav", "Favorite", `In your favorites${rating ? `, rated ${rating} of 5` : ""}`, "heart") : "");
      el.classList.toggle("is-done", !!done[id]);
    }
    fillTimes(host);
  },
});

/* With nothing chosen, a poet first and then a poem of theirs, so the
   poets with hundreds do not fill every draw. */
document.getElementById("corpus-random").addEventListener("click", async () => {
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  let id = "";
  if (list && (child || Object.keys(list.state.f).length || list.state.q.trim())) { const r = any(list.matched()); id = r ? r.id : ""; }
  else try { id = any(await poetRows(any(await poemFile("poets"))[0]))[0]; } catch { const r = any(list.matched()); id = r ? r.id : ""; }
  if (id) location.href = `/practice/?mode=poem&pid=${id}&from=poem`;
});

clearBtn.addEventListener("click", async () => {
  const total = Object.keys(progress()).length, readSet = readIds(getActive(), "poem"), reads = readSet.size;
  const pieces = new Set([...Object.keys(progress()), ...readSet]).size;
  if (!pieces) return;
  const n = (k, what) => `${k} ${what} ${k === 1 ? "poem" : "poems"}`;
  const marks = [total ? `the typed mark off ${n(total, "typed")}` : "", reads ? `the read mark off ${n(reads, "read")}` : ""].filter(Boolean).join(" and ");
  if (!await confirmModal({ title: "Clear your marks on every poem?", message: `This takes ${marks}, and forgets your place in each. It cannot be undone.`, confirmLabel: "Clear marks", danger: true, typed: "clear" })) return;
  updateActive((p) => {
    if (p.corpusProgress && p.corpusProgress.poem) p.corpusProgress.poem = {};
    if (p.resume) for (const k of Object.keys(p.resume)) if (k.startsWith("poem:")) delete p.resume[k];
    clearReadOfKind(p, "poem");
    return markReset(p, "corpus:poem");
  });
  toast(`Cleared your marks on ${pieces} ${pieces === 1 ? "poem" : "poems"}.`);
  if (list) list.refresh();
});
