/* A competition, on the page behind its link (plans/competing.md,
   sections 4 and 5, release 5; src/d.njk; GET /codes/<code>).

   Three parts and no press needed: what it is (its name, how many texts,
   how long is left), who is in it (the standings, a row a person, in
   place of a race's seats), and one black button. It reads Join, and
   Start for its maker; Next text for someone in it with a text not
   typed yet; and Again when every text is typed, which brings the text
   they scored least on. It leads straight to the text: the run's ticket
   puts the person in (pages/ranked-run.js). The link stands under the
   name while the competition is open, to share, copy, or scan, and
   Leave takes the person's row out. Someone with no account types as a
   guest, under a codename made for the visit, and may sign in instead by
   the quiet button beside. When it has ended the standings are final and
   the button reads Again, which makes another.

   A row with no run has no place, and says Not typed. */

import { duelUrl } from "../social/open-duels.js";
import { leftShort } from "../lb/reset-text.js";
import { personRow, joinLine } from "../social/people-row.js";
import { guestOf } from "../lb/comp-guest.js";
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
  const { li } = personRow({ handle: r.handle, pic: r.pic, rankNo: r.rank || undefined, sub: joinLine(r.guest ? "Guest" : "", r.typed > 0 ? `${r.typed} of ${n}` : "Not typed") });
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

/* The stand, when a competition has ended: the first three, by the
   standings, each on a step as tall as the place deserves. The figure
   on the step says who won, and no pose does: each stands in the stance
   they chose. A person whose picture is a character stands in their
   body, in what they wear where they show it; anyone else, a guest
   among them, stands as the round the standings give them. It is a
   picture of the list under it, so a screen reader is told nothing
   twice. Second stands at the left, first in the middle, third at the
   right; with fewer than three, the steps there are. */
function stand(list, rows, answer) {
  const top = rows.filter((r) => r.typed > 0 && r.place >= 1).slice(0, 3);
  if (!top.length) return;
  const box = document.createElement("div");
  box.className = "od-stand";
  box.dataset.steps = String(top.length);
  box.setAttribute("aria-hidden", "true");
  const order = top.length === 3 ? [top[1], top[0], top[2]] : top.length === 2 ? [top[1], top[0]] : top;
  const made = [];
  for (const r of order) {
    const n = top.indexOf(r) + 1;
    const col = document.createElement("div");
    col.className = "od-stand__col";
    col.dataset.step = String(n);
    const who = document.createElement("div");
    who.className = "od-stand__who";
    const body = document.createElement("span");
    body.className = "person-body";
    who.append(body);
    const name = document.createElement("span");
    name.className = "od-stand__name";
    name.textContent = r.handle;
    const step = document.createElement("div");
    step.className = "od-stand__step";
    const fig = document.createElement("span");
    fig.className = "od-stand__n";
    fig.textContent = String(n);
    step.append(fig);
    col.append(who, name, step);
    box.append(col);
    made.push({ r, who, body });
  }
  list.before(box);
  (async () => {
    const [{ standBody }, { noteWorn }, { discNode }] = await Promise.all([import("../social/body-stand.js"), import("../social/worn.js"), import("../social/person.js")]);
    noteWorn(answer);
    for (const { r, who, body } of made) {
      who.append(discNode(r.handle, "disc--large", r.pic, r.rank || undefined));
      standBody(body, r.handle, r.pic, { size: 208 });
    }
  })().catch(() => { /* the steps stand with the names alone */ });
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

  /* Someone with no account is a guest here (release 6): this browser
     keeps the visit's token and codename (lb/comp-guest.js), and the
     guest's own row is found by that codename. */
  const visitor = !signedInHandle();
  const kept = visitor ? guestOf(code) : null;
  const rows = (Array.isArray(c.rows) ? c.rows : []).map((r) => (kept && r.guest && r.handle === kept.handle ? { ...r, you: true } : r));
  const mine = kept ? rows.find((r) => r.you) : null;
  const seen = visitor ? { ...c, mine: !!(mine && mine.made), me: mine ? { typed: mine.typed, points: mine.points, best: kept.best } : null } : c;

  const list = $("od-comp");
  list.replaceChildren(...rows.map((r) => row(r, texts.length)));
  list.hidden = !list.children.length;
  const a = $("od-join");

  /* Ended: the first three stand on the steps, each in their own
     character (social/body-stand.js); the standings are final; and Again
     makes another with the same settings, for whoever presses it. */
  if (!open) {
    stand(list, rows, c);
    a.href = "/menu/compete/";
    a.textContent = "Again";
    a.removeAttribute("aria-label");
    a.hidden = false;
    a.addEventListener("click", (e) => { e.preventDefault(); if (a.dataset.busy) return; a.dataset.busy = "1"; makeAndGo(status).then((went) => { if (!went) delete a.dataset.busy; }); });
    return;
  }

  const step = nextStep(seen);
  a.href = `/practice/?ranked=${encodeURIComponent(step.text)}&comp=${encodeURIComponent(code)}`;
  a.textContent = step.label;
  a.removeAttribute("aria-label");
  a.hidden = false;
  /* A visitor may type as a guest, or sign in: the quiet button leads
     to the account page, which comes back to this competition when it
     is done (pages/account-panel.js, returnPath). */
  if (visitor) {
    const s = $("od-comp-signin");
    s.href = `/you/account/?from=${encodeURIComponent(`/d/${code}`)}`;
    s.hidden = false;
  }

  /* Under the button: the page's order is what it is, who is in it, the
     one button, and then the link: the share sheet on a phone, copied on
     a computer, and a square code to scan. Quiet buttons, since the
     page's one black button is the run. */
  const url = duelUrl(code, location.origin);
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

  if (!visitor && c.me) {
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
  try {
    if (signedInHandle()) made = await lb.makeCompetition();
    else {
      /* With no account: the visit's token and codename are kept here,
         so that the maker is the same guest on its page. */
      const cg = await import("../lb/comp-guest.js");
      const box = document.querySelector("[data-comp-check]");
      made = await cg.withCheck((check) => lb.makeGuestCompetition(check), box, box ? box.dataset.turnstile : "", say);
      (await import("../lb/comp-guest.js")).keepGuest(made.code, { token: made.token, handle: made.handle, best: {} });
    }
  } catch (e) { say((await import("../lb/boards.js")).errorText(e)); return false; }
  try { await navigator.clipboard.writeText(duelUrl(made.code, location.origin)); sessionStorage.setItem(COPIED_KEY, made.code); } catch { /* its page has Copy the link */ }
  location.assign(`/d/${encodeURIComponent(made.code)}`);
  return true;
}
