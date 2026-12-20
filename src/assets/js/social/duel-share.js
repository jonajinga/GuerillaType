/* The link of an open duel, on a results card (D1, D4, D5).

   A duel's maker is shown its link, Share, Copy link and Copy code, in the card's
   own block, and no sentence sends them to the duel's page. Two places
   draw it: the open duel's own typing page, when its maker has typed it
   (pages/duel-run.js), and the test's card, when a run just typed was
   made the duel from the Duel sheet (social/duel-sheet.js), with no run
   between. Both are the same block, `#tt-open-share`. */

import { duelUrl } from "./open-duels.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { htmlEscape } from "../util/dom.js";

const speed = (wpm) => speedText(Number(wpm) || 0, speedUnit());
const dayText = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric" });

/* `d` is { code, endsAt, maker: { wpm } } (a standing duel, release 477, has
   no endsAt, and the block then says nothing of a closing day); `box` takes the block, and
   `verdict`, when there is one, is hidden. */
export function openShare(d, box, verdict) {
  const url = duelUrl(d.code, location.origin);
  if (verdict) verdict.hidden = true;
  const block = document.createElement("div");
  block.className = "duel-share";
  block.id = "tt-open-share";
  block.innerHTML = `<p class="duel-share__eyebrow">Your duel</p>
    ${d.endsAt ? `<p class="duel-share__until">Open until ${htmlEscape(dayText(d.endsAt))}</p>` : ""}
    <p class="duel-share__link" id="tt-open-link"></p>
    <p class="duel-share__actions"><button type="button" class="btn btn--primary" id="tt-open-share-btn">Share</button><button type="button" class="btn" id="tt-open-copy">Copy link</button><button type="button" class="btn" id="tt-open-copy-code">Copy code</button></p>
    <p class="duel-share__status" id="tt-open-share-status" role="status"></p>`;
  block.querySelector("#tt-open-link").textContent = url;
  const status = block.querySelector("#tt-open-share-status");
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); status.textContent = "Link copied."; } catch { status.textContent = "The link could not be copied."; }
  };
  block.querySelector("#tt-open-copy").addEventListener("click", copy);
  /* The code alone (the owner, December 20, 2026), for a friend who types
     it into Have a code? on Race rather than opening a link. */
  block.querySelector("#tt-open-copy-code").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(d.code); status.textContent = `Code ${d.code} copied.`; } catch { status.textContent = "The code could not be copied."; }
  });
  block.querySelector("#tt-open-share-btn").addEventListener("click", async () => {
    const text = `Beat my ${speed(d.maker && d.maker.wpm)} on GuerillaType.`;
    if (navigator.share) { try { await navigator.share({ title: "GuerillaType", text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    copy();
  });
  box.append(block);
  return true;
}

/* The card's own block for a duel made from the run on it: the same
   `ranked-result` section a duel's card uses, made here when the card
   has none. */
function duelBlock(card) {
  let box = card.querySelector("#tt-duel-result");
  if (box) return box;
  box = document.createElement("section");
  box.className = "ranked-result";
  box.id = "tt-duel-result";
  box.setAttribute("aria-label", "Duel");
  const head = card.querySelector(".results__head");
  if (head && head.parentNode) head.parentNode.insertBefore(box, head);
  else card.prepend(box);
  return box;
}

/* The link of the open duel just made from the run on `card`, in place
   of the one made before, if any. */
export function mountOpenShare(card, made, wpm) {
  if (!card) return false;
  const box = duelBlock(card);
  const old = box.querySelector("#tt-open-share");
  if (old) old.remove();
  return openShare({ code: made.code, endsAt: made.endsAt, maker: { wpm } }, box, null);
}

/* One status line: a friend has been asked, by codename. */
export function mountAsked(card, handle) {
  if (!card) return false;
  const box = duelBlock(card);
  const old = box.querySelector("#tt-duel-asked");
  if (old) old.remove();
  const p = document.createElement("p");
  p.className = "ranked-result__verdict";
  p.id = "tt-duel-asked";
  p.setAttribute("role", "status");
  p.textContent = `${handle} has been asked.`;
  box.append(p);
  return true;
}

/* Report, a quiet link under a finish whose text came from a run someone
   just typed (D5). A text the service built from a person's choice of
   words can be reported, and they can always be reported (the owner,
   December 11, 2026). It opens the contact form on Report a problem with
   the duel's own address in "Which page?", so the report names the duel
   (/d/<code> for an open duel, /practice/?duel=<id> for a friends'),
   and what a person writes is theirs to write to me, as for any problem.
   `path` is that address. */
export function reportLink(box, path) {
  if (!box || !path || box.querySelector("#tt-duel-report")) return false;
  const p = document.createElement("p");
  p.className = "ranked-result__note";
  const a = document.createElement("a");
  a.id = "tt-duel-report";
  a.href = `/contact/?about=problem&page=${encodeURIComponent(path)}`;
  a.setAttribute("aria-label", "Report this duel's text");
  a.textContent = "Report";
  p.append(a);
  box.append(p);
  return true;
}

export default { openShare, mountOpenShare, mountAsked, reportLink };
