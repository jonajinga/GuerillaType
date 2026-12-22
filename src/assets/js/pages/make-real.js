/* "Make it real" on the workbench (keyboards/make.js, phone-model.js,
   picture.js; plans/keyboards-free.md, release 10): the keyboard on paper at its
   true size, as files a maker can use, and as a model a phone can stand on a
   desk. keyboard-page.js loads this when the sheet is opened. Every file is made
   in this browser, and none is sent anywhere.

   env: { $, say, name(), places(), solid(), picture(), take(places, name) } */
import { toKeys, fromKeys, plateSvg, paperPages, caseStl, capStl } from "../keyboards/make.js";
import { saveFile, fileName, pictureSvg, stickerBlob } from "../keyboards/picture.js";
import { atFullSize } from "../viz/live-keyboard.js";

export const FILE_MAX = 200000;
const as = (name, end) => fileName(name).replace(/\.png$/, end);

/* The sheets, in a page of their own that is only ever printed. */
export const paperHtml = (places, name) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>${name.replace(/[&<>]/g, "")}</title><style>@page{size:landscape;margin:10mm}html,body{margin:0;background:#fff}svg{display:block;break-after:page;break-inside:avoid}svg:last-child{break-after:auto}</style>${paperPages(places).join("")}</html>`;
function print(html) {
  const old = document.getElementById("wb-paper"); if (old) old.remove();
  const f = document.createElement("iframe"); f.id = "wb-paper"; f.title = "The keyboard on paper"; f.setAttribute("aria-hidden", "true"); f.tabIndex = -1; f.className = "wb-paper"; f.srcdoc = html;
  return new Promise((ok, no) => { f.addEventListener("load", () => { try { f.contentWindow.focus(); f.contentWindow.print(); ok(); } catch (e) { no(e); } }, { once: true }); document.body.append(f); });
}

export function mountReal(env) {
  const { $, say } = env, note = $("wb-real-note"), told = (t, bad) => { note.textContent = t; note.classList.toggle("is-bad", !!bad); say(t, !!bad); };
  const job = (id, work, done, sorry) => $(id).addEventListener("click", async () => { const b = $(id); b.setAttribute("aria-busy", "true"); try { await work(); if (done) told(done); } catch (e) { console.warn("[make]", e); told(sorry || "This browser could not make that file.", true); } finally { b.removeAttribute("aria-busy"); } });
  const text = (t, type, end) => saveFile(new Blob([t], { type }), as(env.name(), end));
  job("wb-real-paper", () => print(paperHtml(env.places(), env.name())), "Print at 100 percent, then check the line with a ruler.", "This browser could not print it.");
  job("wb-real-keys", () => text(toKeys(env.places(), env.name()), "application/json", "-keys.json"), "Saved where every key stands.");
  job("wb-real-plate", () => text(plateSvg(env.places()), "image/svg+xml", "-plate.svg"), "Saved the plate, in millimeters.");
  job("wb-real-case", () => saveFile(new Blob([caseStl(env.places())], { type: "model/stl" }), as(env.name(), "-case.stl")), "Saved the case, in millimeters.");
  job("wb-real-cap", () => saveFile(new Blob([capStl(Number($("wb-real-wide").value) || 1)], { type: "model/stl" }), `guerillatype-keycap-${$("wb-real-wide").value}.stl`), "Saved the keycap. Print one and try it before you print the rest.");
  job("wb-real-sticker", async () => { const { host, svg } = env.picture(); saveFile(await stickerBlob(atFullSize(() => pictureSvg(host, svg, { bare: true, pad: 0 }))), as(env.name(), "-sticker.png")); }, "Saved a sticker, 10 inches wide at 300 dots to the inch.");

  /* A phone that can stand a model on a table opens it there. Anything else saves the file. */
  const here = document.createElement("a").relList?.supports?.("ar") === true;
  $("wb-real-model-name").textContent = here ? "See it on your desk" : "Save a 3D model";
  job("wb-real-model", async () => {
    const m = await import("../keyboards/phone-model.js"), b = env.solid();
    if (!here) { saveFile(await m.glb(b), as(env.name(), ".glb")); return; }
    const url = URL.createObjectURL(await m.usdz(b)), a = document.createElement("a"); a.rel = "ar"; a.href = `${url}#allowsContentScaling=0`; a.append(document.createElement("img")); a.hidden = true; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }, here ? "Point your phone at your desk." : "Saved the model, at its true size.");

  $("wb-real-open").addEventListener("click", () => $("wb-real-file").click());
  $("wb-real-file").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    const places = f.size <= FILE_MAX ? fromKeys(await f.text().catch(() => "")) : null;
    if (!places) { told("That file does not hold key positions. Choose a JSON file that a keyboard layout editor saved.", true); return; }
    const bad = env.take(places); if (bad) { told(bad, true); return; }
    told(`Your board has ${places.length} keys, set as the file has them.`);
  });
}
