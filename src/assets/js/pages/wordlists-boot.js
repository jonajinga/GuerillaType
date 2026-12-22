/* The word lists page (src/wordlists.njk): the list controls
   (util/list-controls.js), and each list's record from the active
   profile: the timed, word and adaptive tests typed on it, their best
   fair speed, and when it was last practiced. A lesson, drill or
   challenge run is left out: its text was not the list's. */
import { getActive } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { themedList } from "../engine/themed-lists.js";
import { yourLists, listOfRun } from "../engine/your-lists.js";
import { mountListControls, fromHistory, whenText, foldsFollowFilters } from "../util/list-controls.js";

/* A theme's row in the language chosen under Filters, English's until
   one is: its count, its page and its Practice. `data-versions` is
   "es:es-elements:118 ..." (engine/mode-lists.js). */
const versionsOf = (row) => new Map((row.dataset.versions || "").split(" ").filter(Boolean).map((v) => { const [code, id, n, top] = v.split(":"); return [code, { id, n: Number(n), top: Number(top) || 0 }]; }));
/* "?in=es", with "words=all" for the whole of a deep list. */
const addressOf = (t, v) => { const q = [t.code === "en" ? "" : `in=${t.code}`, v && v.top && !t.top ? "words=all" : ""].filter(Boolean).join("&"); return q ? `?${q}` : ""; };
const practiceUrl = (id) => `/practice/?mode=words&words=25&lang=${encodeURIComponent(id)}`;
let shownIn = "en";
function inLanguage(code) {
  if (code === shownIn) return;
  shownIn = code;
  for (const row of document.querySelectorAll(".wordlist-row[data-versions]")) {
    const all = versionsOf(row), v = all.get(code) || all.get("en");
    const a = row.querySelector(".wordlist-row__title");
    a.setAttribute("href", a.getAttribute("href").split("?")[0] + (all.has(code) && code !== "en" ? `?in=${code}` : ""));
    row.querySelector(".lib-item__type").setAttribute("href", practiceUrl(v.top ? `${v.id}-top` : v.id));
    row.querySelector("[data-count-for]").textContent = `${v.n.toLocaleString("en-US")} words`;
  }
}

const root = document.querySelector('[data-lc="wordlists"]');
let shown = [];
if (root) {
  const followFilters = foldsFollowFilters(root, document.querySelector("[data-lc-results]"));
  mountListControls({
    root,
    results: document.querySelector("[data-lc-results]"),
    progress() {
      const p = getActive() || {};
      const unit = speedUnit(p);
      /* A theme's row stands for every language it is typed in. */
      const runs = fromHistory(p.sessions, (s) => {
        const id = listOfRun(s), t = themedList(id);
        return t && t.code && t.code !== "en" ? `en-${t.slug}` : id;
      });
      const out = new Map();
      for (const [id, h] of runs) {
        const times = h.runs === 1 ? "once" : `${h.runs} times`;
        out.set(id, {
          status: ["done"], best: h.best, recent: h.recent,
          html: `<span class="lc-done" data-tip="Practiced ${times}${h.best != null ? `, best ${speedText(h.best, unit)}` : ""}, last ${whenText(h.recent)}">${icon("check")}<span><span class="visually-hidden">Practiced${h.best != null ? ", best " : ""}</span>${h.best != null ? speedText(h.best, unit) : ""}</span></span>`,
        });
      }
      return out;
    },
    /* The groups are folded (release 225): a search or a filter opens
       every group (util/list-controls.js, foldsFollowFilters). */
    onRender(matched) {
      followFilters();
      shown = matched;
      /* A family with nothing to show goes, its heading with it. */
      for (const part of document.querySelectorAll("[data-list-part]")) part.hidden = !part.querySelector(".lc-row:not([hidden])");
      inLanguage(root.querySelector('[data-lc-filter="lang"]').value || "en");
    },
    tally(matched) {
      const n = matched.filter((r) => r.prog).length;
      return n ? ` · ${n} practiced` : "";
    },
  });

  /* An address that names a group or a family (/wordlists/#group-medicine-and-the-body)
     opens its fold and goes to it. */
  const toPart = () => {
    const at = /^#group-[a-z-]+$/.test(location.hash) && document.getElementById(location.hash.slice(1));
    const fold = at && at.closest("details");
    if (!fold) return;
    fold.open = true;
    at.scrollIntoView({ block: "start" });
  };
  toPart();
  addEventListener("hashchange", toPart);

  /* Random list: one of the rows shown, on its page. */
  document.getElementById("wordlists-random").addEventListener("click", () => {
    if (!shown.length) return;
    location.assign(shown[Math.floor(Math.random() * shown.length)].el.querySelector(".wordlist-row__title").href);
  });

  /* Your lists: the favorites, then the five typed last. */
  const box = document.getElementById("wordlists-yours"), ul = document.getElementById("wordlists-yours-rows");
  for (const { id } of yourLists(getActive())) {
    const t = themedList(id);
    const row = document.querySelector(`.wordlist-row[data-list-id="${CSS.escape(t && t.code ? `en-${t.slug}` : id)}"]`);
    if (!row) continue;
    const from = row.querySelector(".wordlist-row__title");
    const v = versionsOf(row).get(t ? t.code : "");
    const li = document.createElement("li");
    li.className = "lib-item wordlist-row--yours";
    const main = document.createElement("div");
    main.className = "lib-item__main";
    const a = document.createElement("a");
    a.className = "lib-item__title";
    a.id = `wl-yours-${id}`;
    a.href = from.getAttribute("href").split("?")[0] + (t && t.code ? addressOf(t, v) : "");
    a.textContent = t ? t.name : from.textContent;
    const meta = document.createElement("p");
    meta.className = "lc-meta";
    meta.textContent = v ? `${(t.top ? v.top : v.n).toLocaleString("en-US")} words` : row.querySelector("[data-count-for]").textContent;
    main.append(a, meta);
    const type = document.createElement("a");
    type.className = "btn btn--small lib-item__type";
    type.href = practiceUrl(id);
    type.textContent = "Practice";
    type.setAttribute("aria-describedby", a.id);
    li.append(main, type);
    ul.append(li);
  }
  box.hidden = !ul.children.length;
}
