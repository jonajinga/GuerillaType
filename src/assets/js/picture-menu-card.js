/* The card at the top of your picture's menu (release 200;
   partials/nav/picture-menu.njk), in both builds since release 367
   (plans/menu-overhaul.md).

   Signed in: your picture, your codename after your rank's insignia and
   name, with your flag where you wear one (social/rank-tag.js), and
   your level under it, the rank a link to the ranks page. Signed out,
   with accounts: your picture, the template's Sign in link in the
   name's place, and your level; no state is written as words. Without
   accounts: your picture, your rank, a link to the ranks page, or "You"
   before there is one, and your level. Every way, your coins: the
   coin's drawing, named GuerillaCoin for a screen reader, and the
   number (the owner's standing rule of November 28, 2026: never the
   word beside the number).

   Everything is read from this browser, as You's head reads it
   (pages/you-head.js): the open profile, and the session cache for the
   handle. The coins are the Supply Depot's own count: the account
   service's purse once the Trading Post has been opened
   (social/trade-sync.js), and otherwise the ledger worked out from the
   profile (engine/depot.js). */

import { getActive } from "./profiles.js";
import { mainTrack } from "./engine/skill-summary.js";
import { fillDisc } from "./social/person.js";
import { shownPicture } from "./social/my-picture.js";
import { readSessionCache } from "./util/session-cache.js";
import { myWorn } from "./social/my-outfit.js";
import { ownShown } from "./engine/kept-rank.js";
import { setCodename } from "./social/rank-tag.js";
import { ledgerOf } from "./engine/depot.js";
import { comingLine, keptPurse } from "./social/trade-sync.js";
import { totalsOf } from "./engine/service.js";
import { weekLine } from "./util/service-line.js";

const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');

export function paintCard(root = document) {
  const card = root.querySelector("[data-pm-card]");
  if (!card) return;
  const disc = card.querySelector("[data-pm-disc]");
  const name = card.querySelector("[data-pm-name]");
  const sub = card.querySelector("[data-pm-sub]");
  const coins = card.querySelector("[data-pm-coins]");
  const p = getActive();
  const s = readSessionCache();
  const handle = (document.documentElement.hasAttribute("data-signed-in") && s && s.user && s.user.handle) || "";
  const tid = p && mainTrack(p);
  const cur = tid && p.skill && p.skill.tracks && p.skill.tracks[tid] && p.skill.tracks[tid].cur;
  const shown = cur && cur.l >= 1 ? ownShown(p) : null;
  const rank = shown ? shown.rank : null;
  /* One insignia per person (release 252), and here it is the patch on
     the picture: the rank's name has its own line above the codename,
     and an insignia at the start of that line would set its words in
     from the codename's (the owner, December 7, 2026: "align the text
     and/or make the rank more prominent"). Signed out the rank is not
     written, and the patch shows it too. */
  /* The picture is drawn when the page loads (picture-menu.js), so it is
     there when the menu opens; a later paint draws it again only when
     what it shows has changed, so it never goes back to its letter. */
  try {
    const pic = shownPicture();
    const worn = myWorn(p);
    const sig = JSON.stringify([handle, pic, rank && rank.n, worn]);
    if (disc.dataset.pmSig !== sig) {
      disc.dataset.pmSig = sig;
      fillDisc(disc, handle, pic, rank && rank.n, worn, { patch: true });
    }
  } catch {}
  if (handle) {
    setCodename(name, handle, rank && rank.n);
    /* The rank is a link to the ranks page (release 211), which says
       what each rank takes and how far the next one is. */
    const tag = name.querySelector(".rank-tag");
    if (tag) {
      const a = document.createElement("a");
      a.className = "pm-card__rank";
      a.href = "/ranks/";
      /* Styled here, not in navigation.css: global.css is at its cap
         (check-theme-grid, H). A 24 px target in its line, in the
         card's own ink, on its own line above the codename
         (the owner, December 7, 2026). */
      a.style.cssText = "display:block;min-height:24px;color:inherit;text-underline-offset:3px;font-size:var(--fs-200);font-weight:var(--fw-semibold)";
      a.setAttribute("aria-label", `${tag.textContent.trim()}, all the ranks`);
      /* The words alone, flush with the codename; the patch is the insignia. */
      for (const svg of tag.querySelectorAll("svg")) svg.remove();
      tag.replaceWith(a);
      a.append(tag);
    }
  } else if (!ACCOUNTS && rank && rank.name) {
    /* Without accounts the rank stands where a codename would, a link
       to the ranks page as it is beside a codename. */
    const a = document.createElement("a");
    a.className = "pm-card__rank";
    a.href = "/ranks/";
    a.style.cssText = "display:inline-flex;align-items:center;min-height:24px;color:inherit;text-underline-offset:3px";
    a.setAttribute("aria-label", `${rank.name}, all the ranks`);
    a.textContent = rank.name;
    name.replaceChildren(a);
  } else name.textContent = "You";
  sub.textContent = cur && cur.l >= 1 ? `Level ${cur.l.toLocaleString("en-US")}` : "";
  sub.hidden = !sub.textContent;
  /* This week's service points, once there are any (release 323): the
     logbook mark and the number at the right, under the coins. The words
     are the link's name, "1,840 service points this week" (release 344). */
  const svc = card.querySelector("[data-pm-service]");
  if (svc) {
    let t = null;
    try { t = p ? totalsOf(p) : null; } catch {}
    const has = !!(t && t.all.pts > 0);
    const out = svc.querySelector("[data-pm-service-n]");
    out.textContent = has ? Number(t.week.pts).toLocaleString("en-US") : "";
    if (has) svc.setAttribute("aria-label", weekLine(t.week.pts)); else svc.removeAttribute("aria-label");
    svc.closest("[data-pm-service-row]").hidden = !has;
  }
  let n = 0;
  try {
    const purse = keptPurse();
    n = purse ? purse.coins : (p ? ledgerOf(p).balance : 0);
    /* Coins still on their way, under the count (release 612b). */
    const text = comingLine(purse, { short: true });
    let line = card.querySelector("[data-pm-coming]");
    if (text && !line) {
      line = document.createElement("p");
      line.className = "pm-card__sub";
      line.setAttribute("data-pm-coming", "");
      coins.closest("div").after(line);
    }
    if (line) { line.textContent = text; line.hidden = !text; }
  } catch {}
  coins.textContent = Number(n || 0).toLocaleString("en-US");
  card.setAttribute("data-painted", "");
}
