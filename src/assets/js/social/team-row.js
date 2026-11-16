/* Teams (release 65; plans/boards.md, "Release 65, teams by bandana
   color"): the row on Compete.

   On the Compete page (/menu/compete/, src/menu.njk), signed in, GET
   /teams; then one group of its own after the list, "Your team", with
   one row to the Teams page: your team's name and where it stands this
   week, or "Choose a team" while you are on none. It is not a menu
   link, so Compete's panel is unchanged (it is full), and it never
   shows signed out. An account service from before release 65, or no
   answer: nothing is drawn. Signed out, nothing is asked. Builds with
   accounts only. */

import { standingText, teamName } from "./teams.js";

let api = null;
const loadApi = () => (api ||= import("../net/teams-api.js"));

/* The Compete page's row. `host` is the page's .glist. */
export async function mountTeamRow(host) {
  if (!host) return;
  let box;
  try { box = await (await loadApi()).getTeams(); } catch { return; }
  const old = document.getElementById("compete-team");
  if (old) old.remove();
  if (!box || !box.mine) return;
  const team = box.mine.team;
  const sec = document.createElement("section");
  sec.className = "glist__group";
  sec.id = "compete-team";
  sec.setAttribute("aria-labelledby", "compete-team-h");
  const h = document.createElement("h2");
  h.className = "glist__title";
  h.id = "compete-team-h";
  h.textContent = "Your team";
  const ul = document.createElement("ul");
  ul.className = "glist__rows";
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.className = "glist__row";
  a.href = "/teams/";
  const label = document.createElement("span");
  label.className = "glist__label";
  label.textContent = team ? `${teamName(team)} team` : "Choose a team";
  a.append(label);
  if (team) {
    const value = document.createElement("span");
    value.className = "glist__value";
    value.textContent = standingText(box.teams, team);
    a.append(value);
  }
  const chev = document.querySelector(".glist__chevron");
  if (chev) a.append(chev.cloneNode(true));
  li.append(a);
  ul.append(li);
  sec.append(h, ul);
  /* Before a rival's group, when that came first (social/rival-row.js),
     so the two always stand in the same order. */
  const rival = document.getElementById("compete-rival");
  if (rival && rival.parentNode === host) host.insertBefore(sec, rival); else host.append(sec);
}

/* Booted by src/menu.njk on the Compete page. */
async function boot() {
  const host = document.querySelector('[data-section-page="compete"] .glist');
  if (!host || !document.querySelector('meta[name="gt-api"]')) return;
  if (!document.documentElement.hasAttribute("data-signed-in")) return;
  let account;
  try {
    account = await import("../account.js");
    await account.bootAccount();
  } catch { return; }
  const uidNow = () => { const s = account.getAccount(); return (s && s.user && s.user.id) || null; };
  let who = uidNow();
  account.onAccountChange(() => {
    if (uidNow() === who) return;
    who = uidNow();
    const old = document.getElementById("compete-team");
    if (old) old.remove();
    if (who) mountTeamRow(host);
  });
  if (who) mountTeamRow(host);
}

if (typeof document !== "undefined" && document.querySelector('[data-section-page="compete"]')) boot();
