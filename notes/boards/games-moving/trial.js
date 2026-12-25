/* The trial's tiles: which one plays, and when its loop is fetched. */
{
  const root = document.documentElement, page = document.querySelector(".moving"), grid = page.querySelector(".game-grid");
  const TILES = JSON.parse(document.getElementById("tiles").textContent);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const less = matchMedia("(prefers-reduced-motion: reduce)"), points = matchMedia("(hover: hover) and (pointer: fine)"), darkNow = matchMedia("(prefers-color-scheme: dark)");
  const still = () => less.matches || root.dataset.motion === "off";

  /* C is for a narrow window; in a wider one it is A. */
  const narrow = matchMedia("(max-width: 599.98px)"), from = () => (page.dataset.layout === "c" && narrow.matches ? "square" : "media");
  const tile = (t, i, large) => `<a class="game-tile${large ? " is-large" : ""}" href="https://guerillatype.com${t.url}" target="_blank" rel="noopener" data-loop="${from()}/${t.id}.mp4">
    <span class="pic"><img src="${from()}/${t.id}.webp" alt="" width="${from() === "square" ? 480 : 800}" height="${from() === "square" ? 480 : 500}" decoding="async"${i > 3 ? ' loading="lazy"' : ""}></span>
    <span class="said"><span class="game-tile__title">${esc(t.title)}</span>${t.best ? `<span class="game-tile__best">Best ${esc(t.best)}</span>` : ""}${t.place ? `<span class="game-item__place">Your place: ${esc(t.place)}</span>` : ""}${large ? '<span class="btn btn--primary">Play</span>' : ""}</span></a>`;
  /* B's large one is the game last played: here, Typing Race. */
  function draw(layout) {
    stop(); page.dataset.layout = layout;
    const large = layout === "b" ? TILES.find((t) => t.id === "race") : null, rest = TILES.filter((t) => t !== large);
    grid.innerHTML = (large ? [large, ...rest] : rest).map((t, i) => tile(t, i, t === large)).join("");
    if (!points.matches) soon();
  }

  /* One loop at a time. It is fetched when its tile is about to play, once,
     and laid over the still, which is its own first frame. */
  const got = new Map(); let now = null, wait = 0;
  const fetched = (src) => { if (!got.has(src)) got.set(src, fetch(src).then((r) => { if (!r.ok) throw r.status; return r.blob(); }).then((b) => URL.createObjectURL(b.type === "video/mp4" ? b : new Blob([b], { type: "video/mp4" }))).catch(() => { got.delete(src); return src; })); return got.get(src); };
  function stop() {
    clearTimeout(wait); const was = now; now = null; if (!was) return;
    const v = was.querySelector("video"); if (v) { v.classList.remove("is-on"); setTimeout(() => { v.pause(); v.remove(); }, 260); }
  }
  function play(a, after = 90, then = null) {
    if (a === now) return; stop(); if (!a || !a.dataset.loop || still()) return; now = a;
    wait = setTimeout(async () => {
      const src = await fetched(a.dataset.loop); if (now !== a) return;
      const v = document.createElement("video"); Object.assign(v, { muted: true, loop: !then, playsInline: true, tabIndex: -1 });
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
      v.addEventListener("playing", () => now === a && v.classList.add("is-on"), { once: true });
      if (then) v.addEventListener("ended", () => now === a && then(), { once: true });
      v.src = src; a.querySelector(".pic").append(v); v.play().catch(() => {});
    }, after);
  }
  const of = (e) => e.target.closest && e.target.closest(".game-tile");
  grid.addEventListener("pointerover", (e) => { if (points.matches && e.pointerType !== "touch") { const a = of(e); if (a) play(a); } });
  grid.addEventListener("pointerout", (e) => { if (points.matches && now && now.contains(e.target) && !now.contains(e.relatedTarget) && now !== document.activeElement) stop(); });
  grid.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) play(of(e)); });
  grid.addEventListener("focusout", (e) => { if (now === of(e) && !now?.matches(":hover")) stop(); });

  /* With no pointer, the loop nearest the middle of the screen plays, once
     the page has come to rest there, and stops when it leaves. */
  let settle = 0;
  function nearest() {
    if (points.matches || document.hidden) return;
    const mid = innerHeight / 2, all = [...grid.querySelectorAll("[data-loop]")].map((a) => { const r = a.querySelector(".pic").getBoundingClientRect(); return { a, far: Math.abs((r.top + r.bottom) / 2 - mid), seen: Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) >= r.height * 0.75 }; }).filter((x) => x.seen).sort((x, y) => x.far - y.far);
    if (!all.length) { stop(); return; }
    /* Two side by side are as near as each other: they take turns. */
    const row = all.filter((x) => x.far - all[0].far < 8).map((x) => x.a); if (row.includes(now)) return;
    const turn = (i) => play(row[i % row.length], 0, row.length > 1 ? () => turn(i + 1) : null); turn(0);
  }
  function soon() { clearTimeout(settle); settle = setTimeout(nearest, 140); }
  addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon); narrow.addEventListener("change", () => { if (page.dataset.layout === "c") draw("c"); }); points.addEventListener("change", soon);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : soon()));
  less.addEventListener("change", () => (still() ? stop() : soon()));

  /* The choices of the trial, kept on this device. */
  const keep = (k, v) => { try { localStorage.setItem("trial:" + k, v); } catch {} }, kept = (k) => { try { return localStorage.getItem("trial:" + k); } catch { return null; } };
  const does = {
    layout: draw,
    theme: (v) => { root.dataset.theme = v; root.style.colorScheme = v; const m = document.querySelector("[data-brand-mark]"); if (m) m.src = `site/brand-mark-96${v === "dark" ? "-light" : ""}.png`; },
    motion: (v) => { if (v === "off") { root.dataset.motion = "off"; stop(); } else { delete root.dataset.motion; soon(); } },
  };
  function choose(k, v) { does[k](v); for (const b of document.querySelectorAll(`[data-set="${k}"]`)) b.setAttribute("aria-pressed", String(b.value === v)); }
  for (const b of document.querySelectorAll("[data-set]")) b.addEventListener("click", () => { choose(b.dataset.set, b.value); keep(b.dataset.set, b.value); });
  choose("theme", kept("theme") || root.dataset.theme || (darkNow.matches ? "dark" : "light")); choose("motion", kept("motion") || "on"); choose("layout", kept("layout") || "a");
}
