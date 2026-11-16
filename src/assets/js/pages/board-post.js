/* A post's page, /board/<n>/ (release 47; plans/boards.md, 47.5 A). The
   page holds the build's copy of the post, or, at /board/404.html, which
   Pages serves for a post newer than the build, nothing yet. This reads
   the number from the page or the address (/board/<n>/, or ?n=<n> when
   the 404 page is opened by its own name), asks the account service for
   the latest (GET /board/<n>, with no cookie) and draws it.

   What it says when it cannot: a post the service says is not on the
   board is taken down from view; when the latest cannot be loaded, the
   build's copy stays, and a page with no copy says so. */

import { boardPost } from "../messages/api.js";
import { cleanPublicPost } from "../board/fields.js";
import { drawPost, labelNames, changelogTitles } from "../board/view.js";

const root = document.querySelector("[data-board-post]");
if (root) start();

async function start() {
  const state = document.getElementById("board-post-state");
  const body = document.getElementById("board-post-body");
  const fromPath = /^\/board\/([1-9]\d{0,8})\/?$/.exec(location.pathname);
  const fromQuery = /^[1-9]\d{0,8}$/.test(new URLSearchParams(location.search).get("n") || "") ? new URLSearchParams(location.search).get("n") : null;
  const n = root.dataset.n || (fromPath && fromPath[1]) || fromQuery;
  const hasCopy = !!root.dataset.n;
  if (!n) {
    state.textContent = "There is no post at this address.";
    return;
  }
  try {
    const r = await boardPost(n);
    const p = cleanPublicPost(r && r.post);
    if (!p) throw new Error("not a post");
    drawPost(p, labelNames(), changelogTitles());
    state.textContent = "";
    root.dataset.boardLoaded = "latest";
  } catch (e) {
    root.dataset.boardLoaded = "copy";
    if (e && e.code === "no_post") {
      body.hidden = true;
      state.textContent = "That post is not on the board. It may have been taken down.";
    } else if (!hasCopy) {
      state.textContent = "This post could not be loaded. Try again later.";
    }
  }
}
