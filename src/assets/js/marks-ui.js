/* The small controls social-lite (M9) puts on other pages' cards:

     mountRunTags(el, sessionId)    the tag chips on a results card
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
   fixed lists in engine/social.js, and every icon is Lucide
   (util/icons.js). */

import { getActive } from "./profiles.js";
import { setSessionTags, setFavorite, setRating, setItemFavorite, setItemRating } from "./personal.js";
import { enabledTags, ownTagsOf, tagLabel, cleanTags, TAGS_PER_RUN, isFavorite, ratingOf, isQuoteId, ITEM_KINDS, isItemFavorite, itemRatingOf } from "./engine/social.js";
import { iconNode } from "./util/icons.js";

const NOT_SAVED = "Not saved: this browser has no room left.";

function note(el, cls) {
  const p = document.createElement("p");
  p.className = cls;
  p.setAttribute("role", "status");
  el.append(p);
  return (msg) => { p.textContent = msg || ""; };
}

/* ---------------- a run's tags ---------------- */

export function mountRunTags(el, sessionId) {
  if (!el || typeof sessionId !== "string" || !sessionId) return;
  const run = () => (getActive().sessions || []).find((s) => s && s.id === sessionId) || null;
  if (!run()) return;
  el.textContent = "";
  el.classList.add("run-tags");
  const label = document.createElement("span");
  label.className = "run-tags__label";
  label.id = "run-tags-label-" + sessionId;
  label.textContent = "Tag this run";
  const box = document.createElement("div");
  box.className = "tag-chips";
  box.setAttribute("role", "group");
  box.setAttribute("aria-labelledby", label.id);
  el.append(label, box);
  const say = note(el, "run-tags__note");

  function paint() {
    const r = run();
    const have = new Set(cleanTags(r && r.tags));
    // A tag the run carries stays on its card even if it is no longer
    // offered in Settings, so it can still be taken off.
    const offer = [...new Set([...enabledTags(getActive()), ...ownTagsOf(getActive()), ...have])];
    box.textContent = "";
    for (const id of offer) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tag-chip";
      b.dataset.tag = id;
      b.setAttribute("aria-pressed", have.has(id) ? "true" : "false");
      b.textContent = tagLabel(id);
      b.addEventListener("click", () => {
        const cur = new Set(cleanTags((run() || {}).tags));
        const on = !cur.has(id);
        if (cur.has(id)) cur.delete(id);
        else if (cur.size >= TAGS_PER_RUN) { say(`A run can carry up to ${TAGS_PER_RUN} tags.`); return; }
        else cur.add(id);
        if (!setSessionTags(sessionId, [...cur])) { say(NOT_SAVED); return; }
        say("");
        /* The button itself changes. Drawn again, it left the page with the
           keyboard's focus, and the next Enter was the card's own. */
        b.setAttribute("aria-pressed", String(on));
      });
      box.append(b);
    }
    if (!offer.length) say("No tags are offered. Choose some under Settings, Result tags, or write your own in Options, Tags.");
  }
  paint();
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
