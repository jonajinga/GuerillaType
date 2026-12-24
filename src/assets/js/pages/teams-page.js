/* The Teams page, /teams/ (release 65; plans/boards.md, "Release 65,
   teams by bandana color").

   Builds with accounts only (src/teams.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /teams. On no team, Choose a team: the four colors,
   each with its emblem and name, Join (the primary button) and Choose
   for me (65.1 A). On a team, your team, then Change team and Leave
   the team. Either way, This week: every team's score and place,
   highest first, with your own team marked, and last week's leaders.
   Change team opens the same list, with Cancel, while the season's
   change is open. An account service from before release 65: the page
   says teams are not ready, and shows nothing else. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $, $$ } from "../util/dom.js";
import { barHtml } from "../util/figures.js";
import { changeText, lastWeekText, scoreText, seasonDateText, teamName } from "../social/teams.js";

let api = null;
const loadApi = () => (api ||= import("../net/teams-api.js"));

export function mountTeams() {
  const root = $("#account-signed-in");
  const status = $("#teams-status");
  const mineGroup = $("#teams-mine");
  const choose = $("#teams-choose");
  const actions = $("#teams-actions");
  const joinBtn = $("#teams-join");
  const anyBtn = $("#teams-any");
  const cancelBtn = $("#teams-cancel");
  const week = $("#teams-week");
  const table = $("#teams-table");
  const manage = $("#teams-manage");
  const changeBtn = $("#teams-change");
  const leaveBtn = $("#teams-leave");
  if (!root || !choose || !table) return;
  const radios = () => $$('input[name="team"]', choose);
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const uid = () => { const s = getAccount(); return (s && s.user && s.user.id) || null; };

  let box = null;
  let changing = false;

  const chosen = () => { const r = radios().find((x) => x.checked); return r ? r.value : null; };
  function labelJoin() {
    const id = chosen();
    joinBtn.textContent = id ? `${changing ? "Move to" : "Join"} ${teamName(id)}` : changing ? "Move to a team" : "Join a team";
  }

  function paint() {
    const mine = (box && box.mine) || { team: null, changeOpen: true };
    const on = !!mine.team;
    const picking = (!on && mine.changeOpen) || (on && changing);

    mineGroup.hidden = !on || changing;
    if (on) {
      for (const m of $$(".team-mark", mineGroup)) m.hidden = m.dataset.team !== mine.team;
      $("#teams-mine-name").textContent = `${teamName(mine.team)} team`;
      $("#teams-mine-picked").hidden = !mine.picked;
    }

    choose.hidden = !picking;
    actions.hidden = !picking;
    anyBtn.hidden = on;
    cancelBtn.hidden = !on;
    for (const r of radios()) {
      r.disabled = on && r.value === mine.team;
      if (r.disabled) r.checked = false;
    }
    labelJoin();

    manage.hidden = !on || changing;
    $("#teams-change-value").textContent = changeText(mine, box && box.nextSeason);

    /* The week: every team, in the service's order, highest first. */
    const rows = new Map($$("li[data-team]", table).map((li) => [li.dataset.team, li]));
    const top = Math.max(1, ...((box && box.teams) || []).map((t) => t.score || 0)) * 1.04;
    for (const t of (box && box.teams) || []) {
      const li = rows.get(t.id);
      if (!li) continue;
      /* The unit is said once, under the list, and here to a screen reader. */
      const [, n, rest] = /^([\d,]+)( .+)$/.exec(scoreText(t.score)) || [];
      const value = $("[data-score]", li);
      value.textContent = n || scoreText(t.score);
      if (n) value.insertAdjacentHTML("beforeend", `<span class="visually-hidden">${rest}</span>`);
      li.firstElementChild.querySelector(".fig-bar").innerHTML = t.score > 0 ? barHtml(t.score, top) : "";
      $("[data-yours]", li).hidden = t.id !== mine.team;
      table.append(li);
    }
    $("#teams-last").textContent = lastWeekText(box && box.last);
    week.hidden = !box;

    if (!on && !mine.changeOpen) {
      say(`You left your team this season. You can join one again from ${seasonDateText(box.nextSeason)}.`);
    }
    root.setAttribute("aria-busy", "false");
  }

  async function failed(e) {
    const m = await loadApi();
    if (m.notReady(e)) {
      for (const el of [mineGroup, choose, actions, week, manage]) el.hidden = true;
    }
    say(m.teamsErrorText(e));
    root.setAttribute("aria-busy", "false");
  }

  let seq = 0;
  async function read() {
    if (!uid()) return;
    const mine = ++seq;
    try {
      const got = await (await loadApi()).getTeams();
      if (mine !== seq) return;
      box = got;
      changing = false;
      paint();
    } catch (e) {
      if (mine === seq) failed(e);
    }
  }

  /* Join, move or Choose for me, then say what happened. */
  async function send(team) {
    const was = box && box.mine && box.mine.team;
    for (const b of [joinBtn, anyBtn, cancelBtn]) b.disabled = true;
    try {
      box = await (await loadApi()).joinTeam(team);
      changing = false;
      for (const r of radios()) r.checked = false;
      paint();
      const now = box.mine.team;
      say(team === "any" ? `The site chose ${teamName(now)} for you.` : was ? `You moved to ${teamName(now)}.` : `You joined ${teamName(now)}.`);
    } catch (e) {
      say((await loadApi()).teamsErrorText(e));
    }
    for (const b of [joinBtn, anyBtn, cancelBtn]) b.disabled = false;
  }

  choose.addEventListener("change", labelJoin);
  joinBtn.addEventListener("click", () => {
    const id = chosen();
    if (!id) { say("Choose a color first, or press Choose for me."); return; }
    send(id);
  });
  anyBtn.addEventListener("click", () => send("any"));
  cancelBtn.addEventListener("click", () => { changing = false; for (const r of radios()) r.checked = false; say(""); paint(); });
  changeBtn.addEventListener("click", () => {
    const mine = box && box.mine;
    if (!mine || !mine.team) return;
    if (!mine.changeOpen) {
      say(`You have changed team this season. You can change again from ${seasonDateText(box.nextSeason)}.`);
      return;
    }
    changing = true;
    say("");
    paint();
    const first = radios().find((r) => !r.disabled);
    if (first) first.focus();
  });
  leaveBtn.addEventListener("click", async () => {
    leaveBtn.disabled = true;
    try {
      box = await (await loadApi()).leaveTeam();
      changing = false;
      paint();
      if (box.mine.changeOpen) say("You left your team. Your typing this week left its score.");
    } catch (e) {
      say((await loadApi()).teamsErrorText(e));
    }
    leaveBtn.disabled = false;
  });

  onAccountChange(() => { say(""); read(); });
  bootAccount().then(read);
}

export default { mountTeams };
