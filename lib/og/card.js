/* The share card, as a satori element tree.
 *
 * No JSX and no React: satori accepts plain `{type, props}` objects, and
 * this file has to run in a Cloudflare Worker where a JSX transform is
 * not available. `h()` below is the whole abstraction.
 *
 * Two satori rules that this file obeys everywhere, because breaking
 * either produces a card that is silently wrong rather than an error:
 *
 *   1. Every element with more than one child MUST have display:flex.
 *      satori's default is `display: block` only for a single text
 *      child; anything else lays out as flex and an unset `display`
 *      throws. So: every div here sets it.
 *   2. satori does not synthesise weights or slants. Asking for
 *      fontWeight 400 when only 500-italic and 600 exist gets you
 *      500 italic, silently. Every text node states both fontWeight
 *      and fontStyle.
 *
 * Layouts: `result` (a finished session) and `content` (a quote, poem,
 * book page, lesson…). One model shape feeds both; `model.layout`
 * chooses. `variant: "grid"` is the Free-plan pre-render: the same
 * result card with an accuracy BAND instead of exact numbers, because
 * those cards are built ahead of time for every wpm x band pair.
 */
import { COLORS, CARD, FONTS, SITE } from "./theme.js";
import { KIND_EYEBROW, BANDS, durationLabel } from "./labels.js";
import { MARK_SRC, MARK_WIDTH, MARK_HEIGHT } from "./mark.js";
import { parsePicture, markSvg } from "./picture.js";
import { RANK_ART } from "./rank-art.js";
import { runCard } from "./run-card.js";

/* ── element helpers ─────────────────────────────────────────────── */

export function h(type, style, children) {
  return { type, props: { style, children } };
}

const row = (style, children) => h("div", { display: "flex", flexDirection: "row", ...style }, children);
const col = (style, children) => h("div", { display: "flex", flexDirection: "column", ...style }, children);
const text = (style, value) => h("div", { display: "flex", ...style }, String(value));

const mono = (size, weight, color, extra) => ({
  fontFamily: FONTS.mono, fontSize: size, fontWeight: weight, fontStyle: "normal", color, ...extra,
});
const sans = (size, weight, color, extra) => ({
  fontFamily: FONTS.sans, fontSize: size, fontWeight: weight, fontStyle: "normal", color, ...extra,
});
const serif = (size, weight, color, extra) => ({
  fontFamily: FONTS.serif, fontSize: size, fontWeight: weight, fontStyle: "normal", color, ...extra,
});
const serifItalic = (size, color, extra) => ({
  fontFamily: FONTS.serif, fontSize: size, fontWeight: 500, fontStyle: "italic", color, ...extra,
});

/* Hard character caps. satori will happily lay text out past the bottom
   edge of the canvas, so nothing is allowed in unbounded. The panels
   also carry overflow:hidden as a second line of defence. */
export const CAPS = {
  title: 260,
  quote: 420,     // quotes and idioms: the text IS the headline
  prose: 560,     // book pages, parables, lesson blurbs
  poemLines: 8,
  line: 92,
  byline: 110,
  meaning: 180,
  /* A result card already spent 160px on the wpm number, so its excerpt
     gets three lines. The arithmetic, at 24px JetBrains Mono in a
     1016px-wide panel: 0.6em advance -> ~70 characters a line, x3 =
     210, minus the ~15% a word-wrapped line wastes = 180. Raise this
     and the fourth line gets sliced in half by the panel's overflow. */
  resultText: 180,
  resultLines: 3,
};

/* The body of a card is a FIXED-HEIGHT box, not a growing one.
   630 - 8 (accent strip) - 44 (top pad) - 40 (bottom pad) = 538 for the
   three rows; the header is one 68px brand tile and the footer is one
   chip plus its rule. What is left is the middle. Overflowing text then
   clips at the bottom of that box instead of shoving the footer off the
   canvas -- which is exactly what a 5-paragraph book page did before
   this was a fixed height. */
export const BODY = { header: 68, middle: 415, footer: 55 };

export function clamp(s, max) {
  const t = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  /* Cut on a word boundary when there is one near the end. */
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).trimEnd() + "…";
}

