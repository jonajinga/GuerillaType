/* The Rival page, /you/rival/ (release 60; plans/boards.md, "Release
   60, a rival").

   Builds with accounts only (src/you-rival.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /rival. With a rival, their handle, whether they
   practiced today (by their device's date against this one's), their
   speed this week, the change since last week and your own speed this
   week, in your speed unit, and End pairing. Then the switch, Find me a
   rival, which reads and writes PUT /rival. With the switch on and no
   rival, one line says why and when I look again (social/rival.js,
   waitingText). An account service from before release 60: the switch
   is not shown, and the page says rivals are not ready. Nothing here
   sends the rival anything. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { setCodename } from "../social/rank-tag.js";
import { todayIso } from "../util/format.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { changeText, practicedToday, waitingText, weekText } from "../social/rival.js";
import { rememberRival } from "../social/rival-day.js";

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

  function paint(box) {
    const unit = speedUnit();
    const fmt = (n) => speedText(n, unit);
    const r = box && box.rival;
    now.hidden = !r;
    endGroup.hidden = !r;
    if (r) {
      setCodename($("#rival-handle"), r.handle, r.rankNo);
      $("#rival-today").textContent = practicedToday(r.day, todayIso()) ? "Yes" : "Not yet";
      $("#rival-week").textContent = weekText(r.week, fmt);
      $("#rival-change").textContent = changeText(r.week, r.last, fmt);
      $("#rival-mine").textContent = weekText(box.mine && box.mine.week, fmt);
    }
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
    try {
      const box = await (await loadApi()).endRival();
      rememberRival(uid(), box);
      paint(box);
      say("The pairing ended for both of you. I look again on Monday.");
    } catch (e) {
      say((await loadApi()).rivalErrorText(e));
    }
    endBtn.disabled = false;
  });

  onAccountChange(() => { say(""); read(); });
  bootAccount().then(read);
}

export default { mountRival };
