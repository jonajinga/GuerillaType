/* The run card: the picture a person shares of a run (release 94;
 * plans/sharing-friends-duels.md, release 94, with the owner's answers
 * Q4, Q5 and Q7 of 21 November 2026).
 *
 * Drawn in the browser only (share/local-card.js), for every run, so it
 * can hold what a card built ahead of time cannot: the person's handle
 * and picture, every number, the shape of the run and, for a text of
 * their own, its words, which never leave the device. The cards a link
 * preview fetches are still the build's (card.js, the mode variant),
 * untouched by this file.
 *
 * Three sizes: wide (1200 by 630) for links and posts, square (1080 by
 * 1080) for feeds, story (1080 by 1920) for stories, which also carries
 * a QR code to the run, since a story's link cannot be pressed. Two
 * palettes, light and dark, by the person's theme; the mark and the
 * picture take the card's ink and paper, and only a bandana keeps its
 * color (release 38).
 *
 * The same satori rules as card.js: every div is display:flex, and
 * every text node states its weight and slant. Plain ESM, no imports
 * outside lib/og, so a Worker could draw it later.
 */
import { speedFigure } from "./speed-figure.js";
import { FONTS, SITE } from "./theme.js";
import { durationLabel } from "./labels.js";
import { markSvg, parsePicture } from "./picture.js";
import { RANK_ART } from "./rank-art.js";
import { qrSvg } from "./qr.js";

export const SIZES = Object.freeze({
  wide: Object.freeze({ width: 1200, height: 630 }),
  square: Object.freeze({ width: 1080, height: 1080 }),
  story: Object.freeze({ width: 1080, height: 1920 }),
});
export const SIZE_IDS = Object.freeze(Object.keys(SIZES));

/* Light is the site's paper and ink (theme.js); dark is the Dark
   theme's (src/_data/themes.js, "dark"). Copied, as theme.js copies
   its own: a Worker cannot read either file. */
export const PALETTES = Object.freeze({
  light: Object.freeze({ bg: "#FFFFFF", inset: "#EBEBE9", fg: "#111111", fg1: "#333333", muted: "#5C5C5C", rule: "#8A8A86", soft: "#E6E6E3", good: "#2E6B3F" }),
  dark: Object.freeze({ bg: "#111111", inset: "#242424", fg: "#EDEDED", fg1: "#C8C8C8", muted: "#9B9B9B", rule: "#707070", soft: "#2A2A2A", good: "#8FBF90" }),
});

