/* A visit to somebody's quarters (plans/world-town.md, section 7), at /town/visit/?u=<handle>, built only with accounts.

   The room comes from the same public data the person's profile reads (GET /u/<handle>, asked once, without credentials, as
   pages/u-boot.js asks it when the page has no copy of its own), and is drawn by the same code (quarters/public-room.js
   publicWorld, on world/room-page.js with readOnly): walking and Look around, with no Arrange, no Cache and no saving. Nothing
   new is sent to the account service and nothing is kept by it. Their keyboard on the desk and their pet show only when the
   summary carries them (publicParts); their layout keeps at most 128 things (engine/layout-public.js).

   Over the stage, as icons: Leave, back to their profile; Out to your green, the door out, which leads to the visitor's own
   green (/town/), as Enter does in the doorway; and More, with Look around and Full screen. The page's title, its heading and
   the polite live region name whose quarters these are. Quarters that are hidden, a codename the service does not know, or a
   service out of reach get one sentence and a way back.

   Written fresh for the site. */

import { apiConfigured, getPublicProfile } from "../net/api.js";
import { menuButton } from "../util/menu-button.js";
import { htmlEscape } from "../util/dom.js";

const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
const q = (s) => document.querySelector(s);
const stage = q("[data-visit-stage]"), leaveEl = q("[data-visit-leave]"), outEl = q("[data-visit-out]"), status = q("#visit-status");
const moreWrap = q("[data-visit-more]"), moreBtn = q("#visit-more"), moreMenu = q("#visit-more-menu"), pick = q("[data-visit-pick]");
const none = q("[data-visit-none]"), noneText = q("[data-visit-none-text]"), back = q("[data-visit-back]");
const GREEN = "/town/";
const num = (v, lo, hi) => (typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi ? v : null);

function say(t) {
  if (!t) return;
  status.textContent = ""; status.textContent = t;
}
function named(name) {
  for (const el of document.querySelectorAll("[data-visit-name]")) el.textContent = name;
  document.title = document.title.replace(/^[^|]*\|/, `${name} |`);
}
/* one sentence and a way back: to the profile when there is one, or else to your green */
function nothing(text, profile) {
  stage.replaceChildren();
  noneText.textContent = text;
  if (profile) { back.href = profile; back.textContent = "Back to the profile"; }
  none.hidden = false;
  say(text);
  document.documentElement.dataset.visitReady = "none";
}

let room = null;
async function start() {
  const raw = new URLSearchParams(location.search).get("u") || "";
  const handle = HANDLE_RE.test(raw) ? raw : "";
  if (!handle) { nothing("No one is named in this address, so there are no quarters to visit."); return; }
  const profile = `/u/${encodeURIComponent(handle)}`;
  let data = null;
  if (apiConfigured()) {
    try { data = await getPublicProfile(handle); }
    catch (e) {
      if (!(e && e.status === 404)) { leaveEl.href = profile; nothing("The quarters could not be loaded. Check your connection and try again.", profile); return; }
    }
  }
  if (!data || typeof data.handle !== "string" || !HANDLE_RE.test(data.handle)) { nothing(`No one shows quarters under the codename ${handle}.`); return; }
  const who = data.handle;
  leaveEl.href = profile;
  const s = data.summary && typeof data.summary === "object" ? data.summary : {};
  /* which parts the person shows, as the profile reads them (a summary from before release 23 has none, and shows no quarters) */
  const sh = s.show && typeof s.show === "object" ? s.show : { records: true, activity: true };
  const qs = sh.quarters && s.quarters && typeof s.quarters === "object" ? s.quarters : null;
  if (!qs) { nothing(`${who} does not show their quarters.`, profile); return; }
  const { publicWorld, publicParts } = await import("../quarters/public-room.js");
  const { art, keyboard, pet, house } = await publicParts(s, sh);
  const opts = {
    keyboard, pet, art, house, handle: who, pic: data.pic || "", achievements: num(s.achievements, 0, 10000) ?? 0,
    activity: sh.activity && s.activity && typeof s.activity === "object" ? s.activity : null,
    bests: sh.records && s.bests && typeof s.bests === "object" ? s.bests : null,
    cover: true, onLook: () => openLook(null), escape: () => leaveEl.focus(), onExit: goGreen,
  };
  let world = null;
  try { world = await publicWorld(stage, qs, opts); } catch (e) { console.error(e); world = null; }
  if (!world) { nothing(`${who}'s quarters could not be drawn. Reload the page to try again.`, profile); return; }
  room = world.room;
  named(`${who}'s quarters`);
  outEl.hidden = false;
  moreWrap.hidden = false;
  say(`Visiting ${who}'s quarters, the ${world.name}.`);
  room.focus();
  document.documentElement.dataset.visitReady = "1";
}

function goGreen() { say("Going to your green."); location.assign(GREEN); }

/* ---- More: Look around and full screen ---- */
menuButton(moreBtn, moreMenu, { onOpen: () => closePick({ focus: false }) });
let pickFrom = null;
function closePick({ focus = true } = {}) {
  if (pick.hidden) return;
  const had = pick.contains(document.activeElement);
  pick.hidden = true;
  if (focus && had && pickFrom) pickFrom.focus({ preventScroll: true });
}
function openLook(from) {
  if (!room) return;
  pickFrom = from || { focus: () => room.focus() };
  const list = room.look();
  pick.innerHTML = list.length
    ? list.map((it) => `<button type="button" class="more-menu__item" data-look="${htmlEscape(String(it.key))}">${htmlEscape(`${it.name}, ${it.where}`)}</button>`).join("")
    : `<p class="qmenu__none">Nothing in this room.</p>`;
  pick.hidden = false;
  const first = pick.querySelector(".more-menu__item");
  if (first) first.focus({ preventScroll: true });
  else pick.setAttribute("tabindex", "-1"), pick.focus({ preventScroll: true });
}
moreMenu.addEventListener("click", (e) => { if (e.target.closest("[data-visit-look]")) openLook(moreBtn); });
pick.addEventListener("click", (e) => { const b = e.target.closest("[data-look]"); if (!b) return; closePick({ focus: false }); room.focus(); room.lookTo(b.dataset.look); });
pick.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closePick(); return; }
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const list = [...pick.querySelectorAll(".more-menu__item")], i = list.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  list[(i + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length].focus({ preventScroll: true });
});
pick.addEventListener("focusout", (e) => { if (e.relatedTarget && !pick.contains(e.relatedTarget)) closePick({ focus: false }); });
document.addEventListener("pointerdown", (e) => { if (!pick.hidden && !pick.contains(e.target)) closePick({ focus: false }); }, true);
{
  const fs = q("[data-visit-fullscreen]");
  if (fs && document.fullscreenEnabled) {
    fs.hidden = false;
    const paintFs = () => { fs.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen"; };
    fs.addEventListener("click", () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); });
    document.addEventListener("fullscreenchange", paintFs);
  }
}
/* Escape, in order: a menu closes itself; then the focus moves to Leave. It never leaves the page by itself. */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (document.querySelector("dialog[open]")) return;
  if (document.activeElement !== leaveEl) { e.preventDefault(); leaveEl.focus(); }
});
document.querySelector(".skip-link")?.addEventListener("click", (e) => { if (room) { e.preventDefault(); room.focus(); } });

start().catch((e) => { console.error(e); nothing("The quarters could not be loaded. Reload the page to try again."); });
