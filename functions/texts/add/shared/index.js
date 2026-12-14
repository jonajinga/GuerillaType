/* POST /texts/add/shared/ -- the share menu's POST, when no worker took it.
 *
 * The manifest's share_target (src/site.webmanifest.njk, release 512) is a
 * POST to this address. The installed app's service worker answers it on the
 * device and the request never leaves. When no worker controls the page (a
 * browser without one, or just after the reset page), the browser sends the
 * POST to the host instead, and the host would answer 405 with an error page.
 * This answers it with a 303 to Add a text, where the page says in one
 * sentence that the share could not be received and to try again.
 *
 * The body is never read. A person's texts are private, and what a share
 * carries is their words or a file: this function does not call
 * request.formData(), .text(), .json(), .arrayBuffer() or .blob(), does not
 * touch request.body, and does not log the request, its headers or its
 * address. It has no bindings, no storage and no analytics, and the answer
 * is Cache-Control: no-store. scripts/check-text-share.mjs calls it with a
 * body that throws if anything reads it, and refuses any such call in this
 * file's code.
 *
 * Routing. Cloudflare Pages runs functions/texts/add/shared/index.js for
 * /texts/add/shared and /texts/add/shared/ (as functions/r/index.js does for
 * /r and /r/), and the manifest's action ends in a slash, so this file is an
 * index.js and src/_routes.json lists both. Any other method (a person who
 * opens the address) is sent to Add a text with no flag.
 */
const ADD = "/texts/add/";

function see(hash) {
  return new Response(null, {
    status: 303,
    headers: { Location: ADD + hash, "Cache-Control": "no-store" },
  });
}

export function onRequestPost() {
  return see("#shared-failed");
}

export function onRequest() {
  return see("");
}
