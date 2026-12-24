/* The page of a shared poem (src/poem-shared.njk). The Pages function
   sends the poem in the page, as JSON and drawn; where it did not, this
   asks for the poem by the address and draws it with the same module.
   Then the buttons, the share row and the friend's row get its id.

   `poemPage` is the item the page's own script waits for (Save, the
   marks, collections: partials/corpus/detail-actions.njk). */
import { idFromPath, poemById, poemHref, poemMovedTo, bookYears } from "../engine/poem-store.js";
import { poemHtml, poemMeta, typeHref, readHref } from "../engine/poem-page.js";

const $ = (s) => document.querySelector(s);
const say = (line) => {
  $("[data-poem-title]").textContent = "No poem here";
  $("[data-poem-text]").innerHTML = `<p>${line}</p>`;
  for (const s of [".corpus-page__actions", ".corpus-page__nav"]) { const el = $(s); if (el) el.hidden = true; }
};

async function open() {
  const sent = document.getElementById("gt-poem");
  let p = null;
  if (sent) { p = JSON.parse(sent.textContent); p.year = bookYears(p); }
  else {
    /* ?id= is for a host with no function behind /poem/<poet>/<title>/. */
    const id = idFromPath(location.pathname) || new URLSearchParams(location.search).get("id") || "";
    const moved = poemMovedTo(id);
    if (moved) { location.replace(moved); return new Promise(() => {}); }
    try { p = await poemById(id); } catch { say("This poem did not load. Check your connection and reload the page."); return new Promise(() => {}); }
    if (!p) { say('There is no such poem in the library. Find one in <a href="/poetry/">poetry</a>.'); return new Promise(() => {}); }
    const h = poemHtml(p), m = poemMeta(p);
    document.title = m.title;
    $("[data-poem-title]").innerHTML = h.title;
    $("[data-poem-byline]").innerHTML = h.byline;
    $("[data-poem-text]").innerHTML = h.text;
    $("[data-poem-foot]").innerHTML = h.foot;
  }
  $(".corpus-page").dataset.corpusId = p.id;
  const type = $("[data-type-this]"), more = $("#corpus-more-menu");
  type.href = typeHref(p);
  /* Greek and other signs no key here writes: to read, not to type. */
  if (p.mute) type.hidden = true;
  $("#corpus-read-link").href = readHref(p);
  const share = more.querySelector("[data-share]");
  share.dataset.shareTitle = `${p.title} by ${p.author}`;
  share.dataset.shareText = p.text.replace(/\s+/g, " ").slice(0, 160);
  share.dataset.shareUrl = location.origin + poemHref(p.id);
  const friend = more.querySelector("[data-suggest]");
  if (friend) friend.dataset.suggestItem = JSON.stringify({ kind: "poem", id: p.id });
  return { kind: "poem", id: p.id, title: p.title, saveTitle: p.title, text: p.text, author: p.author, year: p.year, source: p.source };
}
export const poemPage = open();
