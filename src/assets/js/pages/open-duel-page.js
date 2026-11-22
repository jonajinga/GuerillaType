/* /d/ and /d/<code>: open duels (release 97; src/d.njk).

   /d/ alone: what an open duel is, and Make an open duel, which asks the
   account service for one and opens it to be typed first by its maker.

   /d/<code>, to its maker: before they type it, Type it; after, its
   link with a QR code, Share and Copy, when it closes, and everyone
   counted, by handle and speed. To anyone else: the maker's speed and
   Type it, against the maker's run as a second cursor (part two);
   signed in, Count my run, on to begin with, which says that
   the maker will see their handle (the owner's answer Q11); signed out,
   that the run stays on this device. */

import { normalizeInvite } from "../social/invites.js";
import { duelUrl, OPEN_DAYS } from "../social/open-duels.js";
import { signedInHandle } from "../social/add-friend.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { qrSvg } from "../og/qr.js";
import { setCodename } from "../social/rank-tag.js";

const $ = (id) => document.getElementById(id);
const api = () => import("../net/inbox-api.js");
const speed = (w) => speedText(Number(w) || 0, speedUnit());
const day = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric" });

function show(title, lede) {
  $("od-loading").hidden = true;
  $("od-card").hidden = false;
  $("od-title").textContent = title;
  $("od-lede").textContent = lede || "";
  $("od-title").focus();
}
const status = (t) => { $("od-status").textContent = t || ""; };

async function makeOne() {
  const b = $("od-make");
  b.disabled = true;
  try {
    const d = await (await api()).makeOpenDuel();
    location.href = `/practice/?open=${encodeURIComponent(d.code)}`;
  } catch (e) {
    b.disabled = false;
    status(e && e.code === "too_many" ? e.message : (await api()).inboxErrorText(e));
  }
}

function makerView(d) {
  if (!d.made) {
    show("Type your duel first", "Once you have typed it, anyone with its link can take it, for 7 days.");
    const t = $("od-type");
    t.href = `/practice/?open=${encodeURIComponent(d.code)}`;
    t.hidden = false;
    return;
  }
  const url = duelUrl(d.code, location.origin);
  show(`Your open duel: ${speed(d.maker.wpm)}`, d.ended ? "It has closed." : `Anyone with its link can take it until ${day(d.endsAt)}.`);
  if (!d.ended) {
    $("od-share").hidden = false;
    $("od-qr").innerHTML = qrSvg(url, { size: 200, ink: "#111111", paper: "#FFFFFF", margin: 4 });
    const text = `Beat my ${speed(d.maker.wpm)} on GuerillaType.`;
    $("od-share-btn").addEventListener("click", async () => {
      if (navigator.share) { try { await navigator.share({ title: "GuerillaType", text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      $("od-copy").click();
    });
    $("od-copy").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(url); status("Link copied."); } catch { status("The link could not be copied."); }
    });
  }
  const runs = Array.isArray(d.runs) ? d.runs : [];
  $("od-runs-box").hidden = false;
  const list = $("od-runs");
  if (!runs.length) {
    const li = document.createElement("li");
    li.className = "glist__row";
    li.textContent = "Nobody has taken it yet.";
    list.replaceChildren(li);
    return;
  }
  list.replaceChildren(...runs.map((r) => {
    const li = document.createElement("li");
    li.className = "glist__row";
    const a = document.createElement("a");
    a.className = "glist__label";
    a.href = `/u/${encodeURIComponent(r.handle)}`;
    setCodename(a, r.handle, r.rankNo);
    const v = document.createElement("span");
    v.className = "glist__value";
    v.textContent = speed(r.wpm);
    li.append(a, v);
    return li;
  }));
}

function takerView(d) {
  const them = d.maker.handle;
  try { import("../social/person.js").then((m) => { m.fillDisc($("od-disc"), them, d.maker.pic, d.maker.rankNo); $("od-disc").hidden = false; }); } catch {}
  if (d.me) {
    const a = Number(d.me.wpm) || 0, b = Number(d.maker.wpm) || 0;
    show(`You typed ${speed(a)}`, `${them} typed ${speed(b)}. ${Math.abs(a - b) < 0.5 ? "Dead even." : a > b ? "You were faster." : `${them} was faster.`}`);
    return;
  }
  if (!d.open) { show("This duel has ended", `An open duel stays open for ${OPEN_DAYS} days.`); return; }
  show(`${them} challenges you`, `${them} typed ${speed(d.maker.wpm)} on 25 words. Type the same words against ${them}'s run, a second cursor, and see who was faster.`);
  const type = $("od-type");
  const go = (count) => { type.href = `/practice/?open=${encodeURIComponent(d.code)}${count ? "" : "&count=0"}`; };
  type.hidden = false;
  if (signedInHandle()) {
    $("od-count-box").hidden = false;
    $("od-count-sub").textContent = `${them} will see your codename and speed.`;
    go(true);
    $("od-count").addEventListener("change", (e) => {
      go(e.target.checked);
      $("od-count-sub").textContent = e.target.checked ? `${them} will see your codename and speed.` : "Your run is compared, and not kept.";
    });
  } else {
    go(false);
    status("Signed out, your run stays on this device. Sign in to be counted.");
    $("od-signin").hidden = false;
  }
}

async function boot() {
  const raw = decodeURIComponent(location.pathname.replace(/^\/d\/?/, "").replace(/\/$/, ""));
  if (!raw) {
    show("An open duel", `Type a fresh text, then share its link anywhere. For ${OPEN_DAYS} days anyone can type the same text and see who was faster.`);
    if (signedInHandle()) { $("od-make").hidden = false; $("od-make").addEventListener("click", makeOne); }
    else { $("od-signin").hidden = false; status("Making an open duel needs an account. Taking one does not."); }
    return;
  }
  const code = normalizeInvite(raw);
  let d = null;
  try { if (code) d = await (await api()).getOpenDuel(code); } catch { d = null; }
  if (!d) { show("This duel is not open", "It may have ended, or the link is not one the site made."); return; }
  if (d.mine) makerView(d); else takerView(d);
}

boot();
