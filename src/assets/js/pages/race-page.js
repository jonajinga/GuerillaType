/* The Race page, /race/ (release 537; plans/races-more.md, change 1;
   src/race.njk).

   - Race now, signed in (release 540): POST /live/now, then the lobby of
     the race it found or made, which starts by itself within 10 seconds.
   - Make a race, signed in: the Duel sheet with Live on, for a 25-word
     text (social/duel-sheet.js). A service with live races off answers
     the sheet as it always does: the duel is recorded.
   - Have a code?: a race's code, XXXX-XXXX, or a link holding one
     (/d/<code>, /practice/?live=<code>), goes to /d/<code>, which shows
     the lobby while its room is open and the duel or its replay after.
     Anything else is answered in a plain sentence under the field.
   - The quiet line: "14 races today." from GET /live/today, with Watch
     while a race open to watching is under way. Left out when no race
     began today and none is on, and when the service does not answer.
   - Online now (release 539, social/online-now.js), signed in.
   - Signed out: the field, and Sign in in place of Make a race. */

import { normalizeInvite } from "../social/invites.js";
import { signedInHandle } from "../social/add-friend.js";

const $ = (id) => document.getElementById(id);

/* A code from whatever was typed or pasted: the code itself, or a link
   with one in its path (/d/ABCD-2345) or in ?live= or ?open=. */
export function codeFrom(raw) {
  const s = String(raw == null ? "" : raw).trim();
  if (!s) return null;
  const direct = normalizeInvite(s);
  if (direct) return direct;
  try {
    const u = new URL(s, "https://guerillatype.com");
    for (const k of ["live", "open"]) { const c = normalizeInvite(u.searchParams.get(k)); if (c) return c; }
    const m = /\/d\/([^/?#]+)/.exec(u.pathname);
    if (m) return normalizeInvite(decodeURIComponent(m[1]));
  } catch { /* not a link */ }
  return null;
}

/* "1 race today." or "14 races today.", or "" for none. */
export function todayText(n) {
  const k = Math.max(0, Math.floor(Number(n) || 0));
  return k === 0 ? "" : `${k.toLocaleString("en-US")} ${k === 1 ? "race" : "races"} today.`;
}

function setUpCode() {
  const form = $("race-code-form");
  const input = $("race-code");
  const status = $("race-code-status");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value;
    if (!raw.trim()) { status.textContent = "Enter a race's code, such as ABCD-2345, or paste its link."; input.focus(); return; }
    const code = codeFrom(raw);
    if (!code) { status.textContent = "That is not a race's code. A code is eight letters and numbers, such as ABCD-2345. Check it and try again."; input.focus(); return; }
    status.textContent = "";
    location.assign(`/d/${encodeURIComponent(code)}`);
  });
}

async function setUpQuiet() {
  if (!document.querySelector('meta[name="gt-api"]')) return;
  let r = null;
  try { r = await (await import("../net/live-api.js")).getLiveToday(); } catch { return; }
  if (!r || typeof r !== "object") return;
  const text = todayText(r.today);
  const on = typeof r.on === "string" ? normalizeInvite(r.on) : null;
  if (!text && !on) return;
  $("race-quiet-text").textContent = [text, on ? "A race is on now." : ""].filter(Boolean).join(" ");
  if (on) {
    const w = $("race-watch");
    w.href = `/practice/?live=${encodeURIComponent(on)}`;
    w.hidden = false;
  }
  $("race-quiet").hidden = false;
}

/* Online now (release 539): the whole list, signed in. */
async function setUpOnline() {
  if (!signedInHandle()) return;
  const host = $("race-online-host");
  if (!host) return;
  try { (await import("../social/online-now.js")).mountOnlineNow(host, { limit: 20, id: "race-online" }); } catch { /* the page stands without it */ }
}

function setUpMake() {
  if (!signedInHandle()) { $("race-signin").hidden = false; return; }
  $("race-actions").hidden = false;
  $("race-now").addEventListener("click", async () => {
    const b = $("race-now");
    const status = $("race-now-status");
    b.disabled = true;
    status.textContent = "Finding a race…";
    try {
      const lv = await import("../net/live-api.js");
      let wpm;
      try { const m = await import("../social/my-average.js"); wpm = m.browserAverage ? m.browserAverage() : undefined; } catch { wpm = undefined; }
      const r = await lv.raceNow(wpm);
      location.assign(`/practice/?live=${encodeURIComponent(r.code)}`);
    } catch (e) {
      b.disabled = false;
      const lv = await import("../net/live-api.js").catch(() => null);
      status.textContent = lv ? lv.liveErrorText(e) : "That did not work. Try again.";
    }
  });
  $("race-make").addEventListener("click", async () => {
    const { openDuelSheet } = await import("../social/duel-sheet.js");
    openDuelSheet({ words: 25, live: true });
  });
}

if (typeof document !== "undefined" && $("race-root")) {
  setUpCode();
  setUpMake();
  setUpQuiet();
  setUpOnline();
}
