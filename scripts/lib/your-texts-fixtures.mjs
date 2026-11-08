/* Files for the your-texts import gates, built from the plain-text
   fixtures in scripts/fixtures/your-texts/ at the time a gate runs.

   Binary formats are built here rather than committed: an EPUB, a DOCX
   and a PDF are each a few kilobytes of zip or PDF wrapping round a
   text that is already in the repository, and a reviewer can read this
   file where they could not read the bytes. Nothing here needs a
   library: a zip with stored entries is a page of code, and the PDF is
   printed by the gate's own Chromium.

   Used by scripts/check-your-texts-import.mjs. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const FIXTURES = join(ROOT, "scripts", "fixtures", "your-texts");
export const fixture = (name) => readFileSync(join(FIXTURES, name), "utf8");

/* ── a zip of stored entries ───────────────────────────────────────── */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
export function zipStore(entries) {
  const chunks = [], central = [];
  let offset = 0;
  for (const [name, content] of entries) {
    const nameBuf = Buffer.from(name, "utf8");
    const data = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    chunks.push(local, nameBuf, data);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(data.length, 20); cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, nameBuf);
    offset += local.length + nameBuf.length + data.length;
  }
  const cenBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cenBuf.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([Buffer.concat(chunks), cenBuf, end]);
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* The story the EPUB, DOCX, HTML and RTF fixtures all carry: three
   chapters of book-chapters.txt, without its contents list. */
export function story() {
  const lines = fixture("book-chapters.txt").split("\n");
  const chapters = [];
  for (const l of lines.slice(lines.indexOf("CHAPTER III. The Road Home") + 1)) {
    if (/^CHAPTER [IVX]+\. /.test(l)) chapters.push({ title: l, paras: [] });
    else if (l.trim() && chapters.length) chapters[chapters.length - 1].paras.push(l.trim());
  }
  return { title: "The Salt Road", author: "A. Fixture", chapters };
}

/* An EPUB 3 with a cover page, a navigation document, three chapters
   that each open with an <h1>, curly quotes as entities, and a word cut
   in two by an inline tag. */
export function buildEpub(s = story()) {
  const item = (c) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>${esc(c.title)}</title><style>p{text-indent:1em}</style></head>
<body><section><h1>${esc(c.title)}</h1>
${c.paras.map((p) => `<p>${esc(p).replace(/ village /, " vil<span class=\"x\">lage</span> ").replace(/\bAna\b/, "&#8220;Ana&#8221;")}</p>`).join("\n")}
</section></body></html>`;
  const files = [
    ["mimetype", "application/epub+zip"],
    ["META-INF/container.xml", `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`],
    ["OEBPS/cover.xhtml", `<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Cover</title></head><body><p>${esc(s.title)}</p></body></html>`],
    ["OEBPS/nav.xhtml", `<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><ol>${s.chapters.map((c, i) => `<li><a href="ch${i + 1}.xhtml">${esc(c.title)}</a></li>`).join("")}</ol></nav></body></html>`],
    ...s.chapters.map((c, i) => [`OEBPS/ch${i + 1}.xhtml`, item(c)]),
    ["OEBPS/content.opf", `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(s.title)}</dc:title><dc:creator>${esc(s.author)}</dc:creator><dc:identifier id="id">urn:uuid:salt-road</dc:identifier></metadata>
