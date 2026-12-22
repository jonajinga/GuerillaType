// Phase 2 of the art standard (art/depot/items1, approved November 28,
// 2026), for scripts/depot-art.mjs: every item that does not touch a face,
// new and redrawn, as the site's catalog entries and drawings.
//
//   frames, bandanas, back, neck and flag pieces   drawn on the picture, in
//                                                  the mark's 512 units, as
//                                                  the Depot's other gear
//   backgrounds   behind your picture and name at the head of the You page
//   cursors       the cursor in the typing test
//   nameplates    what your handle sits on, under your picture
//   effects       what plays on the results card when you set a new best
//
// A redrawn item keeps its id, so whoever owns it keeps it and sees the new
// drawing. The variants the owner chose stand under the plain ids: the
// laurel and the signal flare frame A, the Aurora B (the board's answers).
//
// Colors. The art names colors as tokens (art/depot/items1/kit.mjs); here
// each becomes a CSS color that follows the page: the theme's ink and
// paper as var(--ink-c) and var(--paper-c), which the picture sets; a
// material as light-dark(<light>, <dark>), its two drawn tones, chosen by
// the theme's own color-scheme; a background's quiet hue as that hue mixed
// toward the picture's paper, as the board mixed it toward the ground.
import { ALL } from "../../art/depot/items1/index.mjs";
import { color, QUIET, MOTION_CSS, motionRules } from "../../art/depot/items1/kit.mjs";
import { SCENE_HUES } from "../../art/tokens.mjs";
import { compactSvg } from "../../art/parts/geom.mjs";

/* The seed placeholder of depot-art.js. */
const S = "§";
const pct = (k) => Math.round((1 - k) * 1000) / 10;
function css(n, v) {
  if (n === "ink") return "var(--ink-c)";
  if (n === "paper" || n === "ground") return "var(--paper-c)";
  if (SCENE_HUES[n] && v && v[0] === "q") {
    const k = +v.slice(1), h = SCENE_HUES[n];
    return `light-dark(color-mix(in srgb,${h} ${pct(QUIET.light[k])}%,var(--paper-c)),color-mix(in srgb,${h} ${pct(QUIET.dark[k])}%,var(--paper-c)))`;
  }
  const a = color(n, v, "light"), b = color(n, v, "dark");
  return a === b ? a : `light-dark(${a},${b})`;
}
/* An art drawing as a fragment the site draws: the outer <svg> gone, every
   token a style, every id carrying the seed (url(), href and id alike). */
export function toSite(svg, { keepClasses = false } = {}) {
  let s = compactSvg(svg, 1).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  s = s.replace(/ transform="([^"]*)"/g, (m, t) => ` transform="${t.replace(/(translate|rotate)\(([^)]*)\)/g, (mm, fn, a) => `${fn}(${a.split(/[ ,]+/).map((v) => String(Math.round(+v * 10) / 10)).join(" ")})`)}"`);
  s = s.replace(/<([a-zA-Z]+)((?:\s[^>]*?)?)(\/?)>/g, (all, tag, attrs, sl) => {
    const st = [];
    let a = attrs.replace(/\s(fill|stroke|stop-color)="@([A-Za-z]+)(?:\.(hi|lo|ln|dk|q[0-4]))?"/g, (m, at, n, v) => { st.push(`${at}:${css(n, v)}`); return ""; });
    if (!st.length) return all;
    const had = a.match(/\sstyle="([^"]*)"/);
    a = had ? a.replace(had[0], ` style="${st.join(";")};${had[1]}"`) : ` style="${st.join(";")}"${a}`;
    return `<${tag}${a}${sl}>`;
  });
  const ids = new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]).filter((id) => !id.includes(S)));
  for (const id of ids) s = s.split(`id="${id}"`).join(`id="${id}-${S}"`).split(`url(#${id})`).join(`url(#${id}-${S})`).split(`href="#${id}"`).join(`href="#${id}-${S}"`);
  if (/="@[A-Za-z]/.test(s)) throw new Error("depot-phase2: a token is left: " + s.match(/="@[A-Za-z.0-9]+/)[0]);
  if (!keepClasses && /class="/.test(s)) throw new Error("depot-phase2: a class is left");
  return s;
}

