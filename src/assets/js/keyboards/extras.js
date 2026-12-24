/* What a build wears round its keyboard: a mat under it, a wrist rest in
   front and a cable at the back (December 2026; plans/keyboards.md,
   "Extras"). The live keyboard draws them in its own picture (viz/
   live-keyboard.js drawStage, for a look with a `stage`), so the workbench, a
   public page, the keyboard under the typing text and a saved picture show the
   same things. This file says which ones a build wears and gives them their
   colors, from the art's tokens, loaded the first time a build wears one. */

/* The `stage` of a look: what lies round the keyboard. */
export const stageFor = (values) => ({ mat: !!(values && values.mat), rest: !!(values && values.rest), cable: !!(values && values.cable) });

let art = null;
const loadArt = () => (art ||= Promise.all([import("../quarters/art/art-tokens.js"), import("./art/kit.js")]).catch(() => { art = null; return null; }));
let run = 0;
/* Put their colors on the keyboard's box. */
export async function colorExtras(host, values) {
  const v = values || {}, mine = ++run, names = ["--kb-mat", "--kb-rest", "--kb-cable"];
  if (!host) return;
  if (!v.mat && !v.rest && !v.cable) { for (const n of names) host.style.removeProperty(n); return; }
  const got = await loadArt();
  if (!got || mine !== run) return;
  const [tok, kit] = got;
  const set = (n, c) => { if (c) host.style.setProperty(n, c); else host.style.removeProperty(n); };
  set("--kb-mat", v.mat && kit.MATS[v.mat] && kit.MATS[v.mat].color);
  set("--kb-rest", v.rest && tok.RESTS[v.rest] && tok.RESTS[v.rest].color);
  set("--kb-cable", v.cable && tok.CABLES[v.cable]);
}
