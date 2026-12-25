#!/usr/bin/env node
/* check-head-pictures: each head as a picture file for a link's preview
   (lib/og/head-picture.js, scripts/head-pictures.mjs, lib/og/u-meta.js).

     1. A name for every head: 630 of them, each its id and a tag of its
        own drawing, the same every time and unlike any other.
     2. The card is one drawing of 1200 by 630 with no words and nothing
        from elsewhere, and it draws to a PNG of that size.
     3. A public profile's preview names the person's head only where the
        build says the heads are on the data host and the picture is a
        drawing; in every other case it is the site's card, as before.
     4. The build says so by one constant in the repository
        (lib/data-origin.js, HEAD_PICTURES_ON), and only where it names a
        data host; the page's Function reads it from the page.
     5. The files are no part of the repository or of the built site; where
        they have been drawn here, there is one for every name.

     npm run head-pictures       (Node alone) */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { HEADS_DIR, HEAD_CARD, headCardSvg, headPictureName, headPictureUrl } from "../lib/og/head-picture.js";
import { headPictureIds, drawHeadPicture } from "./head-pictures.mjs";
import { uMeta, DEFAULT_IMAGE } from "../lib/og/u-meta.js";
import { LIBRARY_ROOT, LIBRARY_DIR, HEAD_PICTURES_ON, DATA_HOST } from "../lib/data-origin.js";

const ROOT = resolve(".");
let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { if (ok) { pass++; console.log(`  PASS  ${what}`); } else { fail++; console.log(`  FAIL  ${what}${more ? "  " + more : ""}`); } };
const read = (p) => readFileSync(join(ROOT, p), "utf8");

console.log("check-head-pictures: each head as a picture for a link's preview\n");
console.log("1. A name for every head");
const ids = headPictureIds(), names = ids.map(headPictureName);
{
  chk(ids.length === 630 && new Set(ids).size === 630, "every head the site can draw, and the gorilla's whole mark: 630", String(ids.length));
  chk(names.every((n, i) => new RegExp(`^${ids[i].replace(/:/g, "-")}-[0-9a-f]{10}\\.png$`).test(n)) && new Set(names).size === names.length, "each name is the picture's id and a tag of ten letters and digits, and no two are alike");
  chk(ids.slice(0, 40).every((id, i) => headPictureName(id) === names[i]), "the same name every time, whatever was drawn before");
  chk(new Set(names.map((n) => n.slice(-14, -4))).size === names.length, "the tag is the drawing's own: no two heads share one");
  chk(["", "bg:twilight", "bg:cover:moby-dick", "m:head:nope:teal", "owner", null, 7].every((x) => headPictureName(x) === "" && headCardSvg(x) === null && headPictureUrl(x, "https://data.example") === ""), "what is not a drawing has no card and no name");
  chk(HEADS_DIR.startsWith(`${LIBRARY_DIR}/`) && headPictureUrl(ids[0], "https://data.example/") === `https://data.example/${HEADS_DIR}/${names[0]}` && headPictureUrl(ids[0]) === `/${HEADS_DIR}/${names[0]}`, "its address is in the picture library's folder, on the data host or on this site");
}

