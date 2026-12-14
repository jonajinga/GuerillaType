#!/usr/bin/env node
/* Makes scanned-sample.pdf: a PDF of three pages that hold only pictures
   of text, the kind of file the text reader (release 513, engine/
   scan-read.js) is for. scripts/check-scan-read.mjs adds it and holds the
   reading to the sentences in scanned-sample.expected.txt.

   Nothing is installed for this. The gate browser draws each made-up
   sentence on a white page at 150 dots to the inch, saves the page as a
   JPEG, and the JPEGs are wrapped in a PDF written here by hand: a
   catalog, a page tree, and for each page a picture that fills it. There
   is no text object in the file, so a PDF reader finds no text layer.

   The sentences are made up for this fixture, in a plain serif face.

   Usage:  GT_CHROMIUM_PATH=... node scripts/fixtures/your-texts/make-scanned-pdf.mjs
           (writes beside this script; a different folder as the first argument)
   Also exported: makeScannedPdf(), for a gate or a timing run that wants
   other pages. */
import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "../../lib/gate-browser.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

export const PAGES = [
  [
    "The lamp on the harbor wall was lit at six, as it was every",
    "evening of the year. A boy carried the ladder, and his aunt",
    "carried the oil. They walked slowly along the quay, past the",
    "net sheds and the smokehouse, and they spoke about nothing",
    "in particular. When the last lamp was lit, the water turned",
    "the color of old brass.",
  ],
  [
    "Rain came in from the west before the lamps were out.",
    "The gulls sat low on the roofs and said nothing at all.",
    "A baker opened her shutters and set a tray of warm rolls",
    "on the sill, and three children stopped to look at them.",
    "Nobody had any coins, so she gave each child a roll and",
    "told them to walk home before the street grew dark.",
  ],
  [
    "By morning the sea was flat and bright. The boats went out",
    "in a line, one behind another, with their engines humming.",
    "On the wall the lamps stood cold and quiet, waiting for",
    "evening. The boy slept late, and his aunt let him sleep.",
    "Some work is best done at the end of the day, she said,",
    "and some is best done by those who are not yet awake.",
  ],
];

/* One page: lines of text on white, as a JPEG's bytes. `px` is the page's
   size in pixels, `font` a CSS font size in pixels. */
export async function drawPages(pages, { width = 1275, height = 1650, font = 24, lead = 1.6, margin = 150, quality = 0.7, face = '"DejaVu Serif", "Liberation Serif", Georgia, serif' } = {}) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const out = await page.evaluate(async ({ pages, width, height, font, lead, margin, quality, face }) => {
      const res = [];
      for (const lines of pages) {
        const c = document.createElement("canvas");
        c.width = width; c.height = height;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = "#111";
        ctx.font = `${font}px ${face}`;
        ctx.textBaseline = "top";
        lines.forEach((l, i) => ctx.fillText(l, margin, margin + i * font * lead));
        const url = c.toDataURL("image/jpeg", quality);
        res.push(url.slice(url.indexOf(",") + 1));
      }
      return res;
    }, { pages, width, height, font, lead, margin, quality, face });
    return out.map((b) => Buffer.from(b, "base64"));
  } finally {
    await browser.close();
  }
}

/* JPEGs wrapped in a PDF: each page is 612 by 792 points (a letter page)
   and its picture fills it. Returns the file's bytes. */
export function wrapPdf(jpegs, { width = 1275, height = 1650 } = {}) {
  const parts = [];
  const offsets = [];
  let len = 0;
  const add = (b) => { const buf = Buffer.isBuffer(b) ? b : Buffer.from(b, "latin1"); parts.push(buf); len += buf.length; };
  const obj = (n, body) => { offsets[n] = len; add(`${n} 0 obj\n`); add(body); add("\nendobj\n"); };
  const n = jpegs.length;
  add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Count ${n} /Kids [${jpegs.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
  jpegs.forEach((jpeg, i) => {
    const page = 3 + i * 3, content = page + 1, image = page + 2;
    obj(page, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${content} 0 R >>`);
    const stream = "q 612 0 0 792 0 0 cm /Im0 Do Q";
    obj(content, `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    offsets[image] = len;
    add(`${image} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    add(jpeg);
    add("\nendstream\nendobj\n");
  });
  const count = 3 + n * 3;
  const xref = len;
  add(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let i = 1; i < count; i++) add(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  add(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return Buffer.concat(parts);
}

export async function makeScannedPdf(pages, opts = {}) {
  return wrapPdf(await drawPages(pages, opts), opts);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] || HERE);
  const pdf = await makeScannedPdf(PAGES);
  writeFileSync(join(dir, "scanned-sample.pdf"), pdf);
  writeFileSync(join(dir, "scanned-sample.expected.txt"), PAGES.map((p) => p.join(" ")).join("\n\n") + "\n");
  console.log(`scanned-sample.pdf ${pdf.length} bytes, ${PAGES.length} pages`);
}
