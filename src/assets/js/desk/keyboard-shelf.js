/* The desk's shelf of keyboards (workers/api/src/social/keyboard-shelf.ts):
   type a codename to put that person's keyboard on /keyboard/shelf/, or take one
   off. The list says when a keyboard is on it but not shown, because its maker's
   page, or one of its switches, is off. */
const $ = (id) => document.getElementById(id);
export function drawShelf(msgs, r, say) {
  const rows = Array.isArray(r && r.shelf) ? r.shelf : [], list = $("desk-shelf-list"), form = $("desk-shelf-form"), who = $("desk-shelf-handle");
  $("desk-shelf").hidden = false;
  list.replaceChildren(...rows.map((k) => {
    const li = document.createElement("li"), words = document.createElement("span"), off = document.createElement("button");
    li.className = "desk-kb-row"; words.className = "desk-kb-row__words"; words.textContent = k.shown ? k.handle : `${k.handle}: not shown now, since their page or its switch is off, or it was reported.`;
    off.type = "button"; off.className = "btn"; off.textContent = "Take off"; off.setAttribute("aria-label", `Take ${k.handle} off the shelf`);
    off.addEventListener("click", async () => { try { drawShelf(msgs, await msgs.deskShelfRemove(k.handle), say); say("Taken off the shelf."); } catch (e) { say(e.message || "That did not go through. Try again."); } });
    li.append(words, off); return li;
  }));
  form.onsubmit = async (e) => {
    e.preventDefault(); const h = who.value.trim();
    if (!h) { say("Type the person's codename."); who.focus(); return; }
    try { const next = await msgs.deskShelfPut(h); who.value = ""; drawShelf(msgs, next, say); say("On the shelf."); } catch (err) { say(err.message || "That did not go through. Try again."); who.focus(); }
  };
}
