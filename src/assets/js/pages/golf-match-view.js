/* A golf match, on the page behind its link (plans/golf-match.md; src/d.njk;
   GET /codes/<code>). What it is, who is in it, and one black button:
   Start, or Resume for a round broken off. Whose round is in, and everybody
   once it has ended, sees the end card here (games/golf-end.js). The link
   stands below while there is a place left, with Ask friends. */
import { duelUrl } from "../social/open-duels.js";
import { leftShort } from "../lb/reset-text.js";
import { personRow, joinLine } from "../social/people-row.js";
import { qrSvg } from "../og/qr.js";
import { signedInHandle } from "../social/add-friend.js";
import { keptOf, forget } from "../games/golf-kept.js";
import { showStanding, showEnd, makeAndGo } from "../games/golf-end.js";
import { why } from "../games/golf-match.js";
import { COPIED_KEY } from "./competition-view.js";

const $ = (id) => document.getElementById(id);

export async function golfMatchView(code, c, { show, status }) {
  try { if (new URLSearchParams(location.search).get("auth") === "ok") await (await import("../account.js")).bootAccount(); } catch { /* signed out, as the page then says */ }
  const visitor = !signedInHandle(), k = keptOf(code);
  /* A guest who has sent a card may see the others'. */
  if (visitor && k.token) { try { c = await (await import("../net/golf-api.js")).seeMatch(code, k.token); } catch { /* as anybody sees it */ } }
  const rows = Array.isArray(c.rows) ? c.rows : [], left = Date.parse(c.endsAt) - Date.now(), open = !!c.open && left > 0, done = rows.filter((r) => r.done);
  const a = $("od-join"), box = $("od-golf");
  show("Typing Golf", open && c.full && c.shown ? "" : !open ? "It has closed." : `Nine holes. The fewest strokes win. Ends in ${leftShort(left).replace(/ /g, "\u00a0")}.`);
  if (c.shown && done.length) {
    box.hidden = false;
    showStanding(box, code, { ...c, open }, () => $("od-share-btn").click());
  } else if (k.card && open) {
    box.hidden = false;
    await showEnd(box, code);
  } else {
    const list = $("od-who");
    list.replaceChildren(...rows.map((r) => personRow({ handle: r.handle, pic: r.pic, rankNo: r.rank || undefined, sub: joinLine(r.guest ? "Guest" : "", r.done ? "Finished" : "Not finished") }).li));
    list.hidden = !rows.length;
    const may = open && (!c.full || !!c.me);
    if (may) { a.href = `/practice/typing-golf/?match=${encodeURIComponent(code)}`; a.textContent = k.round ? "Resume" : "Start"; }
    else {
      a.href = "/practice/typing-golf/";
      a.textContent = "Make a match";
      if (open) status("Four people have played this match.");
      a.addEventListener("click", (e) => { e.preventDefault(); if (a.dataset.busy) return; a.dataset.busy = "1"; makeAndGo(status).then((went) => { if (!went) delete a.dataset.busy; }); });
    }
    a.removeAttribute("aria-label");
    a.hidden = false;
    a.focus();
  }
  if (visitor && open && !c.me && !k.card) { const s = $("od-comp-signin"); s.href = `/you/account/?from=${encodeURIComponent(`/d/${code}`)}`; s.hidden = false; }

  if (open && !c.full) {
    const url = duelUrl(code, location.origin), copy = $("od-copy"), sh = $("od-share-btn"), ask = $("od-ask");
    a.parentNode.after($("od-share"));
    $("od-share").hidden = false;
    $("od-qr").innerHTML = qrSvg(url, { size: 200, ink: "#111111", paper: "#FFFFFF", margin: 4 });
    sh.classList.remove("btn--primary");
    copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(url); status("Link copied."); } catch { status("The link could not be copied."); } });
    sh.addEventListener("click", async () => {
      if (navigator.share) { try { await navigator.share({ title: "Typing Golf", url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      copy.click();
    });
    if (!visitor && (c.mine || c.me)) {
      const m = await import("../live/ask-friends.js");
      m.friendsToAsk().then((f) => { ask.hidden = !f.length; });
      ask.addEventListener("click", async () => { const api = await import("../net/golf-api.js"); m.openAskFriends(code, { ask: (h) => api.askToMatch(code, h), say: why }); });
    }
    try { if (sessionStorage.getItem(COPIED_KEY) === code) { sessionStorage.removeItem(COPIED_KEY); status("Link copied."); } } catch { /* no storage */ }
  }

  if (c.me || c.mine) {
    const b = $("od-comp-leave");
    b.hidden = false;
    b.addEventListener("click", async () => {
      b.disabled = true;
      try { await (await import("../net/golf-api.js")).leaveMatch(code, visitor ? k.token : ""); forget(code); location.assign("/practice/typing-golf/"); }
      catch (e) { b.disabled = false; status(why(e)); }
    });
  }
}