const h = (type, style, children) => ({ type, props: { style, children } });
const row = (style, children) => h("div", { display: "flex", flexDirection: "row", ...style }, children);
const col = (style, children) => h("div", { display: "flex", flexDirection: "column", ...style }, children);
const text = (style, value) => h("div", { display: "flex", ...style }, String(value));
const sans = (size, weight, color, extra) => ({ fontFamily: FONTS.sans, fontSize: size, fontWeight: weight, fontStyle: "normal", color, ...extra });
const mono = (size, color, extra) => ({ fontFamily: FONTS.mono, fontSize: size, fontWeight: 400, fontStyle: "normal", color, ...extra });
const svgImg = (svg, width, height, style = {}) => ({
  type: "img",
  props: { src: "data:image/svg+xml;base64," + b64(svg), width, height, style: { display: "flex", flexShrink: 0, ...style } },
});
function b64(s) {
  if (typeof Buffer !== "undefined") return Buffer.from(s).toString("base64");
  return btoa(unescape(encodeURIComponent(s)));
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/* 2026-11-21 -> "November 21, 2026": fixed English, so a card is the same
   on every device. */
export function dayLabel(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  return m ? `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}` : "";
}
const num1 = (v) => { const n = Number(v); return !Number.isFinite(n) ? "0" : Number.isInteger(n) ? String(n) : n.toFixed(1); };

/* The numbers under the speed: raw, accuracy, consistency, and the
   test's length (its words for a words test, else how long it ran). */
export function statsOf(m) {
  const out = [];
  if (m.raw != null) out.push({ value: String(Math.round(m.raw)), label: "raw" });
  if (m.acc != null) out.push({ value: `${num1(m.acc)}%`, label: "accuracy" });
  if (m.con != null) out.push({ value: `${num1(m.con)}%`, label: "consistency" });
  if (m.mode === "words" && m.w != null) out.push({ value: String(m.w), label: "words" });
  else if (m.dur != null) out.push({ value: durationLabel(m.dur), label: "time" });
  return out;
}

/* The run's speed, second by second, as a line: an SVG, so it is drawn
   at any size without a chart library. `series` is numbers; fewer than
   two draws nothing. */
export function speedLineSvg(series, width, height, ink, faint) {
  const s = (Array.isArray(series) ? series : []).map(Number).filter((v) => Number.isFinite(v) && v >= 0);
  if (s.length < 2) return "";
  const max = Math.max(...s) * 1.1 || 1;
  const pad = 6;
  const x = (i) => pad + (i * (width - pad * 2)) / (s.length - 1);
  const y = (v) => pad + (height - pad * 2) * (1 - v / max);
  const d = s.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
    + `<line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${height - pad}" stroke="${faint}" stroke-width="2"/>`
    + `<path d="${d}" fill="none" stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

/* The run's chart (release 102): speed and raw speed second by second,
   with a speed axis of three ticks in the person's unit, a seconds axis
   and a key. The lines are an SVG; every label is the card's own text,
   since the build's renderer draws no text inside an embedded picture.
   Null with fewer than two seconds. */
const niceMax = (v) => {
  const step = v > 200 ? 50 : v > 100 ? 20 : 10;
  return Math.max(step, Math.ceil(v / step) * step);
};
export function chartBlock({ series, raw, unit = "wpm", width, height, c, size: fs }) {
  const s = (Array.isArray(series) ? series : []).map(Number).filter((v) => Number.isFinite(v) && v >= 0);
  if (s.length < 2) return null;
  const r = (Array.isArray(raw) ? raw : []).map(Number).filter((v) => Number.isFinite(v) && v >= 0).slice(0, s.length);
  const max = niceMax(Math.max(...s, ...(r.length ? r : [0])));
  const L = Math.round(fs * 2.9), B = Math.round(fs * 1.7), T = Math.round(fs * 0.7);
  const w = width - L, ph = height - B - T;
  const x = (i, n) => (i * w) / (n - 1);
  const y = (v) => ph * (1 - Math.min(v, max) / max);
  const path = (list) => list.map((v, i) => `${i ? "L" : "M"}${x(i, list.length).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const sw = Math.max(3, Math.round(fs / 5));
  const grid = [0, 0.5, 1].map((f) => `<line x1="0" y1="${(ph * (1 - f)).toFixed(1)}" x2="${w}" y2="${(ph * (1 - f)).toFixed(1)}" stroke="${f ? c.soft : c.rule}" stroke-width="${f ? 1.5 : 2}"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${ph}" viewBox="0 0 ${w} ${ph}" overflow="visible">${grid}`
    + (r.length >= 2 ? `<path d="${path(r)}" fill="none" stroke="${c.muted}" stroke-width="${Math.max(2, sw - 2)}" stroke-dasharray="${sw * 2} ${sw * 2}" stroke-linejoin="round"/>` : "")
    + `<path d="${path(s)}" fill="none" stroke="${c.fg}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  const lab = (style, value) => text({ position: "absolute", ...sans(fs, 400, c.muted), ...style }, value);
  const secs = s.length;
  const tSec = (n) => (n >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}` : `${n}s`);
  const kids = [
    { type: "img", props: { src: "data:image/svg+xml;base64," + b64(svg), width: w, height: ph, style: { position: "absolute", left: L, top: T } } },
    ...[0, 0.5, 1].map((f) => lab({ left: 0, width: L - 10, top: T + ph * (1 - f) - fs * 0.62, justifyContent: "flex-end" }, String(Math.round(max * f)))),
    lab({ left: L, top: T + ph + 6 }, "0s"),
    lab({ left: L + w / 2 - fs, top: T + ph + 6 }, tSec(Math.round(secs / 2))),
    lab({ left: L + w - fs * 2.4, top: T + ph + 6, width: fs * 2.4, justifyContent: "flex-end" }, tSec(secs)),
    /* The key, top right: the line for speed, dashes for raw. */
    row({ position: "absolute", right: 0, top: -fs * 0.4, alignItems: "center" }, [
      h("div", { display: "flex", width: fs * 1.4, height: sw, backgroundColor: c.fg }, []),
      text({ ...sans(fs, 400, c.muted), marginLeft: 8 }, unit),
      ...(r.length >= 2 ? [
        h("div", { display: "flex", width: fs * 1.4, height: 0, borderTop: `${Math.max(2, sw - 2)}px dashed ${c.muted}`, marginLeft: fs }, []),
        text({ ...sans(fs, 400, c.muted), marginLeft: 8 }, "raw"),
      ] : []),
    ]),
  ];
  return h("div", { display: "flex", position: "relative", width, height }, kids);
}

function clamp(s, max) {
  const t = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).trimEnd() + "…";
}

/* The geometry of each size. */
const GEO = {
  wide: { pad: 56, brand: 46, name: 28, speed: 150, unit: 38, stat: 40, statLabel: 19, line: 134, axis: 17, chip: 17, foot: 21, excerpt: 0, qr: 0, statCols: 2 },
  square: { pad: 64, brand: 56, name: 32, speed: 190, unit: 44, stat: 46, statLabel: 21, line: 230, axis: 20, chip: 20, foot: 24, excerpt: 112, qr: 0, statCols: 4 },
  story: { pad: 80, brand: 72, name: 40, speed: 260, unit: 56, stat: 60, statLabel: 26, line: 300, axis: 26, chip: 26, foot: 30, excerpt: 200, qr: 280, statCols: 2 },
};

/* The tree for satori. `model` is lib/og/validate.js's result model;
   `opts`: { size, theme, series, text, unit, speed, raw, handle, pic,
   url }; `speed` and `raw` are in `unit`, as the results card shows them. Only
   the handle and picture passed here are drawn: the caller leaves them
   out when the person chose Share without my name. */
export function runCard(model, opts = {}) {
  const size = SIZES[opts.size] ? opts.size : "wide";
  const { width, height } = SIZES[size];
  const g = GEO[size];
  const c = PALETTES[opts.theme] || PALETTES.light;
  const m = model || {};
  const inner = width - g.pad * 2;

  /* The site's mark and name, and the day. */
  const mark = svgImg(markSvg({ cut: "whole", disc: false, size: g.brand, ink: c.fg, paper: c.bg, idSeed: "run-brand" }), Math.round(g.brand * 328 / 400), g.brand);
  const head = row({ alignItems: "center", justifyContent: "space-between", width: "100%" }, [
    row({ alignItems: "center" }, [mark, text({ ...sans(g.name, 600, c.fg), marginLeft: 16, letterSpacing: -0.5 }, SITE.name)]),
    text(sans(g.foot, 400, c.muted), dayLabel(m.date)),
  ]);

  /* The speed, large, in the person's unit, and a mark for a best. */
  /* An empty unit draws none: the build's result cards name a mode
     where the speed would be (release 218), at `speedSize` to fit. */
  const unit = opts.unit ?? "wpm";
  const speedPx = opts.speedSize || g.speed;
  const speedVal = opts.speed ? String(opts.speed) : m.wpmLabel != null ? String(m.wpmLabel) : speedFigure(m.wpm ?? 0);
  /* One name for a best, the card's own, whichever best it was. */
  const best = m.pb === 2 || m.pb === 1 ? "PERSONAL BEST" : "";
  const speed = col({}, [
    row({ alignItems: "flex-end" }, [
      text({ ...sans(speedPx, 600, c.fg), lineHeight: 0.95, letterSpacing: -speedPx / 28 }, speedVal),
      unit ? text({ ...sans(g.unit, 400, c.muted), marginLeft: 16, marginBottom: Math.round(speedPx / 9) }, unit) : text({ display: "flex" }, ""),
    ]),
    best ? row({ marginTop: 14 }, [text({ ...sans(g.statLabel, 600, c.good), letterSpacing: 2, border: `2px solid ${c.good}`, borderRadius: 6, padding: "8px 14px" }, best)]) : text({ display: "flex" }, ""),
  ]);

  const stats = statsOf(m);
  if (opts.raw && stats[0] && stats[0].label === "raw") stats[0] = { value: String(opts.raw), label: "raw" };
  const statCell = (s) => col({ width: Math.floor((size === "wide" ? 440 : inner) / g.statCols), marginBottom: size === "square" ? 0 : 18 }, [
    text({ ...sans(g.stat, 600, c.fg), lineHeight: 1.05 }, s.value),
    text({ ...sans(g.statLabel, 400, c.muted), marginTop: 4 }, s.label),
  ]);
  const statGrid = row({ flexWrap: "wrap", width: size === "wide" ? 440 : inner }, stats.map(statCell));

  const line = chartBlock({ series: opts.series, raw: opts.rawSeries, unit, width: inner, height: g.line, c, size: g.axis });

  const chips = [m.modeLabel, m.langLabel, m.layLabel && m.layLabel !== "QWERTY" ? m.layLabel : null].filter(Boolean)
    .map((label, i) => text({ ...sans(g.chip, 600, c.fg1), letterSpacing: 1, border: `1px solid ${c.rule}`, padding: "6px 12px", marginLeft: i ? 10 : 0 }, label));
  const chipRow = chips.length ? row({ alignItems: "center" }, chips) : null;

  const words = clamp(opts.text, size === "story" ? 260 : 170);
  const excerpt = g.excerpt && words
    ? col({ width: "100%", height: g.excerpt, overflow: "hidden", backgroundColor: c.inset, borderLeft: `4px solid ${c.fg}`, padding: "18px 24px" }, [
      text({ ...mono(size === "story" ? 32 : 26, c.fg1), lineHeight: 1.45, width: "100%" }, words),
    ])
    : null;

  /* The QR code to the run, on the story size only (Q5): dark on white
     in both themes, since some phone cameras cannot read a light code
     on a dark ground. */
  const qr = g.qr && opts.url ? qrSvg(opts.url, { size: g.qr, ink: "#111111", paper: "#FFFFFF", margin: 3 }) : "";
  const qrBlock = qr ? row({ alignItems: "center" }, [
    svgImg(qr, g.qr, g.qr),
    col({ marginLeft: 36, width: inner - g.qr - 36 }, [
      text(sans(g.stat * 0.62, 600, c.fg), "Type the same test."),
      text({ ...sans(g.foot, 400, c.muted), marginTop: 10 }, "Scan to open the run and race it."),
    ]),
  ]) : null;

  /* A card with no numbers but the speed (the build's preview cards,
     release 101) says what the link holds where the numbers would be. */
  const invite = !stats.length && opts.invite
    ? col({ width: 520 }, [
      text({ ...sans(34, 600, c.fg), lineHeight: 1.2 }, "Type the same test."),
      text({ ...sans(24, 400, c.muted), marginTop: 12, lineHeight: 1.35 }, opts.invite),
    ])
    : null;
  /* Who typed it: the picture and the handle, or the site's line. */
  const p = opts.handle ? parsePicture(opts.pic) : null;
  const who = [];
  if (p && p.kind === "mark") {
    /* Dressed as it is everywhere else (opts.dress, share/local-card.js);
       the wide box holds what breaks the circle, so it is drawn larger
       for the head to keep its size. */
    const look = { cut: p.cut, face: p.face, band: p.band, who: p.who, size: g.foot * 2, ink: c.fg, paper: c.inset, idSeed: "run-who", rank: opts.rank };
    const pic = (opts.dress && opts.dress(look)) || markSvg(look);
    const px = Math.round(g.foot * 2 * (/data-outfit="wide"/.test(pic) ? 1.5227 : /data-outfit="ring"/.test(pic) ? 1.1818 : 1));
    who.push(svgImg(pic, px, px, { marginRight: 14 }));
  }
  /* The rank before the codename (plans/guerrilla-theme.md), when the
     run carries one. */
  const rank = opts.handle && opts.rank ? RANK_ART[opts.rank - 1] : null;
  who.push(text(sans(g.foot, opts.handle ? 600 : 400, opts.handle ? c.fg : c.muted), opts.handle ? `typed by ${rank ? `${rank.name} ` : ""}${opts.handle}` : SITE.domain));
  const foot = row({ alignItems: "center", justifyContent: "space-between", width: "100%", borderTop: `1px solid ${c.rule}`, paddingTop: 20 }, [
    row({ alignItems: "center" }, who),
    /* True in both builds: an account is optional where there is one. */
    text(sans(g.foot, 400, c.muted), qr ? SITE.domain : invite ? "free · no account needed" : "Type the same test at guerillatype.com"),
  ]);

  let body;
  if (size === "wide") {
    body = [
      head,
      row({ justifyContent: "space-between", alignItems: invite ? "center" : "flex-end", width: "100%", marginTop: invite ? 92 : 26 }, [speed, invite || statGrid]),
      line ? col({ marginTop: 18 }, [line]) : text({ display: "flex" }, ""),
      row({ justifyContent: "flex-start", marginTop: line ? 14 : 24, height: 40 }, chipRow ? [chipRow] : []),
    ];
  } else {
    body = [
      head,
      col({ marginTop: size === "story" ? 90 : 40 }, [speed]),
      col({ marginTop: size === "story" ? 48 : 34 }, [statGrid]),
      line ? col({ marginTop: size === "story" ? 30 : 26 }, [line]) : text({ display: "flex" }, ""),
      chipRow ? col({ marginTop: 24 }, [chipRow]) : text({ display: "flex" }, ""),
      excerpt ? col({ marginTop: 26 }, [excerpt]) : text({ display: "flex" }, ""),
      qrBlock ? col({ marginTop: 48 }, [qrBlock]) : text({ display: "flex" }, ""),
    ];
  }

  return col({ width, height, backgroundColor: c.bg, fontFamily: FONTS.sans, overflow: "hidden" }, [
    h("div", { display: "flex", width: "100%", height: 3, backgroundColor: c.fg }, []),
    col({ width: "100%", height: height - 3, padding: `${g.pad - 8}px ${g.pad}px ${g.pad - 16}px`, justifyContent: "space-between" }, [
      col({ width: "100%" }, body),
      foot,
    ]),
  ]);
}

export default runCard;
