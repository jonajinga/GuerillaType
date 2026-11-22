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
   (.section-panel__row) and the You section page (/menu/you/, a chip's
   <li> in .glist__chips since release 125, its count a badge in the
   chip). A copy keeps the menu's own markup and classes,
   so whatever 76 makes of a row, this row matches it. If 76 moves
   Messages into a group (its M.1, "Messages: Inbox, Messages, Ideas and
   problems"), the Desk row lands in that group, after Messages. At the
   merge, this can stay as it is, or the menu's data can carry a row with
   `only: "owner"` and this module only show it and fill its count.
   Builds with accounts only; every row it draws is marked
   [data-desk-row]. */

const ANCHOR = 'a[href="/you/messages/"]';

/* Draw the rows with `n` new, or take them away (n null). */
export function paintDeskRow(n) {
  const owner = Number.isInteger(n) && n >= 0;
  if (!owner) {
    for (const r of document.querySelectorAll("[data-desk-row]")) r.remove();
    return;
  }
  const label = n > 0 ? `${n.toLocaleString("en-US")} new` : "";
  for (const link of document.querySelectorAll(ANCHOR)) {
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
      /* The count: the chip's badge on the section page, or a note after the panel's link. */
      for (const x of row.querySelectorAll("[data-notice-count], [data-you-summary], [data-account-line], [data-compete-value]")) x.remove();
      const value = document.createElement("span");
      const chip = a.classList.contains("glist__chip");
      value.className = chip ? "glist__note glist__note--count" : a.classList.contains("glist__row") ? "glist__value" : "section-panel__note";
      value.setAttribute("data-desk-count", "");
      if (chip) a.append(" ", value);
      else if (a.classList.contains("glist__row")) a.insertBefore(value, a.querySelector(".glist__chevron"));
      else row.append(value);
      if (location.pathname === "/desk/") a.setAttribute("aria-current", "page");
      li.after(row);
    }
    const value = row.querySelector("[data-desk-count]");
    value.textContent = label;
    value.hidden = !label;
  }
}
