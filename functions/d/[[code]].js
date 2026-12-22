/* GET /d/<code> -- an open duel (release 97; plans/sharing-friends-duels.md,
 * release 97), with a link preview that names its maker (part two).
 *
 * Cloudflare Pages runs this file for /d and /d/* (src/_routes.json). It
 * serves the static shell Eleventy built from src/d.njk, through the
 * ASSETS binding, for every /d/<code>, and the page itself
 * (pages/open-duel-page.js) reads the code from its address and asks the
 * account service for the duel. The shell exists only in a build with
 * accounts on; in a build without them the fetch fails and this answers
 * with the site's own 404 page, as functions/u/[[handle]].js does for /u/.
 *
 * A person's browser opening the link gets the shell, never cached, and
 * this asks the service nothing. A link preview (anything that is not a
 * browser's navigation, as the short links decide it) gets the shell
 * with its preview tags filled from the duel's public facts, "BrassKestrel482
 * challenges you: 87.40 wpm" with the card for that speed, cached for five
 * minutes; an unknown or closed code gets the site's default preview.
 * lib/og/link-meta.js does all of it, and says why.
 *
 * Imports: lib/og/link-meta.js only. scripts/check-share-page.mjs walks
 * everything under functions/ and refuses any import outside its
 * allowlist. */
import { servePage } from "../../lib/og/link-meta.js";

export async function onRequestGet(context) {
  return servePage({
    request: context.request, env: context.env, prefix: "d",
    fetcher: (u, init) => fetch(u, init),
    Rewriter: typeof HTMLRewriter === "undefined" ? null : HTMLRewriter,
  });
}

export async function onRequestHead(context) {
  const res = await onRequestGet(context);
  return new Response(null, { status: res.status, headers: res.headers });
}
