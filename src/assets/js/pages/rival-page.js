/* The Rival page, /you/rival/ (release 60; plans/boards.md, "Release
   60, a rival").

   Builds with accounts only (src/you-rival.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /rival. With a rival, their handle, whether they
   practiced today (by their device's date against this one's), their
   speed this week, the change since last week and your own speed this
   week, in your speed unit, and End pairing. The owner standing in
   (rival.standIn) shows the same, with its own footnote. Then the
   switch, Find me a rival, on unless turned off (23 November 2026),
   which reads and writes PUT /rival. With the
   switch on and no rival, one line says so and when I look again
   (social/rival.js, waitingText), and the sparring rival takes the
   rows: worked out from this device's own runs (social/rival.js,
   sparring), named "Sparring rival", with no rank, no picture and no
   End pairing, and a footnote that says it is not a person ("A rival
   for everyone", 23 November 2026). For the owner, one more line: how
   many people the owner stands in for (standingIn). An account service
   from before release 60: the switch is not shown, and the page says
   rivals are not ready. Nothing here sends the rival anything. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { setCodename } from "../social/rank-tag.js";
import { todayIso } from "../util/format.js";
import { barHtml } from "../util/figures.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { SPAR_NAME, changeText, practicedToday, sparring, waitingText, weekText } from "../social/rival.js";
import { rememberRival } from "../social/rival-day.js";
import { getActive } from "../profiles.js";
import { runsInMode } from "../engine/pace-caret.js";

let api = null;
const loadApi = () => (api ||= import("../net/rival-api.js"));

export function mountRival() {
  const root = $("#account-signed-in");
  const status = $("#rival-status");
  const now = $("#rival-now");
  const endGroup = $("#rival-end-group");
  const endBtn = $("#rival-end");
  const switchGroup = $("#rival-switch");
  const input = $("#rival-on");
  if (!root || !input) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const uid = () => { const s = getAccount(); return (s && s.user && s.user.id) || null; };

  /* "You are the stand-in rival for 3 people", for the owner alone. */
  const standingText = (n) => (n > 0 ? `You are the stand-in rival for ${n} ${n === 1 ? "person" : "people"}.` : "");

  let last = null;
  function paint(box) {
    last = box;
    let sparSpeeds = [];
    const unit = speedUnit();
    const fmt = (n) => speedText(n, unit);
    const r = box && box.rival;
    const spar = !!(box && box.on && !r);
    now.hidden = !r && !spar;
    endGroup.hidden = !r;
    $("#rival-note-person").hidden = !r || !!r.standIn;
    $("#rival-note-owner").hidden = !r || !r.standIn;
    $("#rival-note-spar").hidden = !spar;
    $("#rival-week-label").textContent = spar ? "Its speed this week" : "Their speed this week";
    if (r) {
      setCodename($("#rival-handle"), r.handle, r.rankNo);
      $("#rival-today").textContent = practicedToday(r.day, todayIso()) ? "Yes" : "Not yet";
      $("#rival-week").textContent = weekText(r.week, fmt);
      $("#rival-change").textContent = changeText(r.week, r.last, fmt);
      $("#rival-mine").textContent = weekText(box.mine && box.mine.week, fmt);
      $("#rival-end-note").textContent = r.standIn
        ? "I stop standing in for you until you have had another rival."
        : "It ends now for both of you.";
    } else if (spar) {
      let s;
      try { s = sparring(runsInMode(getActive(), null)); } catch { s = sparring([]); }
      /* Plain words, not a codename: it is not a person. */
      const h = $("#rival-handle");
      h.textContent = SPAR_NAME;
      delete h.dataset.rank;
      $("#rival-today").textContent = s.practiced ? "Yes" : "Not yet";
      $("#rival-week").textContent = weekText(s.week, fmt);
      $("#rival-change").textContent = changeText(s.week, s.last, fmt);
      $("#rival-mine").textContent = weekText(s.mine, fmt, "No runs yet");
      sparSpeeds = [s.week, s.mine];
    }
    /* The two speeds as bars on one scale, the shorter one's gap hatched. */
    const speeds = r ? [r.week, box.mine && box.mine.week] : spar ? sparSpeeds : [];
    const both = speeds.length === 2 && speeds.every((x) => Number(x) > 0), most = Math.max(...speeds.map((x) => Number(x) || 0));
    $("#rival-nums").classList.toggle("has-bars", both);
    ["#rival-week-bar", "#rival-mine-bar"].forEach((id, i) => { $(id).hidden = !both; $(id).innerHTML = both ? barHtml(speeds[i], most, { to: most }) : ""; });
    /* A speed is large; words in its place ("No ranked runs yet") are
       set smaller, so they read as a line. */
    for (const id of ["#rival-week", "#rival-mine"]) {
      const n = $(id);
      if (!n) continue;
      n.classList.toggle("is-words", !/\d/.test(n.textContent));
      const m = n.textContent.match(/^([\d.,]+) (\S+)$/);
      if (m) {
        const u = document.createElement("span");
        u.className = "cp-hero__unit";
        u.textContent = ` ${m[2]}`;
        n.replaceChildren(m[1], u);
      }
    }
    const standing = $("#rival-standing");
    standing.textContent = standingText(Number(box && box.standingIn) || 0);
    standing.hidden = !standing.textContent;
    switchGroup.hidden = false;
    input.checked = !!(box && box.on);
    input.disabled = false;
    say(waitingText(box));
    root.setAttribute("aria-busy", "false");
  }

  async function failed(e) {
    const m = await loadApi();
    if (m.notReady(e)) {
      now.hidden = true;
      endGroup.hidden = true;
      switchGroup.hidden = true;
    }
    say(m.rivalErrorText(e));
    root.setAttribute("aria-busy", "false");
  }

  let seq = 0;
  async function read() {
    const who = uid();
    if (!who) return;
    const mine = ++seq;
    input.disabled = true;
    try {
      const box = await (await loadApi()).getRival();
      if (mine !== seq) return;
      rememberRival(who, box);
      paint(box);
    } catch (e) {
      if (mine === seq) failed(e);
    }
  }

  input.addEventListener("change", async () => {
    const want = input.checked;
    input.disabled = true;
    try {
      const box = await (await loadApi()).setRival(want);
      rememberRival(uid(), box);
      paint(box);
      if (!want) say("Find me a rival is off. What was kept for it is deleted.");
    } catch (e) {
      input.checked = !want;
      input.disabled = false;
      say((await loadApi()).rivalErrorText(e));
    }
  });

  endBtn.addEventListener("click", async () => {
    endBtn.disabled = true;
    const wasStandIn = !!(last && last.rival && last.rival.standIn);
    try {
      const box = await (await loadApi()).endRival();
      rememberRival(uid(), box);
      paint(box);
      if (wasStandIn) say("I stopped standing in for you.");
      else if (box && box.rival) say("The pairing ended for both of you. You have a new rival.");
      else say("The pairing ended for both of you. I look for someone new every hour.");
    } catch (e) {
      say((await loadApi()).rivalErrorText(e));
    }
    endBtn.disabled = false;
  });

  onAccountChange(() => { say(""); read(); });
  bootAccount().then(read);
}

export default { mountRival };
