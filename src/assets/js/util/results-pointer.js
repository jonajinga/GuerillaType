/* The line that leads to the results card while the page stays put
   (plans/race-and-replay-polish.md, S1). With Move to the results off,
   a finished run leaves the page where it is; the card takes the text's
   place, so after a long text it can sit above the window, and on a
   short screen below it. While the card's heading is out of view, one
   line pinned to the foot of the window says which way it is, as a
   link: "Results below" or "Results above". It scrolls to the card and
   goes once the card is in view, or when the card closes.

   `card` is the results element; `go` scrolls to it (practice-boot.js,
   placeCard). Returns a function that takes the line away. */

let current = null;

export function pointToResults(card, go) {
  if (current) current();
  if (!card || typeof IntersectionObserver !== "function") return () => {};
  const heading = card.querySelector(".results__heading") || card;
  const link = document.createElement("a");
  link.className = "results-pointer";
  link.id = "results-pointer";
  link.href = "#tt-results";
  link.hidden = true;
  document.body.append(link);

  const headerH = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 58;
  const io = new IntersectionObserver((entries) => {
    const e = entries[entries.length - 1];
    if (!card.isConnected || card.hidden) { stop(); return; }
    if (e.isIntersecting) { link.hidden = true; return; }
    link.textContent = e.boundingClientRect.top < headerH() ? "Results above" : "Results below";
    link.hidden = false;
  }, { rootMargin: `-${headerH()}px 0px 0px 0px` });
  io.observe(heading);

  /* The card closes when the next run starts. */
  const watch = new MutationObserver(() => { if (card.hidden) stop(); });
  watch.observe(card, { attributes: true, attributeFilter: ["hidden"] });

  link.addEventListener("click", (ev) => {
    ev.preventDefault();
    link.hidden = true;
    go();
    try { heading.focus({ preventScroll: true }); } catch {}
  });

  function stop() {
    io.disconnect();
    watch.disconnect();
    link.remove();
    if (current === stop) current = null;
  }
  current = stop;
  return stop;
}
