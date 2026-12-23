/* The site's own heads (art/primates, the mark), one file for each head,
   bandana color and theme, so a board can show people. */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const R = new URL("../../../", import.meta.url), OUT = new URL("./faces/", import.meta.url);
mkdirSync(OUT, { recursive: true });
const heads = { gorilla: "src/assets/img/mark/mark.svg", tess: "art/primates/gorilla-female.svg", tuft: "art/primates/gorilla-female-tuft.svg", chimp: "art/primates/chimpanzee.svg", orang: "art/primates/orangutan-warm.svg", flange: "art/primates/orangutan-flanged-warm.svg", mandrill: "art/primates/mandrill.svg" };
export const CLOTH = { red: "#C8402F", orange: "#C96A1E", gold: "#B8890F", green: "#3F8A4F", teal: "#1F8A86", blue: "#2F6FC4", purple: "#7A55B8", pink: "#C2497F" };
if (process.argv[1].endsWith("faces.mjs")) for (const [h, file] of Object.entries(heads)) {
  let s = readFileSync(new URL(file, R), "utf8").replace(/<!--[\s\S]*?-->/g, "").replace(/<title>[\s\S]*?<\/title>/, "").replace(/>\s+</g, "><");
  if (h === "gorilla") s = s.replace('viewBox="0 0 512 512"', 'viewBox="250 70 176 176"').replace(/<g id="head">/, '<circle cx="338" cy="158" r="88" style="fill:var(--paper-c)"/><g id="head">');
  for (const [c, hex] of Object.entries(CLOTH)) for (const t of ["light", "dark"]) {
    const v = t === "light" ? "--ink:#111;--paper:#fff" : "--ink:#EDEDED;--paper:#111;--pupil:#111;--glint:#EDEDED";
    const one = s.replace("<svg ", `<svg style="${v};--bandana:${hex}" `);
    writeFileSync(new URL(`${h}-${c}-${t}.svg`, OUT), one);
    /* The same head with no disc behind it, for a drawn scene. */
    writeFileSync(new URL(`${h}-${c}-cut-${t}.svg`, OUT), one.replace(/<circle (class="disc" )?cx="338" cy="158" r="88"[^>]*\/>(?=<g)/, ""));
  }
}
/* The mark for the header, in both themes. */
if (process.argv[1].endsWith("faces.mjs")) for (const [t, v] of [["light", "--ink:#111;--paper:#fff"], ["dark", "--ink:#EDEDED;--paper:#111;--pupil:#111;--glint:#EDEDED"]])
  writeFileSync(new URL(`./mark-${t}.svg`, import.meta.url), readFileSync(new URL(heads.gorilla, R), "utf8").replace(/<!--[\s\S]*?-->/g, "").replace("<svg ", `<svg style="${v}" `));
