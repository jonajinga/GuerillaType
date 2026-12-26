/* The small controls social-lite (M9) puts on other pages' cards:

     mountRunTags(el, sessionId)    a run's tags, in Run log on a results card
     mountQuoteMarks(el, id, kind)  the favorite switch and the 1-to-5
                                    rating, on a quote's results card, in
                                    the reader's More, and in the More of a
                                    poem's, an idiom's or a parable's page;
                                    on the card, Add to collection too
                                    (collect-ui.js; the More has its own row)

   Both draw from the profile each time they are mounted and write
   through personal.js, so the card, the quote page, the stats page and
   another device (after a sync) always agree. Neither ever asks the
   network for anything: they are part of the profile, which is in this
   browser. Built with DOM calls only; every word on them comes from the
   fixed lists in engine/social.js, and every icon is our own
   (util/icons.js). */

import { getActive } from "./profiles.js";
import { setSessionTags, addOwnTag, setFavorite, setRating, setItemFavorite, setItemRating } from "./personal.js";
import { enabledTags, ownTagsOf, tagLabel, cleanTags, TAGS_PER_RUN, OWN_TAG_MAX, isFavorite, ratingOf, isQuoteId, ITEM_KINDS, isItemFavorite, itemRatingOf } from "./engine/social.js";
import { iconNode } from "./util/icons.js";
import { menuButton } from "./util/menu-button.js";

const NOT_SAVED = "Not saved: this browser has no room left for it.";

function note(el, cls) {
  const p = document.createElement("p");
  p.className = cls;
  p.setAttribute("role", "status");
  el.append(p);
  return (msg) => { p.textContent = msg || ""; };
}

/* ---------------- a run's tags ---------------- */

/* The person's three most used tags are buttons, each pressed or not, with how
   many runs it has gathered: the one place where a row of short buttons is
   right, since a tag is chosen by its name and a list would hide the names
   (plans/results-sections.md, section 8). A person who has used none sees one
   button, Add a tag. A tag the run carries is always one of the buttons,
   pressed. More tags, beside them, opens the whole list, each a row with a
   check, and under it a field that makes a new one. The list stays open while
   tags are pressed: a run may carry several.

   Under a pressed tag that has gathered more than this run, one line leads to
   those runs in Stats, and says their usual speed in this test when there are
   enough of them (`usualWith(tag)`, from the page). */
