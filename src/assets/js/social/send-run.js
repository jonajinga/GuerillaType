/* Send to a friend ("beat my run"; release 35, plans/boards.md, R9): from
   the results card's More, a sheet of your friends, one row each. A
   press sends the run's link to that friend's inbox, where they can race
   it. Nothing is sent until a row is pressed.

   Only a run of a public text gets here (practice-boot.js shows the row
   for a run that lib/og/short-run.js would keep), and the account
   service checks it again (workers/api/src/social/inbox.ts sendRun).
   The friend must have Runs from friends turned on in their inbox.

   The sheet is opened from a menu, which is closed by then, so no sheet
   opens over another. One sheet, built once, reused. */

import { discNode } from "./person.js";
import { canonicalQuery } from "../og/r-meta.js";

let sheet = null;

function build() {
  const d = document.createElement("dialog");
  d.className = "dialog";
  d.id = "send-run";
  d.setAttribute("aria-labelledby", "send-run-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="send-run-title">Send to a friend</h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes></button>
    </div>
    <div class="dialog__body">
      <div class="glist glist--inset">
        <ul class="glist__rows" id="send-run-list" aria-labelledby="send-run-title"></ul>
      </div>
      <p class="glist__footnote" id="send-run-status" role="status"></p>
    </div>`;
  /* The close button's x, the one the site's sheets use. */
  d.querySelector("[data-closes]").innerHTML = `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  document.body.append(d);
  return d;
}

export async function openSendRun(url, returnTo) {
  sheet ||= build();
  const list = sheet.querySelector("#send-run-list");
  const status = sheet.querySelector("#send-run-status");
  const say = (msg) => { status.textContent = msg || ""; };
  list.textContent = "";
  say("Finding your friends…");
  if (returnTo) sheet.addEventListener("close", () => { try { returnTo.focus({ preventScroll: true }); } catch {} }, { once: true });
  if (!sheet.open) sheet.showModal();

  let u;
  try { u = new URL(String(url || ""), location.origin); } catch { u = null; }
  if (!u || u.pathname !== "/r/" || !u.hash) { say("This run cannot be sent."); return; }
  /* The canonical query, as the account service checks it: a picture
     with no handle beside it (Share without my name, release 41b) is
     left out, as a short link leaves it out. */
  const q = canonicalQuery(u.search.replace(/^\?/, "")), f = u.hash.replace(/^#/, "");

  let friends;
  const [social, inbox] = await Promise.all([import("../net/social-api.js"), import("../net/inbox-api.js")]);
  try {
    const r = await social.getFriends();
    friends = (r && Array.isArray(r.following) ? r.following : []).filter((x) => x && x.mutual);
  } catch (e) {
    say(inbox.inboxErrorText(e));
    return;
  }
  if (!friends.length) {
    say("You have no friends here yet. A friend is someone you follow who follows you back.");
    return;
  }
  say("");
  for (const { handle: h, pic } of friends) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glist__row person";
    b.dataset.handle = h;
    const name = document.createElement("span");
    name.className = "glist__label";
    name.textContent = h;
    b.append(discNode(h, "", pic), name);
    b.addEventListener("click", async () => {
      b.disabled = true;
      try {
        await inbox.sendRun({ to: h, q, f });
        say(`Sent to ${h}.`);
      } catch (e) {
        b.disabled = false;
        say(e && e.code === "off" ? `${h} has runs from friends turned off.` : inbox.inboxErrorText(e));
      }
    });
    li.append(b);
    list.append(li);
  }
}

export default { openSendRun };
