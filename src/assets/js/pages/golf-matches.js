/* Make a match, on Typing Golf's start screen, and the person's own matches
   under it (GET /golf; workers/api/src/play/golf.ts). */
import { signedInHandle } from "../social/add-friend.js";
import { leftShort } from "../lb/reset-text.js";
import { joinLine } from "../social/people-row.js";
import { pageOf } from "../games/golf-match.js";

export async function wireMatches() {
  const make = document.getElementById("gx-match"), say = document.getElementById("gx-match-say"), box = document.getElementById("gx-matches");
  if (!make) return;
  make.addEventListener("click", async () => {
    if (make.disabled) return;
    make.disabled = true;
    const m = await import("../games/golf-end.js").catch(() => null);
    if (!m || !(await m.makeAndGo((t) => { say.textContent = t; }))) make.disabled = false;
  });
  make.dataset.wired = "";
  if (!signedInHandle()) return;
  const { matches } = await (await import("../net/golf-api.js")).myMatches();
  if (!Array.isArray(matches) || !matches.length) return;
  box.querySelector("ul").replaceChildren(...matches.map((m) => {
    const li = document.createElement("li"), a = document.createElement("a"), label = document.createElement("span"), sub = document.createElement("span");
    a.className = "glist__row"; a.href = pageOf(m.code);
    label.className = "glist__label"; label.textContent = m.others.length ? m.others.join(", ") : "Nobody yet";
    sub.className = "glist__sub"; sub.textContent = m.open ? joinLine(m.done ? "" : "Your turn", `Ends in ${leftShort(Date.parse(m.endsAt) - Date.now())}`) : "It has closed.";
    label.append(sub); a.append(label); li.append(a);
    return li;
  }));
  box.hidden = false;
}
