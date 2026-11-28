/* Discover, /you/friends/discover/ (release 194; src/you-friends-discover.njk).

   People you might type with, in sections by reason: Your friends know,
   Met in duels and races, In your camps, Near your speed this week and
   Reading the same book. Each person is a picture, a codename, their
   rank, the reason, and Add friend, which sends a friend request through
   the route Add by codename uses (social/add-friend.js): nobody becomes
   a friend without saying yes.

   The people and their reasons come from the account service (GET
   /friends/discover), which never sends a blocked person, a friend, a
   request waiting, or anyone who turned off Show me in Discover.
   "People you have met", kept on this device (social/met.js), is added to
   Met in duels and races; the service is asked where each of those stands
   (GET /friends/state), and only someone with nothing yet between you is
   shown. Show me in Discover, the page's own switch, is on from the start.

   On a computer a pop-up button, Everyone, shows one reason's people; on
   a phone the sections are enough. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { speedText, speedValue, speedUnit } from "../util/speed-unit.js";
import { friendStates, friendButton, signedInHandle, explain } from "../social/add-friend.js";
import { metList } from "../social/met.js";
import { personRow, joinLine, rankNameOf } from "../social/people-row.js";
import { popupButton } from "../util/popup-button.js";

export const SECTIONS = [
  { id: "friends", title: "Your friends know" },
  { id: "met", title: "Met in duels and races" },
  { id: "camp", title: "In your camps" },
  { id: "speed", title: "Near your speed this week" },
  { id: "reading", title: "Reading the same book" },
];
/* The service's reasons, which section each belongs to. */
const SECTION_OF = { friends: "friends", duel: "met", camp: "camp", speed: "speed", reading: "reading" };
const MET_PER_SECTION = 10;

/* The words under a person: the reason, in the site's voice. `title`
   writes a book's name from its id, or "" when the library has no such. */
export function reasonText(p, unit = "wpm", title = () => "") {
  switch (p.reason) {
    case "friends": return `${p.shared} ${p.shared === 1 ? "friend" : "friends"} in common`;
    case "duel": return p.with === "race" ? "You raced together" : "You met in a duel";
    case "camp": return p.camp ? `${p.camp} camp` : "In a camp with you";
    case "speed": return `${speedText(p.wpm, unit)} this week, near your ${speedValue(p.mine, unit)}`;
    case "reading": { const t = title(p.book); return t ? `Also reading ${t}` : "Reading the same book"; }
    case "met": return { duel: "You met in a duel", race: "You raced together", group: "In a camp together", run: "You raced their run" }[p.where] || "You have met";
    default: return "";
  }
}

let titles = null;
const loadTitles = () => (titles ||= fetch("/data/library-list.json").then((r) => (r.ok ? r.json() : null)).catch(() => null)
  .then((lib) => new Map(((lib && lib.books) || []).map((b) => [b[0], b[1]]))));

export function mountDiscover() {
  const box = $("#dc-sections");
  const bar = $("#dc-bar");
  const empty = $("#dc-empty");
  const status = $("#dc-status");
  const sw = $("#discover-on");
  if (!box || !sw) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  let pop = null;
  let filter = "";
  let seq = 0;

  function applyFilter() {
    for (const s of box.querySelectorAll("[data-dc-section]")) s.hidden = !!filter && s.dataset.dcSection !== filter;
  }

  async function paint(answer) {
    const unit = speedUnit();
    const bookTitles = (answer.people || []).some((p) => p.reason === "reading") ? await loadTitles() : new Map();
    const title = (id) => bookTitles.get(id) || "";
    const me = signedInHandle();
    /* The device's list of people met, beside the service's. */
    const people = (answer.people || []).map((p) => ({ ...p, section: SECTION_OF[p.reason] }));
    const have = new Set(people.map((p) => p.handle));
    const met = metList(me).filter((x) => !have.has(x.h)).slice(0, MET_PER_SECTION)
      .map((x) => ({ handle: x.h, reason: "met", where: x.w, section: "met" }));
    const all = [...people, ...met];
    const states = await friendStates(all.map((p) => p.handle));
    box.textContent = "";
    let drawn = 0;
    const present = [];
    for (const sec of SECTIONS) {
      /* Only someone with nothing between you yet. With no answer from
         the service, the request itself says what is wrong. */
      const here = all.filter((p) => p.section === sec.id && (states ? states.get(p.handle) === "none" : true));
      if (!here.length) continue;
      present.push(sec);
      const group = document.createElement("section");
      group.className = "glist__group dc-section";
      group.dataset.dcSection = sec.id;
      group.setAttribute("aria-labelledby", `dc-${sec.id}-h`);
      const h = document.createElement("h2");
      h.className = "glist__title";
      h.id = `dc-${sec.id}-h`;
      h.textContent = sec.title;
      const ul = document.createElement("ul");
      ul.className = "glist__rows plist plist--cards";
      for (const p of here) {
        const { li, acts } = personRow({
          handle: p.handle, pic: p.pic, rankNo: p.rankNo,
          sub: joinLine(reasonText(p, unit, title), rankNameOf(p.rankNo)),
        });
        const b = friendButton(p.handle, states || new Map([[p.handle, "none"]]), (t) => say(t));
        if (b) { b.classList.remove("btn--small"); acts.append(b); drawn++; } else continue;
        ul.append(li);
      }
      if (!ul.children.length) continue;
      group.append(h, ul);
      box.append(group);
    }
    box.removeAttribute("aria-busy");
    empty.hidden = drawn > 0;
    /* The pop-up button on a computer, when there is more than one reason. */
    bar.textContent = "";
    pop = null;
    if (present.length > 1) {
      pop = popupButton({
        name: "Show",
        options: [{ value: "", label: "Everyone" }, ...present.map((s) => ({ value: s.id, label: s.title }))],
        value: filter,
        onChange: (v) => { filter = v; applyFilter(); },
      });
      bar.append(pop.el);
      bar.hidden = false;
      if (filter && !present.some((s) => s.id === filter)) filter = "";
      pop.set(filter);
    } else { bar.hidden = true; filter = ""; }
    applyFilter();
  }

  async function load(session) {
    const mine = ++seq;
    box.textContent = "";
    bar.hidden = true;
    if (!session) return;
    box.setAttribute("aria-busy", "true");
    let answer;
    try {
      answer = await (await import("../net/social-api.js")).getDiscover();
    } catch (e) {
      if (mine !== seq) return;
      box.removeAttribute("aria-busy");
      empty.hidden = true;
      say(e && e.offline ? "Discover could not be reached: the server could not be reached." : "Discover could not be loaded. Try again later.");
      return;
    }
    if (mine !== seq) return;
    say("");
    sw.checked = !!(answer && answer.on);
    sw.disabled = false;
    await paint(answer || { people: [] });
  }

  sw.addEventListener("change", async () => {
    const want = sw.checked;
    sw.disabled = true;
    try {
      await (await import("../net/social-api.js")).setDiscoverOn(want);
      say(want ? "You are in Discover. Other people can find you there." : "You are out of Discover. Nobody is shown you there but you.");
    } catch (e) {
      sw.checked = !want;
      say(explain(e));
    } finally {
      sw.disabled = false;
    }
  });

  bootAccount().then(() => load(getAccount()));
  onAccountChange((s) => load(s));
}

export default { mountDiscover, reasonText, SECTIONS };