console.log("\n2. The card");
{
  const svgs = [ids[0], "m:head:grin:teal:chimpanzee", "m:whole:proud:gold", "m:head:sleepy:own:orangutan-pads"].map(headCardSvg);
  chk(svgs.every((s) => s.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HEAD_CARD.width} ${HEAD_CARD.height}"`) && s.endsWith("</svg>") && !/<text|<script|\son\w+=|href="(?!#)|var\(--|<image|font-/i.test(s)), "one drawing of 1200 by 630: no words, no color left to a page, and nothing from elsewhere");
  let ok = true, sizes = "";
  for (const id of ["m:head:grin:teal:chimpanzee", "m:whole:proud:gold", "m:head:calm:pink:orangutan"]) {
    const png = await drawHeadPicture(id), w = png.readUInt32BE(16), h = png.readUInt32BE(20);
    sizes += ` ${w}x${h}/${Math.round(png.length / 1024)}K`;
    ok = ok && png.subarray(1, 4).toString() === "PNG" && w === HEAD_CARD.width && h === HEAD_CARD.height && png.length > 8000 && png.length < 200000;
  }
  chk(ok, "it draws to a PNG of that size, small enough for a preview", sizes.trim());
}

console.log("\n3. A public profile's preview");
{
  const d = { handle: "BraveOtter42", pic: "m:head:grin:teal:chimpanzee", summary: { streakDays: 3 } };
  const site = "https://site.example", data = "https://data.example";
  const on = uMeta(d, { origin: site, heads: { origin: data } }), off = uMeta(d, { origin: site });
  chk(on.ok && on.image === `${data}/${HEADS_DIR}/${headPictureName(d.pic)}` && off.image === site + DEFAULT_IMAGE, "the person's head where the build says the heads are there, and the site's card where it does not");
  chk(uMeta(d, { origin: site, heads: { origin: "" } }).image === `${site}/${HEADS_DIR}/${headPictureName(d.pic)}`, "with no data host, the head's address is on the site itself");
  const same = { ...on, image: off.image };
  chk(JSON.stringify(same) === JSON.stringify(off), "nothing else of the preview changes: its title, its words, and its address are as they were");
  const others = [{ ...d, pic: null }, { ...d, pic: "" }, { ...d, pic: "bg:cover:moby-dick" }, { ...d, pic: "m:head:nope:teal" }, { ...d, pic: "owner" }];
  chk(others.every((x) => uMeta(x, { origin: site, heads: { origin: data } }).image === site + DEFAULT_IMAGE), "No picture, a background, a cover, or an unknown picture keeps the site's card");
  chk(uMeta(null, { origin: site, handle: "Nobody123", heads: { origin: data } }).image === site + DEFAULT_IMAGE && uMeta(null, { origin: site, handle: "BraveOtter42", unknown: true, heads: { origin: data } }).image === site + DEFAULT_IMAGE, "a profile that is missing, or could not be asked for, keeps the site's card");
  chk(uMeta(d, { origin: site, heads: {} }).image === site + DEFAULT_IMAGE && uMeta(d, { origin: site, heads: null }).image === site + DEFAULT_IMAGE, "and so does a build that names no origin for the heads");
}

console.log("\n4. The build says so only when it is told");
{
  chk(/heads: HEAD_PICTURES_ON && !!dataOrigin\(\)/.test(read("src/_data/site.js")) && /^export const HEAD_PICTURES_ON = (true|false);$/m.test(read("lib/data-origin.js")), "the site's data says the heads are there by one constant beside the data host's own, and only in a build that names a data host");
  chk(typeof HEAD_PICTURES_ON === "boolean" && !!DATA_HOST, `the constant is ${HEAD_PICTURES_ON ? "on: the heads must be on the data host" : "off: every preview is the site's card"}`);
  chk(/<meta name="gt-data" content="\{\{ site\.data\.origin \}\}" data-v="\{\{ site\.data\.v \}\}"\{% if site\.data\.heads %\} data-heads="1"\{% endif %\}>/.test(read("src/_includes/layouts/base.njk")), "and a page carries it beside the data host's address");
  const fn = read("functions/u/[[handle]].js");
  chk(/function headsOf\(html\)/.test(fn) && /data-heads=\["'\]\?1\["'\]\?/.test(fn) && /heads: headsOf\(html\)/.test(fn), "the page's Function reads it from the page it was built with, and hands it to the preview");
  if (existsSync(join(ROOT, "_site/u/index.html"))) chk(!/data-heads/.test(read("_site/u/index.html")), "the site built here was not told, and its profile page does not say so");
  else console.log("  skip  the site built here has no profile page (accounts are off), so its page is not read");
}

console.log("\n5. The files are outside the repository and the site");
{
  let tracked = "";
  try { tracked = execFileSync("git", ["ls-files", HEADS_DIR, `src/${HEADS_DIR}`, LIBRARY_ROOT], { cwd: ROOT, encoding: "utf8" }).trim(); } catch { tracked = ""; }
  chk(tracked === "", "no head's picture is in the repository", tracked.split("\n").slice(0, 3).join(" "));
  chk(!existsSync(join(ROOT, "_site", HEADS_DIR)), "and none is in the built site");
  const dir = join(ROOT, LIBRARY_ROOT, HEADS_DIR);
  if (existsSync(dir)) {
    const have = new Set(readdirSync(dir)), missing = names.filter((n) => !have.has(n)), old = [...have].filter((f) => !names.includes(f));
    chk(!missing.length, `drawn here: a file for every name (${names.length})${old.length ? `, and ${old.length} of heads since redrawn, which are kept` : ""}`, `${missing.length} missing: run node scripts/head-pictures.mjs`);
  } else console.log("  skip  the heads have not been drawn here (node scripts/head-pictures.mjs draws them)");
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