<manifest>
<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
${s.chapters.map((c, i) => `<item id="ch${i + 1}" href="ch${i + 1}.xhtml" media-type="application/xhtml+xml"/>`).join("\n")}
</manifest>
<spine><itemref idref="cover"/><itemref idref="nav"/>${s.chapters.map((c, i) => `<itemref idref="ch${i + 1}"/>`).join("")}</spine>
</package>`],
  ];
  return zipStore(files);
}

/* A DOCX as Word writes one: a title in the Title style, each chapter
   heading in Heading1, paragraphs split into several runs (Word breaks
   a run at every change of formatting, and at spell-check marks), a
   tab, a soft hyphen, a no-break hyphen and a line break inside a
   paragraph. */
export function buildDocx(s = story()) {
  const run = (t, rpr = "") => `<w:r>${rpr}<w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
  const para = (text, style) => {
    // Split the paragraph into runs mid-word, the way Word does.
    const cut = Math.max(1, Math.floor(text.length / 3));
    const runs = [run(text.slice(0, cut)), run(text.slice(cut, cut * 2), "<w:rPr><w:i/></w:rPr>"), run(text.slice(cut * 2))].join("");
    return `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}${runs}</w:p>`;
  };
  const body = [
    para(s.title, "Title"),
    ...s.chapters.flatMap((c) => [para(c.title, "Heading1"), ...c.paras.map((p) => para(p))]),
    `<w:p><w:r><w:t>Notes</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>one</w:t></w:r><w:r><w:softHyphen/></w:r><w:r><w:t>two, a well</w:t></w:r><w:r><w:noBreakHyphen/></w:r><w:r><w:t>kept road</w:t></w:r><w:r><w:br/></w:r><w:r><w:t>and the end.</w:t></w:r></w:p>`,
  ].join("");
  return zipStore([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ["docProps/core.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(s.title)}</dc:title><dc:creator>${esc(s.author)}</dc:creator></cp:coreProperties>`],
    ["word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr/></w:body></w:document>`],
  ]);
}

/* An OpenDocument text as LibreOffice writes one: headings with an
   outline level, a run of spaces as <text:s/>, and a footnote that is
   not part of the running text. */
export function buildOdt(s = story()) {
  const P = (t) => `<text:p text:style-name="P1">${esc(t).replace(/  /g, " <text:s/>")}</text:p>`;
  const body = [
    `<text:p text:style-name="Title">${esc(s.title)}</text:p>`,
    ...s.chapters.flatMap((c) => [`<text:h text:outline-level="1">${esc(c.title)}</text:h>`, ...c.paras.map(P)]),
    `<text:p>A last line<text:note text:note-class="footnote"><text:note-body><text:p>Not this.</text:p></text:note-body></text:note> and the end.</text:p>`,
  ].join("");
  return zipStore([
    ["mimetype", "application/vnd.oasis.opendocument.text"],
    ["META-INF/manifest.xml", `<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>`],
    ["meta.xml", `<?xml version="1.0" encoding="UTF-8"?><office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><office:meta><dc:title>${esc(s.title)}</dc:title></office:meta></office:document-meta>`],
    ["content.xml", `<?xml version="1.0" encoding="UTF-8"?><office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"><office:body><office:text>${body}</office:text></office:body></office:document-content>`],
  ]);
}

/* A saved web page: a <title>, navigation and a footer around the
   article, headings, entities, a list and a script. */
export function buildHtml(s = story()) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(s.title)} &ndash; A Site</title><script>var x = "<p>not text</p>";</script><style>p{margin:0}</style></head>
<body><nav><a href="/">Home</a> <a href="/about">About</a></nav>
<main><article><h1>${esc(s.title)}</h1>
${s.chapters.map((c) => `<h2>${esc(c.title)}</h2>\n${c.paras.map((p) => `<p>${esc(p).replace(/Ana/, "Ana&rsquo;s friend&nbsp;and Ana")}</p>`).join("\n")}`).join("\n")}
<ul><li>First thing</li><li>Second thing</li></ul>
</article></main><footer>&copy; 2026 A Site. All rights reserved.</footer></body></html>`;
}

/* An RTF as WordPad and TextEdit write one: a font table, \par between
   paragraphs, escaped curly quotes, a unicode escape and a group that
   carries no text. */
export function buildRtf(s = story()) {
  const enc = (t) => t.replace(/\\/g, "\\\\").replace(/[{}]/g, (m) => "\\" + m)
    .replace(/[\u0080-\uffff]/g, (ch) => `\\u${ch.charCodeAt(0) > 32767 ? ch.charCodeAt(0) - 65536 : ch.charCodeAt(0)}?`);
  const paras = s.chapters.flatMap((c) => [`{\\b ${enc(c.title)}}`, ...c.paras.map(enc)]);
  return `{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\fnil\\fcharset0 Calibri;}}{\\*\\generator Riched20 10.0;}{\\info{\\title ${enc(s.title)}}}\\viewkind4\\uc1\\pard\\sa200\\sl276\\slmult1\\f0\\fs22\\lang9 ${paras.join("\\par\n")}\\par\n\\ldblquote Done,\\rdblquote  she said.\\par\n}`;
}

/* The same words saved in Windows-1252, the encoding Notepad used for
   years, so the curly quotes are single bytes that are not UTF-8. */
export function buildCp1252(text) {
  const map = { "\u2022": 0x95, "\u00ad": 0xad, "\u2018": 0x91, "\u2019": 0x92, "\u201c": 0x93, "\u201d": 0x94, "\u2013": 0x96, "\u2014": 0x97, "\u2026": 0x85, "\u00e9": 0xe9, "\u00a0": 0xa0 };
  return Buffer.from([...text].map((ch) => (map[ch] != null ? map[ch] : ch.charCodeAt(0) < 128 ? ch.charCodeAt(0) : 0x3f)));
}

/* The same words in UTF-16 with a byte-order mark, as Windows Notepad's
   "Unicode" setting saves them. */
export function buildUtf16(text) {
  return Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, "utf16le")]);
}

/* A whole book of public-domain prose, about `chars` characters long,
   with chapter headings: In Search of Lost Time from the site's own
   library, in the order the library has it. */
export function bigBook(chars = 5 * 1024 * 1024) {
  const b = JSON.parse(readFileSync(join(ROOT, "src", "data", "books", "in-search-of-lost-time.json"), "utf8"));
  const out = [];
  let n = 0;
  for (let ci = 0; ci < b.chapters.length && n < chars; ci++) {
    const c = b.chapters[ci];
    const head = `CHAPTER ${ci + 1}. ${c.title.replace(/[^\x20-\x7e\u2019]/g, "")}`;
    out.push(head); n += head.length + 2;
    for (const p of c.paragraphs) {
      if (n >= chars) break;
      out.push(p.text); n += p.text.length + 2;
    }
  }
  return out.join("\n\n") + "\n";
}

/* HTML to print as a PDF: justified, hyphenated columns with a running
   head and a page number on every page, so the text layer has soft
   hyphens at line ends, furniture at page edges and paragraphs that
   cross pages. Printed with page.pdf(). */
export function pdfHtml(s = story(), { repeat = 8, noise = false } = {}) {
  const paras = [];
  for (let r = 0; r < repeat; r++) for (const c of s.chapters) { paras.push(`<h2>${esc(c.title)}</h2>`); for (const p of c.paras) paras.push(`<p>${esc(noise ? ocrize(p) : p)}</p>`); }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(s.title)}</title><style>
@page { size: A5; margin: 18mm 14mm; }
body { font: 11pt/1.45 Georgia, serif; }
p { text-align: justify; hyphens: auto; -webkit-hyphens: auto; margin: 0 0 .6em; text-indent: 1.2em; }
h2 { font-size: 12pt; margin: 1.2em 0 .6em; }
</style></head><body>${paras.join("\n")}</body></html>`;
}

/* What a scanner's text recognition does to clean prose: a stray mark
   between words, a letter read as a symbol, a guillemet left bare. */
function ocrize(p) {
  return p.replace(/ the /, " the ^ ").replace(/\. /, ". * ").replace(/ and /, " a\u2122d ");
}

/* Running heads and folios do not come out of Chromium's PDF printer,
   so they are drawn into the page with a header and footer template. */
export const PDF_OPTIONS = {
  format: "A5",
  displayHeaderFooter: true,
  headerTemplate: `<div style="font-size:8pt;width:100%;text-align:center;font-family:Georgia,serif">THE SALT ROAD</div>`,
  footerTemplate: `<div style="font-size:8pt;width:100%;text-align:center;font-family:Georgia,serif"><span class="pageNumber"></span></div>`,
  margin: { top: "18mm", bottom: "18mm", left: "14mm", right: "14mm" },
};
