/* A round's last picture, at the head of the end card: the stage itself, going
   on for a few seconds and then standing still. make(box, reduced) gives the
   stage: draw(dt, view) and remove(). */
export function sceneEnd(root, make, reduced, secs = 9) {
  const box = document.createElement("div");
  box.className = "gx-scene-end";
  box.setAttribute("aria-hidden", "true");
  root.prepend(box);
  /* The card was brought into view before it had a picture. */
  if (root.getBoundingClientRect().top < 0 || window.scrollY > 0) root.scrollIntoView({ block: "start", behavior: "instant" });
  const stage = make(box, reduced);
  let before = performance.now(), t = 0;
  const tick = (now) => {
    if (!box.isConnected || root.hidden) { stage.remove(); return; }
    const dt = Math.min(0.05, (now - before) / 1000); before = now; t += dt;
    stage.draw(dt, {});
    if (t < (reduced ? 0.6 : secs)) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
