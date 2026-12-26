/* A shared collection (src/collections-shared.njk; release 44). The
   address carries the entries and a generated name, read by readShare
   (engine/collection-items.js), which keeps only entries of the site's
   own kinds and ids; what each is called comes from the site's own
   lists (util/collection-titles.js). A text the site no longer has is
   left out, and the page says how many.

   Save keeps a copy in your collections, under the generated name,
   yours to change (the owner's answer of 15 November 2026: a copy, not
   a list that follows the sharer's, which would need a server). Type in
   order types the texts one after another; the tab keeps the list while
   it does (setPlaying), so each results card can offer the next. */

import { readShare, entryKey, entryPage, entryTypeHref, setPlaying, KIND_NAMES } from "../engine/collection-items.js";
import { createCollection } from "../engine/collections.js";
import { loadTitles } from "../util/collection-titles.js";
import { icon } from "../util/icons.js";
import { toast } from "../util/dom.js";

const $ = (id) => document.getElementById(id);
const shared = readShare(location.search);

function none(why) {
  const p = $("shared-none");
  if (why) p.textContent = why;
  p.hidden = false;
  $("shared-actions").hidden = true;
  $("shared-body").hidden = true;
}

if (!shared) {
  none();
} else {
  $("shared-kicker").hidden = false;
  $("shared-title").textContent = shared.name;
  document.title = document.title.replace(/^[^|]*/, `${shared.name}, a shared collection `);
  draw();
}

async function draw() {
  const { titles, loaded } = await loadTitles(shared.entries);
  /* A kind whose list did not load is shown by kind alone, not dropped. */
  const shown = shared.entries.filter((e) => !loaded.has(e.kind) || titles.has(entryKey(e)));
  const gone = shared.entries.length - shown.length;
  if (!shown.length) { none("None of the texts in this link is on the site now."); return; }
  const list = $("shared-list");
  list.dataset.calmContent = "";
  list.textContent = "";
  for (const e of shown) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "glist__row";
    a.href = entryPage(e);
    const label = document.createElement("span");
    label.className = "glist__label";
    label.textContent = titles.get(entryKey(e)) || KIND_NAMES[e.kind];
    const value = document.createElement("span");
    value.className = "glist__value";
    value.textContent = KIND_NAMES[e.kind];
    const chev = document.createElement("span");
    chev.className = "glist__chevron";
    chev.setAttribute("aria-hidden", "true");
    chev.innerHTML = icon("chevron-right");
    a.append(label, value, chev);
    li.append(a);
    list.append(li);
  }
  if (gone) $("shared-note").textContent = `${gone === 1 ? "One text" : `${gone} texts`} in this link ${gone === 1 ? "is" : "are"} no longer on the site, so ${gone === 1 ? "it is" : "they are"} left out. Save keeps a copy of the rest in your collections, yours to change.`;
  const typeLink = $("shared-type");
  typeLink.href = entryTypeHref(shown[0], "shared", 0);
  typeLink.addEventListener("click", () => { setPlaying(shown, location.pathname + location.search); });
  const save = $("shared-save");
  save.addEventListener("click", () => {
    const c = createCollection(shared.name, shown);
    if (!c) { $("shared-status").textContent = "Not saved: this browser has no room left for it."; return; }
    save.disabled = true;
    save.textContent = "Saved";
    $("shared-status").innerHTML = `Saved to <a href="/you/collections/">your collections</a> as "${c.name.replace(/[<>&"]/g, "")}". Rename it there if you like.`;
    toast(`Saved "${c.name}" to your collections.`);
  });
  $("shared-actions").hidden = false;
  $("shared-body").hidden = false;
}