/* Font size from text length. satori cannot measure before layout, so
   the card picks a size from the one thing it knows: how much there is.
   Values tuned against the widest real strings in src/data. */
function fitTitle(s) {
  const n = s.length;
  if (n <= 32) return 68;
  if (n <= 64) return 56;
  if (n <= 110) return 46;
  if (n <= 180) return 38;
  if (n <= 240) return 33;
  return 29;
}

function fitExcerpt(s) {
  const n = s.length;
  if (n <= 180) return 28;
  if (n <= 320) return 25;
  if (n <= 460) return 22;
  return 20;
}

/* ── guessing heights without a layout engine ─────────────────────
   satori gives no way to measure text before it lays the card out, and
   rendering twice would double a 140-second build. So the card
   estimates, from numbers measured off real renders of these fonts:

     - average glyph advance, as a fraction of the em, per family
     - a WRAPPED block is lines x fontSize x lineHeight (confirmed:
       Lora 33px at 1.18 stepped 39px, mono 20px at 1.5 stepped 30px)
     - a SINGLE-LINE div ignores lineHeight and is about 1.15em tall
       (measured 1.08; rounded up, because being wrong in the other
       direction clips text)

   Everything downstream is deliberately pessimistic: a slightly short
   excerpt is a card, a slightly long one is a card with its head cut
   off. */
/* EB Garamond is narrower than the Lora these were first measured
   for: ~0.44 em per character upright, ~0.41 italic. */
const ADV = { serif: 0.44, serifItalic: 0.41, sans: 0.52, mono: 0.60 };
const W_INNER = CARD.width - CARD.pad * 2;        // 1072
const W_PANEL = W_INNER - 52 - 4;                 // panel padding + rule
const LINE_BOX = 1.15;                            // single-line div

function estWrap(len, size, lh, width, adv, maxLines = 99) {
  const perLine = Math.max(8, Math.floor(width / (size * adv)));
  const lines = Math.min(maxLines, Math.max(1, Math.ceil(len / perLine)));
  return { lines, perLine, h: Math.round(lines * size * lh) };
}

/* ── shared furniture ────────────────────────────────────────────── */

/* The full mark (the gorilla carrying the keyboard that makes the G),
   in ink, as the site header shows it. A data: URL from lib/og/mark.js,
   so drawing it fetches nothing. */
function markImg(height) {
  const width = Math.round(height * MARK_WIDTH / MARK_HEIGHT);
  return { type: "img", props: { src: MARK_SRC, width, height, style: { display: "flex", flexShrink: 0 } } };
}

/* The header of a result card: the mark and the name, as in the site
   header, and the day on the right. Black and white (plans/app.md,
   decision 26). */
function brandRow(right) {
  const children = [row({ alignItems: "center" }, [
    markImg(64),
    text({ ...sans(36, 600, COLORS.fg), marginLeft: 18, letterSpacing: -0.5 }, SITE.name),
  ])];
  if (right) children.push(text({ ...sans(20, 400, COLORS.muted), letterSpacing: 1 }, right));
  return row({ alignItems: "center", justifyContent: "space-between", width: "100%" }, children);
}

function eyebrowRow(label, right) {
  const kids = [
    /* The site's mark where the G tile was (the owner's decision of
       14 November 2026): the header's height, which is the size
       lib/og/mark.js was drawn for at half its pixels. */
    markImg(BODY.header),
    text({ ...sans(20, 600, COLORS.muted), letterSpacing: 3, marginLeft: 22, marginTop: 24 }, label),
  ];
  const children = [row({ alignItems: "flex-start" }, kids)];
  if (right) {
    children.push(text({ ...sans(19, 400, COLORS.muted), letterSpacing: 2, marginTop: 25 }, right));
  }
  return row({ alignItems: "flex-start", justifyContent: "space-between", width: "100%" }, children);
}

function chip(label, color) {
  return text({
    ...sans(17, 600, color), letterSpacing: 1.5,
    border: `1px solid ${COLORS.rule}`, borderRadius: 0,
    padding: "6px 12px", marginLeft: 10,
  }, label);
}

