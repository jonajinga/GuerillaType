/* Reading a downloaded dump of English Wikiquote as a finding aid
   (notes/quotes.md, steps 5 and 8; notes/quotes-wikiquote.md). Wikiquote
   is CC BY-SA: nothing read here is ever written into the repository or
   the site. A line it lists is only a pointer: a run of words to look for
   in a public-domain text, whose own words the quote then takes.

   pagesOf(file)  the main-namespace pages of a dump, one JSON object to
                  a line, { t: title, r: redirect target or null, x:
                  wikitext }, as scripts/find-wikiquote-quotes.mjs
                  --extract writes it from the .xml.bz2.
   linesOf(page)  the quoted lines of a page: each top-level bullet in a
                  section that holds the subject's own words (not "Quotes
                  about", "Misattributed" or a dictionary's lines about
                  the subject), as plain text, with its section headings
                  and the bullet under it that cites its source.
   leadOf(page)   the page's opening: the years in its first parentheses
                  (a person's birth and death), and the person a work's
                  page says it is by. */

import fs from "node:fs";
import readline from "node:readline";

export async function* pagesOf(file) {
  const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  for await (const l of rl) if (l) yield JSON.parse(l);
}

/* Sections whose lines are not the subject's own words. */
const NOT_OWN = /\b(about|misattributed|external links?|see also|references|notes|sources|bibliography|further reading|cast|taglines?|voice cast|cyclopedia|dictionary|burning words|quotations of|said of|on him|on her|criticism|reviews?|reception|tributes?|obituar|by others|suggestions)\b/i;

/* Wikitext to plain text, with the bold parts marked by \u0001 ... \u0002. */
export function plain(s) {
  let t = String(s);
  t = t.replace(/<!--[\s\S]*?-->/g, "");
  t = t.replace(/<ref[^>]*\/>/gi, "").replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, "");
  /* Templates, innermost first; a few hold words. */
  for (let i = 0; i < 6 && /\{\{/.test(t); i++) {
    t = t.replace(/\{\{\s*(?:pb|p|clear|-)\s*\}\}/gi, " ");
    t = t.replace(/\{\{\s*(?:w|wikt|lang|nowrap|small|smaller|sc|smallcaps|serif|em|i|u)\s*\|(?:[^{}|]*\|)*([^{}|]*)\}\}/gi, "$1");
    t = t.replace(/\{\{[^{}]*\}\}/g, "");
  }
  t = t.replace(/\[\[(?:File|Image|Category):[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]/gi, "");
  t = t.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2").replace(/\[\[([^\]]*)\]\]/g, "$1");
  t = t.replace(/\[(?:https?:)?\/\/[^\s\]]+\s+([^\]]*)\]/g, "$1").replace(/\[(?:https?:)?\/\/[^\s\]]+\]/g, "");
  t = t.replace(/<br\s*\/?>/gi, " / ").replace(/<\/?(?:poem|center|small|big|span|div|sup|sub|blockquote|i|b|u|em|strong|font|s)[^>]*>/gi, "");
  t = t.replace(/<[^>]+>/g, "");
  t = t.replace(/'''(.*?)'''/g, "\u0001$1\u0002").replace(/'''/g, "");
  t = t.replace(/''/g, "");
  t = t.replace(/&nbsp;/g, " ").replace(/&mdash;/g, "—").replace(/&ndash;/g, "–").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'").replace(/&hellip;/g, "…");
  return t.replace(/[ \t]+/g, " ").trim();
}

export function linesOf(text) {
  const out = [];
  const heads = [];
  let skip = false;
  let cur = null;
  for (const raw of String(text).split("\n")) {
    const h = /^(=+)\s*(.*?)\s*\1\s*$/.exec(raw);
    if (h) {
      const lvl = h[1].length;
      heads.length = Math.max(0, lvl - 2);
      heads[lvl - 2] = plain(h[2]).replace(/[\u0001\u0002]/g, "");
      skip = heads.some((x) => x && NOT_OWN.test(x));
      cur = null;
      continue;
    }
    if (skip) continue;
    if (/^\*[^*:#]/.test(raw)) {
      const p = plain(raw.slice(1));
      if (p.replace(/[\u0001\u0002]/g, "").trim()) {
        cur = { section: heads.filter(Boolean).join(" / "), text: p.replace(/[\u0001\u0002]/g, ""), bold: [...p.matchAll(/\u0001(.*?)\u0002/g)].map((m) => m[1]).filter((b) => b.trim()), cite: "" };
        out.push(cur);
      } else cur = null;
    } else if (/^\*\*/.test(raw) && cur) {
      const c = plain(raw.replace(/^\*+:?/, "")).replace(/[\u0001\u0002]/g, "");
      cur.cite = cur.cite ? `${cur.cite} | ${c}` : c;
      /* The work's title as the citation sets it (in italics or in
         quotation marks): a fact, kept to name the work. */
      if (!cur.work) { const w = /''([^']{2,120})''|"([^"]{2,120})"/.exec(raw.replace(/'''/g, "")); if (w) cur.work = plain(w[1] || w[2]).replace(/[\u0001\u0002]/g, ""); }
    } else if (!/^\s*$/.test(raw) && !/^[:*#]/.test(raw)) cur = null;
  }
  return out;
}

export function leadOf(text) {
  const t = String(text).replace(/<!--[\s\S]*?-->/g, "");
  const i = t.search(/^==/m);
  const lead = (i < 0 ? t : t.slice(0, i)).replace(/\[\[(?:File|Image):[^\n]*\]\]/gi, "");
  const leadPlain = plain(lead).replace(/[\u0001\u0002]/g, "");
  /* "(25 May 1803 – 27 April 1882)": the first parentheses with years,
     inner parentheses ("(baptised)") taken out. */
  let born = null, died = null;
  const flatLead = leadPlain.replace(/\(([^()]*)\)(?=[^()]*\))/g, " $1 ");
  const par = /\(([^()]*\b\d{3,4}\b[^()]*)\)/.exec(flatLead);
  if (par) {
    const ys = [...par[1].matchAll(/\b(\d{3,4})\b/g)].map((m) => Number(m[1]));
    const bc = /\bBC\b|\bBCE\b|B\.C\./.test(par[1]);
    if (/[–—-]|\bto\b/.test(par[1]) && ys.length >= 2) { born = bc ? -ys[0] : ys[0]; died = bc && !/\bAD\b|\bCE\b/.test(par[1].split(/[–—-]/).pop()) ? -ys[ys.length - 1] : ys[ys.length - 1]; }
    else if (/\b(?:born|b\.)/.test(par[1]) && ys.length) born = ys[0];
  }
  const links = [...lead.matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)].map((m) => m[1].trim()).filter((x) => !/^(w|wikt|s|wikipedia|commons|File|Image|Category):/i.test(x) && !/^\d+$|^\d+ \w+$|^\w+ \d+$/.test(x)).slice(0, 12);
  /* A work's page: "... (1843) by [[Charles Dickens]] ...". */
  const by = /\bby\s+\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/.exec(lead);
  const year = /\(\s*\[?\[?(\d{4})\]?\]?/.exec(lead);
  return { born, died, links, by: by ? by[1].trim() : null, year: year ? Number(year[1]) : null, lead: leadPlain.slice(0, 400) };
}