const QUICK_TAGS = 3;
export function mountRunTags(el, sessionId, { usualWith = null } = {}) {
  if (!el || typeof sessionId !== "string" || !sessionId) return;
  const run = () => (getActive().sessions || []).find((s) => s && s.id === sessionId) || null;
  if (!run()) return;
  el.textContent = "";
  el.classList.add("run-tags");
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const label = make("h4", "run-tags__label", "Tags");
  const box = make("div", "run-tags__box");
  el.append(label, box);
  const row = make("div", "run-tags__row"), lines = make("div", "run-tags__lines");
  box.append(row, lines);
  const say = note(box, "run-tags__note");
  const tagsNow = () => cleanTags((run() || {}).tags);
  /* How many kept runs carry each tag, this one among them. */
  const counts = () => {
    const n = new Map();
    for (const s of getActive().sessions || []) for (const t of cleanTags(s && s.tags)) n.set(t, (n.get(t) || 0) + 1);
    return n;
  };
  // A tag the run carries stays on its card even if it is no longer
  // offered in Settings, so it can still be taken off.
  const offer = [...new Set([...enabledTags(getActive()), ...ownTagsOf(getActive()), ...tagsNow()])];
  const used = counts();
  const most = offer.filter((t) => used.get(t) > 0).sort((a, b) => used.get(b) - used.get(a) || offer.indexOf(a) - offer.indexOf(b)).slice(0, QUICK_TAGS);

  const toggle = (id) => {
    const cur = new Set(tagsNow());
    if (cur.has(id)) cur.delete(id);
    else if (cur.size >= TAGS_PER_RUN) { say(`A run can carry up to ${TAGS_PER_RUN} tags.`); return; }
    else cur.add(id);
    if (!setSessionTags(sessionId, [...cur])) { say(NOT_SAVED); return; }
    say("");
    /* The buttons change in place. Drawn again, the pressed one left the page
       with the keyboard's focus, and the next Enter was the card's own. */
    paint();
  };

  const anchor = make("div", "pop-anchor");
  const btn = make("button", "btn pop-btn run-tags__btn");
  btn.type = "button";
  btn.id = `run-tags-${sessionId}`;
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", `${btn.id}-list`);
  const text = make("span", "pop-btn__text");
  const chev = make("span", "pop-btn__chev");
  chev.append(iconNode("chevron-down"));
  btn.append(text, chev);
  const list = make("div", "more-menu pop-menu run-tags__list");
  list.id = `${btn.id}-list`;
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", "Tags");
  list.hidden = true;
  anchor.append(btn, list);
  row.append(anchor);
  /* A button for one of the most used, or for a tag this run carries. It
     stays once it is there, so a tag taken off can be put back. */
  const quick = new Map();
  const addQuick = (id) => {
    const b = make("button", "btn run-tags__quick");
    b.type = "button";
    b.dataset.quickTag = id;
    b.append(make("span", "run-tags__name", tagLabel(id)), " ", make("span", "run-tags__n"));
    b.addEventListener("click", () => toggle(id));
    row.insertBefore(b, anchor);
    quick.set(id, b);
  };
  for (const id of new Set([...most, ...tagsNow()])) addQuick(id);
  const mark = quick.size ? null : iconNode("tag");
  if (mark) btn.prepend(mark);

  const addRow = (id, before = null) => {
    const b = make("button", "more-menu__item");
    b.type = "button";
    b.dataset.tag = id;
    b.dataset.keepOpen = "";
    const check = make("span", "more-menu__check");
    check.append(iconNode("check"));
    b.append(make("span", "more-menu__label", tagLabel(id)), check);
    b.addEventListener("click", () => toggle(id));
    list.insertBefore(b, before);
  };
  for (const id of offer) addRow(id);
  /* A tag of your own, made here and put on this run. */
  const form = make("form", "run-tags__new");
  const field = make("input", "run-tags__field");
  field.type = "text"; field.maxLength = OWN_TAG_MAX; field.autocomplete = "off"; field.placeholder = "Your own tag";
  field.setAttribute("aria-label", "Your own tag");
  const add = make("button", "btn run-tags__add", "Add");
  add.type = "submit";
  const wrong = make("p", "run-tags__wrong");
  wrong.setAttribute("role", "status");
  form.append(field, add, wrong);
  list.append(form);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const made = addOwnTag(field.value, false);
    if (made.error || !made.id) { wrong.textContent = made.error || NOT_SAVED; field.focus(); return; }
    wrong.textContent = "";
    field.value = "";
    if (![...list.querySelectorAll("[data-tag]")].some((b) => b.dataset.tag === made.id)) addRow(made.id, form);
    if (!tagsNow().includes(made.id)) toggle(made.id);
    field.focus();
  });

  function paint() {
    const have = tagsNow(), n = counts();
    for (const id of have) if (!quick.has(id)) addQuick(id);
    for (const [id, b] of quick) {
      const k = n.get(id) || 0;
      b.setAttribute("aria-pressed", String(have.includes(id)));
      b.querySelector(".run-tags__n").textContent = `${k.toLocaleString("en-US")} ${k === 1 ? "run" : "runs"}`;
    }
    text.textContent = quick.size ? "More tags" : "Add a tag";
    if (mark && quick.size) mark.remove();
    for (const b of list.querySelectorAll("[data-tag]")) b.setAttribute("aria-pressed", String(have.includes(b.dataset.tag)));
    lines.textContent = "";
    for (const id of have.filter((t) => n.get(t) > 1)) {
      const p = make("p", "run-tags__line"), usual = usualWith ? usualWith(id) : "", name = tagLabel(id);
      if (usual) p.append(make("span", "", `With ${name}: usual ${usual}`));
      const a = make("a", "btn btn--small results__more-btn", `Runs tagged ${name}`);
      a.href = `/stats/?tag=${encodeURIComponent(id)}#history`;
      p.append(a);
      lines.append(p);
    }
  }
  paint();
  menuButton(btn, list);
}

/* ---------------- a quote's favorite and rating ---------------- */

/* A tooltip that may change after it is built. */
function tip(target, text) {
  target.dataset.tip = text;
  if (target._tippy) target._tippy.setContent(text);
}

/* Two shapes. A page that draws the controls in its own HTML (a
   poem's, an idiom's or a parable's More, partials/corpus/detail-
   actions.njk, and the reader's More) has them wired here, not rebuilt,
   so nothing moves when this script arrives. The results card draws
   none, and gets a labeled button and the five stars built here.

   `kind` is "quote" (the default), or "poem", "idiom" or "parable",
   whose favourite and rating are kept apart from the quotes'
   (engine/social.js, itemFavoritesOf). */
