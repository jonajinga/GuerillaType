/* Writes src/data/myth-pictures.json and copies the pictures into
   src/assets/img/myths/ (release 293; plans/quality-wave.md, item 13c).
   Input: a folder holding the picture records (myth-pictures*.json) and
   a myths/ folder with each picture (<slug>.webp, 800 px wide) and its
   thumbnail (<slug>-160.webp).

     node scripts/make-myth-pictures.mjs <folder>

   A story whose rights could not be confirmed is listed in SKIP and gets
   no picture. The notes kept for the owner's review (how well a picture
   fits its story) are not written to the data. */
import fs from "node:fs";
import path from "node:path";
import { mythRights, mythYear } from "./lib/myth-rights.mjs";
import { smartQuotes } from "../src/assets/js/util/typeset.js";

const SKIP = new Set(["sir-gawains-marriage"]);
const dir = process.argv[2];
if (dir === "--notices") { writeNotices(); process.exit(0); }
if (!dir) { console.error("usage: node scripts/make-myth-pictures.mjs <folder>"); process.exit(1); }

const recs = fs.readdirSync(dir).filter((f) => /^myth-pictures.*\.json$/.test(f)).sort()
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
const out = path.resolve("src/assets/img/myths");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

function size(buf) { // a WebP's width and height, from its header
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") throw new Error("not a WebP");
  const t = buf.toString("ascii", 12, 16);
  if (t === "VP8 ") return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  if (t === "VP8L") { const b = buf.readUInt32LE(21); return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1]; }
  if (t === "VP8X") return [buf.readUIntLE(24, 3) + 1, buf.readUIntLE(27, 3) + 1];
  throw new Error("unknown WebP");
}

/* A record names the parts its picture showed (part_ids) as the myths
   were cut before release 392; each now names its whole myth
   (src/data/myth-moved.json). */
const MOVED = JSON.parse(fs.readFileSync("src/data/myth-moved.json", "utf8")).moved;
const pictures = [], myths = {};
for (const r of recs.filter((x) => !SKIP.has(x.story))) {
  const slug = path.basename(r.file, ".webp");
  const big = fs.readFileSync(path.join(dir, r.file)), small = fs.readFileSync(path.join(dir, r.thumb));
  fs.writeFileSync(path.join(out, `${slug}.webp`), big);
  fs.writeFileSync(path.join(out, `${slug}-160.webp`), small);
  const [w, h] = size(big), [tw, th] = size(small);
  const year = mythYear(r.year, r.basis);
  pictures.push({
    story: r.story, title: smartQuotes(r.title), work: smartQuotes(r.work), artist: smartQuotes(r.artist || "") || null, year: year || null, kind: r.kind,
    src: `/assets/img/myths/${slug}.webp`, w, h, thumb: `/assets/img/myths/${slug}-160.webp`, tw, th,
    alt: smartQuotes(r.alt), rights: mythRights(r.kind, r.basis), source: r.source,
  });
  for (const id of r.part_ids) myths[MOVED[id] ? MOVED[id][0] : id] = pictures.length - 1;
}
fs.writeFileSync("src/data/myth-pictures.json", JSON.stringify({
  note: "Written by scripts/make-myth-pictures.mjs: one picture for each myth, and the myth that shows it. A myth with no picture is not here.",
  pictures, myths,
}) + "\n");
console.log(`${pictures.length} pictures, ${Object.keys(myths).length} myths`);

/* THIRD-PARTY-NOTICES.md: the section "Myth pictures", between its two
   markers, written from the data (node scripts/make-myth-pictures.mjs --notices). */
export function writeNotices() {
  const file = path.resolve("THIRD-PARTY-NOTICES.md");
  const md = fs.readFileSync(file, "utf8");
  const START = "<!-- myth-pictures:start (scripts/make-myth-pictures.mjs --notices) -->", END = "<!-- myth-pictures:end -->";
  const a = md.indexOf(START), b = md.indexOf(END);
  if (a < 0 || b < a) throw new Error("THIRD-PARTY-NOTICES.md has no myth-pictures markers");
  const d = JSON.parse(fs.readFileSync("src/data/myth-pictures.json", "utf8"));
  const lines = d.pictures.map((p) => `- \`${path.basename(p.src, ".webp")}\`: "${p.work}", ${p.artist || "artist unknown"}${p.year ? `, ${p.year}` : ""}, for the myth "${p.title}". From ${p.source}. ${p.rights}`);
  fs.writeFileSync(file, `${md.slice(0, a + START.length)}\n${lines.join("\n")}\n${md.slice(b)}`);
  console.log(`${lines.length} myth pictures listed in THIRD-PARTY-NOTICES.md`);
}
