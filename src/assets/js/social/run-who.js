/* Who typed it, on the results card (release 201; the owner's approval
   of 28 November 2026): signed in, the card's first line is the person,
   centered on one line: picture, codename, rank with its insignia and,
   when one is worn, the flag, on its pole beside the picture. Signed out, or in a build without
   accounts, there is no line.

   The same drawings as You's head and the header: the picture code of
   social/person.js (what the picture wears included), the rank's
   insignia of social/rank-tag.js and the flag of social/name-flags.js.
   Loaded only when a card is drawn for a signed-in person. */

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
  /* The rank and its insignia follow the codename, so the picture has
     no patch (release 252: one insignia per person). */
  person.fillDisc(disc, handle, mine.shownPicture(p), rankNo, outfit.myWorn(p), { patch: !rank });
  const name = document.createElement("b");
  name.className = "results__who-name codename";
  name.textContent = handle;
  line.append(disc, name);
  if (rank) { rank.classList.add("results__who-rank"); line.append(rank); }
  const flag = flags && flags.flagNode ? flags.flagNode(tag.flagFor(handle)) : null;
  /* With the flag on its pole beside the picture (release 229), the
     flag after the name is for a screen reader only. */
  if (flag) { if (disc.dataset.pole === flag.dataset.flag) flag.dataset.onPole = ""; line.append(flag); }
  return line;
}
