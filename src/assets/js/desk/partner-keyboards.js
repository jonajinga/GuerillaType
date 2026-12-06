/* The desk's Keyboards (release 306, WQ8): the keyboards made with
   partners, kept by the account service (workers/api/src/social/
   partner-keyboards.ts) and shown to the owner alone. Each is one
   definition by art/keyboards/schema.json. This page holds none: it asks
   for the list, and the service checks every definition it is given.

   A row: the keyboard's name, its maker, its grade and whether it is on
   sale, with Edit (the definition fills the form) and Retire or Put on
   sale again. Retiring ends the sale only; everyone who has it keeps it. */

const $ = (id) => document.getElementById(id);
const GRADES = { standard: "Standard", rare: "Rare", unique: "Unique" };

export function drawKeyboards(msgs, r, say) {
  const list = $("desk-kb-list"), form = $("desk-kb-form"), def = $("desk-kb-def"), save = $("desk-kb-save"), clear = $("desk-kb-clear"), line = $("desk-kb-line");
  let editingId = "";
  const rows = Array.isArray(r && r.keyboards) ? r.keyboards : [];
  line.textContent = rows.length ? `${rows.length} ${rows.length === 1 ? "keyboard" : "keyboards"}, ${rows.filter((k) => k.active).length} on sale.` : "No partner keyboards yet.";
  list.textContent = "";
  for (const k of rows) {
    const d = k.definition || {};
    const li = document.createElement("li");
    li.className = "desk-kb-row";
    const words = document.createElement("span");
    words.className = "desk-kb-row__words";
    words.textContent = `${d.name || d.id} (${d.id}), ${(d.maker && d.maker.name) || "no maker"}, ${GRADES[d.grade] || d.grade}, ${k.active ? "on sale" : "retired"}`;
    const edit = document.createElement("button");
    edit.type = "button"; edit.className = "btn"; edit.textContent = "Edit";
    edit.addEventListener("click", () => { editingId = d.id; def.value = JSON.stringify(d, null, 2); save.textContent = "Save keyboard"; clear.hidden = false; def.focus(); });
    const flip = document.createElement("button");
    flip.type = "button"; flip.className = "btn"; flip.textContent = k.active ? "Retire" : "Put on sale again";
    flip.addEventListener("click", async () => {
      try { await msgs.deskKeyboardActive(d.id, !k.active); say(k.active ? "Retired. Everyone who has it keeps it." : "On sale again."); drawKeyboards(msgs, await msgs.deskKeyboards(), say); }
      catch (e) { say(e.message || "That did not go through. Try again."); }
    });
    li.append(words, edit, flip);
    list.append(li);
  }
  const reset = () => { editingId = ""; def.value = ""; save.textContent = "Add keyboard"; clear.hidden = true; };
  clear.onclick = reset;
  form.onsubmit = async (e) => {
    e.preventDefault();
    let parsed;
    try { parsed = JSON.parse(def.value); } catch { say("That is not valid JSON. Check the commas and quotes."); def.focus(); return; }
    try {
      if (editingId) await msgs.deskKeyboardEdit(editingId, parsed); else await msgs.deskKeyboardAdd(parsed);
      say(editingId ? "Saved." : "Added.");
      reset();
      drawKeyboards(msgs, await msgs.deskKeyboards(), say);
    } catch (err) { say(err.message || "That did not go through. Try again."); def.focus(); }
  };
}
