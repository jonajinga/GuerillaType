/* People online, on the home page (TODO.md, section 5a). Asks this site's
   /api/online (functions/api/online.js), which answers with Umami's count
   of visitors on the site now, or null when it has none. The line shows
   only a real count at or above the threshold (site.online.min, in the
   line's data-min); otherwise it stays hidden. The line sits above the
   footer's links and keeps its height either way (navigation.css), so a count arriving never moves the
   page. Asked again each minute while the tab is in view. */
const el = document.getElementById("site-online");

if (el) {
  const min = Math.max(1, Number(el.dataset.min) || 1);
  let timer = 0;

  const hide = () => {
    delete el.dataset.count;
    el.textContent = "";
  };

  const show = (n) => {
    el.dataset.count = String(n);
    el.textContent = `${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"} online`;
  };

  const load = async () => {
    try {
      const res = await fetch("/api/online", { headers: { accept: "application/json" } });
      const type = res.headers.get("content-type") || "";
      if (!res.ok || !type.includes("application/json")) return hide();
      const { online } = await res.json();
      if (Number.isInteger(online) && online >= min) show(online);
      else hide();
    } catch {
      hide();
    }
  };

  const tick = () => {
    clearTimeout(timer);
    if (document.visibilityState !== "visible") return;
    load();
    timer = setTimeout(tick, 60 * 1000);
  };

  document.addEventListener("visibilitychange", tick);
  tick();
}
