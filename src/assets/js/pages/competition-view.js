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
import { breakable } from "../social/rank-tag.js";
import { guestOf } from "../lb/comp-guest.js";
import { qrSvg } from "../og/qr.js";
import { signedInHandle } from "../social/add-friend.js";
import { campLight } from "../foot/light.js";
import { UNSTORED_PICTURE } from "../util/default-picture.js";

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
  breakable(li.querySelector(".plist__name .codename"));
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

/* The stand, when a competition has ended: the one moment of it that
   is meant to be kept, so it is painted (plans/games-art.md): three
   steps of cut logs in a small clearing, the woods behind and the far
   range behind them, lit by the hour as the camp at the foot of the page
   is (foot/light.js), with a shadow under each pair of feet.

   The first three stand on the steps, by the standings: second at the
   left, first in the middle on the tallest log, third at the right; with
   fewer than three, the logs there are; people level on points stand on
   logs of one height. The figure on the log says who won, and no pose
   does: each stands in the stance they chose, in their own body, in what
   they wear where they show it (social/body-stand.js). A guest, and
   anyone who shows no picture, stands as the same plain gorilla, so that
   nobody can tell from the stand who keeps a picture to themselves; the
   list under it keeps their letter.

   As it opens the third steps up, then the second, then the first, in a
   little over a second; with motion off they stand at once. It makes no
   sound. It is a picture of the list under it, hidden from a screen
   reader, so nothing is said twice. */
const TREES = [[-8, 96, 58], [34, 84, 46], [74, 104, 62], [118, 78, 40], [156, 92, 50], [524, 90, 50], [562, 80, 42], [604, 102, 60], [646, 86, 48], [688, 98, 56]];
const sceneSvg = () => `<svg class="od-stand__scene" viewBox="0 0 680 300" preserveAspectRatio="xMidYMax slice" focusable="false">
<defs><linearGradient id="od-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--st-sky-1)"/><stop offset=".55" stop-color="var(--st-sky-2)"/><stop offset="1" stop-color="var(--st-sky-3)"/></linearGradient>
<radialGradient id="od-glade" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="var(--st-land-l)"/><stop offset="1" stop-color="var(--st-land-l)" stop-opacity="0"/></radialGradient></defs>
<rect width="680" height="300" fill="url(#od-sky)"/>
<g fill="var(--st-cream)" opacity="var(--st-stars)"><circle cx="64" cy="30" r="1.4"/><circle cx="170" cy="58" r="1"/><circle cx="262" cy="24" r="1.2"/><circle cx="388" cy="44" r="1"/><circle cx="470" cy="20" r="1.4"/><circle cx="566" cy="52" r="1"/><circle cx="630" cy="28" r="1.2"/></g>
<path d="M0 176 L70 132 L128 160 L206 112 L286 158 L352 124 L430 164 L512 118 L590 154 L680 126 V300 H0Z" fill="var(--st-far)"/>
<path d="M0 196 C90 170 150 188 236 176 S400 168 470 182 S600 172 680 186 V300 H0Z" fill="var(--st-ridge)"/>
${TREES.map(([x, h, w]) => `<path d="M${x} 222 l${w / 2} ${-h} l${w / 2} ${h}Z" fill="var(--st-tree)"/><path d="M${x + w * 0.5} ${222 - h} l${w / 2} ${h} h${-w * 0.3}Z" fill="var(--st-tree-n)"/>`).join("")}
<path d="M0 214 C120 200 240 206 340 204 S560 200 680 212 V300 H0Z" fill="var(--st-land)"/>
<ellipse cx="340" cy="262" rx="300" ry="44" fill="url(#od-glade)"/>
<path d="M0 262 C160 248 520 248 680 262 V300 H0Z" fill="var(--st-land-2)" opacity=".55"/>
</svg>`;

function stand(list, rows) {
  const top = rows.filter((r) => r.typed > 0 && r.place >= 1).slice(0, 3);
  if (!top.length) return;
  const box = document.createElement("div");
  box.className = "od-stand";
  box.dataset.steps = String(top.length);
  box.setAttribute("aria-hidden", "true");
  /* The hour's light, as the camp's: every color of the scene. */
  try {
    const now = new Date(), dark = document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    const light = campLight({ hour: now.getHours() + now.getMinutes() / 60, month: now.getMonth() + 1, weather: "clear", dark, fire: 0, south: false, date: now });
    for (const [k, v] of Object.entries(light.vars)) box.style.setProperty(`--st-${k}`, String(v));
  } catch { /* the styles' own day stands */ }
  box.innerHTML = sceneSvg();
  const line = document.createElement("div");
  line.className = "od-stand__row";
  const order = top.length === 3 ? [top[1], top[0], top[2]] : top.length === 2 ? [top[1], top[0]] : top;
  const made = [];
  for (const r of order) {
    const col = document.createElement("div");
    col.className = "od-stand__col";
    /* The log is as tall as the place; the order of stepping up is the order of the standings, last first. */
    col.dataset.step = String(Math.min(3, r.place));
    col.style.setProperty("--od-wait", `${(top.length - 1 - top.indexOf(r)) * 0.35}s`);
    const who = document.createElement("div");
    who.className = "od-stand__who";
    const body = document.createElement("span");
    body.className = "person-body";
    who.append(body);
    const log = document.createElement("div");
    log.className = "od-stand__log";
    const shade = document.createElement("span");
    shade.className = "od-stand__shade";
    const fig = document.createElement("span");
    fig.className = "od-stand__n";
    fig.textContent = String(r.place);
    const name = document.createElement("span");
    name.className = "od-stand__name";
    name.textContent = r.handle;
    log.append(shade, fig, name);
    col.append(who, log);
    line.append(col);
    made.push({ r, body });
  }
  box.append(line);
  list.before(box);
  (async () => {
    const [{ standBody }, { noteWorn }] = await Promise.all([import("../social/body-stand.js"), import("../social/worn.js")]);
    noteWorn(rows);
    for (const { r, body } of made) {
      /* Their own character where a picture of one is shown; the plain gorilla for everyone else. */
      if (!(r.pic && standBody(body, r.handle, r.pic, { size: 208 }))) standBody(body, "", UNSTORED_PICTURE, { worn: [], body: "", size: 208 });
    }
  })().catch(() => { /* the logs stand with their figures alone */ });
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
    stand(list, rows);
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
