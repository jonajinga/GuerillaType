/* The Group league page, /group-league/ (release 67; plans/boards.md,
   "Release 67, group against group").

   Builds with accounts only (src/group-league.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /groups/league. This week: every group in the league,
   highest score first, as "<place>. <name>" and its score, with "Your
   group" under your own (social/group-league.js says each). Then one
   group of rows for each group you made: Enter the group league, on
   from the start (23 November 2026), which reads and writes PUT
   /groups/:id/league, and Get a new name until
   the group first enters (POST /groups/:id/name, 67.4 A). No member and
   no size is ever shown: the account service sends neither. An account
   service from before release 67: the page says the league is not
   ready, and shows nothing else. Every row is built with DOM calls. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { MIN_MEMBERS, madeText, scoreText, weekText } from "../social/group-league.js";

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

export function mountGroupLeague() {
  const root = $("#account-signed-in");
  const status = $("#league-status");
  const week = $("#league-week");
  const weekHead = $("#league-week-h");
  const table = $("#league-table");
  const made = $("#league-made");
  if (!root || !table || !made) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };

  /* A placed group: "1. Calm Elk", "Your group" under your own, and its
     score. Nothing to press. */
  function entry(g) {
    const li = el("li");
    const row = el("div", "glist__row");
    if (g.yours) row.setAttribute("aria-current", "true");
    const label = el("span", "glist__label", `${g.place}. ${g.name}`);
    if (g.yours) label.append(el("span", "glist__sub", "Your camp"));
    row.append(label, el("span", "glist__value", scoreText(g.score)));
    li.append(row);
    return li;
  }

  /* A group you made: the switch, and Get a new name until it first
     enters. */
  function madeGroup(g) {
    const sec = el("section", "glist__group");
    sec.dataset.leagueGroup = g.id;
    const h = el("h2", "glist__title", g.name);
    h.id = `league-g-${g.id}-h`;
    sec.setAttribute("aria-labelledby", h.id);
    const ul = el("ul", "glist__rows");
    const li = el("li");
    const lab = el("label", "glist__row");
    const sw = el("span", "switch");
    const input = el("input");
    input.type = "checkbox";
    input.checked = !!g.on;
    input.dataset.leagueOn = "";
    sw.append(input, el("span", "switch__track"));
    lab.append(el("span", "glist__label", "Enter the camp league"), sw);
    li.append(lab);
    ul.append(li);
    input.addEventListener("change", async () => {
      const want = input.checked;
      /* Off deletes the week's typing counted for its members (workers/
         api, social/group-league.ts, put), so it asks first. */
      if (!want) {
        const { confirmModal } = await import("../util/modal.js");
        const ok = await confirmModal({
          title: `Take ${g.name} out of the camp league?`,
          message: "What everyone in the camp typed for the league this week is deleted for good, except for a member who is also in another camp in the league. You can enter the camp again, and it starts from nothing.",
          confirmLabel: "Leave the league",
          danger: true,
          typed: "leave",
        });
        if (!ok) { input.checked = true; return; }
      }
      input.disabled = true;
      const m = await loadApi();
      try {
        paint(await m.setLeague(g.id, want));
        say(want ? `${g.name} is in the camp league.` : `${g.name} has left the camp league.`);
      } catch (e) {
        input.checked = !want;
        input.disabled = false;
        say(m.leagueErrorText(e));
      }
    });
    if (!g.named) {
      const nameLi = el("li");
      const b = el("button", "glist__row");
      b.type = "button";
      b.dataset.leagueName = "";
      b.append(el("span", "glist__label", "Get a new name"));
      b.addEventListener("click", async () => {
        b.disabled = true;
        const m = await loadApi();
        try {
          const box = await m.renameGroup(g.id);
          paint(box);
          const now = (box.made || []).find((x) => x.id === g.id);
          if (now) say(`The camp is now ${now.name}.`);
        } catch (e) {
          b.disabled = false;
          say(m.leagueErrorText(e));
        }
      });
      nameLi.append(b);
      ul.append(nameLi);
    }
    const where = madeText(g);
    const note = el("p", "glist__footnote",
      `${where ? where + " " : ""}On, as every camp starts: it is placed each week by its score. Off: the camp is not placed, and no one outside it sees it. A camp needs at least ${MIN_MEMBERS} members to enter, and its size is never shown.${g.named ? " Its name stays now that it has entered." : ""}`);
    sec.append(h, ul, note);
    return sec;
  }

  function paint(box) {
    weekHead.textContent = weekText(box && box.week);
    const groups = (box && box.groups) || [];
    if (groups.length) table.replaceChildren(...groups.map(entry));
    else {
      const li = el("li");
      const row = el("div", "glist__row");
      row.append(el("span", "glist__label", "No camp is in the league yet this week."));
      li.append(row);
      table.replaceChildren(li);
    }
    week.hidden = false;
    made.replaceChildren(...((box && box.made) || []).map(madeGroup));
    root.setAttribute("aria-busy", "false");
  }

  async function failed(e) {
    const m = await loadApi();
    if (m.notReady(e)) {
      week.hidden = true;
      made.replaceChildren();
    }
    say(m.leagueErrorText(e));
    root.setAttribute("aria-busy", "false");
  }

  let seq = 0;
  async function read() {
    if (!getAccount()) return;
    const mine = ++seq;
    try {
      const box = await (await loadApi()).getLeague();
      if (mine === seq) paint(box);
    } catch (e) {
      if (mine === seq) failed(e);
    }
  }

  onAccountChange(() => { say(""); read(); });
  bootAccount().then(read);
}

export default { mountGroupLeague };
