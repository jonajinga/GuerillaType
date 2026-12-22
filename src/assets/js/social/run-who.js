/* Who typed it, on the results card (release 201; the owner's approval
   of 28 November 2026): signed in, the card's first line is the person,
   centered on one line: picture, codename, rank with its insignia and,
   when one is worn, the flag, on its pole beside the picture. Signed out, or in a build without
   accounts, there is no line.

   The same drawings as You's head and the header: the picture code of
   social/person.js (what the picture wears included), the rank's
   insignia of social/rank-tag.js and the flag of social/name-flags.js.
   Loaded only when a card is drawn for a signed-in person.

   Dressed as they dressed themselves (December 7, 2026): a nameplate
   they wear is drawn in place of the codename and the rank tag, as on
   You's head (pages/you-head.js), the words kept in the line for a
   screen reader and the picture given its rank patch (release 252: one
   insignia, never none). */

import { getActive } from "../profiles.js";
import { readSessionCache } from "../util/session-cache.js";

const ACCOUNTS = () => !!document.querySelector('meta[name="gt-api"]');

/* The line, or null when nobody is signed in. */
export async function whoLine() {
  if (!ACCOUNTS()) return null;
  const s = readSessionCache();
  const handle = (s && s.user && typeof s.user.handle === "string" && s.user.handle) || "";
  if (!handle) return null;
  const [person, tag, mine, outfit, flags] = await Promise.all([
    import("./person.js"), import("./rank-tag.js"), import("./my-picture.js"), import("./my-outfit.js"), import("./name-flags.js").catch(() => null),
  ]);
  const p = getActive();
  const rankNo = tag.ownRankNo();
  const line = document.createElement("div");
  line.className = "results__who-line";
  line.id = "tt-who";
  const disc = document.createElement("span");
  disc.className = "disc results__who-pic";
  disc.setAttribute("aria-hidden", "true");
  const rank = tag.rankTag(rankNo);
  const worn = outfit.myWorn(p);
  /* The nameplate worn, drawn from its own art (lib/og/outfit-lazy.js),
     or null: with none, or if it will not load, the line is as it was. */
  const plateId = worn.find((id) => id.startsWith("nameplate-")) || "";
  let plate = null;
  if (plateId) {
    try {
      const [lazy, views] = await Promise.all([import("../og/outfit-lazy.js"), import("../og/item-views.js")]);
      await lazy.loadDepotItems([plateId]);
      const art = lazy.depotItemArt(plateId);
      if (art) {
        plate = document.createElement("span");
        plate.className = "results__who-plate";
        plate.setAttribute("aria-hidden", "true");
        plate.innerHTML = views.nameplateSvg(art, { width: 264, rank: rank ? (rank.querySelector(".rank-tag__name") || rank).textContent.trim() : "", handle, seed: "rw" });
      }
    } catch { plate = null; }
  }
  /* The rank and its insignia follow the codename, so the picture has
     no patch (release 252: one insignia per person); the plate writes
     the rank's name without its insignia, so the picture shows it then. */
  person.fillDisc(disc, handle, mine.shownPicture(p), rankNo, worn, { patch: !rank || !!plate });
  const name = document.createElement("b");
  name.className = "results__who-name codename";
  name.textContent = handle;
  line.append(disc);
  if (plate) line.append(plate);
  line.append(name);
  if (rank) { rank.classList.add("results__who-rank"); line.append(rank); }
  /* With the plate shown, the words stay for a screen reader only. */
  if (plate) { name.classList.add("visually-hidden"); if (rank) rank.classList.add("visually-hidden"); line.dataset.plate = ""; }
  const flag = flags && flags.flagNode ? flags.flagNode(tag.flagFor(handle)) : null;
  /* With the flag on its pole beside the picture (release 229), the
     flag after the name is for a screen reader only. */
  if (flag) { if (disc.dataset.pole === flag.dataset.flag) flag.dataset.onPole = ""; line.append(flag); }
  return line;
}

/* Make the plate's words exact once the card is on screen, and again
   when the fonts have loaded (as You's head does). */
export function fitWho(root) {
  const svg = root && root.querySelector ? root.querySelector(".results__who-plate svg") : null;
  if (!svg) return;
  import("../og/item-views.js").then((views) => {
    const fit = () => { if (svg.isConnected) views.fitPlateText(svg); };
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit).catch(() => {});
  }).catch(() => {});
}
