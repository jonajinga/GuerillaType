/* The log by the fire: the day's line to type (foot/camp.js;
   plans/footer.md). It takes nothing until a person presses it, and it
   counts in no Stats, no goal, and no board. A finished log lights the
   fire or feeds it, and that is all it does. */
import { speedText } from "../util/speed-unit.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
/* A curly mark takes the plain key, as everywhere on the site. */
const plain = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
const HOW = "Type the line. Esc leaves it.";

/* bar: the log. text, by: the line and who wrote it. cue(): what it says
   at rest. onWord, onDone: for the picture. */
export function footLog(bar, { text, by, cue, onWord, onDone }) {
  const say = bar.querySelector(".foot-log__cue"), line = bar.querySelector(".foot-log__line"), want = [...plain(text)], shown = [...text];
  let typed = "", from = 0, done = false, box = null;
  function show(note) {
    const at = [...typed].length, on = bar.hasAttribute("data-on");
    line.innerHTML = on ? shown.map((c, i) => `<i class="${i < at ? ([...typed][i] === want[i] ? "ok" : "no") : i === at ? "at" : ""}">${esc(c)}</i>`).join("") : esc(text);
    say.textContent = note || cue();
    if (done) say.setAttribute("role", "status"); else say.removeAttribute("role");
  }
  function rest() {
    typed = ""; from = 0; done = false;
    bar.removeAttribute("data-on"); bar.setAttribute("role", "button"); bar.tabIndex = 0;
    if (box) { const b = box; box = null; b.remove(); }
    show();
  }
  function start() {
    if (box) return;
    bar.setAttribute("data-on", ""); bar.removeAttribute("role"); bar.removeAttribute("tabindex");
    box = document.createElement("input");
    Object.assign(box, { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: false });
    box.setAttribute("autocorrect", "off");
    box.setAttribute("aria-label", `Type this line: ${text}`);
    box.addEventListener("input", () => {
      if (done) return;
      if (!from) from = performance.now();
      const was = typed.length;
      typed = plain([...box.value].slice(0, want.length).join(""));
      if (typed.length > was && typed.endsWith(" ") && onWord) onWord();
      if ([...typed].length < want.length) { show(HOW); return; }
      const minutes = (performance.now() - from) / 60000, right = want.filter((c, i) => [...typed][i] === c).length;
      done = true; box.readOnly = true;
      if (onDone) onDone();
      show(`${by}. ${speedText(right / 5 / minutes)}, ${Math.floor((100 * right) / want.length)}% right.`);
    });
    /* The page's own keys (search, shortcuts, the test) keep out of it. */
    box.addEventListener("keydown", (e) => { if (e.key === "Tab") return; e.stopPropagation(); if (e.key === "Escape") { rest(); bar.focus(); } });
    box.addEventListener("blur", () => { if (!done) rest(); });
    bar.append(box); show(HOW); box.focus({ preventScroll: true });
  }
  const again = () => { if (done) rest(); start(); };
  bar.addEventListener("click", () => { if (!box || done) again(); });
  bar.addEventListener("keydown", (e) => { if (e.target === bar && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); again(); } });
  rest();
  return { refresh: () => { if (!box) show(); } };
}
