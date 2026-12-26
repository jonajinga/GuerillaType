/* A competition, on the page behind its link (plans/competing.md,
   sections 4 and 5, release 5; src/d.njk; GET /codes/<code>).

   Three parts and no press needed: what it is (its name, how many texts,
   how long is left), who is in it (the standings, a row a person, in
   place of a race's seats), and one black button. For a visitor it reads
   Sign in, and comes back here. Signed in it reads Join, and Start for
   its maker; Next text for someone in it with a text not
   typed yet; and Again when every text is typed, which brings the text
   they scored least on. It leads straight to the text: the run's ticket
   puts the person in (pages/ranked-run.js). The link stands under the
   name while the competition is open, to share, copy, or scan, and
   Leave takes the person's row out.

   A row with no run has no place, and says Not typed. */

import { duelUrl } from "../social/open-duels.js";
import { leftShort } from "../lb/reset-text.js";
import { personRow } from "../social/people-row.js";
import { qrSvg } from "../og/qr.js";
import { signedInHandle } from "../social/add-friend.js";

const $ = (id) => document.getElementById(id);
export const COPIED_KEY = "gt-comp-copied";
const points = (n) => `${(Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} points`;

/* The text the button leads to, and what it reads. */
export function nextStep(c) {
  const texts = Array.isArray(c.texts) ? c.texts : [];
  const best = (c.me && c.me.best) || {};
  const got = (t) => Number(best[t]) || 0;
  const untyped = texts.find((t) => !(got(t) > 0));
  if (!c.me || !(c.me.typed > 0)) return { text: texts[0] || "", label: c.mine ? "Start" : "Join" };
  if (untyped) return { text: untyped, label: "Next text" };
  return { text: [...texts].sort((a, b) => got(a) - got(b))[0] || "", label: "Again" };
}

function row(r, n) {
  const { li } = personRow({ handle: r.handle, pic: r.pic, rankNo: r.rank || undefined, sub: r.typed > 0 ? `${r.typed} of ${n}` : "Not typed" });
  li.classList.add("od-comp__row");
  if (r.you) li.setAttribute("aria-current", "true");
  const place = document.createElement("span");
  place.className = "od-comp__place";
  place.textContent = r.place > 0 ? String(r.place) : "";
  li.prepend(place);
  if (r.typed > 0) {
    const v = document.createElement("span");
    v.className = "od-comp__points";
    v.textContent = points(r.points);
    li.append(v);
  }
  return li;
}

export async function competitionView(code, c, { show, status }) {
  /* Back from the account page with the account made (?auth=ok): the
     sign-in is finished here before the button is chosen, so the person
     reads Join and not Sign in a second time. */
  try { if (new URLSearchParams(location.search).get("auth") === "ok") await (await import("../account.js")).bootAccount(); } catch { /* signed out, as the page then says */ }
  const texts = Array.isArray(c.texts) ? c.texts : [];
  const left = Date.parse(c.endsAt) - Date.now();
  const open = !!c.open && left > 0;
  show(c.name, open ? `${texts.length} texts. Ends in ${leftShort(left)}.` : "It has closed.");

  const list = $("od-comp");
  list.replaceChildren(...(Array.isArray(c.rows) ? c.rows : []).map((r) => row(r, texts.length)));
  list.hidden = !list.children.length;
  if (!open) return;

  const step = nextStep(c);
  const a = $("od-join");
  /* A visitor learns here, not at the run, that typing in it takes an
     account: the button reads Sign in, and the account page comes back
     to this competition when it is done (pages/account-panel.js,
     returnPath), so the code is not lost on the way. */
  const visitor = !signedInHandle();
  a.href = visitor ? `/you/account/?from=${encodeURIComponent(`/d/${code}`)}` : `/practice/?ranked=${encodeURIComponent(step.text)}&comp=${encodeURIComponent(code)}`;
  a.textContent = visitor ? "Sign in" : step.label;
  a.removeAttribute("aria-label");
  a.hidden = false;

  /* The link, ready at once: the share sheet on a phone, copied on a
     computer, and a square code to scan. Quiet buttons, since the page's
     one black button is the run. */
  const url = duelUrl(code, location.origin);
  /* Under the button: the page's order is what it is, who is in it, the
     one button, and then the link. */
  a.parentNode.after($("od-share"));
  $("od-share").hidden = false;
  $("od-qr").innerHTML = qrSvg(url, { size: 200, ink: "#111111", paper: "#FFFFFF", margin: 4 });
  const share = $("od-share-btn"), copy = $("od-copy");
  share.classList.remove("btn--primary");
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(url); status("Link copied."); } catch { status("The link could not be copied."); }
  });
  share.addEventListener("click", async () => {
    if (navigator.share) { try { await navigator.share({ title: "GuerillaType", text: c.name, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    copy.click();
  });
  /* Made a moment ago: its link was copied in the press that made it. */
  try { if (sessionStorage.getItem(COPIED_KEY) === code) { sessionStorage.removeItem(COPIED_KEY); status("Link copied."); } } catch { /* no storage */ }

  if (c.me) {
    const b = $("od-comp-leave");
    b.hidden = false;
    b.addEventListener("click", async () => {
      b.disabled = true;
      try { await (await import("../net/lb-api.js")).leaveCompetition(code); location.reload(); }
      catch (e) { b.disabled = false; status((await import("../lb/boards.js")).errorText(e)); }
    });
  }
  a.focus();
}

/* Make a competition (the Compete page): one press makes it, with last
   time's settings and its maker in it, copies its link in that same
   press, since a browser lets a page copy only then, and goes to its
   page. */
export async function makeAndGo(say) {
  const lb = await import("../net/lb-api.js");
  let made;
  try { made = await lb.makeCompetition(); }
  catch (e) { say((await import("../lb/boards.js")).errorText(e)); return false; }
  try { await navigator.clipboard.writeText(duelUrl(made.code, location.origin)); sessionStorage.setItem(COPIED_KEY, made.code); } catch { /* its page has Copy the link */ }
  location.assign(`/d/${encodeURIComponent(made.code)}`);
  return true;
}
