/* Keeps what a page shows fresh while it is looked at: `read` every
   EVERY_MS, at once when the page comes back into view, and never while
   it is hidden. After two failures in a row the wait doubles, to MOST_MS
   at most, so a line that is down is not knocked on. `read` rejects when
   it failed. */
export const EVERY_MS = 30_000;
export const MOST_MS = 5 * 60_000;
export const waitAfter = (failures) => (failures < 2 ? EVERY_MS : Math.min(MOST_MS, EVERY_MS * 2 ** (failures - 1)));

export function follow(read, { doc = document, later = setTimeout, cancel = clearTimeout } = {}) {
  let timer = 0, failures = 0, running = false;
  const hidden = () => doc.visibilityState === "hidden";
  const plan = () => { cancel(timer); if (!hidden()) timer = later(run, waitAfter(failures)); };
  async function run() {
    if (running || hidden()) return;
    running = true;
    cancel(timer);
    try { await read(); failures = 0; } catch { failures++; }
    running = false;
    plan();
  }
  doc.addEventListener("visibilitychange", () => { if (hidden()) cancel(timer); else run(); });
  plan();
}
