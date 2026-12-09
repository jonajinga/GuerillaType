/* A row to the desk under You, for the owner's account only (release 77;
   plans/boards.md, "Release 77, the desk designed again", the owner's
   notes).

   The desk stays off the public site (CLAUDE.md): no page but /desk/
   holds a word of it in its HTML. So the row is drawn here, at run time,
   and only when the account service says this account is the owner: GET
   /inbox/count, which the dot on You already asks for
   (social/notice-dot.js), carries `desk`, the number of threads new to
   the owner, for the account in OWNER_ACCOUNT and for nobody else. With
   no `desk` in the answer, any row drawn earlier is taken away.

   WHERE IT HOOKS, for the menu laid out again (release 76): the row is a
   copy of the Messages row (the <li> whose link is /you/messages/), put
   right after it, wherever that row is: You's panel in the header
   (.section-panel__row) and the You section page (/menu/you/, a
   .glist__rows <li>, on You's own page again since release 125). A copy keeps the menu's own markup and classes,
   so whatever 76 makes of a row, this row matches it. If 76 moves
   Messages into a group (its M.1, "Messages: Inbox, Messages, Ideas and
   problems"), the Desk row lands in that group, after Messages. At the
   merge, this can stay as it is, or the menu's data can carry a row with
   `only: "owner"` and this module only show it and fill its count.
   Builds with accounts only; every row it draws is marked
   [data-desk-row].

   Your picture's menu (release 200) is the one place that is not a copy:
   a copy of its Dispatches row read "Desk" beside a second Dispatches,
   on one line, in Yours' column. Since release 205 (the owner, November
   29, 2026) the menu has a Desk section of its own after its groups,
   laid out as theirs are: the title Desk, then Today (the desk opens on
   it) and Messages (the desk's own, the messages sent to the owner),
   with the count of those new beside Messages. */

import { iconNode } from "./util/icons.js";

const ANCHOR = 'a[href="/you/messages/"]';

/* The menu's Desk section, drawn once, its count kept up to date. */
function menuRow(groups, label) {
  let sec = groups.querySelector(":scope > [data-desk-row]");
  if (!sec) {
    sec = document.createElement("section");
    sec.className = "pm-group pm-group--desk";
    sec.setAttribute("aria-labelledby", "pm-group-desk");
    sec.setAttribute("data-desk-row", "");
    const h = document.createElement("h2");
    h.className = "pm-group__title";
    h.id = "pm-group-desk";
    h.textContent = "Desk";
    const ul = document.createElement("ul");
    ul.className = "pm-rows";
    for (const [href, icon, text, count] of [["/desk/", "sun", "Today", false], ["/desk/#messages", "inbox", "Messages", true]]) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "pm-row";
      a.href = href;
      const span = document.createElement("span");
      span.className = "pm-row__label";
      span.textContent = text;
      a.append(iconNode(icon), span);
      if (!count && location.pathname === "/desk/") a.setAttribute("aria-current", "page");
      if (count) {
        const v = document.createElement("span");
        v.className = "pm-row__value";
        v.setAttribute("data-desk-count", "");
        a.append(v);
      }
      li.append(a);
      ul.append(li);
    }
    sec.append(h, ul);
    groups.append(sec);
  }
  const value = sec.querySelector("[data-desk-count]");
  value.textContent = label;
  value.hidden = !label;
}

/* Draw the rows with `n` new, or take them away (n null). */
export function paintDeskRow(n) {
  const owner = Number.isInteger(n) && n >= 0;
  if (!owner) {
    for (const r of document.querySelectorAll("[data-desk-row]")) r.remove();
    return;
  }
  const label = n > 0 ? `${n.toLocaleString("en-US")} new` : "";
  for (const link of document.querySelectorAll(ANCHOR)) {
    /* In your picture's menu Dispatches stands with what has arrived,
       over the groups, since release 366; the Desk section still goes
       after the groups. */
    const menu = link.closest("#picture-menu");
    const groups = menu && menu.querySelector(".pm-groups");
    if (groups) { menuRow(groups, label); continue; }
    const li = link.closest("li");
    if (!li || !li.parentElement) continue;
    let row = li.nextElementSibling && li.nextElementSibling.hasAttribute("data-desk-row") ? li.nextElementSibling : null;
    if (!row) {
      row = li.cloneNode(true);
      row.setAttribute("data-desk-row", "");
      row.removeAttribute("data-nav-item");
      const a = row.querySelector("a");
      a.setAttribute("href", "/desk/");
      a.removeAttribute("aria-current");
      a.removeAttribute("id");
      /* The label: the link's own text in the panel, its label span on
         the section page. */
      const text = a.querySelector(".glist__label") || a;
      if (text === a) {
        for (const node of [...a.childNodes]) if (node.nodeType === 3) node.remove();
        a.prepend("Desk");
      } else {
        text.textContent = "Desk";
      }
      /* The count: the section page's value, or a note after the panel's link. */
      for (const x of row.querySelectorAll("[data-notice-count], [data-you-summary], [data-account-line], [data-compete-value]")) x.remove();
      const value = document.createElement("span");
      value.className = a.classList.contains("glist__row") ? "glist__value" : "section-panel__note";
      value.setAttribute("data-desk-count", "");
      if (a.classList.contains("glist__row")) a.insertBefore(value, a.querySelector(".glist__chevron"));
      else row.append(value);
      if (location.pathname === "/desk/") a.setAttribute("aria-current", "page");
      li.after(row);
    }
    const value = row.querySelector("[data-desk-count]");
    value.textContent = label;
    value.hidden = !label;
  }
}
