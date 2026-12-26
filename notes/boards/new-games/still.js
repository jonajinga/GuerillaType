/* A still screen for the boards of plans/new-games.md: a game that has no
   trial yet, shown as it would stand in play. ?g=<name>. A new way to play a
   game we have is shown on a photograph of that game's own stage
   (stages/); a new game is painted (paint-<name>.js). Nothing here plays. */
import { shell, stage, board, plate, dark, hook } from "../../trials/new-games/kit.js";
const g = new URLSearchParams(location.search).get("g") || "pairs";
const HID = (s) => `<span class="hid">${s}</span>`;
const SCREENS = {
  pairs: {
    title: "Punctuation Storm: Pairs", hud: "Calm, 41 s, 3 lamps", photo: "storm", sets: ["marks", "letters"],
    plates: [{ x: 0.24, y: 0.3, text: '({["', hot: true, mark: "4" }, { x: 0.62, y: 0.16, text: "x = [a, {b: (", mark: "3" }, { x: 0.76, y: 0.5, text: "<p>'", mark: "2" }],
    line: `<span class="done">"]</span><span class="cur">}</span>)<span class="note">Type what closes it, innermost first.</span>`,
  },
  shadow: {
    title: "Boss Battle: Your Shadow", hud: "Your Shadow, 3 hearts", photo: "boss",
    plates: [{ x: 0.5, y: 0.2, text: "although", done: 3, hot: true }, { x: 0.5, y: 0.34, text: "guard: youth", size: 0.8 }],
    line: `<span class="done">alt</span><span class="cur">h</span>ough<span class="note">Made of th, ou, and gh, the three pairs you type slowest. It strikes at your speed on them.</span>`,
  },
  week: {
    title: "Ciphers: The Week", hud: "Wednesday, 3 of 7", photo: "ciphers",
    plates: [{ x: 0.5, y: 0.14, text: "Monday: a key is missing. Tuesday: it was last seen at the mill.", size: 0.72 }],
    line: `<span class="done">the mil</span><span class="cur">l</span>er ${HID("left")} at ${HID("dawn")}<span class="note">A new alphabet each day. Each day's answer points to the next, and Sunday's solves it.</span>`,
  },
  night: {
    title: "All Hands: The Night Run", hud: "Leg 2 of 5, dark", photo: "crew", theme: "dark",
    plates: [{ x: 0.5, y: 0.2, text: "Thistle: fog lamp ••• •••", hot: true }],
    line: `<span class="done">fog lamp d</span><span class="cur">i</span>${HID("m")}<span class="note">The call has gone out. Enter shows it again: the first time on each leg is free.</span>`,
  },
};
const mod = SCREENS[g] ? null : await import(`./paint-${g}.js`);
const S = SCREENS[g] || mod.screen;
const ui = shell({ title: S.title, rule: "" });
ui.start.hidden = true; ui.hud.textContent = S.hud; ui.line.innerHTML = S.line; hook.state = "still";
document.getElementById("snd").textContent = "Sound on";
board(ui.kb, () => {}, { sets: S.sets || ["letters"], enter: !!S.enter });
let img = null;
if (S.photo) { img = new Image(); img.src = `stages/${S.photo}-${innerWidth < 600 ? 390 : 1440}-${S.theme || (dark() ? "dark" : "light")}.jpg`; }
stage(ui.canvas, (c, w, h, t) => {
  if (mod) mod.paint(c, w, h, 0, dark());
  else if (img && img.complete && img.naturalWidth) { const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k; c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih); }
  for (const p of S.plates || []) { const size = Math.round((w < 600 ? 14 : 19) * (p.size || 1)); let text = p.text; c.font = `600 ${size}px ui-monospace, Menlo, monospace`; if (c.measureText(text).width > w * 0.9) { const mid = text.lastIndexOf(" ", Math.ceil(text.length / 2) + 6); plate(c, w * p.x, h * p.y, text.slice(0, mid), { size }); plate(c, w * p.x, h * p.y + size * 2, text.slice(mid + 1), { size }); } else plate(c, w * p.x, h * p.y, text, { done: p.done || 0, hot: p.hot, mark: p.mark || "", size }); }
});
