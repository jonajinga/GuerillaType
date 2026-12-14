/* The pop-ups on Your texts' line of controls (plans/your-texts.md,
   release 7): the order, and the folder. Each is a pop-up button, a name
   and a chevron, that opens a menu as the site's other pop-ups do
   (util/popup-button.js, util/menu-button.js): arrows move, Enter
   chooses, Escape closes and focus comes back to the button.

   They differ from util/popup-button.js in what a menu may hold: more
   than one group, each with its own label (on a phone the folder moves
   into the order's menu as a second group), and rows that do something
   rather than choose (Rename folder, Delete folder). A group's choices
   are menuitemradio rows with the chosen one checked; a row that does
   something is a plain menuitem. */

import { menuButton } from "../util/menu-button.js";
import { icon } from "../util/icons.js";

let uid = 0;

/* groups: [{ label, choices: [{ value, label, count }], value,
   onChoose(value), actions: [{ label, onPress }] }]. `label` is drawn
   only when `showLabels` is true (more than one group). */
export function textsPopup({ name, className = "" }) {
  const id = `tpop-${++uid}`;
  const wrap = document.createElement("div");
  wrap.className = `texts-pop ${className}`.trim();
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn texts-pop__btn";
  btn.id = id;
  btn.setAttribute("aria-haspopup", "menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", `${id}-menu`);
  const text = document.createElement("span");
  text.className = "texts-pop__text";
  const chev = document.createElement("span");
  chev.className = "texts-pop__chev";
  chev.innerHTML = icon("chevron-down");
  btn.append(text, chev);
  const menu = document.createElement("div");
  menu.className = "more-menu texts-pop__menu";
  menu.id = `${id}-menu`;
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", name);
  menu.hidden = true;
  wrap.append(btn, menu);
  const ctl = menuButton(btn, menu);

  const row = (kind, label, extra = "") => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "more-menu__item";
    b.setAttribute("role", kind);
    const l = document.createElement("span");
    l.className = "more-menu__label";
    l.textContent = label;
    b.append(l);
    if (extra) { const c = document.createElement("span"); c.className = "texts-pop__count"; c.textContent = extra; b.append(" ", c); }
    return b;
  };

  /* Draw the menu: `groups`, and the words on the button. */
  function paint({ buttonText, buttonLabel, groups }) {
    text.textContent = buttonText;
    btn.setAttribute("aria-label", buttonLabel || `${name}: ${buttonText}`);
    menu.textContent = "";
    const labelled = groups.filter((g) => g.label).length > 0;
    groups.forEach((g, gi) => {
      const box = document.createElement("div");
      box.className = "texts-pop__group";
      box.dataset.group = g.id || "";
      box.setAttribute("role", "group");
      if (labelled && g.label) {
        const head = document.createElement("div");
        head.className = "texts-pop__label";
        head.id = `${id}-g${gi}`;
        head.textContent = g.label;
        box.setAttribute("aria-labelledby", head.id);
        box.append(head);
      } else if (g.label || name) {
        box.setAttribute("aria-label", g.label || name);
      }
      for (const c of g.choices || []) {
        const r = row("menuitemradio", c.label, c.count != null ? String(c.count) : "");
        r.dataset.value = c.value;
        r.setAttribute("aria-checked", String(c.value === g.value));
        const check = document.createElement("span");
        check.className = "more-menu__check";
        check.innerHTML = icon("check");
        r.append(check);
        r.addEventListener("click", () => { if (c.value !== g.value && g.onChoose) g.onChoose(c.value); });
        box.append(r);
      }
      for (const a of g.actions || []) {
        const r = row("menuitem", a.label);
        r.dataset.action = a.id || "";
        r.addEventListener("click", () => a.onPress());
        box.append(r);
      }
      menu.append(box);
    });
  }
  return { el: wrap, button: btn, paint, close: () => ctl && ctl.close({ focus: false }) };
}
