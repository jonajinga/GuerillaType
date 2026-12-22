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
  const input = $("wordlist-filter"), list = $("wordlist-words"), count = $("wordlist-count");
  let now = id;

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
  const sel = $("wordlist-lang"), data = $("wordlist-versions");
  if (!sel || !data) return;
  const versions = JSON.parse(data.textContent);
  const byCode = new Map(versions.map((v) => [v.code, v]));
  let turn = 0;
  async function show(code, { said = false } = {}) {
    const v = byCode.get(code);
    if (!v || v.id === now) { list.style.visibility = ""; return true; }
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
    now = v.id;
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
    filter();
    const address = location.pathname + (code === "en" ? "" : `?in=${code}`);
    $("wordlist-size").textContent = fmt(v.count);
    $("wordlist-summary").textContent = v.summary;
    const board = $("wordlist-keyboard");
    if (board) { board.hidden = !v.keyboard; $("wordlist-keyboard-name").textContent = v.keyboard || ""; }
    $("wordlist-practice").href = `/practice/?mode=words&words=25&lang=${encodeURIComponent(v.id)}`;
    const report = $("wordlist-report");
    if (report) report.href = `/contact/?about=problem&page=${encodeURIComponent(address)}`;
    try { history.replaceState(history.state, "", address + location.hash); } catch {}
    paintFav();
    return true;
  }
  const asked = new URLSearchParams(location.search).get("in");
  sel.value = byCode.has(asked) ? asked : listLangNow(versions.map((v) => v.code));
  show(sel.value).then((ok) => { if (!ok) sel.value = "en"; });
  sel.addEventListener("change", async () => {
    const was = [...byCode.values()].find((v) => v.id === now).code;
    if (await show(sel.value, { said: true })) keepListLang(sel.value);
    else sel.value = was;
  });
}
