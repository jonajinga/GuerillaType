/* The others in a golf match, on the stage: on each hole their balls lie
   where they came down, each under its own shape, and beside the player's
   nine boxes stands how each of them does, over the holes the player has
   played too (plans/golf-match.md, section 4). They have played already, so
   nothing here moves of itself. */
import { markOf } from "./golf-card.js";
import { overText } from "./golf-rules.js";
import { htmlEscape as esc } from "../util/dom.js";

/* A long codename wraps between its words. */
export const nameIn = (h) => esc(h).replace(/([a-z])(?=[A-Z0-9])/g, "$1<wbr>");

export function golfOthers(stage, others) {
  const scene = stage.querySelector(".gx-golf__scene"), plate = stage.querySelector(".gx-golf__plate");
  const balls = document.createElement("div"), list = document.createElement("ul");
  balls.className = "gm-balls";
  list.className = "gm-others"; list.setAttribute("aria-hidden", "true");
  plate.append(list);
  return {
    /* Balls that came down in one place lie beside each other, and in the
       cup, where there is no beside, over each other. */
    lay(links, hole) {
      if (!scene.isConnected || hole < 0) return;
      const { h, S } = links.size, at = {};
      scene.append(balls);
      balls.replaceChildren(...others.map((o) => {
        const over = o.holes[hole], spot = links.land(over); if (!spot) return "";
        const key = Math.min(3, over), n = (at[key] = (at[key] || 0) + 1) - 1, e = document.createElement("span"), cup = over === 0;
        e.className = `gm-ball gm-ball--${over > 2 ? "sea" : cup ? "cup" : "land"}`;
        e.style.left = `${(spot[0] + (cup ? 0 : n * 17)) * S}px`; e.style.top = `${h + (spot[1] - 4 - (cup ? n * 17 : 0)) * S}px`;
        e.innerHTML = markOf(o.mark);
        return e;
      }));
    },
    count(card) {
      const n = card.length, mine = card.reduce((s, c) => s + c.over, 0);
      list.innerHTML = [`<li>${markOf(0)}<span>You</span><b>${overText(mine)}</b></li>`,
        ...others.map((o) => `<li>${markOf(o.mark)}<span>${nameIn(o.handle)}</span><b>${overText(o.holes.slice(0, n).reduce((s, x) => s + x, 0))}</b></li>`)].join("");
    },
  };
}
