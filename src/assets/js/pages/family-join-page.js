/* Join a family, /families/join/ (release 70; plans/boards.md, "School
   features", 70.3 A, 70.4 A and 70.6 A), on Join a class's pattern
   (pages/class-join-page.js). The notice that the maker sees your
   summary is first on the page, before the code and after joining.

   Find the family names it and its goal; Join the family joins, with the
   account when one is signed in here (13 or older), and with no account
   otherwise, when this browser keeps a key for the open profile
   (social/family-place.js). Once joined: the family, your name in it,
   your week against the goal, the work, and Leave the family, which
   asks for a typed word. With ?id=<family>, signed in, the page opens
   your account's place in that family (a row on Families).

   With a place kept, opening the page sends the summary first, so what
   it shows is the service's own. A family that was closed, or a member
   taken out of it, forgets the place and says so. */

import { $ } from "../util/dom.js";
import { wireOpens } from "../util/opens.js";
import { getActive } from "../profiles.js";
import { readSession } from "../auth/session.js";
import { weekSecs } from "../stats/week-time.js";
import { keepPlace, keptPlace, sendSummary } from "../social/family-place.js";
import { setCount } from "../util/count.js";
import { WORDS, goalText, normalizeCode, weekLine, workDone, workHref, workText } from "../social/families.js";

let api = null;
const loadApi = () => (api ||= import("../net/families-api.js"));
const uidNow = () => { const s = readSession(); return (s && s.user && s.user.id) || null; };


export function mountFamilyJoin() {
  wireOpens();
  const formBox = $("#fjoin-form-box");
  const form = $("#fjoin-form");
  const input = $("#fjoin-code");
  const find = $("#fjoin-find");
  const found = $("#fjoin-found");
  const go = $("#fjoin-go");
  const placeBox = $("#fjoin-place");
  const status = $("#fjoin-status");
  if (!form || !placeBox) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  let code = null;

  function paint(place) {
    const inFamily = !!(place && !place.gone && place.family);
    formBox.hidden = inFamily;
    placeBox.hidden = !inFamily;
    if (!inFamily) return;
    $("#fjoin-name").textContent = place.name || "Your family";
    $("#fjoin-me").textContent = place.me || "";
    const wk = weekSecs(getActive()) / 60;
    setCount($("#fjoin-week"), weekLine(wk, place.goal, true), weekLine(wk, place.goal));
    const row = $("#fjoin-work");
    const w = place.work;
    row.hidden = !w;
    if (w) {
      $("#fjoin-work-what").textContent = workText(w.work);
      $("#fjoin-work-state").textContent = workDone(w.work, w.at, getActive()) ? "Done" : "Set for your family";
      row.href = workHref(w.work, getActive());
    }
  }

  async function refresh() {
    /* A row on Families: this account's place in that family. */
    const asked = new URLSearchParams(location.search).get("id");
    const uid = uidNow();
    const kept = keptPlace();
    if (asked && uid && !(kept && kept.family === asked)) keepPlace({ family: asked, account: uid });
    const place = keptPlace();
    paint(place && place.name ? place : null);
    if (!place) return;
    try {
      const now = await sendSummary();
      if (now && now.gone) { paint(null); say(WORDS.gone); return; }
      if (now) paint(now);
    } catch (e) {
      say((await loadApi()).familyErrorText(e));
    }
  }

  input.addEventListener("input", () => { found.hidden = true; code = null; });
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const c = normalizeCode(input.value);
    if (!c) { say("A family code is three letters and four numbers, such as FAM-2493."); input.focus(); return; }
    find.disabled = true;
    const m = await loadApi();
    try {
      const r = await m.findFamily(c);
      code = c;
      $("#fjoin-found-name").textContent = r.name;
      $("#fjoin-found-goal").textContent = goalText(r.goal);
      $("#fjoin-how").textContent = uidNow() ? "You join with your account." : "No account is needed. The site picks your name in the family.";
      found.hidden = false;
      say("");
      go.focus();
    } catch (e) {
      found.hidden = true;
      say(m.familyErrorText(e));
    } finally {
      find.disabled = false;
    }
  });

  /* The form is handled now: Find, disabled in the page until here, can be
     pressed (src/families-join.njk). */
  find.disabled = false;

  go.addEventListener("click", async () => {
    if (!code) return;
    go.disabled = true;
    const m = await loadApi();
    const uid = uidNow();
    try {
      const r = await m.joinFamily(code, !!uid);
      keepPlace(r.key ? { family: r.family, member: r.member, key: r.key, name: r.name, me: r.me, goal: r.goal, work: r.work }
        : { family: r.family, account: uid, name: r.name, me: r.me, goal: r.goal, work: r.work });
      input.value = "";
      found.hidden = true;
      code = null;
      say(`You joined ${r.name}.`);
      await refresh();
      const h = $("#fjoin-name");
      if (h) { h.tabIndex = -1; h.focus(); }
    } catch (e) {
      say(m.familyErrorText(e));
    } finally {
      go.disabled = false;
    }
  });

  $("#fjoin-leave").addEventListener("click", async () => {
    const place = keptPlace();
    if (!place) { paint(null); return; }
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Leave ${place.name || "the family"}?`,
      message: "The person who made it will no longer see your numbers, and they are deleted for good. To join again, you need a new code.",
      confirmLabel: "Leave the family",
      danger: true,
      typed: "leave",
    });
    if (!ok) return;
    const m = await loadApi();
    try {
      if (place.account) await m.leaveMine(place.family);
      else await m.leaveKeyed(place);
      keepPlace(null);
      paint(null);
      say("You left the family. Your numbers are deleted.");
    } catch (e) {
      if (m.gone(e)) { keepPlace(null); paint(null); say(WORDS.gone); return; }
      say(m.familyErrorText(e));
    }
  });

  refresh();
}
