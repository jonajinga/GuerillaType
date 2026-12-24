// Cuts plain lines (lines.mjs) into poems in the same shape as se.mjs.
// A poem begins at a heading, or, in the older books that have none, after a wide gap. What is not verse (prefaces,
// notes, contents, indexes) is left out by its name or by how it is set.

import { PD_BEFORE } from "../../src/assets/js/engine/public-domain.js";

export const ROMAN = /^(?:[IVXLC]+|\d{1,3})\.?$/;
const NOT = /project gutenberg|^(contents|table of contents|index\b|(foot|end|author'?s |explanatory )?notes?\b(?! to )|prefa|prefatory|introduct|glossary|transcriber|appendix|advertis|by the same|(list of )?illustrations|bibliograph|the end|errata|books by|other books|acknowledg|foreword|biographical|publisher|press notices|works by|a note on|editor|volume [ivx\d]+$|copyright|also by|project gutenberg|chronolog|first lines|to the reader$|title page|cover$|poems? (first )?published|colophon|the full project|produced by|variant)/i;
const SMALL = new Set("a an the and but or nor for of to in on at by from with as is o' de la le von van upon into over".split(" "));

/** "THE ROAD NOT TAKEN." becomes "The Road Not Taken". */
export function tidyTitle(/** @type {string} */ s) {
  let t = s.replace(/_/g, "").replace(/\s*\(audio\)/i, "").replace(/^\[([^\]]*)\]$/, "$1").replace(/\s*\[[^\]]*\]?$/, "").replace(/\^\{?[\d*]+\}?|(?<=[\w.])°/g, "").replace(/\[\d+\]|\[[A-Z]\]|[*†]+$/g, "").replace(/\s+/g, " ").trim().replace(/^["“](.*)["”]\.?$/, "“$1”").trim();
  if (!/\b(etc|Mr|Mrs|Dr|St|Jr|Esq|&c|M\.D|D\.C)\.$/.test(t)) t = t.replace(/([^.])\.$/, "$1").replace(/[,;:]$/, "");
  if (/\p{Lu}{2}/u.test(t) && !/\p{Ll}{2}/u.test(t.replace(/\b(Mc|Mac)\b/g, ""))) {
    const words = t.toLowerCase().split(" ");
    t = words.map((w, i) => {
      if (/^\W*[ivxlc]+\W*$/i.test(w) && !/^\W*(i|mix|civil|dim|vivid|livid|mild|ill|did|lid)\W*$/i.test(w) && words.length > 1) return w.toUpperCase();
      if (i && i < words.length - 1 && SMALL.has(w.replace(/[^\p{L}']/gu, "")) && !/[:.—!?]$/.test(words[i - 1])) return w;
      return w.replace(/(^|[-—("“‘'’/])(\p{L})/gu, (m, a, b, at) => ((a === "’" || a === "'") && at > 0 ? m : a + b.toUpperCase()));
    }).join(" ").replace(/\bMc(\p{L})/gu, (_, c) => `Mc${c.toUpperCase()}`);
  }
  /* A book that gives every word of a title its capital, "Of" and "The"
     with the rest. */
  const w = t.split(" ");
  if (w.length > 2 && w.every((x) => !/^\p{Ll}/u.test(x)) && w.slice(1, -1).some((x) => /^(The|Of|And|A|An|To|In|On|O['’])$/.test(x))) t = w.map((x, i) => (i && i < w.length - 1 && SMALL.has(x.toLowerCase().replace("’", "'")) && !/[:.—!?;]$/.test(w[i - 1]) ? x.toLowerCase() : x)).join(" ");
  t = t.replace(/\bO['’]clock\b/g, "O’Clock").replace(/\bO([’'])donohue/g, "O$1Donohue").replace(/^Sean O['’]cosgair$/, "Sean O’Cosgair");
  return t;
}

const PLAY = /^(act|scene|book|by) [\w.]/i;
const DROP = /^(\[_?(illustration|picture|decoration|music|footnote|note|transcriber|sidenote|page \d+)\b.*|(illustration|footnote|transcriber'?s? note|sidenote)\s*:.*|\{?\d{1,3}\}?|\[?pg \d+\]?|\[\d+\]|contents|(to|back to|return to) (the )?(contents|top)|finis\.?|the end\.?|end of .*project gutenberg.*)$/i;
const RULE = /^[\s*.·•_~+—–-]{3,}$|^\*$/;

/**
 * @param {{ t: string, i: number, gap: number, h: number }[]} lines
 * @param {any} o  lv: the headings' level that begins a poem (the commonest by default); gap: blank lines that begin
 *   a poem where there are no headings; by: "end" or "start" where an anthology names each poet; prose: keep prose
 *   poems; skip: titles to leave out; from, to: the titles between which the poems stand.
 */
export function cut(lines, o = {}) {
  const count = /** @type {Record<number, number>} */ ({});
  for (const l of lines) if (l.h) count[l.h] = (count[l.h] || 0) + 1;
  const lv = o.gap ? 0 : o.lv || Number(Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || 0);
  /** @type {any[]} */
  const raw = [];
  let cur = { titles: /** @type {string[]} */ ([]), lines: /** @type {any[]} */ ([]), h: 0 }, over = /** @type {Record<number,string>} */ ({});
  const push = () => { if (cur.lines.length && !(lv && cur.h && cur.h < lv && !o.high)) raw.push({ ...cur, over: { ...over } }); if (cur.titles.length && (!cur.lines.length || cur.h < lv)) over = { ...Object.fromEntries(Object.entries(over).filter(([k]) => Number(k) < cur.h)), [cur.h]: cur.titles[0] }; };
  for (let n = 0; n < lines.length; n++) {
    const l = lines[n];
    let starts = false;
    if (lv && l.h && l.h <= lv) starts = !(cur.h === l.h && !cur.lines.length && l.gap === 0);
    else if (!lv && l.gap >= o.gap) starts = true;
    // Some anthologies number their poems, and only some of them have a title too.
    if (o.numbers && !l.h && /^\d{1,4}\.?$/.test(l.t)) { push(); cur = { titles: [], lines: [], h: lv }; continue; }
    if (o.starts && o.starts.test(l.t) && (!o.startGap || l.gap >= o.startGap)) starts = true;
    // A poet's name standing alone after a wide gap, with that poet's poems below it.
    if (o.who && !l.h && l.gap >= o.who && l.t.length < 40 && /^\p{Lu}[\p{L}.'’ -]+$/u.test(l.t) && lines[n + 1]?.h === lv) { push(); over = { [lv - 1]: l.t }; cur = { titles: [], lines: [], h: lv }; continue; }
    if (starts) {
      push();
      if (l.h && l.h < cur.h) over = Object.fromEntries(Object.entries(over).filter(([k]) => Number(k) < l.h));
      cur = { titles: [], lines: [], h: l.h };
    }
    if (lv && l.h && l.h <= lv && !cur.lines.length) cur.titles.push(l.t);
    else cur.lines.push(l);
  }
  push();

  const poems = [];
  let open = !o.from;
  for (const r of raw) {
    let { titles } = r, ls = r.lines;
    if (!lv) {
      // The first lines standing apart from the verse are the title.
      let k = 0;
      while (k < ls.length && k < 3 && (k === 0 || ls[k].gap === 0) && ls[k].t.length < 70) k++;
      const next = ls[k];
      if (next && next.gap >= 1 && k <= (o.titleLines ?? 2)) { titles = ls.slice(0, k).map((/** @type {any} */ x) => x.t); ls = ls.slice(k); }
      if (titles.length && ROMAN.test(titles[0]) && ls[1]?.gap >= 1 && ls[0].t.length < 60) { titles = [titles[0], ls[0].t]; ls = ls.slice(1); }
    }
    let num = "", named = "";
    if (o.titleBy) { const at = titles.findIndex((/** @type {string} */ t) => /\[[^\]]+\]$/.test(t)); if (at < 0) continue; named = /\[([^\]]+)\]$/.exec(titles[at])?.[1] || ""; titles = titles.slice(0, at + 1).map((/** @type {string} */ t) => t.replace(/\s*\[[^\]]+\]$/, "")); }
    if (titles.length > 1 && ROMAN.test(titles[0])) { num = titles[0]; titles = titles.slice(1); }
    let title = tidyTitle((o.joinTitle ? titles.join(" ") : titles[0]) || ""), sub = o.joinTitle ? "" : titles.slice(1).map(tidyTitle).join(" · ");
    const m = /^([IVXLC]+|\d{1,3})[.:]?\s+(.{3,})$/.exec(title);
    if (m && ROMAN.test(m[1]) && !(m[1] === "I" && !/^I\./.test(titles[0]))) { num = m[1]; title = tidyTitle(m[2]); }
    // A number alone is no title: the poem goes by its first line, under the name of its sequence.
    if (/^(?:part|canto|fit|sonnet|no\.?|chapter)?\s*(?:the\s+)?(?:[ivxlc]+|\d{1,3}|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)$/i.test(title) && title) { num = titles[0].replace(/_|\.$/g, ""); title = ""; }
    if (o.from && !open) { if (o.from.test(title)) open = true; else continue; }
    if (o.to && o.to.test(title)) break;
    if (o.only && !o.only.test(title)) continue;
    if (NOT.test(title) || PLAY.test(title) || (o.skip && o.skip.test(title))) continue;
    /** @type {any[]} */
    const body = [];
    /** @type {any[]} */
    let st = [];
    let chars = 0, prose = 0;
    const flush = () => {
      if (!st.length) return;
      const long = st.length === 1 && st[0].t.length > (o.long || 90) ? 1 : 0;
      if (o.noNum && (st.length === 1 && ROMAN.test(st[0].t))) { st = []; return; }
      if (st.length > 1 && /^([IVXLC]+|\d{1,3})\.?$/.test(st[0].t) && !st[0].h) { body.push({ h: st[0].t.replace(/\.$/, "") }); st = st.slice(1); }
      if (st[0].h && st[0].h > lv) body.push({ h: st.map((x) => tidyTitle(x.t)).join(" ") });
      else if (st.length === 1 && ROMAN.test(st[0].t)) body.push({ h: st[0].t.replace(/\.$/, "") });
      else if (st.length === 1 && o.names?.test(st[0].t)) body.push({ h: st[0].t.replace(/_/g, "") });
      else if (st.length === 1 && RULE.test(st[0].t)) body.push({ h: "" });
      else if (long) { body.push({ p: st.map((x) => x.t).join(" ") }); for (const x of st) prose += x.t.length; }
      else body.push(st.map((x) => ({ t: x.t, i: x.i })));
      st = [];
    };
    /* A book that sets a blank line after every line: the least gap is
       none, and a wider one parts the stanzas. */
    const gaps = ls.slice(1).filter((x) => !x.h).map((x) => x.gap), low = Math.min(...gaps, 9);
    if (gaps.length > 4 && low > 0) ls = ls.map((x, i) => (i && !x.h ? { ...x, gap: x.gap - low } : x));
    else if (gaps.length > 7 && gaps.filter((g) => g === 1).length > gaps.length * 0.8 && gaps.some((g) => g > 1)) ls = ls.map((x, i) => (i && !x.h && x.gap ? { ...x, gap: x.gap - 1 } : x));
    let shut = 0;   // how many brackets an editor's note has open
    const opened = (t) => (t.match(/\[/g) || []).length - (t.match(/\]/g) || []).length;
    for (const x of ls) {
      // An editor's bracketed note, however many lines it takes; and the notes some editions print after a poem.
      if (!shut && !o.brackets && x.gap && /^_?\[/.test(x.t)) { flush(); shut = Math.max(0, opened(x.t)); if (shut || x.t.length > 4) continue; }
      if (shut) { shut = Math.max(0, shut + opened(x.t)); continue; }
      if (/^(NOTES?|CANCELLED|Notes?)( on .*| to .*)?[:.]?$/.test(x.t) || (x.gap && /^\(?_?(NOTES?|Notes?)( at [^:]{3,30})?:/.test(x.t))) break;
      if (o.gloss && /^\S.{0,60}?\] /.test(x.t)) continue;
      if (/^\*+[\p{L}“‘]/u.test(x.t) && !/\*./.test(x.t.replace(/^\*+/, ""))) { if (x.gap) flush(); continue; }
      if (o.dropLine?.test(x.t)) { if (x.gap) flush(); continue; }
      if (DROP.test(x.t)) { if (x.gap) flush(); continue; }
      let t = x.t.replace(/\[(Page|Pg)\b[^\]]*\]?/g, "").replace(/\s?\[(\d{1,3}|[A-Z*†])\]/g, "").replace(/\{\d+\}|\^\{?[\d*]+\}?|(?<=\w)°(?=\W|$)|\*\d+\*|(\s+\*){3,}$|(?<=[\p{L},.;:!?”’])\*+(?=\W|$)/gu, "").replace(/\s+_\d+[,.]?$/, "").trim();
      if (!o.keepNum) t = t.replace(/(?<=\S)\s+\[?\d{1,4}\]?$/, (m) => { const k = Number(m.replace(/\D/g, "")); return k % 5 === 0 && !(k > 1400 && k < PD_BEFORE) ? "" : m; });
      if (o.brackets) t = t.replace(/[[\]]/g, "");
      if (!t) continue;
      if (x.gap || (st.length && !!st[0].h !== !!x.h)) flush();
      chars += t.length;
      st.push({ ...x, t });
    }
    flush();
    if (!chars) continue;
    poems.push({ title, sub, num, body, named, overs: r.over, prose: prose / chars, over: Object.values(r.over).map((x) => tidyTitle(/** @type {string} */ (x))) });
  }
  // A page of limericks: each stanza is a poem of its own.
  if (o.stanzas) poems.splice(0, poems.length, ...poems.flatMap((p) => p.body.filter((/** @type {any} */ b) => Array.isArray(b) && b.length > 2 && b.length < 7).map((/** @type {any} */ b) => ({ ...p, title: "", num: "", sub: "", body: [b], prose: 0 }))));
  return joinParts(poems.filter((p) => o.prose || p.prose < 0.5), o).map((p) => finish(p, o)).filter((p) => p.words > 5);
}

/** The smallest indent becomes none, straight quotes and double hyphens become printers' ones, and the parts are joined. */
function finish(/** @type {any} */ p, /** @type {any} */ o) {
  let body = p.body;
  // An editor's paragraphs before and after the verse are not the poem's.
  if (!o.prose && body.filter(Array.isArray).length > 0) { while (body.length && !Array.isArray(body[body.length - 1])) body = body.slice(0, -1); const k = body.findIndex(Array.isArray); body = body.filter((/** @type {any} */ b, /** @type {number} */ i) => i > k || !b.p); }
  while (body.length && body[body.length - 1].h !== undefined) body = body.slice(0, -1);
  /* An editor's paragraph before the first real stanza, and the odd line
     that led to it, are not the poem's. */
  if (!o.prose) {
    const real = body.findIndex((b) => Array.isArray(b) && b.length > 1), last = body.slice(0, Math.max(real, 0)).findLastIndex((b) => b.p);
    if (last >= 0) body = body.slice(last + 1);
  }
  /* A number over the whole poem is its place in the book; numbers over
     several parts are the poem's own. */
  const numbers = body.filter((b) => b.h !== undefined && ROMAN.test(b.h));
  if (numbers.length === 1 && body[0] === numbers[0]) body = body.slice(1);
  // A line or two in capitals before the first stanza is the poem's heading, not its verse.
  const NOTED = /^\W*(fragment\W*$|(fragment\W+)?(this was |the first two parts were )?(first (printed|published)|a companion poem|lyra (eucharistica|messianica|mystica)|previous edition))/i;
  while (body.length > 1 && Array.isArray(body[0]) && body[0].length < 4 && NOTED.test(body[0][0].t.length < 14 && body[0][1] ? `${body[0][0].t} ${body[0][1].t}` : body[0][0].t)) body = body.slice(1);
  // Where a poem was first printed, set below it.
  while (body.length > 1 && Array.isArray(body[body.length - 1]) && body[body.length - 1].length < 4 && /^\W*first (published|printed)\b/i.test(body[body.length - 1][0].t)) body = body.slice(0, -1);
  if (Array.isArray(body[body.length - 1])) { const k = body[body.length - 1].findIndex((/** @type {any} */ l) => /^\W*first published,? /i.test(l.t)); if (k > 0) body = [...body.slice(0, -1), body[body.length - 1].slice(0, k)]; }
  if (Array.isArray(body[0]) && body[0].length > 1 && /^\W*lyra \w+\W/i.test(body[0][0].t)) body = [body[0].slice(1), ...body.slice(1)];
  const at0 = body.findIndex(Array.isArray), top = body[at0];
  if (top && !o.stanzas && top.length < 4 && body.slice(at0 + 1).some(Array.isArray)) {
    const words = top.map((/** @type {any} */ l) => l.t).join(" ").replace(/_/g, "");
    if (/^(?=.*(\p{Lu}{2}|\d{4}))[^\p{Ll}]+$/u.test(words)) {
      body = body.filter((/** @type {any} */ _, /** @type {number} */ i) => i !== at0);
      if (o.parts?.test(p.title)) { p.title = tidyTitle(words); if (body[0]?.h !== undefined) body = body.slice(1); }
      else if (!p.sub) p.sub = tidyTitle(words);
    }
  }
  // The first poem of a part, set under the part's own heading, goes by its own name.
  if (/^(devotional pieces|poems|songs for music|additional poems|poems (of the class|from the) .*|songs of many seasons|bunker-hill battle.*|the iron gate.*)$/i.test(p.title) && body[0]?.h && !ROMAN.test(body[0].h) && /\p{L}{3}/u.test(body[0].h)) { p.title = body[0].h; p.sub = ""; body = body.slice(1); }
  if (o.parts?.test(p.title)) { p.title = ""; p.num = ""; p.over = []; }
  const all = body.filter(Array.isArray).flat();
  const low = Math.min(...all.map((/** @type {any} */ l) => l.i), 99);
  const step = Math.min(...all.map((/** @type {any} */ l) => l.i - low).filter((/** @type {number} */ x) => x > 0), 9);
  body = body.map((/** @type {any} */ b) => (Array.isArray(b) ? b.map((l) => "\t".repeat(Math.min(8, Math.round((l.i - low) / step))) + typeset(l.t)) : b.p ? { p: typeset(b.p) } : { h: /^[ivxl]+$/i.test(b.h) ? b.h.toUpperCase() : typeset(b.h) }));
  if (p.named) p.poet = p.named; else if (o.by === "over") { const m = p.overs?.[o.overLv]; if (m) p.poet = m; } else if (o.by) {
    // An anthology names the poet in the first or last line.
    let at = o.by === "end" ? body.length - 1 : 0, b = body[at];
    // "From" a longer work, printed under the poet's name or in its place.
    const from = o.by === "end" && Array.isArray(b) ? /^\t*_?((?:From|In) [“"].*?)_?$/.exec(b[b.length - 1]) : null;
    if (from) { p.sub ||= from[1].replace(/_/g, "").replace(/[.]([”"]?)$/, "$1"); if (b.length > 1) body[at] = b = b.slice(0, -1); else { body.pop(); b = body[--at]; } }
    const line = Array.isArray(b) ? (o.by === "end" ? b[b.length - 1] : b[0]).trim() : b?.p || b?.h || "";
    const m = o.byRe.exec(line);
    if (m) { p.poetYears = m[2]; p.poet = m[1].replace(/_/g, "").trim(); if (Array.isArray(b) && b.length > 1) body = body.map((/** @type {any} */ x, /** @type {number} */ i) => (i === at ? (o.by === "end" ? b.slice(0, -1) : b.slice(1)) : x)); else body = body.filter((/** @type {any} */ _x, /** @type {number} */ i) => i !== at); }
  }
  body = body.map((b) => (Array.isArray(b) ? fronts(b.join("\n")).split("\n") : b.p ? { p: fronts(b.p) } : b));
  p.body = body; edges(p, o); aside(p); edges(p, o); body = p.body;
  const words = body.map((/** @type {any} */ b) => (Array.isArray(b) ? b.join(" ") : b.p || "")).join(" ").split(/\s+/).filter(Boolean).length;
  return { ...(p.tune ? { tune: p.tune } : {}), ...(p.motto ? { motto: p.motto } : {}), ...(p.date ? { date: p.date } : {}), title: typeset(p.title), sub: typeset(p.sub || ""), num: p.num.replace(/\.$/, ""), body, words, overs: p.overs, over: p.over, poet: p.poet, poetYears: p.poetYears };
}

/* What an edition sets before and after the verse: a dedication, an
   occasion, a place and a year, a magazine, a translator's name. The
   words before go with the mottoes, a date after with the poem's date. */
const YEAR = /\b1[4-9]\d\d\b|\b1[5-9]\d[–—-]|\bcent\.|A\.D\./i, BARE = (s) => s.replace(/[_\t]/g, "").trim();
const named = (s) => { const w = s.match(/\p{L}+/gu) || []; return !!w.length && w.filter((x) => x.length > 3).every((x) => /^\p{Lu}/u.test(x)); };
function edges(p, o) {
  const stanzas = p.body.filter(Array.isArray), most = Math.max(0, ...stanzas.map((b) => b.length));
  if (stanzas.length < 2) return;
  const z = p.body.length - 1, end = p.body[z];
  if (Array.isArray(end)) {
    const note = end.findIndex((l) => /^\t*\(?\*+ ?\S/.test(l) && !/^[\s*]+$/.test(l));
    if (note === 0) { p.body = p.body.slice(0, z); return edges(p, o); }
    if (note > 0) { p.body[z] = end.slice(0, note); return edges(p, o); }
    if (end.length > 1 && /^\W*(about |circa |written |c\. ?)?\W*1[4-9]\d\d\W*$/i.test(end[end.length - 1])) { p.date = BARE(end[end.length - 1]); p.body[z] = end.slice(0, -1); return edges(p, o); }
    const t = BARE(end.join(" "));
    if (end.length <= 2 && t.length < 90 && most > 2) {
      if (/^(end of\b|curtain\W*$|the end\W*$|finis\b|\? (or|by)\b|\?$|by \p{Lu}\p{Ll}+\.?$)|printers?,|chorus\W.*etc\.$/iu.test(t)) { p.body = p.body.slice(0, z); return edges(p, o); }
      if ((YEAR.test(t) || /^(in the )?(january|february|march|april|may|june|july|august|september|october|november|december)\b[^,;]*$/i.test(t)) && (named(t) || /^\W*(about |circa |written |c\. ?)?\W*[\d–—? .-]+$/i.test(t))) { p.date = t; p.body = p.body.slice(0, z); return edges(p, o); }
      if (o.tail && named(t) && !/[,!?]$/.test(t)) { if (o.tail === 1) p.date ??= t; p.body = p.body.slice(0, z); return edges(p, o); }
    }
  }
  /* "Moral" and "Envoy" over a last stanza are headings, not lines. */
  const HEAD = /^\W*((the )?moral|envoy|envoi|l['’]envo[iy]|epilogue)\W*$/i;
  if (stanzas.some((b) => HEAD.test(BARE(b[0])))) p.body = p.body.flatMap((b) => (Array.isArray(b) && HEAD.test(BARE(b[0])) ? [{ h: BARE(b[0]).replace(/[.:—]+$/, "") }, ...(b.length > 1 ? [b.slice(1)] : [])] : [b]));
  /* A title the page broke over two headings. */
  if (/\s(The|A|An|Of|And|In|To|the|a|an|of|and|in|to)$/.test(p.title) && p.body[0]?.h && !ROMAN.test(p.body[0].h)) { p.title = `${p.title} ${tidyTitle(p.body[0].h)}`; p.body = p.body.slice(1); }
  const at = p.body.findIndex(Array.isArray), top = p.body[at];
  if (at > 1 || top.length > 3 || most < 4 || top.length >= most) return;
  const t = BARE(top.join(" "));
  const next = p.body[at + 1], long = Math.max(...stanzas.slice(1).flat().map((l) => l.trim().length));
  /* Words from another work with the work's name under them, or a line in
     prose, longer than any line of the verse. */
  const quoted = Array.isArray(next) && next.length === 1 && stanzas.length > 2 && named(BARE(next[0])) && BARE(next[0]).length < 60 && !/[,;:!?—]$/.test(BARE(next[0]));
  if (quoted) { p.motto = [...(p.motto || []), ...top.map(BARE), BARE(next[0])]; p.body = p.body.filter((_, i) => i !== at && i !== at + 1); return edges(p, o); }
  if (t.length < 500 && ((top.length === 1 && /[.:)]$/.test(t) && t.length > 40 && t.length > long * 1.35) || (/^\(.*\)\.?$/.test(t)) || YEAR.test(t) || /^c\.$/.test(t) || (/^(january|february|march|april|may|june|july|august|september|october|november|december) \d/i.test(t) && t.length < 30) || (t.length < 90 && named(t) && !/[,;:!?—]$/.test(t)) || (top.length === 1 && t.length < 90 && (/^_.*_[.!]?$/.test(top[0].trim()) || /:[—–-]+$/.test(t))) || (/^(To|On|Written|Imitated|After|At|For|In answer|Composed|Addressed|Sent|Set) .*[^,;:!?—]$/.test(t) && top.length === 1 && /\.$/.test(t) && stanzas[1].length >= 4 && !/^_?\p{Ll}/u.test(stanzas[1][0])))) {
    if (top.length === 1 && /^((part|canto|book|scene|section)\b.{0,30}|chorus|she|he|girl|youth|both|solo|first voice)[.:]?$/i.test(t)) { p.body[at] = { h: t }; return; }
    if (t !== "c.") p.motto = [...(p.motto || []), ...top.map(BARE)];
    p.body = p.body.filter((_, i) => i !== at);
    return edges(p, o);
  }
}

/* The first words of a poem's body that are not its verse: "From" a
   longer work, a tune, and a motto with the name of whoever wrote it. */
const FROM = /^\t*_?\(?((?:From|In) (?:the )?[“"‘].{3,60}?[”"’])_?\)?\.?_?$/, TUNE = /^\t*[(_]*((?:Tune|Air|To the tune of)\b ?[—:.–-]? ?.{2,70}?)[)_]*\.?$/;
const SIGNED = /(?:^|[\s.!?”"’,;])[—–]\s?_?((?:[A-Z][\p{L}’'.]*|of|de|la|the)(?:[ ,]+(?:[A-Z“][\p{L}’'.”]*|of|de|la|the|and|[ivxl]+|\d+)){0,6})_?\.?_?$/u;
function aside(p) {
  for (let n = 0; n < 3; n++) {
    const at = p.body.findIndex(Array.isArray);
    if (at < 0 || p.body.slice(0, at).some((x) => x.h === undefined)) return p;
    const b = p.body[at], more = p.body.slice(at + 1).some(Array.isArray), m = FROM.exec(b[0]);
    const lose = (k) => { p.body = b.length > k ? [...p.body.slice(0, at), b.slice(k), ...p.body.slice(at + 1)] : p.body.filter((_, i) => i !== at); };
    if (m && (more || b.length > 1)) { p.sub ||= m[1].replace(/_/g, ""); lose(1); continue; }
    const t = TUNE.exec(b[0]);
    if (t && (more || b.length > 1) && !/^\t*_?Air[ ,](?!—)/.test(b[0])) { p.tune = t[1].replace(/_/g, ""); lose(1); continue; }
    if (more && b.length < 9 && SIGNED.test(b[b.length - 1].trim())) { p.motto = b.map((l) => l.trim().replace(/_/g, "")); lose(b.length); continue; }
    const scene = /^\t*_?(Scene|Time|Place)\b_?[,.:—–-]/;
    if (more && b.every((l) => scene.test(l))) { p.motto = [...(p.motto || []), ...b.map((l) => l.trim().replace(/_/g, ""))]; lose(b.length); continue; }
    return p;
  }
  return p;
}

/* An apostrophe at the front of a word is not a quotation mark. It is one
   when the word with its h is a word and without it is none ('ellish),
   when it is a bare ending ('s, 't, 'll), and when nothing after it in
   the stanza could close a quotation. */
let LEX = null;
export const setWords = (words) => { LEX = words; };
export function fronts(s) {
  return s.replace(/(^|[\s(\[—“])‘(?=([\p{L}]+))/gmu, (all, a, w, at) => {
    const x = w.toLowerCase(), rest = s.slice(at + all.length + w.length), last = s.slice(0, at).at(-1) || "";
    /* One word between two marks is quoted; a small word straight after
       another, that wants its h, has dropped it. */
    if (/^[,.!?]?’(?!\p{L})/u.test(rest) && !/^(em|im|er|e|o|un|tis|twas|ere|n)$/.test(x)) return all;
    if (a === " " && /[\p{Ll}’]/u.test(last) && x === w && LEX?.has(`h${x}`)) return `${a}’`;
    if (x === w && x.length > 2 && LEX && !LEX.has(x)) return `${a}’`;
    /* Or a small word after another with nothing on the line to close a quotation. */
    if (a === " " && /\p{Ll}/u.test(last) && x === w && !/[\p{L},.!?;]’(?!\p{L})/u.test(rest.split("\n")[0])) return `${a}’`;
    if (/^(s|t|d|ll|re|ve|m|n|em|er|im|ere|ow|oo|oose|ud|ome|gan|twould|twell|twix|twere|twas|tis|tisn|twon|neath|mongst|gainst|bout|roun|fraid|nother|spect|scuse|nuff|pears|ceptin|cept|change|ology|ologies|ighness|orse)$/.test(x)) return `${a}’`;
    if (LEX && !LEX.has(x) && (LEX.has(`h${x}`) || LEX.has(`a${x}`) || LEX.has(`be${x}`) || LEX.has(`e${x}`))) return `${a}’`;
    if (LEX?.has(x) && /^\p{Lu}/u.test(w)) return all;
    return /[\p{L},.!?;…—]’(?![\p{L}])/u.test(rest) ? all : `${a}’`;
  });
}

export function typeset(/** @type {string} */ s) {
  return s.replace(/\. \. \.( \.)?/g, (_, d) => (d ? "…." : "…")).replace(/----+/g, "⸺").replace(/ ?-- ?/g, "—").replace(/\.\.\.\.?/g, (m) => (m.length === 4 ? "…." : "…")).replace(/(^|[\s(\[—“‘/]|(?<![\p{L}\d.,!?;:’—])_)"/gu, "$1“").replace(/"/g, "”")
    .replace(/(^|[\s(\[—“_/])'(?=(tis|twas|twere|twill|twixt|neath|mid|mong|gainst|gin|em|cause|bout|tween|ere|ee|stead|scape|pon|nuff|fore|e|er|un|im|ow|ave|ome|ad|ard|ead|ell|eart|\d\d)\b)/gi, "$1’").replace(/(^|[\s(\[—“_/])'/g, "$1‘").replace(/'/g, "’").replace(/__/g, "").replace(/`/g, "‘").replace(/\s+/g, " ").trim()
    /* A quotation closed after a dash, and the "'se" of a dialect set apart. */
    .replace(/([—–])“(?=[\s,.;!?]|$)/gmu, "$1”").replace(/(?<=\p{L} )‘(?=(se|ll|m|ve|re|d)\b)/gu, "’");
}

/** The parts of one long poem (cantos, fits, numbered parts under one heading) stand as one poem. */
function joinParts(/** @type {any[]} */ list, /** @type {any} */ o) {
  if (o.each || o.apart) return list;
  const out = [];
  for (let i = 0; i < list.length;) {
    const p = list[i], name = p.over[p.over.length - 1];
    let n = i;
    while (n < list.length && !list[n].title && list[n].num && list[n].over[list[n].over.length - 1] === name) n++;
    if (!p.title && p.num && name && n - i > 1 && !/^(sonnets?|songs?|poems?|quatrains|epigrams|proverbs|lyrics|book|part|homeward)\b/i.test(name)) {
      const parts = list.slice(i, n);
      out.push({ ...p, title: name, num: "", over: p.over.slice(0, -1), body: parts.flatMap((x) => [{ h: [x.num.replace(/\.$/, ""), x.sub].filter(Boolean).join(" · ") }, ...x.body]), sub: "" });
      i = n;
    } else { out.push(p); i++; }
  }
  return out;
}
