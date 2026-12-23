/* Join a class, /classes/join/ (release 75; plans/boards.md, "School
   features", S.3 A). Built only with accounts, and needs none: a pupil
   types the code, Find the class names it, and Join <its name> joins
   (POST /classes/join, without a cookie). The key the service hands
   back is kept in this browser for the open profile
   (social/class-place.js), and the page then shows the class, the
   pupil's name in it, the work set and Leave the class, which asks for
   a typed word, since the pupil's numbers are deleted for good.

   With a place kept, opening the page sends the summary first, so the
   class and the work shown are the service's own. A class that was
   closed, or a pupil taken out of it, forgets the place and shows the
   form again, saying so.

   On a computer pupils share, the page says whose place it shows, and
   Not you? beside the name opens a profile for the next pupil
   (social/not-you.js); on the form, a pupil already in a class here
   chooses their name. */

import { $ } from "../util/dom.js";
import { wireOpens } from "../util/opens.js";
import { getActive, getActiveId } from "../profiles.js";
import { keepPlace, keptPlace, sendSummary } from "../social/class-place.js";
import { wentNow } from "../social/send-soon.js";
import { takeClosed } from "../social/closed-place.js";
import { NEW_KEY, notYou, othersInClass } from "../social/not-you.js";
import { followProfile } from "../social/places.js";
import { WORDS, miswritten, normalizeCode, workDone, workHref, workText } from "../social/classes.js";

let api = null;
const loadApi = () => (api ||= import("../net/classes-api.js"));

export function mountClassJoin() {
  wireOpens();
  const formBox = $("#join-form-box");
  const form = $("#join-form");
  const input = $("#join-code");
  const find = $("#join-find");
  const found = $("#join-found");
  const go = $("#join-go");
  const placeBox = $("#join-place");
  const status = $("#join-status");
  const others = $("#join-others");
  if (!form || !placeBox) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  let code = null;

  function paint(place) {
    const inClass = !!(place && !place.gone && place.pupil);
    formBox.hidden = inClass;
    others.hidden = inClass || !othersInClass().length;
    placeBox.hidden = !inClass;
    if (!inClass) return;
    $("#join-class-name").textContent = place.name || "Your class";
    $("#join-me").textContent = place.me || "";
    $("#join-whose").textContent = place.me
      ? `This is ${place.me}'s place. If that is you, tell your teacher this name is yours. If not, press Not you? and join with a place of your own.`
      : "";
    const row = $("#join-work");
    const w = place.work;
    row.hidden = !w;
    if (w) {
      const done = workDone(w.work, w.at, getActive());
      $("#join-work-what").textContent = workText(w.work);
      $("#join-work-state").textContent = done ? "Done" : "Set by your teacher";
      row.href = workHref(w.work, getActive());
    }
  }

  async function refresh() {
    const kept = keptPlace();
    paint(kept);
    if (!kept) return;
    try {
      const now = await sendSummary();
      if (now) wentNow("class");
      if (now && now.gone) { paint(null); say(WORDS.gone); return; }
      if (now) paint(now);
    } catch (e) {
      say((await loadApi()).classErrorText(e));
    }
  }

  input.addEventListener("input", () => { found.hidden = true; code = null; });
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const c = normalizeCode(input.value);
    if (!c) { say(miswritten(input.value) ? WORDS.miswritten : WORDS.notACode); input.focus(); return; }
    find.disabled = true;
    const m = await loadApi();
    try {
      const r = await m.findClass(c);
      code = c;
      go.querySelector(".glist__label").textContent = `Join ${r.name}`;
      found.hidden = false;
      say("");
      go.focus();
    } catch (e) {
      found.hidden = true;
      say(m.classErrorText(e));
    } finally {
      find.disabled = false;
    }
  });

  go.addEventListener("click", async () => {
    if (!code) return;
    go.disabled = true;
    const id = getActiveId();
    const m = await loadApi();
    try {
      const r = await m.joinClass(code);
      keepPlace({ pupil: r.pupil, key: r.key, name: r.name, me: r.me, work: r.work || null }, id);
      input.value = "";
      found.hidden = true;
      code = null;
      say(`You joined ${r.name}.`);
      await refresh();
      const h = $("#join-class-name");
      if (h) { h.tabIndex = -1; h.focus(); }
    } catch (e) {
      say(m.classErrorText(e));
    } finally {
      go.disabled = false;
    }
  });

  $("#join-leave").addEventListener("click", async () => {
    const place = keptPlace();
    if (!place) { paint(null); return; }
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Leave ${place.name || "the class"}?`,
      message: "Your teacher will no longer see your numbers, and they are deleted for good. To join again, you need the code.",
      confirmLabel: "Leave the class",
      danger: true,
      typed: "leave",
    });
    if (!ok) return;
    const id = getActiveId();
    const m = await loadApi();
    try {
      await m.leaveClass(place);
      keepPlace(null, id);
      paint(null);
      say("You left the class. Your numbers are deleted.");
    } catch (e) {
      if (m.gone(e)) { keepPlace(null, id); paint(null); say(WORDS.gone); return; }
      say(m.classErrorText(e));
    }
  });

  $("#join-not-you").addEventListener("click", () => notYou({ say }));
  $("#join-others-open").addEventListener("click", () => notYou({ say, someoneNew: false }));

  followProfile();
  let isNew = false;
  try { isNew = sessionStorage.getItem(NEW_KEY) === "class"; sessionStorage.removeItem(NEW_KEY); } catch {}
  if (isNew && !keptPlace()) say("This is a new profile, for you. Type the code from your teacher.");
  /* A closed class, found out now or on an earlier page, named once. */
  refresh().then(() => { const t = takeClosed("class"); if (t) say(t); });

  /* The teacher's link carries the code: the box is filled and the class
     found, and the code leaves the address. */
  const query = new URLSearchParams(location.search);
  const asked = query.get("code");
  if (asked !== null) {
    query.delete("code");
    const rest = query.toString();
    history.replaceState(history.state, "", location.pathname + (rest ? `?${rest}` : "") + location.hash);
    input.value = asked.slice(0, 12);
    if (!keptPlace()) form.requestSubmit();
  }
}
