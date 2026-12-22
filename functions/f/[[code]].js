/* GET /f/<code> -- a friend invite (release 96; plans/sharing-friends-duels.md,
 * release 96), with a link preview that names who invites you.
 *
 * Cloudflare Pages runs this file for /f and /f/* (src/_routes.json). It
 * serves the static shell Eleventy built from src/f.njk, through the
 * ASSETS binding, for every /f/<code>, and the page itself
 * (pages/invite-page.js) reads the code from its address and asks the
 * account service whose code it is. The shell exists only in a build
 * with accounts on; in a build without them the fetch fails and this
 * answers with the site's own 404 page, as functions/u/[[handle]].js
 * does for /u/.
 *
 * A person's browser opening the link gets the shell, never cached (a
 * cancelled code must stop at once), and this asks the service nothing.
 * A link preview (anything that is not a browser's navigation, as the
 * short links decide it) gets the shell with its preview tags filled
 * from the code's public fact, "BrassKestrel482 invites you to
 * GuerillaType", cached for five minutes; an unknown, used-up or
 * cancelled code gets the site's default preview. lib/og/link-meta.js
 * does all of it, and says why.
 *
 * Imports: lib/og/link-meta.js only. scripts/check-share-page.mjs walks
 * everything under functions/ and refuses any import outside its
 * allowlist. */
import { servePage } from "../../lib/og/link-meta.js";

export async function onRequestGet(context) {
  return servePage({
    request: context.request, env: context.env, prefix: "f",
    fetcher: (u, init) => fetch(u, init),
    Rewriter: typeof HTMLRewriter === "undefined" ? null : HTMLRewriter,
  });
}

export async function onRequestHead(context) {
  const res = await onRequestGet(context);
  return new Response(null, { status: res.status, headers: res.headers });
}
