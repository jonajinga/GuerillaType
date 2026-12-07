/* The desk's Test coins (plans/test-coins.md): GuerillaCoin given to an
   account of the owner's own, to try the Supply Depot, the quarters, the
   keyboards and the Trading Post with two accounts. The account service
   keeps every grant (workers/api/src/social/test-coins.ts) and answers
   the owner alone; this page holds none, and names no account: the
   handle is typed here at run time.

   A row: the handle, the coins it holds, and Take away. The form gives
   coins to a handle (1,000,000 if the number is left empty); a second
   gift adds to the first. */

const $ = (id) => document.getElementById(id);
const n = (v) => Number(v).toLocaleString("en-US");

export function drawTestCoins(msgs, r, say) {
  const list = $("desk-tc-list"), form = $("desk-tc-form"), handle = $("desk-tc-handle"), coins = $("desk-tc-coins"), line = $("desk-tc-line");
  const rows = Array.isArray(r && r.grants) ? r.grants : [];
  coins.placeholder = n((r && r.default) || 1000000);
  if (r && r.max) coins.max = String(r.max);
  line.textContent = rows.length ? `${rows.length} ${rows.length === 1 ? "account holds" : "accounts hold"} test coins.` : "No account holds test coins.";
  list.textContent = "";
  for (const g of rows) {
    const li = document.createElement("li");
    li.className = "desk-kb-row";
    const words = document.createElement("span");
    words.className = "desk-kb-row__words";
    words.textContent = `${g.handle}: ${n(g.coins)} coins`;
    const off = document.createElement("button");
    off.type = "button"; off.className = "btn"; off.textContent = "Take away";
    off.addEventListener("click", async () => {
      try { drawTestCoins(msgs, await msgs.deskTestCoinsRemove(g.handle), say); say("Taken away."); }
      catch (e) { say(e.message || "That did not go through. Try again."); }
    });
    li.append(words, off);
    list.append(li);
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const h = handle.value.trim();
    if (!h) { say("Type the account's handle."); handle.focus(); return; }
    const c = coins.value.trim() === "" ? 0 : Number(coins.value);
    if (c && !(Number.isInteger(c) && c >= 1)) { say("Give a whole number of coins, or leave it empty for the usual amount."); coins.focus(); return; }
    try {
      const next = await msgs.deskTestCoinsGive(h, c);
      handle.value = ""; coins.value = "";
      drawTestCoins(msgs, next, say);
      say("Given.");
    } catch (err) { say(err.message || "That did not go through. Try again."); handle.focus(); }
  };
}
