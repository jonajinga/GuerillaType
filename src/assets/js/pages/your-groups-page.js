/* Together, /together/ (src/your-groups.njk; plans/groups.md, "Someone in
   all three at once"): the next thing to do, a card for each group, and
   one box for any code (social/code-box.js).

   Signed out, or with no account, the class and the family of the open
   profile show from what this browser keeps, and nothing is asked of the
   service. Signed in, three reads: the camps, the classes made, and the
   families. Practice sends the summaries, so this page sends none. */
import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { getActive } from "../profiles.js";
import { $ } from "../util/dom.js";
import { iconNode } from "../util/icons.js";
import { bannerSvg } from "../og/picture.js";
import { campColor } from "../social/camps.js";
import { fireOf, minsText } from "../social/camp-fire.js";
import { doneShort, pupilsText, workDone, workHref, workText } from "../social/classes.js";
import { weekLine } from "../social/families.js";
import { weekSecs } from "../stats/week-time.js";
import { keptPlace as classPlace } from "../social/class-place.js";
import { keptPlace as familyPlace } from "../social/family-place.js";
import { wireCodeBox } from "../social/code-box.js";
import { followProfile } from "../social/places.js";

const enc = encodeURIComponent;
const KIND = { camp: "Camp", class: "Class", family: "Family" };

/* The cards and the one next thing, from what is known. Pure, for the
   gate: { profile, inClass, inFamily, camps, invites, classes, made }. */
export function together({ profile, inClass = null, inFamily = null, camps = [], invites = [], classes = [], made = [], joined = [] }) {
  const cards = [], next = [];
  const undone = (place) => place && place.work && !workDone(place.work.work, place.work.at, profile);
  const work = (place, from) => { if (undone(place)) next.push({ title: workText(place.work.work), text: `${from}, ${place.name}`, go: "Start it", href: workHref(place.work.work, profile) }); };
  work(inClass, "From your class");
  work(inFamily, "From your family");
  for (const c of camps) if (c.relay === "turn" || c.bracket === "turn") next.push(c.relay === "turn"
    ? { title: "The relay is on", text: `A part is waiting for you in ${c.name}.`, go: "Take it", href: `/relay/?g=${enc(c.id)}` }
    : { title: "Your match is open", text: `The bracket in ${c.name} waits for your run.`, go: "Type it", href: `/bracket/?g=${enc(c.id)}` });
  if (invites.length) next.push({ title: `${invites[0].from} asks you to a camp`, text: `${invites[0].name} waits for your answer.`, go: "Open Camps", href: "/camps/" });
  for (const c of camps) if (c.fire && !fireOf(c.fire.mins, c.fire.goal).logs) next.push({ title: "Light the fire", text: `${c.name} has no log lit this week.`, go: "Start typing", href: "/practice/" });

  for (const c of camps) cards.push({ kind: "camp", name: c.name, href: "/camps/", color: campColor(c.id, c.color), ...(c.fire ? { part: Math.min(1, c.fire.mins / c.fire.goal), line: minsText(c.fire.mins, c.fire.goal) } : {}) });
  if (inClass) cards.push({ kind: "class", name: inClass.name || "Your class", href: "/classes/join/", line: inClass.work ? (undone(inClass) ? workText(inClass.work.work) : "Your work is done") : "No work set" });
  for (const c of classes) cards.push({ kind: "class", name: c.name, href: `/classes/class/?id=${enc(c.id)}`, line: c.work && c.pupils ? `${pupilsText(c.pupils)}. ${doneShort(c.done, c.pupils)}` : pupilsText(c.pupils) });
  if (inFamily) cards.push({ kind: "family", name: inFamily.name || "Your family", href: "/families/join/", line: weekLine(weekSecs(profile) / 60, inFamily.goal) });
  for (const f of joined) if (!inFamily || inFamily.family !== f.id) cards.push({ kind: "family", name: f.name, href: `/families/join/?id=${enc(f.id)}`, line: f.me });
  for (const f of made) cards.push({ kind: "family", name: f.name, href: `/families/family/?id=${enc(f.id)}`, line: `${f.members} ${f.members === 1 ? "member" : "members"}` });
  return { cards, next: next[0] || null };
}

const ICON = { class: "classes", family: "families" };
function cardNode(c) {
  const li = document.createElement("li"), a = document.createElement("a"), mark = document.createElement("span"), words = document.createElement("span");
  a.className = "tog-card";
  a.href = c.href;
  mark.className = "tog-card__mark";
  mark.setAttribute("aria-hidden", "true");
  if (c.kind === "camp") mark.innerHTML = bannerSvg({ band: c.color, width: 40 }); else mark.append(iconNode(ICON[c.kind]));
  const line = (cls, text) => { const s = document.createElement("span"); s.className = cls; s.textContent = text; words.append(s); };
  words.className = "tog-card__words";
  line("tog-card__name", c.name);
  line("tog-card__kind", KIND[c.kind]);
  if (c.line) line("tog-card__line", c.line);
  if (c.part != null) {
    const bar = document.createElement("span"), b = document.createElement("b");
    bar.className = "tog-card__bar";
    bar.setAttribute("aria-hidden", "true");
    b.style.width = `${Math.round(c.part * 100)}%`;
    bar.append(b);
    words.append(bar);
  }
  const chev = document.createElement("span");
  chev.className = "glist__chevron";
  chev.setAttribute("aria-hidden", "true");
  chev.append(iconNode("chevron-right"));
  a.append(mark, words, chev);
  li.append(a);
  return li;
}

export function mountYourGroups() {
  const list = $("#tog-cards"), box = $("#tog-next"), status = $("#tog-status");
  if (!list) return;
  wireCodeBox();
  followProfile();
  let read = {}, asked = 0, readFor = null;
  const draw = () => {
    const v = together({ profile: getActive(), inClass: classPlace(), inFamily: familyPlace(), ...read });
    list.replaceChildren(...v.cards.map(cardNode));
    list.hidden = !v.cards.length;
    box.hidden = !v.next;
    if (v.next) {
      $("#tog-next-h").textContent = v.next.title;
      $("#tog-next-p").textContent = v.next.text;
      const go = $("#tog-next-go");
      go.textContent = v.next.go;
      go.href = v.next.href;
    }
  };
  async function load() {
    /* The account's answer comes both as a change and as the end of the
       start, so each person's groups are read once. */
    const who = getAccount()?.user.id || "";
    if (who && who === readFor) return;
    readFor = who;
    const n = ++asked;
    if (!who) { read = {}; draw(); return; }
    const [g, c, f] = await Promise.allSettled([
      import("../net/groups-api.js").then((m) => m.getGroups()), import("../net/classes-api.js").then((m) => m.getClasses()), import("../net/families-api.js").then((m) => m.getFamilies()),
    ]);
    if (n !== asked) return;
    const of = (r) => (r.status === "fulfilled" && r.value) || {};
    read = { camps: of(g).groups || [], invites: of(g).invites || [], classes: of(c).classes || [], made: of(f).made || [], joined: of(f).joined || [] };
    draw();
    const failed = [g, c, f].filter((r) => r.status === "rejected").length;
    status.textContent = failed ? "Some of your groups could not be read. Try again in a minute." : "";
    status.hidden = !failed;
  }
  draw();
  onAccountChange(load);
  bootAccount().then(load);
}
