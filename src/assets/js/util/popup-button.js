/* A pop-up button (plans/apple-sitewide.md; notes/working-method.md,
   "Designs and the Apple rules"): a name and a chevron that opens a list
   of choices, one chosen. It is for more than three choices, where a
   segmented control would not fit; up to three are a segmented control.
   It opens as a More menu does (util/menu-button.js): beside the button
   on a computer, from the bottom on a phone, Escape closes it, and the
   arrow keys move between the rows.

     const pop = popupButton({
       label: "Any test", name: "Test",
       options: [{ value: "", label: "Any test" }, { value: "25", label: "25 words" }],
       value: "", onChange: (value) => { ... },
     });
     parent.append(pop.el);
     pop.setOptions(list); pop.set(value);

   The button always shows the chosen option's name, on one line. */

import { menuButton } from "./menu-button.js";
import { icon } from "./icons.js";

let uid = 0;

export function popupButton({ name, options = [], value = "", onChange }) {
  const id = `pop-${++uid}`;
  const wrap = document.createElement("div");
  wrap.className = "pop-anchor";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn pop-btn";
  btn.id = id;
  btn.setAttribute("aria-haspopup", "menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", `${id}-menu`);
  const text = document.createElement("span");
  text.className = "pop-btn__text";
  btn.append(text);
  const chev = document.createElement("span");
  chev.className = "pop-btn__chev";
  chev.innerHTML = icon("chevron-down");
  btn.append(chev);
  const menu = document.createElement("div");
  menu.className = "more-menu pop-menu";
  menu.id = `${id}-menu`;
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", name || "Choose");
  menu.hidden = true;
  wrap.append(btn, menu);

  let opts = [];
  let current = value;
  const menuCtl = menuButton(btn, menu);

  function paint() {
    const o = opts.find((x) => x.value === current) || opts[0];
    text.textContent = o ? o.label : "";
    if (name) btn.setAttribute("aria-label", `${name}: ${o ? o.label : ""}`);
    for (const row of menu.children) row.setAttribute("aria-checked", String(row.dataset.value === (o ? o.value : current)));
  }
  function setOptions(list) {
    opts = list.slice();
    menu.textContent = "";
    for (const o of opts) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "more-menu__item";
      row.setAttribute("role", "menuitemradio");
      row.dataset.value = o.value;
      const label = document.createElement("span");
      label.className = "more-menu__label";
      label.textContent = o.label;
      const check = document.createElement("span");
      check.className = "more-menu__check";
      check.innerHTML = icon("check");
      row.append(label, check);
      row.addEventListener("click", () => {
        if (current === o.value) return;
        current = o.value;
        paint();
        if (onChange) onChange(current);
      });
      menu.append(row);
    }
    paint();
  }
  setOptions(options);
  return {
    el: wrap,
    button: btn,
    get value() { return current; },
    set(v) { current = v; paint(); },
    setOptions,
    close: () => menuCtl && menuCtl.close({ focus: false }),
  };
}

export default { popupButton };