export function mountQuoteMarks(el, quoteId, kind = "quote") {
  const isQuote = kind === "quote";
  if (!el || !isQuoteId(quoteId) || (!isQuote && !ITEM_KINDS.includes(kind))) return;
  const favOf = (p) => (isQuote ? isFavorite(p, quoteId) : isItemFavorite(p, kind, quoteId));
  const rateOf = (p) => (isQuote ? ratingOf(p, quoteId) : itemRatingOf(p, kind, quoteId));
  const saveFav = (on) => (isQuote ? setFavorite(quoteId, on) : setItemFavorite(kind, quoteId, on));
  const saveRate = (r) => (isQuote ? setRating(quoteId, r) : setItemRating(kind, quoteId, r));
  let fav = el.querySelector("[data-quote-fav]");
  let starBtns = [...el.querySelectorAll("[data-rate]")];
  const drawn = !!fav && starBtns.length === 5;
  let stars = drawn ? starBtns[0].parentElement : null;
  if (!drawn) {
    el.textContent = "";
    el.classList.add("quote-marks");
    fav = document.createElement("button");
    fav.type = "button";
    fav.className = "btn btn--small quote-marks__fav";
    fav.dataset.quoteFav = "";
    stars = document.createElement("span");
    stars.className = "quote-marks__stars";
    stars.setAttribute("role", "radiogroup");
    stars.setAttribute("aria-label", `Your rating of this ${kind}`);
    starBtns = [1, 2, 3, 4, 5].map((n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "quote-marks__star";
      b.setAttribute("role", "radio");
      b.dataset.rate = String(n);
      b.setAttribute("aria-label", `${n} ${n === 1 ? "star" : "stars"}`);
      b.append(iconNode("star"));
      stars.append(b);
      return b;
    });
    /* Add to collection, beside Add to favorites (release 44): it opens
       the sheet of your collections (collect-ui.js), loaded on the
       first press. */
    const collect = document.createElement("button");
    collect.type = "button";
    collect.className = "btn btn--small quote-marks__collect";
    collect.dataset.collect = "";
    collect.append(iconNode("list-plus"), document.createTextNode("Add to collection"));
    collect.addEventListener("click", () => {
      import("./collect-ui.js").then((m) => m.openCollectSheet({ kind, id: quoteId }, collect)).catch(() => say("This did not load. Check your connection, then try again."));
    });
    el.append(fav, collect, stars);
  }
  el.dataset.quoteId = quoteId;
  const say = note(el, "quote-marks__note");

  function paint() {
    const p = getActive();
    const on = favOf(p);
    fav.setAttribute("aria-pressed", on ? "true" : "false");
    // The page's icon button keeps its name, Favorite; its tooltip says
    // what a press does. The card's button says it in words.
    if (drawn) tip(fav, on ? "Remove from favorites" : "Add to favorites");
    else fav.replaceChildren(iconNode("heart"), document.createTextNode(on ? "Favorite" : "Add to favorites"));
    const r = rateOf(p);
    for (const b of starBtns) {
      const n = Number(b.dataset.rate);
      b.setAttribute("aria-checked", n === r ? "true" : "false");
      b.classList.toggle("is-lit", n <= r);
      // One star in the tab order: the chosen one, or the first.
      b.tabIndex = (r ? n === r : n === 1) ? 0 : -1;
    }
    tip(stars, r ? `You rated this ${r} of 5. Press it again to clear.` : `Rate this ${kind} from 1 to 5.`);
  }

  fav.addEventListener("click", () => {
    const on = fav.getAttribute("aria-pressed") !== "true";
    if (!saveFav(on)) { say(NOT_SAVED); return; }
    say(on ? "Added to your favorites." : "Removed from your favorites.");
    paint();
  });
  const rate = (n) => {
    const next = rateOf(getActive()) === n ? 0 : n;
    if (!saveRate(next)) { say(NOT_SAVED); return; }
    say(next ? `Rated ${next} of 5.` : "Rating cleared.");
    paint();
  };
  for (const b of starBtns) {
    b.addEventListener("click", () => rate(Number(b.dataset.rate)));
    // A radio group moves with the arrow keys.
    b.addEventListener("keydown", (e) => {
      const n = Number(b.dataset.rate);
      const to = e.key === "ArrowRight" || e.key === "ArrowUp" ? Math.min(5, n + 1) : e.key === "ArrowLeft" || e.key === "ArrowDown" ? Math.max(1, n - 1) : 0;
      if (!to) return;
      e.preventDefault();
      starBtns[to - 1].focus();
    });
  }
  paint();
}

/* Add to favorites on the first screen of a quote's card, after a run with
   no mistake: the same favorite as the one in This quote, so a press on
   either is drawn on both. */
export function mountCardFavorite(btn, quoteId, marks) {
  if (!btn || !isQuoteId(quoteId)) return;
  const label = btn.querySelector(".results__btn-label");
  const other = marks && marks.querySelector("[data-quote-fav]");
  const paint = () => {
    const on = isFavorite(getActive(), quoteId);
    btn.setAttribute("aria-pressed", String(on));
    label.textContent = on ? "Favorite" : "Add to favorites";
    btn.setAttribute("aria-label", label.textContent);
  };
  btn.addEventListener("click", () => { if (other) other.click(); else setFavorite(quoteId, !isFavorite(getActive(), quoteId)); paint(); });
  if (other) other.addEventListener("click", () => setTimeout(paint, 0));
  paint();
}
