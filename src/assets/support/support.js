/* Giving, in the browser (plans/support.md). Loaded only when giving is
   switched on, and never on a typing page (layouts/base.njk), so nothing
   here runs, draws or fetches during a run. The note at the top of the
   page is drawn before first paint by banner.js (src/support-banner-js.njk),
   which also sets window.gtGiftConfig; this module does the rest:

     - counts a press on a giving link (one event, no person's id);
     - asks the desk once a day whether the campaign is open or closed;
     - shows the foot of The Wire in a campaign;
     - on the thank you page, keeps the note away until next December,
       on every device when signed in (the profile's preferences sync);
     - puts the Field Post's one letter a campaign;
     - opens the appeal, at most twice a campaign on a device. */
import { APPEAL } from "./words.js";
import { campaignOn, localDay } from "./campaign.js";

const C = window.gtGiftConfig;
/* Without the config (a page that does not carry the note), nothing runs. */
if (C) start();

function start() {
  /* The site's own modules are loaded with the build's ?v=, so this one
     asks for the same addresses and shares their instances. */
  const V = new URL(import.meta.url).searchParams.get("v") || "";
  const mod = (path) => import(`../js/${path}?v=${V}`);
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const driven = !!navigator.webdriver && !window.__gtGift;
  const day = window.__gtGiftDay || localDay();
  const deskOf = () => { const d = get("tt:gift-desk"); return d === "open" || d === "closed" ? d : "auto"; };
  const camp = campaignOn(day, deskOf());
  const year = String(camp.year);
  const path = location.pathname;
  const onSupport = /^\/support(\/|$)/.test(path);
  const signedIn = () => document.documentElement.hasAttribute("data-signed-in");
  const wording = () => { try { const w = JSON.parse(get("tt:gift-wording") || "null"); return w && (w.w === "a" || w.w === "b") ? w.w : ""; } catch { return ""; } };

  /* a. Counting. One event, from the site's own helper, which keeps the
     person's counting switch. */
  document.addEventListener("click", (e) => {
    const el = e.target && e.target.closest && e.target.closest("[data-gift-link],[data-gift-give]");
    if (!el) return;
    const give = el.getAttribute("data-gift-give");
    const place = give ? (give === "monthly" ? "give-monthly" : "give-once") : el.getAttribute("data-gift-link");
    mod("analytics.js").then((m) => m.Analytics.custom("support", { place, wording: wording() })).catch(() => {});
  }, true);

  /* d. Thanks. The year goes in this browser's storage, which the note's
     script reads, and, signed in, in the profile's preferences, which
     sync carries to every device (sync/merge.js settles each preference
     by the later change). On every page a synced year is copied back to
     the storage, so the note stays away on a device that never saw the
     thank you page. */
  const thanks = document.querySelector("[data-gift-thanks]");
  if (thanks) {
    set("tt:gift-thanked", String(new Date().getFullYear()));
    const box = document.getElementById("gift-note");
    if (box) box.hidden = true;
  }
  if (signedIn()) {
    document.querySelectorAll("[data-gift-synced]").forEach((el) => { el.hidden = false; });
    mod("profiles.js").then((m) => {
      const p = m.getActive();
      const kept = p && p.preferences && p.preferences.giftThanked;
      if (kept === year && get("tt:gift-thanked") !== year) set("tt:gift-thanked", year);
      if (thanks && kept !== String(new Date().getFullYear())) {
        m.updateActive((q) => { q.preferences.giftThanked = String(new Date().getFullYear()); return q; });
      }
    }).catch(() => {});
  }

  if (driven) return;

  /* b. The desk, at most once a day. Used from the next page on. */
  if (C.api && get("tt:gift-desk-at") !== day) {
    set("tt:gift-desk-at", day);
    fetch(`${C.api}/support/state`, { credentials: "omit" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && (j.state === "auto" || j.state === "open" || j.state === "closed")) set("tt:gift-desk", j.state); })
      .catch(() => {});
  }

  /* c. The foot of The Wire. */
  if (camp.open && path === "/changelog/") document.querySelectorAll("[data-gift-campaign]").forEach((el) => { el.hidden = false; });

  /* e. The Field Post's letter, once a campaign year on a device. */
  if (camp.open && C.api && signedIn() && !thanks && get("tt:gift-thanked") !== year && get("tt:gift-letter") !== year) {
    mod("net/api.js").then((m) => m.apiFetch("/support/letter", { method: "POST", body: JSON.stringify({ year: camp.year }), quiet: true }))
      .then(() => set("tt:gift-letter", year))
      .catch(() => {});
  }

  /* f. The appeal. */
  if (!camp.open || thanks || onSupport || get("tt:gift-thanked") === year) return;
  let st = null;
  try { st = JSON.parse(get("tt:gift-appeal") || "null"); } catch {}
  if (!st || st.year !== camp.year) st = { year: camp.year, first: false, late: false };
  let which = "";
  if (!st.first) which = "first";
  else if (camp.late && !st.late) which = "late";
  if (!which) return;
  /* Not over a dialog already open, such as search or the picture menu. */
  if (document.querySelector("dialog[open]")) return;
  openAppeal().then((shown) => {
    if (!shown) return;
    st[which] = true;
    set("tt:gift-appeal", JSON.stringify(st));
  });

  async function openAppeal() {
    const base = new URL("./appeal.css", import.meta.url);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = base.href;
    const loaded = await new Promise((res) => {
      const t = setTimeout(() => res(false), 4000);
      link.onload = () => { clearTimeout(t); res(true); };
      link.onerror = () => { clearTimeout(t); res(false); };
      document.head.appendChild(link);
    });
    if (!loaded || document.querySelector("dialog[open]")) return false;
    let heart = "";
    try { heart = (await mod("util/icons.js")).icon("heart"); } catch {}
    const dlg = document.createElement("dialog");
    dlg.className = "gift-appeal";
    const h = document.createElement("h2");
    h.id = "gift-appeal-heading";
    h.className = "gift-appeal__heading";
    h.textContent = APPEAL.heading;
    dlg.setAttribute("aria-labelledby", h.id);
    const body = document.createElement("div");
    body.className = "gift-appeal__body";
    body.appendChild(h);
    for (const t of APPEAL.letter) {
      const p = document.createElement("p");
      p.className = "gift-appeal__text";
      p.textContent = t;
      body.appendChild(p);
    }
    const sig = document.createElement("p");
    sig.className = "gift-appeal__signature";
    sig.textContent = APPEAL.signature;
    body.appendChild(sig);
    const acts = document.createElement("div");
    acts.className = "gift-appeal__actions";
    const give = (kind, href, words, primary, withHeart) => {
      const a = document.createElement("a");
      a.className = "gift-appeal__btn" + (primary ? " gift-appeal__btn--primary" : "");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("data-gift-give", kind);
      if (withHeart && heart) a.insertAdjacentHTML("beforeend", heart);
      const s = document.createElement("span");
      s.textContent = words;
      a.appendChild(s);
      const o = document.createElement("span");
      o.className = "visually-hidden";
      o.textContent = " " + APPEAL.outside;
      a.appendChild(o);
      return a;
    };
    acts.appendChild(give("once", C.address, APPEAL.give, true, true));
    acts.appendChild(give("monthly", C.monthly, APPEAL.monthly, false, false));
    const later = document.createElement("button");
    later.type = "button";
    later.className = "gift-appeal__btn gift-appeal__btn--quiet";
    later.textContent = APPEAL.later;
    acts.appendChild(later);
    body.appendChild(acts);
    dlg.appendChild(body);
    document.body.appendChild(dlg);
    const from = document.activeElement;
    const close = () => { if (dlg.open) dlg.close(); };
    later.addEventListener("click", close);
    /* One press of a giving link closes the letter; the link opens in its own tab. */
    acts.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setTimeout(close, 0)));
    dlg.addEventListener("close", () => {
      dlg.remove();
      try { if (from && from !== document.body && document.contains(from)) from.focus({ preventScroll: true }); } catch {}
    });
    dlg.showModal();
    return true;
  }
}
