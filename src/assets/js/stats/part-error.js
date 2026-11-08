/* One part of Stats that could not be drawn (a chart whose code did not
   arrive, a word list that did not load, a report that met data it did
   not expect): a short line in that part's place that says so, with a
   button that tries again. The rest of the page is drawn all the same
   (pages/stats-boot.js, part). Text only, through textContent. */

export function partFailed(host, { text = "This part of Stats could not be drawn.", retry = null, error = null } = {}) {
  if (error) console.error("[stats]", error);
  if (!host || !host.isConnected) return null;
  const doc = host.ownerDocument || document;
  const p = doc.createElement("p");
  p.className = "stats-part-error";
  p.setAttribute("role", "status");
  p.dataset.partError = "";
  p.textContent = `${text} `;
  if (typeof retry === "function") {
    const b = doc.createElement("button");
    b.type = "button";
    b.className = "btn btn--small stats-part-error__retry";
    b.textContent = "Try again";
    b.addEventListener("click", async () => {
      b.disabled = true;
      p.remove();
      try { await retry(); }
      catch (e) { partFailed(host, { text, retry, error: e }); }
    });
    p.append(b);
  }
  host.append(p);
  return p;
}
