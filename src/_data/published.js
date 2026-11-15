/* The reviews and thank-you notes the owner published from the desk
   (release 46; plans/boards.md, 46.10 A), as the build found them.

   The reviews page and the thanks wall show this copy, and then ask the
   account service for the latest when they open (pages/walls-boot.js),
   so a note the owner publishes shows at once and the pages still show
   something offline. A build that cannot reach the service, or is given
   a local one, carries on with none, and never fails for it.
   GT_PUBLISHED=0 skips the request. Before release 46 these were kept by
   hand in reviews.js and thanks_notes.js, which were empty. */
import site from "./site.js";

export default async function () {
  const none = { review: [], thanks: [] };
  const api = site.accounts.api;
  if (process.env.GT_PUBLISHED === "0" || !/^https:\/\//.test(api)) return none;
  const get = async (topic) => {
    const r = await fetch(`${api}/published?topic=${topic}`, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json();
    return (Array.isArray(j.notes) ? j.notes : [])
      .filter((n) => n && typeof n.body === "string" && typeof n.at === "string")
      .map((n) => ({ name: typeof n.name === "string" ? n.name : null, body: n.body, at: n.at }));
  };
  try {
    const [review, thanks] = await Promise.all([get("review"), get("thanks")]);
    return { review, thanks };
  } catch {
    return none;
  }
}