/* Site ids: today's ids where the item is redrawn; the variants chosen. */
const SKIP = new Set(["frame-laurel-b", "frame-flare-b", "effect-aurora", "effect-aurora-c"]);
const RENAME = { "effect-aurora-b": "effect-aurora", "flag-green": "flag-flag-green", "flag-red": "flag-flag-red", "flag-blue": "flag-flag-blue" };
const siteId = (it) => RENAME[it.id] || (it.family === "nameplate" ? it.id.replace(/^plate-/, "nameplate-") : it.id);
const NAME = { "effect-aurora-b": "Aurora" };
/* How a Revolutionary item is earned (engine/depot.js, FEATS, checks it). */
export const EARNED = { "frame-flare": "streak-100", "effect-aurora": "legend" };

export function phase2() {
  const items = [], art = {};
  for (const it of ALL) {
    if (SKIP.has(it.id) || it.family === "face") continue;
    const id = siteId(it);
    const slot = it.family;
    const entry = { id, name: NAME[it.id] || it.name, slot, group: slot, grade: it.tier, season: it.season || null };
    let a;
    if (it.family === "frame") {
      a = { kind: "frame", defs: "", draw: toSite(it.piece(1)), small: toSite(it.piece(0)), s32: toSite(it.piece(-1)), s16: toSite(it.piece(-2)) };
    } else if (it.family === "bandana") {
      // the fabric is a layer over the band, inside the picture's circle
      a = { kind: "band", fill: "var(--ink-c)", line: null, defs: "", over: toSite(it.piece(1)), small: toSite(it.piece(0)), s32: toSite(it.piece(-1)), s16: toSite(it.piece(-2)) };
    } else if (["back", "neck", "flag"].includes(it.family)) {
      a = { kind: "gear", layer: it.layer, at: null, defs: "", draw: toSite(it.piece(1)) };
    } else if (it.family === "background") {
      a = { kind: "background", draw: toSite(it.piece(2)), crop: it.crop || null };
    } else if (it.family === "cursor") {
      a = { kind: "cursor", draw: toSite(it.piece(1)), behind: !!it.behind };
    } else if (it.family === "nameplate") {
      a = { kind: "nameplate", draw: plateWords(toSite(it.piece(1))) };
    } else if (it.family === "effect") {
      const body = it.piece(2);
      a = { kind: "effect", draw: toSite(body, { keepClasses: true }), css: motionRules(body) };
    } else continue;
    items.push(entry);
    art[id] = a;
  }
  return { items, art, effectCss: effectCss() };
}

/* A nameplate's words are the site's: its sample rank and handle become
   {{rank}} and {{handle}} ({{RANK}} and {{HANDLE}} when the plate sets them
   in capitals), and its faces the site's own, by their custom properties. */
function plateWords(s) {
  return s.replace(/font-family="Inter, system-ui, sans-serif"/g, 'style="font-family:var(--font-sans)"')
    .replace(/font-family="Iosevka, ui-monospace, monospace"/g, 'style="font-family:var(--font-mono)"')
    .replace(/style="([^"]*)"((?:\s[^>]*)?)\sstyle="([^"]*)"/g, 'style="$1;$3"$2')
    .split(">SCOUT<").join(">{{RANK}}<").split(">BRASSKESTREL482<").join(">{{HANDLE}}<")
    .split(">Scout<").join(">{{rank}}<").split(">BrassKestrel482<").join(">{{handle}}<");
}

/* The effects' motion, played once: one cycle when a new best is set
   ([data-fx="play"] on what holds it), then the still frame, which is the
   drawing as it stands; nothing moves under reduced motion. */
function effectCss() {
  return MOTION_CSS.replace(".gi-a{animation-duration:3s;animation-iteration-count:infinite;", "[data-fx=\"play\"] .gi-a{animation-duration:3s;animation-iteration-count:1;animation-fill-mode:none;")
    .replace(/\.gi-(fall|rise|glide|drift|pop|sway|shimmer|blink|strike|flutter)\{/g, '[data-fx="play"] .gi-$1{');
}
