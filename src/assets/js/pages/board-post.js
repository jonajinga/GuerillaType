/* A post's page, /board/<n>/ (release 47; plans/boards.md, 47.5 A). The
   page holds the build's copy of the post, or, at /board/404.html, which
   Pages serves for a post newer than the build, nothing yet. This reads
   the number from the page or the address (/board/<n>/, or ?n=<n> when
   the 404 page is opened by its own name), asks the account service for
   the latest (GET /board/<n>, with no cookie) and draws it.

   What it says when it cannot: a post the service says is not on the
   board is taken down from view; when the latest cannot be loaded, the
   build's copy stays, and a page with no copy says so. A post merged
   into another (release 48, 48.5 A) leads to that one.

   Vote and Follow (release 48, 48.1 A), in the build with accounts only:
   the page asks the service for this account's own vote and follow
   (GET /board/<n>/me, with the session). Signed out, Sign in to vote
   shows in their place; an older service, or none, shows neither. */

import { boardPost, boardMine, boardVote, boardFollow } from "../messages/api.js";
import { cleanPublicPost, countLine } from "../board/fields.js";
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
  let p = null;
  try {
    const r = await boardPost(n);
    if (r && Number.isInteger(r.merged) && r.merged > 0 && String(r.merged) !== String(n)) {
      location.replace(`/board/${r.merged}/`);
      return;
    }
    p = cleanPublicPost(r && r.post);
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
    return;
  }
  mountActs(n, p);
}

async function mountActs(n, post) {
  const acts = document.getElementById("board-post-acts");
  if (!acts) return;
  const vote = document.getElementById("board-vote");
  const signin = document.getElementById("board-vote-signin");
  const follow = document.getElementById("board-follow");
  const say = document.getElementById("board-acts-state");
  const counts = document.getElementById("board-post-counts");
  let mine;
  try { mine = await boardMine(n); } catch (e) {
    /* Signed out: one way in. Anything else (an older service, which
       answers 404, or none at all) shows neither button. */
    if (e && e.status === 401) {
      vote.hidden = true;
      follow.hidden = true;
      signin.hidden = false;
      acts.hidden = false;
    }
    return;
  }
  if (!mine || typeof mine.voted !== "boolean" || typeof mine.following !== "boolean") return;
  root.dataset.boardActs = "on";

  const paint = (m) => {
    mine = m;
    /* Votes close on Live and Not planned (48.7 A); Follow stays. */
    vote.hidden = !m.open;
    vote.textContent = m.voted ? "Voted" : "Vote";
    vote.setAttribute("aria-pressed", String(m.voted));
    follow.textContent = m.following ? "Following" : "Follow";
    follow.setAttribute("aria-pressed", String(m.following));
    if (counts && "votes" in m) {
      counts.textContent = countLine({ votes: m.votes, followers: m.followers, asks: post.asks });
      counts.hidden = !counts.textContent;
    }
  };
  paint(mine);
  acts.hidden = false;

  vote.addEventListener("click", async () => {
    vote.disabled = true;
    try {
      const on = !mine.voted;
      paint(await boardVote(n, on));
      say.textContent = on ? "Voted, and following." : "Your vote is taken back.";
    } catch (e) { say.textContent = e.message; } finally { vote.disabled = false; }
  });
  follow.addEventListener("click", async () => {
    follow.disabled = true;
    try {
      paint(await boardFollow(n, !mine.following));
      say.textContent = "";
    } catch (e) { say.textContent = e.message; } finally { follow.disabled = false; }
  });
}
