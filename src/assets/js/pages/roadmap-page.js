/* The roadmap, /roadmap/ (release 49; plans/boards.md, "Release 49").
   The page holds the build's copy of the board's posts in three groups
   (src/roadmap.njk); this asks the account service for the latest
   (GET /board, with no cookie, as the board does) and, when it answers,
   draws the groups again from it (board/roadmap.js groups both alike).

   When the latest cannot be loaded (no connection, or an account
   service older than the board), the copy stays and one quiet line says
   the day it was made (49.3 A), or that the roadmap could not be loaded
   when the build has no copy. */

import { boardPosts } from "../messages/api.js";
import { cleanPublicPosts, estimateLine } from "../board/fields.js";
import { labelNames, changelogTitles } from "../board/view.js";
import { GROUPS, roadmapGroups, roadmapMore, roadmapSub, roadmapLabels, roadmapDay, entryButton, countsText, dayText } from "../board/roadmap.js";
import { icon } from "../util/icons.js";

const root = document.querySelector("[data-roadmap]");
if (root) start();

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

/* One row, as the build draws it: the title, the labels (and the day a
   Live post went live), the votes from 1, opening the post; a Live
   post's What's new entry under it. Everything a post holds is text. */
function rowEl(p, names, entries) {
  const li = el("li", "roadmap-row");
  li.dataset.id = String(p.n);
  const a = el("a", "glist__row");
  a.href = `/board/${p.n}/`;
  const label = el("span", "glist__label lib-item__main");
  label.append(el("span", "board-row__title", p.title));
  const entry = p.changelog && entries[p.changelog];
  const sub = (entry ? roadmapLabels : roadmapSub)(p, (id) => names[id] || id);
  if (sub) label.append(el("span", "glist__sub", sub));
  /* The owner's rough estimate (release 50), put in words as the page
     opens, only while it is to come. */
  const est = estimateLine(p);
  if (est) label.append(el("span", "glist__sub roadmap-row__estimate", est));
  /* Its votes and follows, from 1 (release 92), under the title as on
     the board, so a long count never squeezes the title on a phone. */
  const counts = countsText(p);
  if (counts) label.append(el("span", "glist__sub board-row__counts", counts));
  a.append(label);
  const ch = el("span", "glist__chevron");
  ch.setAttribute("aria-hidden", "true");
  ch.innerHTML = icon("chevron-right");
  a.append(ch);
  li.append(a);
  if (entry) {
    const foot = el("div", "roadmap-row__foot");
    const e = el("a", "btn btn--small roadmap-row__entry", entryButton(p.changelog));
    e.href = `/changelog/#${encodeURIComponent(p.changelog)}`;
    e.setAttribute("aria-label", `${entryButton(p.changelog)}: ${entry}`);
    foot.append(el("span", "roadmap-row__day", roadmapDay(p)), e);
    li.append(foot);
  }
  return li;
}

async function start() {
  const state = document.getElementById("roadmap-state");
  const copyDay = root.dataset.boardCopy || "";
  let posts = null;
  try {
    /* Waits at most four seconds; the build's rows stay in view meanwhile. */
    const r = await Promise.race([boardPosts(), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 4000))]);
    posts = cleanPublicPosts(r && r.posts);
  } catch {}

  if (posts) {
    const names = labelNames();
    const entries = changelogTitles();
    const groups = roadmapGroups(posts);
    for (const g of GROUPS) {
      const list = document.getElementById(`roadmap-${g.id}`);
      list.textContent = "";
      for (const p of groups[g.id]) list.append(rowEl(p, names, entries));
      list.closest(".glist").hidden = !groups[g.id].length;
      document.getElementById(`roadmap-empty-${g.id}`).hidden = groups[g.id].length > 0;
    }
    document.getElementById("roadmap-all").hidden = !roadmapMore(posts);
    state.textContent = "";
  } else if (copyDay) {
    state.textContent = `This is the list as of ${dayText(Date.parse(copyDay + "T12:00:00Z"))}. The latest could not be loaded.`;
  } else {
    state.textContent = "The roadmap could not be loaded. Try again later.";
  }
  root.dataset.roadmapLoaded = posts ? "latest" : "copy";
}
