/* How fast a page shows its content, measured in the browser: the first
   paint, the moment the page's own content is in (a test the caller
   gives, checked every frame), the moment it is fully drawn (the last
   change to the page before a quiet second), layout shift and what
   moved, the long tasks and when they ran, and the scripts and data
   fetched. Used by check-book-speed.

   installProbe goes in a context's init script; readProbe reads it
   once the page is quiet. Times are ms from navigation start. */

export function probeInit(ready) {
  const t0 = () => performance.now();
  const P = (window.__speed = { content: null, last: 0, cls: 0, shifts: [], long: [] });
  const test = new Function(`return (${ready})`)();
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        if (e.hadRecentInput) continue;
        P.cls += e.value;
        P.shifts.push({ at: Math.round(e.startTime), value: +e.value.toFixed(4), from: (e.sources || []).map((s) => {
          const n = s.node;
          if (!n || !n.nodeType) return "?";
          const el = n.nodeType === 1 ? n : n.parentElement;
          return el ? el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "") : "#text";
        }) });
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) P.long.push({ at: Math.round(e.startTime), ms: Math.round(e.duration) }); }).observe({ type: "longtask", buffered: true });
  } catch {}
  const tick = () => {
    if (P.content == null) {
      try { if (document.body && test()) P.content = Math.round(t0()); } catch {}
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  const watch = () => {
    const main = document.getElementById("main") || document.body;
    if (!main) return setTimeout(watch, 5);
    new MutationObserver(() => { P.last = Math.round(t0()); }).observe(main, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden", "class", "data-off"] });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
}

export async function readProbe(page) {
  /* Quiet: no change to the page for a second (at most 15 seconds). */
  const start = Date.now();
  let seen = -1, same = 0;
  while (Date.now() - start < 15000) {
    const last = await page.evaluate(() => window.__speed && window.__speed.last);
    if (last === seen) { if (++same >= 5) break; } else { seen = last; same = 0; }
    await page.waitForTimeout(200);
  }
  return page.evaluate(() => {
    const P = window.__speed;
    const fcp = performance.getEntriesByName("first-contentful-paint")[0];
    const res = performance.getEntriesByType("resource");
    const js = res.filter((r) => /\.m?js(\?|$)/.test(r.name));
    const data = res.filter((r) => /\.json(\?|$)/.test(r.name));
    const kb = (list, f) => Math.round(list.reduce((s, r) => s + (r[f] || 0), 0) / 1024);
    return {
      fcp: fcp ? Math.round(fcp.startTime) : null,
      content: P.content,
      drawn: Math.max(P.last, P.content || 0),
      cls: +P.cls.toFixed(4),
      shifts: P.shifts,
      long: P.long,
      js: js.length, jsKB: kb(js, "decodedBodySize"), jsWireKB: kb(js, "transferSize"),
      data: data.length, dataKB: kb(data, "decodedBodySize"),
      bigData: data.filter((r) => r.decodedBodySize > 50000).map((r) => `${new URL(r.name).pathname} ${Math.round(r.decodedBodySize / 1024)} KB`),
      jsEnd: Math.round(Math.max(0, ...js.map((r) => r.responseEnd))),
    };
  });
}
