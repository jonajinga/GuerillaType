/* A person as a row on Friends and Discover (release 203; plans/
   apple-sitewide.md): their picture, their codename with the flag they
   wear, one line under it, and the buttons that act on them. On a phone
   it is one row of a list; from 900 px the list is a grid of cards
   (pages/profile.css, .plist). Every part is one line, cut with an
   ellipsis if it must be.

   The rank is written in the line under the codename ("Typed today,
   Sergeant"), not before the name, so the name keeps its room; the
   picture carries the rank's patch as it does everywhere. */

import { discNode } from "./person.js";
import { setCodename } from "./rank-tag.js";
import { rankByNo } from "../engine/rank.js";

export const rankNameOf = (rankNo) => { const r = rankByNo(rankNo); return r ? r.name : ""; };

/* The words under a name: each part that has words, one dot between. */
export const joinLine = (...parts) => parts.filter(Boolean).join(" · ");

/* { handle, pic, rankNo, sub, href } -> { li, acts }. `href`, when given,
   makes the name and line a link (a public page); `acts` is the box the
   caller puts its buttons in. */
export function personRow({ handle, pic, rankNo, sub = "", href = "" }) {
  const li = document.createElement("li");
  li.className = "glist__row person plist__item";
  li.dataset.handle = handle;
  const who = document.createElement(href ? "a" : "span");
  who.className = "plist__who";
  if (href) who.href = href;
  const name = document.createElement("span");
  name.className = "plist__name";
  /* No rank before the name: the line under it says the rank. */
  setCodename(name, handle, undefined);
  who.append(name);
  const line = document.createElement("span");
  line.className = "plist__sub";
  line.textContent = sub;
  if (!sub) line.hidden = true;
  who.append(line);
  const acts = document.createElement("div");
  acts.className = "plist__acts";
  li.append(discNode(handle, "", pic, rankNo), who, acts);
  return { li, acts, line };
}

export function actionButton(label, action, onPress, { primary = false, wideOnly = false, aria = "" } = {}) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn" + (primary ? " btn--primary" : "") + (wideOnly ? " plist__wide" : "");
  b.dataset.action = action;
  b.textContent = label;
  if (aria) b.setAttribute("aria-label", aria);
  if (onPress) b.addEventListener("click", () => onPress(b));
  return b;
}

export default { personRow, actionButton, rankNameOf, joinLine };
