/* The board's posts as the build found them (release 47; plans/board.md,
   release 47, and plans/boards.md, "Release 47"), as published.js keeps
   the reviews and thanks.

   /board/ lists this copy, and each post has a page at /board/<n>/ from
   it (src/board-post.njk); the pages then ask the account service for
   the latest when they open (pages/board-page.js and board-post.js), so
   a post the owner publishes shows at once and the pages still show
   something offline. A build that cannot reach the service, is given a
   local one, or meets a Worker older than the board carries on with
   none, and never fails for it. GT_BOARD=0 skips the request, and
   GT_BOARD=<file>.json reads the answer from a file, to build the pages
   as they will be with posts not published yet.

   { posts: [...], at: "YYYY-MM-DD" or "" }: `at` is the day the copy was
   made, which the board shows when the latest cannot be loaded; empty
   when there is no copy. Each post holds only what GET /board gives
   anyone (workers/api/src/board/routes.ts), checked again field by field
   (board/fields.js, cleanPublicPosts). */
import { readFileSync } from "node:fs";
import site from "./site.js";
import { cleanPublicPosts } from "../assets/js/board/fields.js";

export default async function () {
  const none = { posts: [], at: "" };
  const api = site.accounts.api;
  if (/\.json$/.test(process.env.GT_BOARD || "")) {
    return { posts: cleanPublicPosts(JSON.parse(readFileSync(process.env.GT_BOARD, "utf8")).posts), at: new Date().toISOString().slice(0, 10) };
  }
  if (process.env.GT_BOARD === "0" || !/^https:\/\//.test(api)) return none;
  try {
    const r = await fetch(`${api}/board`, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return none;
    const j = await r.json();
    return { posts: cleanPublicPosts(j && j.posts), at: new Date().toISOString().slice(0, 10) };
  } catch {
    return none;
  }
}
