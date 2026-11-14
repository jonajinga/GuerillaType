/* Palette and type for the Open Graph cards.
 *
 * Plain ESM with no imports: this file is loaded by Node at build time
 * (scripts/gen-og-images.mjs) and is meant to load unchanged inside a
 * Cloudflare Worker later, so it must not touch `fs`, `process` or any
 * Node built-in. Same rule for every other file in lib/og/.
 *
 * The colours are copied from the LIGHT theme block of
 * src/assets/css/partials/tokens.css (the site's default since the
 * 2026-10-01 restyle after The Great Agnostic: ink on near-neutral
 * paper, no chromatic accent). They are copied rather than parsed
 * because a Worker cannot read the CSS file, and a share card is not
 * a place where a missing token should fall back to black. If
 * tokens.css changes, change these -- scripts/check-og-render.mjs
 * does not (and cannot) catch drift here.
 */

export const COLORS = {
  bg: "#F6F5F1",        // --bg-0, paper
  bg1: "#ECEAE4",       // --bg-2, the one inset tint (excerpt panel)
  bg2: "#DEDBD2",       // --bg-3
  fg: "#111111",        // --fg-0, ink
  fg1: "#333333",       // --fg-1, soft ink
  muted: "#5A5A5A",     // --fg-2, eyebrow + footer
  rule: "#908E83",      // --rule, hairlines
  accent: "#111111",    // --accent IS the ink
  secondary: "#5A5A5A", // --secondary, muted ink
  good: "#2E6B3F",      // --good, used for the PB badge
};

/* Card geometry. 1200x630 is the Open Graph 1.91:1 that X, Facebook,
   LinkedIn and Slack all crop to. */
export const CARD = {
  width: 1200,
  height: 630,
  pad: 64,
};

export const FONTS = {
  serif: "EB Garamond",
  sans: "Inter",
  mono: "JetBrains Mono",
};

/* The seven faces in src/assets/fonts/og/. EB Garamond is the latin
   subset Bunny Fonts serves, unpacked from WOFF to a plain sfnt
   (satori reads TrueType, not WOFF); see the README there. `file` is the basename; the
   host (Node glue or Worker) decides where to read it from and hands
   satori the bytes. Weight/style here must match what card.js asks for:
   satori does NOT synthesise a missing weight or slant, it silently
   picks the nearest face it was given, which is how a card ends up
   entirely in italic. */
export const FONT_FILES = [
  { file: "eb-garamond-400.ttf", name: FONTS.serif, weight: 400, style: "normal" },
  { file: "eb-garamond-600.ttf", name: FONTS.serif, weight: 600, style: "normal" },
  { file: "eb-garamond-500-italic.ttf", name: FONTS.serif, weight: 500, style: "italic" },
  { file: "inter-400.ttf", name: FONTS.sans, weight: 400, style: "normal" },
  { file: "inter-600.ttf", name: FONTS.sans, weight: 600, style: "normal" },
  { file: "jetbrains-mono-400.ttf", name: FONTS.mono, weight: 400, style: "normal" },
  { file: "jetbrains-mono-500.ttf", name: FONTS.mono, weight: 500, style: "normal" },
];

export const SITE = {
  domain: "guerillatype.com",
  name: "GuerillaType",
  resultFooter: "guerillatype.com · power to the typists",
  /* Under the numbers on the pre-rendered card a run's link unfurls to. */
  resultInvite: "Open the link to watch the run and type the same test.",
  contentFooter: "Type this on guerillatype.com",
  resultEyebrow: "GUERILLATYPE · TYPING RUN",
};
