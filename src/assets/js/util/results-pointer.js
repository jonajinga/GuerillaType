/* The line that leads to the results card while the page stays put
   (plans/race-and-replay-polish.md, S1). With Move to the results off,
   a finished run leaves the page where it is; the card takes the text's
   place, so after a long text it can sit above the window, and on a
   short screen below it. While none of the card is in view, one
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
  /* Said once, politely, the first time the line shows; never again on
     a scroll (the coordinating session's condition of December 21). */
  const say = document.createElement("p");
  say.className = "visually-hidden";
  say.setAttribute("role", "status");
  say.setAttribute("aria-live", "polite");
  document.body.append(link, say);
  let said = false;

  /* On a phone the line sits above the bottom tab bar, never over it. */
  const lift = () => {
    const bar = document.getElementById("tab-bar");
    /* The bar is fixed, so it has no offset parent; a hidden bar has no box. */
    const r = bar ? bar.getBoundingClientRect() : null;
    const above = r && r.height > 0 && r.top < innerHeight ? Math.max(0, innerHeight - r.top) : 0;
    link.style.setProperty("--pointer-lift", `${Math.round(above)}px`);
  };
  lift();
  window.addEventListener("resize", lift);
  /* The bar hides during a run and comes back after it, sliding in, so the
     line measures again whenever the bar changes or finishes arriving. */
  const tabBar = document.getElementById("tab-bar");
  const barWatch = new MutationObserver(() => requestAnimationFrame(lift));
  if (tabBar) {
    barWatch.observe(tabBar, { attributes: true });
    tabBar.addEventListener("animationend", lift);
  }

  const headerH = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 58;
  const io = new IntersectionObserver((entries) => {
    const e = entries[entries.length - 1];
    if (!card.isConnected || card.hidden) { stop(); return; }
    if (e.isIntersecting) { link.hidden = true; return; }
    link.textContent = e.boundingClientRect.top < headerH() ? "Results above" : "Results below";
    link.hidden = false;
    lift();
    if (!said) { said = true; say.textContent = `${link.textContent}. The link leads to them.`; }
  }, { rootMargin: `-${headerH()}px 0px 0px 0px` });
  /* The whole card, so the line shows only while none of it is in view
     and never covers the card's buttons. */
  io.observe(card);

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
    say.remove();
    window.removeEventListener("resize", lift);
    barWatch.disconnect();
    if (tabBar) tabBar.removeEventListener("animationend", lift);
    if (current === stop) current = null;
  }
  current = stop;
  return stop;
}
