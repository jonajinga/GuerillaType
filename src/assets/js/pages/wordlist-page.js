/* A word list's page (src/wordlist-detail.njk): the search over its
   words, Favorite (in its About sheet), and on a theme's page the language
   (plans/word-lists.md, phase 2). A theme has one page for all its
   languages: the page is built with the English words, and choosing a
   language reads that list's own file and puts its words in their place,
   with their direction, their count and their Practice. The address
   follows (?in=es), so a list can be shared; the choice is kept
   (util/list-lang.js) for the next theme and for Find a list. */
import { setItemFavorite } from "../personal.js";
import { getActive } from "../profiles.js";
import { isItemFavorite } from "../engine/social.js";
import { listLangNow, keepListLang } from "../util/list-lang.js";
import { foldText } from "../util/fold.js";
import { toast } from "../util/dom.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString("en-US");

export function mountWordlistPage({ id }) {
  const input = $("wordlist-filter"), list = $("wordlist-words"), count = $("wordlist-count"), none = $("wordlist-none");
  let now = id;

  /* A long theme shows its first 240 names until the button under them is
     pressed, or a search looks through them all. */
  const more = $("wordlist-more");
  let whole = false;
  const fold = () => {
    if (!more) return;
    const long = !whole && !input.value.trim() && list.children.length > 240;
    list.toggleAttribute("data-folded", long);
    more.hidden = !long;
    more.setAttribute("aria-label", `More: show all ${fmt(list.children.length)} words`);
  };
  if (more) more.addEventListener("click", () => {
    whole = true;
    fold();
    const next = list.children[240];
    if (next) { next.tabIndex = -1; next.focus({ preventScroll: true }); }
  });

  /* The search over the words. */
  let timer = 0, folded = null;
  const filter = () => {
    const q = foldText(input.value.trim());
    if (!folded) folded = [...list.children].map((li) => foldText(li.textContent));
    let shown = 0;
    [...list.children].forEach((li, i) => {
      const match = !q || folded[i].includes(q);
      li.hidden = !match;
      if (match) shown++;
    });
    fold();
    /* A word that is not here is the time to say so. */
    if (none) none.hidden = !q || shown > 0;
    count.textContent = q ? `${fmt(shown)} of ${fmt(list.children.length)} match` : "";
  };
  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(filter, 60); });

  /* Favorite. */
  const fav = $("wordlist-fav");
  const paintFav = () => fav.setAttribute("aria-pressed", String(isItemFavorite(getActive(), "wordlist", now)));
  fav.addEventListener("click", () => {
    const on = fav.getAttribute("aria-pressed") !== "true";
    setItemFavorite("wordlist", now, on);
    paintFav();
  });
  paintFav();

  /* The languages of a theme. */
  const data = $("wordlist-versions");
  if (!data) return;
  /* A deep theme in English alone has no language to choose. */
  const sel = $("wordlist-lang") || { value: "en", addEventListener() {} };
  const versions = JSON.parse(data.textContent);
  const byCode = new Map(versions.map((v) => [v.code, v]));
  /* A deep list opens on its best known, its first entries; Words chooses
     all of it (?words=all). */
  const depth = $("wordlist-depth"), depthRow = $("wordlist-depth-row");
  const first = versions[0];
  now = first.top ? `${first.id}-top` : first.id;
  paintFav();
  let turn = 0;
  async function show(code, { said = false } = {}) {
    const v = byCode.get(code);
    const top = v && v.top && depth && depth.value === "top" ? v.top : 0;
    if (depthRow) depthRow.hidden = !(v && v.top);
    const id = v && (top ? `${v.id}-top` : v.id);
    if (!v || id === now) { list.style.visibility = ""; return true; }
    const mine = ++turn;
    let words;
    try {
      const r = await fetch(`/data/words/${v.id}.json`);
      if (!r.ok) throw new Error(String(r.status));
      words = await r.json();
    } catch {
      if (mine === turn) { list.style.visibility = ""; if (said) toast("That list did not load. Check your connection, then choose it again.", "bad"); }
      return false;
    }
    if (mine !== turn) return true;
    now = id;
    if (top) words = words.slice(0, top);
    const frag = document.createDocumentFragment();
    for (const w of words) {
      const li = document.createElement("li");
      const span = Math.min(3, Math.ceil((w.length * 0.75) / 6.4));
      li.className = "wordlist-detail__word" + (span > 1 ? ` wordlist-detail__word--w${span}` : "");
      li.textContent = w;
      frag.append(li);
    }
    list.replaceChildren(frag);
    list.lang = v.lang;
    if (v.dir) list.dir = v.dir; else list.removeAttribute("dir");
    list.style.visibility = "";
    folded = null;
    whole = false;
    filter();
    const q = [code === "en" ? "" : `in=${code}`, v.top && !top ? "words=all" : ""].filter(Boolean).join("&");
    const address = location.pathname + (q ? `?${q}` : "");
    $("wordlist-size").textContent = fmt(words.length);
    $("wordlist-summary").textContent = v.summary;
    const board = $("wordlist-keyboard");
    if (board) { board.hidden = !v.keyboard; $("wordlist-keyboard-name").textContent = v.keyboard || ""; }
    $("wordlist-practice").href = `/practice/?mode=words&words=25&lang=${encodeURIComponent(id)}`;
    for (const a of document.querySelectorAll("a[data-report]")) a.href = `/contact/?about=problem&page=${encodeURIComponent(address)}`;
    try { history.replaceState(history.state, "", address + location.hash); } catch {}
    paintFav();
    return true;
  }
  const params = new URLSearchParams(location.search);
  const asked = params.get("in");
  if (depth) depth.value = params.get("words") === "all" ? "all" : "top";
  sel.value = byCode.has(asked) ? asked : listLangNow(versions.map((v) => v.code));
  let shown = sel.value;
  show(sel.value).then((ok) => { if (!ok) shown = sel.value = "en"; });
  if (depth) depth.addEventListener("change", async () => {
    if (!(await show(sel.value, { said: true }))) depth.value = depth.value === "top" ? "all" : "top";
  });
  sel.addEventListener("change", async () => {
    const was = shown;
    if (await show(sel.value, { said: true })) { keepListLang(sel.value); shown = sel.value; }
    else sel.value = was;
  });
}
