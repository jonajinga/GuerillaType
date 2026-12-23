/* A wrapped present, drawn, and the way it opens: the lid lifts and goes,
   and the thing rises out of the box. For a person who asks for less
   motion it is simply open. A picture, not an icon: paper and ribbon keep
   their colors in both themes, and the lines are the page's own ink. */
import { reducedMotion } from "../util/motion.js";

const LID = `<path d="M60 38C44 40 32 32 36 22c4-9 20-3 24 16zM60 38c16 2 28-6 24-16-4-9-20-3-24 16z" fill="var(--present-ribbon)"/><rect x="15" y="38" width="90" height="21" rx="4" fill="var(--present-paper)"/><path d="M52 38h16v21H52z" fill="var(--present-ribbon)"/><circle cx="60" cy="38" r="6" fill="var(--present-ribbon)"/>`;
/* `thing` is the drawing of what is inside, for an open one. */
export function presentHtml({ thing = "", open = false } = {}) {
  return `<span class="present"${open ? " data-open" : ""}>${thing ? `<span class="present__thing">${thing}</span>` : ""}<svg class="present__box" viewBox="0 0 120 120" aria-hidden="true"><g stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M22 58h76v46a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5z" fill="var(--present-paper)"/><path d="M52 58h16v51H52z" fill="var(--present-ribbon)"/><g class="present__lid">${LID}</g></g></svg></span>`;
}
/* Open the one inside `host`, now or over 0.9 s. */
export async function openPresent(host) {
  const el = host.querySelector(".present");
  if (!el) return;
  if (reducedMotion() || typeof el.animate !== "function") { el.setAttribute("data-open", ""); return; }
  el.setAttribute("data-opening", "");
  const ease = "cubic-bezier(.2,.8,.3,1)";
  const all = [
    el.querySelector(".present__lid").animate([{ transform: "none", opacity: 1 }, { transform: "translate(10px,-14px) rotate(14deg)", opacity: 1, offset: 0.45 }, { transform: "translate(26px,-20px) rotate(32deg)", opacity: 0 }], { duration: 900, easing: ease, fill: "forwards" }),
    (el.querySelector(".present__thing") || el).animate(el.querySelector(".present__thing") ? [{ transform: "translate(-50%,0) scale(.55)", opacity: 0 }, { transform: "translate(-50%,-20%) scale(.7)", opacity: 1, offset: 0.4 }, { transform: "translate(-50%,-62%) scale(1)", opacity: 1 }] : [], { duration: 900, easing: ease, fill: "forwards" }),
  ];
  await Promise.all(all.map((a) => a.finished)).catch(() => {});
  el.removeAttribute("data-opening");
  el.setAttribute("data-open", "");
  for (const a of all) a.cancel();
}