function footerRow(left, chips, pic, rank) {
  let leftNode = text({ ...sans(18, 400, COLORS.muted), letterSpacing: 1.5, marginTop: 8 }, left);
  /* The sharer's picture beside their handle (release 38), when it is
     the mark: drawn in the card's own ink and paper, with its bandana's
     color. A background or a cover is not drawn here: a card fetches
     nothing. */
  const p = parsePicture(pic);
  if (p && p.kind === "mark") {
    const svg = markSvg({ cut: p.cut, face: p.face, band: p.band, who: p.who, size: 40, ink: COLORS.fg, paper: COLORS.bg1, idSeed: "card", rank });
    const src = "data:image/svg+xml;base64," + (typeof Buffer !== "undefined" ? Buffer.from(svg).toString("base64") : btoa(svg));
    leftNode = row({ alignItems: "center" }, [
      { type: "img", props: { src, width: 40, height: 40, style: { display: "flex", flexShrink: 0, marginTop: 8, marginRight: 12 } } },
      leftNode,
    ]);
  }
  const children = [leftNode];
  if (chips && chips.length) children.push(row({ alignItems: "center" }, chips));
  return row({
    alignItems: "center", justifyContent: "space-between", width: "100%",
    borderTop: `1px solid ${COLORS.rule}`, paddingTop: 18,
  }, children);
}

/* The inset panel a passage of typeable text sits in: the one tint on
   the card, with an ink rule down its left edge. */
function excerptPanel(children, maxHeight) {
  return col({
    backgroundColor: COLORS.bg1, borderLeft: `4px solid ${COLORS.accent}`,
    padding: "20px 26px", maxHeight, overflow: "hidden", width: "100%",
  }, children);
}

function shell([header, middle, footer]) {
  return col({
    width: CARD.width, height: CARD.height, backgroundColor: COLORS.bg,
    fontFamily: FONTS.sans, overflow: "hidden",
  }, [
    /* A 2px ink rule along the top, where the site header's hairline is. */
    h("div", { display: "flex", width: "100%", height: 2, backgroundColor: COLORS.fg }, []),
    col({
      height: CARD.height - 2, padding: `44px ${CARD.pad}px 40px`, width: "100%",
    }, [
      col({ height: BODY.header, width: "100%", flexShrink: 0, overflow: "hidden" }, [header]),
      col({ height: BODY.middle, width: "100%", flexShrink: 0, overflow: "hidden", justifyContent: "flex-start" }, [middle]),
      col({ height: BODY.footer, width: "100%", flexShrink: 0, justifyContent: "flex-end" }, [footer]),
    ]),
  ]);
}

/* ── result card ─────────────────────────────────────────────────── */

function statBits(m) {
  const bits = [];
  if (m.raw != null) bits.push(`${Math.round(m.raw)} raw`);
  if (m.acc != null) bits.push(`${round1(m.acc)}% accuracy`);
  if (m.con != null) bits.push(`${round1(m.con)}% consistency`);
  /* The test's length: the words of a words test, or how long it ran.
     Never `n`, which is the keystrokes, not the words. */
  if (m.mode === "words" && m.w != null) bits.push(`${m.w} words`);
  else if (m.dur != null) bits.push(durationLabel(m.dur));
  return bits;
}

