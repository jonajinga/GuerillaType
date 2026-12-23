/* Join a family, /families/join/ (release 70; plans/boards.md, "School
   features", 70.3 A, 70.4 A and 70.6 A), on Join a class's pattern
   (pages/class-join-page.js). The notice that the maker sees your
   summary is first on the page, before the code and after joining.

   Find the family names it and its goal; Join the family joins, with the
   account when one is signed in here (13 or older), and with no account
   otherwise, when this browser keeps a key for the open profile
   (social/family-place.js). Signed in, Join without my account does the
   second for somebody else who types here: into a new profile, made once
   the family has said yes and then open, or into the one open now. Once joined: the family, your name in it,
   your week against the goal, the work, Start typing, and Leave the
   family, which asks for a typed word. With ?id=<family>, signed in, the page opens
   your account's place in that family (a row on Families).

   With a place kept, opening the page sends the summary first, so what
   it shows is the service's own. A family that was closed, or a member
   taken out of it, forgets the place and says so. */

import { $ } from "../util/dom.js";
import { wireOpens } from "../util/opens.js";
import { getActive, getProfiles, addProfile, runningProfileId } from "../profiles.js";
import { themeOf, settleTheme } from "../util/open-profile.js";
import { readSession } from "../auth/session.js";
import { weekSecs } from "../stats/week-time.js";
import { keepPlace, keptPlace, sendSummary } from "../social/family-place.js";
import { wentNow } from "../social/send-soon.js";
import { takeClosed } from "../social/closed-place.js";
import { NEW_KEY, notYou, othersIn } from "../social/not-you.js";
import { followProfile } from "../social/places.js";
import { setCount } from "../util/count.js";
import { WORDS, goalText, normalizeCode, startHref, weekLine, workDone, workHref, workText } from "../social/families.js";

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
  const apart = $("#fjoin-apart"), who = $("#fjoin-who");
  const showWho = (on) => { who.hidden = !on; apart.setAttribute("aria-expanded", on ? "true" : "false"); };
  let code = null;

  function paint(place) {
    const inFamily = !!(place && !place.gone && place.family);
    formBox.hidden = inFamily;
    $("#fjoin-others").hidden = inFamily || !othersIn("family").length;
    placeBox.hidden = !inFamily;
    if (!inFamily) return;
    $("#fjoin-name").textContent = place.name || "Your family";
    $("#fjoin-me").textContent = place.me || "";
    const wk = weekSecs(getActive()) / 60;
    setCount($("#fjoin-week"), weekLine(wk, place.goal, true), weekLine(wk, place.goal));
    const row = $("#fjoin-work");
    const w = place.work;
    $("#fjoin-start").href = startHref(w && w.work, w && w.at, getActive());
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
      if (now) wentNow("family");
      if (now && now.gone) { paint(null); say(WORDS.gone); return; }
      if (now) paint(now);
    } catch (e) {
      say((await loadApi()).familyErrorText(e));
    }
  }

  const forget = () => { found.hidden = true; showWho(false); code = null; };
  input.addEventListener("input", forget);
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
      const signedIn = !!uidNow();
      $("#fjoin-go-name").textContent = signedIn ? "Join with my account" : "Join the family";
      $("#fjoin-how").textContent = signedIn ? "The site picks a name in the family for whoever joins." : "No account is needed. The site picks your name in the family.";
      apart.hidden = !signedIn;
      showWho(false);
      found.hidden = false;
      say("");
      go.focus();
    } catch (e) {
      forget();
      say(m.familyErrorText(e));
    } finally {
      find.disabled = false;
    }
  });

  const joined = (r) => {
    input.value = "";
    forget();
    say(`You joined ${r.name}.`);
  };
  const buttons = [go, apart, $("#fjoin-new"), $("#fjoin-open")];
  /* `account`: join with it. `name`: join a new profile of that name. */
  async function joinNow({ account = null, name = "" } = {}) {
    if (!code) return;
    for (const b of buttons) b.disabled = true;
    const m = await loadApi();
    try {
      const r = await m.joinFamily(code, !!account);
      if (name) {
        const before = themeOf();
        const np = addProfile(name);
        /* A browser with no room keeps no new profile: the open one has the place. */
        if (getProfiles().some((p) => p.id === np.id)) {
          settleTheme(before);
          /* It is somebody else's: it does not speak for the account. */
          if (uidNow()) (await import("../social/speaks-settle.js")).noteNew(np.id, false);
        } else name = "";
      }
      keepPlace(r.key ? { family: r.family, member: r.member, key: r.key, name: r.name, me: r.me, goal: r.goal, work: r.work }
        : { family: r.family, account, name: r.name, me: r.me, goal: r.goal, work: r.work });
      joined(r);
      if (name) {
        /* The whole page opens again in the new profile, and says so (below). */
        location.assign("/families/join/?joined=1");
        return;
      }
      await refresh();
      const h = $("#fjoin-name");
      if (h) { h.tabIndex = -1; h.focus(); }
    } catch (e) {
      say(e && e.code === "own" ? WORDS.own : m.familyErrorText(e));
    } finally {
      for (const b of buttons) b.disabled = false;
    }
  }

  /* The form is handled now: Find, disabled in the page until here, can be
     pressed (src/families-join.njk). */
  find.disabled = false;

  go.addEventListener("click", () => joinNow({ account: uidNow() }));
  apart.addEventListener("click", () => {
    $("#fjoin-open-name").textContent = getActive().name || "Default";
    showWho(who.hidden);
  });
  $("#fjoin-open").addEventListener("click", () => joinNow());
  $("#fjoin-new").addEventListener("click", async () => {
    if (runningProfileId()) { say("A run is going on in another tab. Finish it, then join."); return; }
    const { promptModal } = await import("../util/modal.js");
    const name = ((await promptModal({ title: "New profile", label: "Profile name", initial: "", placeholder: "For example, Evenings", confirmLabel: "Create profile and join" })) || "").trim();
    if (name) await joinNow({ name });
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

  $("#fjoin-not-you").addEventListener("click", () => notYou({ say, kind: "family" }));
  $("#fjoin-others-open").addEventListener("click", () => notYou({ say, kind: "family", someoneNew: false }));
  followProfile();
  let isNew = false;
  try { isNew = sessionStorage.getItem(NEW_KEY) === "family"; sessionStorage.removeItem(NEW_KEY); } catch {}
  /* From the one code box, or a link: the box is filled and the family
     found, and the code leaves the address. */
  const query = new URLSearchParams(location.search), sent = query.get("code");
  if (sent !== null) {
    query.delete("code");
    const rest = query.toString();
    history.replaceState(history.state, "", location.pathname + (rest ? `?${rest}` : "") + location.hash);
    input.value = sent.slice(0, 12);
    if (!keptPlace()) form.requestSubmit();
  }
  if (isNew && !keptPlace()) say("This is a new profile, for you. Type the code you were given.");

  /* A closed family, found out now or on an earlier page, named once. */
  refresh().then(() => { const t = takeClosed("family"); if (t) say(t); });
  if (new URLSearchParams(location.search).has("joined")) {
    const place = keptPlace();
    if (place) say(`${getActive().name} joined ${place.name}, and is the profile open now.`);
    try { history.replaceState(history.state, "", location.pathname); } catch {}
  }
}
