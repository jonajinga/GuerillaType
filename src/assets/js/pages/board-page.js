/* Ideas and problems, /board/ (release 47; plans/boards.md, "Release
   47"). The page holds the build's copy of the posts (src/_data/
   boardPosts.js) as rows; this asks the account service for the latest
   (GET /board, with no cookie) and, when it answers, draws the rows again
   from it, the label filter's choices with them, before the shared list
   controls run (util/list-controls.js), so the search, the filters and
   the sort read the latest.

   The line above the list says what is true: nothing on the board yet;
   or, when the latest cannot be loaded (no connection, or an account
   service older than the board), that this is the list as of the day the
   copy was made, or that the board could not be loaded at all. */

import { boardPosts, voteNow } from "../messages/api.js";
import { cleanVote } from "../votes/rules.js";
import { rowValue } from "../votes/view.js";
import { cleanPublicPosts } from "../board/fields.js";
import { rowEl, labelNames, dateText } from "../board/view.js";
import { mountListControls } from "../util/list-controls.js";

const root = document.querySelector("[data-board]");
if (root) {
  start();
  voteRow();
}

/* The vote at the top (release 71, 71.1 A), in the build with accounts
   only: the question and whether it is open, once the account service
   answers with one (GET /votes, with no cookie). Otherwise the row stays
   hidden and the board is as it was. */
async function voteRow() {
  const box = document.getElementById("vote-row");
  if (!box) return;
  try {
    const r = await voteNow();
    const vote = cleanVote(r && r.vote);
    if (!vote) return;
    document.getElementById("vote-row-q").textContent = vote.question;
    document.getElementById("vote-row-open").textContent = rowValue(r.open === true);
    box.hidden = false;
  } catch {}
}

async function start() {
  const list = document.getElementById("board-list");
  const state = document.getElementById("board-state");
  const copyDay = root.dataset.boardCopy || "";
  const hadRows = list.children.length > 0;
  let posts = null;
  try {
    /* Waits at most four seconds; the build's rows stay in view meanwhile. */
    const r = await Promise.race([boardPosts(), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 4000))]);
    posts = cleanPublicPosts(r && r.posts);
  } catch {}

  if (posts) {
    const names = labelNames();
    list.textContent = "";
    for (const p of posts) list.append(rowEl(p, names));
    labelChoices(posts, names);
    state.textContent = posts.length ? "" : "Nothing is on the board yet.";
  } else if (hadRows && copyDay) {
    state.textContent = `This is the list as of ${dateText(copyDay + "T12:00:00Z")}. The latest could not be loaded.`;
  } else if (!hadRows) {
    state.textContent = "The board could not be loaded. Try again later.";
  }
  root.dataset.boardLoaded = posts ? "latest" : "copy";

  const boardSel = document.querySelector('[data-lc-filter="board"]');
  const seg = document.getElementById("board-seg");
  const pressSeg = () => {
    if (!seg || !boardSel) return;
    for (const b of seg.querySelectorAll("[data-board-pick]")) b.setAttribute("aria-pressed", String(b.dataset.boardPick === boardSel.value));
  };
  mountListControls({
    root: document.querySelector('[data-lc="board"]'),
    results: document.querySelector("[data-lc-results]"),
    onRender: pressSeg,
  });
  /* The switch under the title (family G): it chooses the Board filter
     of the sheet, which then draws the list, and every draw marks the
     board chosen, whichever of the two chose it. */
  if (seg && boardSel) {
    seg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-board-pick]");
      if (!b || boardSel.value === b.dataset.boardPick) return;
      boardSel.value = b.dataset.boardPick;
      boardSel.dispatchEvent(new Event("change"));
    });
    pressSeg();
  }
}

/* The Label filter offers the labels the posts use, in What's new's
   order, as the build did; a choice already made stays. */
function labelChoices(posts, names) {
  const sel = document.querySelector('[data-lc-filter="label"]');
  if (!sel) return;
  const used = new Set(posts.flatMap((p) => p.labels));
  const keep = sel.value;
  const first = sel.options[0];
  sel.textContent = "";
  sel.append(first);
  for (const id of Object.keys(names)) {
    if (!used.has(id)) continue;
    const o = document.createElement("option");
    o.value = id;
    o.textContent = names[id];
    sel.append(o);
  }
  sel.value = used.has(keep) ? keep : "";
}