function round1(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return "0";
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function badge(label, color) {
  return text({
    ...sans(18, 600, color), letterSpacing: 2.5,
    border: `2px solid ${color}`, borderRadius: 6, padding: "10px 16px",
  }, label);
}

function resultCard(m) {
  /* The build's preview cards (release 101): the run card's own look,
     the speed alone, no accuracy band, light, so a link's preview looks
     like the card people share. */
  if (m.variant === "grid") {
    return runCard({ wpm: m.wpm, wpmLabel: m.wpmLabel }, {
      size: "wide", theme: "light", unit: "wpm",
      invite: "Open the link to see every number, watch the run, and race it.",
    });
  }
  const wpmLabel = m.wpmLabel != null ? String(m.wpmLabel) : String(Math.round(m.wpm ?? 0));

  const badges = [];
  if (m.pb === 1) badges.push(badge("PERSONAL BEST", COLORS.good));
  if (m.pb === 2) badges.push(badge("ALL-TIME BEST", COLORS.accent));
  if (m.ok === true) badges.push(badge("CHALLENGE PASSED", COLORS.secondary));
  if (m.ok === false) badges.push(badge("NOT CLEARED", COLORS.muted));

  const wpmRow = row({ alignItems: "flex-end", justifyContent: "space-between", width: "100%" }, [
    row({ alignItems: "flex-end" }, [
      text({ ...sans(168, 600, COLORS.fg), lineHeight: 0.95, letterSpacing: -6 }, wpmLabel),
      text({ ...sans(40, 400, COLORS.muted), marginLeft: 18, marginBottom: 20 }, "wpm"),
    ]),
    badges.length ? row({ alignItems: "center", marginBottom: 26, gap: 12 }, badges) : text({ display: "flex" }, ""),
  ]);

  const middle = [wpmRow];

  if (m.variant === "grid") {
    middle.push(text({ ...sans(34, 600, COLORS.fg), marginTop: 18 },
      `${BANDS[m.band] || BANDS.u80} accuracy`));
    /* What the link holds, for a reader deciding whether to open it. */
    middle.push(text({ ...sans(26, 400, COLORS.muted), marginTop: 22 }, SITE.resultInvite));
  } else {
    const bits = statBits(m);
    if (bits.length) {
      const kids = [];
      bits.forEach((b, i) => {
        if (i) kids.push(text({ ...sans(26, 400, COLORS.muted), margin: "0 12px" }, "·"));
        kids.push(text(sans(26, 400, COLORS.fg1), b));
      });
      middle.push(row({ alignItems: "center", marginTop: 14, flexWrap: "nowrap", overflow: "hidden" }, kids));
    }
  }

  const c = m.content;
  if (m.variant !== "grid" && c) {
    const body = excerptBody(c, { maxLines: CAPS.resultLines, cap: CAPS.resultText, size: 24 });
    if (body.length) {
      middle.push(col({ marginTop: 20, width: "100%" }, [
        /* The title alone over the excerpt: a bare title ("Poetry")
           carries its author (`alone`, lib/book-title.js). */
        c.title && c.kind !== "quote" && c.kind !== "idiom"
          ? text({ ...sans(21, 600, COLORS.secondary), letterSpacing: 1, marginBottom: 10 },
            clamp(c.alone || c.title, CAPS.byline))
          : text({ display: "flex" }, ""),
        excerptPanel(body, 152),
      ]));
    }
  }

  const chips = [];
  if (m.modeLabel) chips.push(chip(m.modeLabel, COLORS.secondary));
  if (m.langLabel) chips.push(chip(m.langLabel, COLORS.fg1));
  if (m.layLabel && m.layLabel !== "QWERTY") chips.push(chip(m.layLabel, COLORS.fg1));

  return shell([
    brandRow(m.date ? dateLabel(m.date) : null),
    col({ width: "100%", paddingTop: m.variant === "grid" ? 60 : 14 }, middle),
    /* A run shared by somebody with a public profile names them; every
       other run's footer is the site's own line. */
    /* With its rank before the codename, and the rank's patch on the
       picture, when the link carries one (plans/guerrilla-theme.md). */
    footerRow(m.by ? `guerillatype.com · typed by ${m.rk && RANK_ART[m.rk - 1] ? `${RANK_ART[m.rk - 1].name} ` : ""}${m.by}` : SITE.resultFooter, chips, m.by ? m.pic : null, m.by ? m.rk : null),
  ]);
}

/* 2026-09-16 -> 16 SEP 2026. Fixed English month names: a card is not
   the place for locale-dependent output, it has to be reproducible. */
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
function dateLabel(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!m) return "";
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] || ""} ${m[1]}`;
}

/* Text lines for an excerpt panel: poems keep their line breaks, prose
   is one wrapped block. `maxLines` caps the poem case. */
function excerptBody(c, opts = {}) {
  const maxLines = opts.maxLines || CAPS.poemLines;
  if (c.lines && c.lines.length) {
    /* A verse line that wraps stops looking like verse, so lines are
       clamped to what one panel row actually holds at this size. */
    const lineCap = opts.lineCap || CAPS.line;
    const lines = c.lines.slice(0, maxLines).map((l) => clamp(l, lineCap));
    if (c.lines.length > maxLines) lines[lines.length - 1] += " …";
    const size = opts.size || (lines.length > 5 ? 24 : 27);
    return lines.map((l, i) => text({
      ...mono(size, 400, COLORS.fg1), lineHeight: 1.45, marginTop: i ? 2 : 0,
    }, l || " "));
  }
  if (c.text) {
    const cap = opts.cap || (c.kind === "quote" || c.kind === "idiom" ? CAPS.quote : CAPS.prose);
    const t = clamp(c.text, cap);
    return [text({ ...mono(opts.size || fitExcerpt(t), 400, COLORS.fg1), lineHeight: 1.5, width: "100%" }, t)];
  }
  return [];
}

/* ── content card ────────────────────────────────────────────────── */

function bylineOf(c) {
  const bits = [];
  if (c.author) bits.push(c.author);
  if (c.year) bits.push(String(c.year));
  if (c.source) bits.push(c.source);
  if (!bits.length) return null;
  return clamp(bits.join(" · "), CAPS.byline);
}

/* "Moral", and whose it is when it is not the text's own edition's:
   "Moral (The Aesop for Children)". The card's short form of
   engine/moral-credit.js, which the pages use; lib/og imports nothing
   from src/, so the rule is written twice and scripts/check-parables.mjs
   holds the two together. A fable with no moral has no moral line. */
export function moralLabel(c) {
  const by = c && c.moralSource ? String(c.moralSource) : "";
  if (!by) return "Moral";
  const title = by.replace(/\s*\(.*$/, "");
  const year = (by.match(/\b1[5-9]\d\d\b/) || [])[0];
  return `Moral (${year ? `${title}, ${year}` : title})`;
}

function contentCard(m) {
  const c = m.content || {};
  const kind = c.kind || "quote";
  const eyebrow = KIND_EYEBROW[kind] || String(kind).toUpperCase();

  /* For a quote or an idiom the text IS the headline — that is the
     thing being shared. For everything else the title is a title and
     the text goes in the panel below it. */
  const headlineIsText = kind === "quote" || kind === "idiom";
  const headline = clamp(headlineIsText ? c.text || c.title || "" : c.title || "", CAPS.title);
  const titleSize = fitTitle(headline);

  const middle = [];
  let used = 0;

  const title = estWrap(headline.length + (kind === "quote" ? 2 : 0), titleSize, 1.18, W_INNER, ADV.serif, 4);
  used += title.h;
  middle.push(text({
    ...serif(titleSize, 600, COLORS.fg), lineHeight: 1.18, width: "100%",
  }, kind === "quote" ? `“${headline}”` : headline));

  const byline = bylineOf(c);
  if (byline) {
    used += 16 + estWrap(byline.length + 2, 26, 1.3, W_INNER, ADV.sans, 2).h;
    middle.push(text({ ...sans(26, 400, COLORS.fg1), marginTop: 16 }, `— ${byline}`));
  }

  const rawNote = c.meaning ? `Meaning: ${c.meaning}` : c.moral ? `${moralLabel(c)}: ${c.moral}` : null;
  if (rawNote) {
    const note = clamp(rawNote, CAPS.meaning);
    used += 18 + estWrap(note.length, 27, 1.4, W_INNER, ADV.serifItalic, 3).h;
    middle.push(text({
      ...serifItalic(27, COLORS.secondary), marginTop: 18, lineHeight: 1.4, width: "100%",
    }, note));
  }

  /* Whatever room is left goes to the excerpt — and the excerpt is
     trimmed to fit it, rather than the panel being a fixed size that a
     long title quietly pushes off the bottom. Before this, the Aesop
     parable with a 48-character title and a 117-character moral lost
     BOTH its first title line and its last three lines of text. */
  if (!headlineIsText) {
    const room = Math.max(0, BODY.middle - used - 22);
    const panelH = Math.min(258, room);
    const size = 24;
    const rows = Math.floor((panelH - 40) / Math.round(size * (c.lines ? LINE_BOX : 1.5)));
    if (rows >= 2) {
      const perLine = Math.floor(W_PANEL / (size * ADV.mono));
      const opts = c.lines
        ? { maxLines: Math.min(CAPS.poemLines, rows), size, lineCap: perLine - 2 }
        : { size, cap: Math.min(CAPS.prose, Math.floor(rows * perLine * 0.88)) };
      const body = excerptBody(c, opts);
      if (body.length) {
        /* Shrink the panel to what went in it, plus a row of slack for
           an unlucky wrap: an oversized panel leaves the card looking
           top-heavy, an undersized one slices a line in half. */
        const fill = c.lines
          ? body.length * Math.round(size * LINE_BOX) + (body.length - 1) * 2 + 40
          : estWrap(Math.min(String(c.text).length, opts.cap), size, 1.5, W_PANEL, ADV.mono).h + Math.round(size * 1.5) + 40;
        const h = Math.max(80, Math.min(panelH, fill));
        used += 22 + h;
        middle.push(col({ marginTop: 22, width: "100%" }, [excerptPanel(body, h)]));
      }
    }
  }

  const chips = [chip(KIND_EYEBROW[kind] ? titleCase(kind) : String(kind), COLORS.secondary)];

  return shell([
    eyebrowRow(`GUERILLATYPE · ${eyebrow}`, null),
    col({ width: "100%", paddingTop: Math.max(0, Math.floor((BODY.middle - used) / 2)) }, middle),
    footerRow(SITE.contentFooter, chips),
  ]);
}

function titleCase(s) {
  return String(s).charAt(0).toUpperCase() + String(s).slice(1);
}

/* ── the default card ────────────────────────────────────────────── */

/* The site-wide og:image, and the source of the committed PNG at
   src/assets/img/og-default.png: the mark at (80,150), the
   wordmark, the tagline, the footer. This function IS the design
   now, so the one committed PNG comes out of the same renderer as every
   other card (the Phase D0 version was a Playwright screenshot of an
   HTML copy, which needed a browser and a network connection to Bunny
   Fonts). */
/* The mark on the default card, in px: under the 136 px lib/og/mark.js
   holds, so it is drawn smaller than its source and stays sharp. */
const MARK_ON_DEFAULT = 112;

export function defaultCard() {
  return col({
    width: CARD.width, height: CARD.height, backgroundColor: COLORS.bg,
    fontFamily: FONTS.sans, padding: "0 80px", justifyContent: "center", overflow: "hidden",
    /* The layout puts the brand tile's top edge at y=150 and the
       footer baseline at y=560. Centring alone lands 24px high, so the
       block is pushed back down with padding. */
    paddingTop: 80,
  }, [
    /* The site's own mark, as the header shows it, with no words beside
       it (the owner's decision of 14 November 2026). It sits where the
       old 80 px tile did and is a little taller, so the margin under it
       shrinks by the difference and nothing below moves. */
    row({ alignItems: "center", marginBottom: 54 - (MARK_ON_DEFAULT - 80) }, [markImg(MARK_ON_DEFAULT)]),
    /* One word, one weight, one colour: the wordmark is bold upright
       serif ink, as in the site header, with no accent word. */
    text({ ...serif(112, 600, COLORS.fg), lineHeight: 1.05, letterSpacing: -2 }, "GuerillaType."),
    text({ ...serif(50, 400, COLORS.fg1), marginTop: 26, lineHeight: 1.2 }, "Power to the typists."),
    text({ ...sans(21, 400, COLORS.muted), letterSpacing: 2, marginTop: 54 },
      /* True in both builds: an account is optional when there is one. */
      "guerillatype.com · free · no account needed"),
  ]);
}

/* ── entry point ─────────────────────────────────────────────────── */

export function buildCard(model) {
  if (!model) throw new Error("buildCard: no model");
  if (model.layout === "default") return defaultCard();
  if (model.layout === "content") return contentCard(model);
  if (model.layout === "result") return resultCard(model);
  throw new Error(`buildCard: unknown layout ${JSON.stringify(model.layout)}`);
}

export default buildCard;
