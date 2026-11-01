/* The lists on /idioms/, /parables/ and /poetry/ (partials/corpus/list.njk).

   One row per piece: its title, linked to its own page, one quiet line
   under it (an idiom's meaning, a parable's source, a poem's poet and
   year), a check if this profile has typed it, and Type, which opens it
   on the practice page. Every row is drawn once; the search hides the
   rows that do not match, so every piece's link stays in the page and
   focus stays where it was. Saving and sharing are on the piece's own
   page, beside Type this. */

import { htmlEscape, toast } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { icon } from "../util/icons.js";

const LIST_PATH = { idiom: "idioms", parable: "parables", poem: "poetry" };
const NOUN = { idiom: ["idiom", "idioms"], parable: ["parable", "parables"], poem: ["poem", "poems"] };

const root = document.querySelector("[data-corpus-url]");
if (root) {
  const kind = root.dataset.corpusKind;
  const [one, many] = NOUN[kind] || ["piece", "pieces"];
  const list = document.getElementById("corpus-list");
  const search = document.getElementById("corpus-search");
  const randomBtn = document.getElementById("corpus-random");
  const countEl = document.getElementById("corpus-count");
  const clearBtn = document.getElementById("corpus-clear-marks");
  let items = [];
  let q = "";

  const progress = () => ((getActive().corpusProgress || {})[kind]) || {};
  const pageHref = (it) => `/${LIST_PATH[kind]}/${encodeURIComponent(it.id)}/`;
  const practiceHref = (it) => {
    const id = encodeURIComponent(it.id);
    if (kind === "idiom") return `/practice/?mode=idiom&iid=${id}&from=idiom`;
    return `/practice/?mode=${kind}&pid=${id}&from=${kind}`;
  };
  /* An idiom is its own title; parables and poems have one. */
  const titleOf = (it) => it.title || it.text || "";
  /* A parable's source loses its note on the translation, which is on
     the parable's page. An empty line stays empty: a dash is read aloud
     as "dash". */
  const lineOf = (it) => kind === "idiom" ? (it.meaning || "")
    : kind === "parable" ? String(it.source || "").replace(/\s*\([^)]*\)\s*$/, "")
    : [it.author, it.year].filter(Boolean).join(" · ");
  const haystack = (it) => [titleOf(it), lineOf(it), it.author, it.source, it.meaning, it.moral, (it.tags || []).join(" "), it.text]
    .filter(Boolean).join(" ").toLowerCase();

  function rowHtml(it, done) {
    const id = htmlEscape(it.id);
    return `<li class="lib-item${done ? " is-done" : ""}" data-id="${id}">
      <div class="lib-item__main">
        <a class="lib-item__title" id="t-${id}" href="${pageHref(it)}">${htmlEscape(titleOf(it))}</a>
        ${lineOf(it) ? `<p class="lib-item__line">${htmlEscape(lineOf(it))}</p>` : ""}
      </div>
      <span class="lib-item__marks">${done ? `<span class="lib-item__mark lib-item__mark--done" role="img" aria-label="Typed" data-tip="You typed this">${icon("check")}</span>` : ""}</span>
      <a class="btn btn--small lib-item__type" href="${practiceHref(it)}" aria-describedby="t-${id}">Type</a>
    </li>`;
  }

  function render() {
    const done = progress();
    list.innerHTML = `<ul class="lib-list">${items.map((it) => rowHtml(it, !!done[it.id])).join("")}</ul>`;
    filter();
  }

  /* Hide the rows the search rules out, and say how many are left. */
  function filter() {
    let shown = 0;
    const done = progress();
    let typed = 0;
    list.querySelectorAll(".lib-item").forEach((li, i) => {
      const ok = !q || items[i]._hay.includes(q);
      li.hidden = !ok;
      if (ok) { shown++; if (done[items[i].id]) typed++; }
    });
    const n = `${shown} ${shown === 1 ? one : many}`;
    const said = search.value.trim();
    countEl.textContent = !q ? n : shown ? `${n} ${shown === 1 ? "matches" : "match"} "${said}"` : `No ${many} match "${said}".`;
    if (typed) countEl.textContent += ` · ${typed} typed`;
    clearBtn.hidden = Object.keys(done).length === 0;
  }

  search.addEventListener("input", () => { q = search.value.trim().toLowerCase(); filter(); });

  randomBtn.addEventListener("click", () => {
    const shown = items.filter((it) => !q || it._hay.includes(q));
    if (!shown.length) return;
    window.location.href = practiceHref(shown[Math.floor(Math.random() * shown.length)]);
  });

  clearBtn.addEventListener("click", async () => {
    const total = Object.keys(progress()).length;
    if (!total) return;
    const ok = await confirmModal({
      title: `Clear your marks on every ${one}?`,
      message: `This takes the mark off ${total} typed ${total === 1 ? one : many}. It cannot be undone.`,
      confirmLabel: "Clear marks",
      danger: true,
    });
    if (!ok) return;
    updateActive((p) => {
      if (p.corpusProgress && p.corpusProgress[kind]) p.corpusProgress[kind] = {};
      // So they stay off on the person's other devices too.
      return markReset(p, `corpus:${kind}`);
    });
    toast(`Cleared your marks on ${total} ${total === 1 ? one : many}.`);
    render();
  });

  /* Fetched fresh on every visit, so a piece or a field added since the
     last one (a parable's moral, say) arrives without a hard refresh.
     The files are small. */
  fetch(root.dataset.corpusUrl + "?t=" + Date.now(), { cache: "no-store" })
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .then((data) => {
      items = data.filter((it) => it && it.id);
      for (const it of items) it._hay = haystack(it);
      render();
    })
    .catch(() => {
      list.innerHTML = `<p class="lib-empty">This list did not load. Reload the page to try again.</p>`;
    });
}
