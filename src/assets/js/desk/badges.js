/* The desk's Badges (plans/open-source.md, question 7): the Contributor
   badge, given by hand to an account of a person who helped build the
   site. The account service keeps every badge
   (workers/api/src/profile/badges.ts) and answers the owner alone; this
   page holds none, and names no account: the handle is typed here at run
   time.

   A row: the handle and the day it was given, with Take back. The form
   gives the badge to a handle. */

const $ = (id) => document.getElementById(id);

export function drawBadges(msgs, r, say) {
  const list = $("desk-bd-list"), form = $("desk-bd-form"), handle = $("desk-bd-handle"), line = $("desk-bd-line");
  const rows = Array.isArray(r && r.badges) ? r.badges : [];
  line.textContent = rows.length ? `${rows.length} ${rows.length === 1 ? "account holds" : "accounts hold"} the Contributor badge.` : "No account holds the Contributor badge.";
  list.textContent = "";
  for (const g of rows) {
    const li = document.createElement("li");
    li.className = "desk-kb-row";
    const words = document.createElement("span");
    words.className = "desk-kb-row__words";
    words.textContent = `${g.handle}: Contributor, given ${String(g.givenAt || "").slice(0, 10)}`;
    const off = document.createElement("button");
    off.type = "button"; off.className = "btn"; off.textContent = "Take back";
    off.addEventListener("click", async () => {
      try { drawBadges(msgs, await msgs.deskBadgeTake(g.handle), say); say("Taken back."); }
      catch (e) { say(e.message || "That did not go through. Try again."); }
    });
    li.append(words, off);
    list.append(li);
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const h = handle.value.trim();
    if (!h) { say("Type the account's handle."); handle.focus(); return; }
    try {
      const next = await msgs.deskBadgeGive(h);
      handle.value = "";
      drawBadges(msgs, next, say);
      say("Given.");
    } catch (err) { say(err.message || "That did not go through. Try again."); handle.focus(); }
  };
}
