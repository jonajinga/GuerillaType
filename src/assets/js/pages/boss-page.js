/* The Boss page, /group-boss/?group=<id> (release 69; plans/boards.md,
   "Release 69, a shared boss").

   Builds with accounts only (src/groups-boss.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /groups/:id/boss for the group the address names. The
   back link takes the group's name, as drawn. With a boss: its icon and
   name from Boss Battle's list (social/shared-boss.js), the health left
   as a bar and in words, when it falls or comes, Type to hurt the boss
   (the ranked runs) while it stands this week, and your own part this
   week, never anyone else's (69.3 A). Bosses beaten shows once the group
   has beaten one (69.5 A). The group's maker has Start a boss when
   there is none (69.4 A), and Stop the boss when there is one. A group
   that is gone, or none named: the row to Groups. An account service
   from before release 69: the page says shared bosses are not ready,
   and shows nothing else. Every row is built with DOM calls. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { setCount } from "../util/count.js";
import {
  BOSS_LIST, bossById, healthShort, healthText, leftShare, mondayText, perMemberText, stateText, winsText,
} from "../social/shared-boss.js";

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

/* The group the address names, or null. */
export function groupParam(search = location.search) {
  const id = new URLSearchParams(search).get("group");
  return id && /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : null;
}

export function mountBoss() {
  const root = $("#account-signed-in");
  const status = $("#boss-status");
  if (!root) return;
  const el = (id) => document.getElementById(id);
  const now = el("boss-now"), you = el("boss-you"), startBox = el("boss-start"), stopBox = el("boss-stop-group"), groups = el("boss-groups");
  const pick = el("boss-pick"), go = el("boss-go"), stop = el("boss-stop");
  const back = document.querySelector(".page-title__back span");
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const id = groupParam();

  if (pick && !pick.options.length) {
    for (const b of BOSS_LIST) {
      const o = document.createElement("option");
      o.value = b.id;
      o.textContent = b.name;
      pick.append(o);
    }
  }

  function hideAll() {
    for (const n of [now, you, startBox, stopBox, groups]) n.hidden = true;
  }

  let size = 0;
  function paint(v) {
    hideAll();
    size = Number(v.group && v.group.size) || 0;
    if (back && v.group && v.group.name) back.textContent = v.group.name;
    const boss = v.boss;
    const b = boss && bossById(boss.id);
    if (boss && b) {
      el("boss-face").innerHTML = icon(b.icon);
      el("boss-name").textContent = b.name;
      el("boss-bar").style.transform = `scaleX(${boss.active ? leftShare(boss).toFixed(3) : 1})`;
      if (boss.active) setCount(el("boss-health"), healthShort(boss), healthText(boss));
      else el("boss-health").textContent = `Health: ${perMemberText(v.perMember)}.`;
      el("boss-when").textContent = stateText(boss);
      el("boss-type").hidden = !(boss.active && !boss.won);
      now.hidden = false;
      el("boss-mine").textContent = Math.max(0, Number(boss.mine) || 0).toLocaleString("en-US");
    }
    const wins = winsText(v.wins);
    el("boss-wins").textContent = wins;
    el("boss-wins-row").hidden = !wins;
    el("boss-mine-row").hidden = !(b && boss.active);
    el("boss-you-note").hidden = !b;
    you.hidden = !b && !wins;
    if (!b) {
      if (v.group && v.group.mine) {
        el("boss-per").textContent = perMemberText(v.perMember);
        el("boss-starts").textContent = mondayText(v.firstWeek);
        go.disabled = false;
        startBox.hidden = false;
      } else {
        say("No boss yet. The person who made the camp starts one.");
      }
    }
    stopBox.hidden = !(b && v.group && v.group.mine);
    root.setAttribute("aria-busy", "false");
  }

  async function failed(e) {
    const m = await loadApi();
    hideAll();
    if (!m.notReady(e)) groups.hidden = false;
    say(m.bossErrorText(e));
    root.setAttribute("aria-busy", "false");
  }

  let seq = 0;
  async function read() {
    if (!getAccount()) return;
    if (!id) {
      hideAll();
      groups.hidden = false;
      say("Open a camp's boss from Camps.");
      root.setAttribute("aria-busy", "false");
      return;
    }
    const mine = ++seq;
    try {
      const v = await (await loadApi()).getBoss(id);
      if (mine !== seq) return;
      say("");
      paint(v);
    } catch (e) {
      if (mine === seq) failed(e);
    }
  }

  go.addEventListener("click", async () => {
    go.disabled = true;
    const m = await loadApi();
    try {
      const v = await m.startBoss(id, pick.value);
      paint(v);
      say("The boss is set.");
    } catch (e) {
      go.disabled = false;
      say(m.bossErrorText(e));
    }
  });

  /* This week's damage is everyone's, and goes (workers/api,
     social/shared-boss.ts, stop): asked first, with a typed word. */
  stop.addEventListener("click", async () => {
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: "Stop the boss?",
      message: `This week's damage by ${size > 1 ? `the camp's ${size} members` : "everyone in the camp"} is deleted for good. The marks of bosses beaten stay.`,
      confirmLabel: "Stop the boss",
      danger: true,
      typed: "stop",
    });
    if (!ok) return;
    stop.disabled = true;
    const m = await loadApi();
    try {
      const v = await m.stopBoss(id);
      paint(v);
      say("The boss is stopped.");
    } catch (e) {
      say(m.bossErrorText(e));
    }
    stop.disabled = false;
  });

  onAccountChange(() => { say(""); read(); });
  bootAccount().then(read);
}

export default { mountBoss, groupParam };
