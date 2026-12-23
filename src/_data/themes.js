/* Colour themes -- the ONE place a theme is defined.
 *
 * Before M7a each theme lived in three places that had to agree by
 * hand: a token block in tokens.css, a swatch row in the header
 * picker (nav/header.njk) and an <option> on /settings/. Eleven
 * themes was already enough for the lists to drift (the header
 * picker had no Gruvbox Light; Settings had no "Light"), and sixty
 * would have been hopeless. So a theme is now one row of data here,
 * and everything else is generated from it:
 *
 *   - the CSS: Light and Dark by eleventy.config.js, which calls
 *     themesCss() and splices the result in right after tokens.css
 *     so the base light/dark tokens cascade underneath, and every
 *     other theme as a file of its own, themeFiles(), loaded only
 *     while it is in use (see DEFAULT_THEMES below);
 *   - both pickers, which loop over `themes` in Nunjucks;
 *   - the brand-mark swap and the picker's light/dark grouping in
 *     main.js, which read the generated data-theme-mode attribute
 *     rather than a hand-kept list of light themes;
 *   - the contrast gate, scripts/check-themes.mjs, which imports this
 *     file and checks every expanded token of every theme.
 *
 * A row holds a PALETTE, not the full token set. Palettes published
 * by upstream projects name a dozen colours (background, a couple of
 * surfaces, text, comments, the rainbow) and nothing more; the site
 * needs nineteen tokens. expand() derives the rest -- the soft and
 * deep accent, the third surface, the soft rule -- by mixing, so
 * every theme has every token and none can be half-defined. The
 * derivation also REPAIRS contrast: upstream palettes are editor
 * palettes, and a comment colour that reads fine at 14 px against a
 * line of code is often too faint for a wall of untyped text. Rather
 * than silently shipping a theme that fails the gate, expand() nudges
 * a failing colour toward the text colour in small steps until it
 * meets the target, which keeps the hue (the thing that makes Nord
 * look like Nord) and changes only how far it sits from the paper.
 * The gate checks the EXPANDED tokens with its own arithmetic, so a
 * bug in the repair would still be caught.
 *
 * Licensing: a palette keeps its own licence beside the site's own
 * code, which is dedicated to the public domain (CC0 1.0), so it may
 * be adopted only from a permissively licensed upstream (MIT, BSD,
 * Apache, CC0...). Each third-party row carries `source` and `licence`, and
 * the gate insists that every such row has a matching entry in
 * THIRD-PARTY-NOTICES.md. Nothing here was copied from any GPL
 * project; where a palette exists under several
 * licences (Monokai, Zenburn) the row names the permissive
 * implementation it was taken from. Rows without `source` are this
 * site's own.
 *
 * Contrast targets, in WCAG 2.x terms, against --bg-0 (the paper):
 *   fg-0 (typed text)            >= 4.5  (AA, normal text)
 *   fg-2 (untyped text)          >= 4.5
 *   bad  (wrong keystroke)       >= 3.0  (it is underlined too)
 *   accent (caret), good, warn,
 *   focus, rule, secondary       >= 3.0  (AA, non-text / UI)
 * and focus >= 3.0 on every other surface it is drawn on (expand).
 * These are the ratios the eleven original themes met, measured
 * before the rewrite; see scripts/check-themes.mjs.
 */

/* ---------- colour arithmetic (sRGB, WCAG 2.x) ---------- */

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex([r, g, b]) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return "#" + c(r) + c(g) + c(b);
}
function chan(v) {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b);
}
function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}
/* mix(a, b, t): t of the way from a to b, in sRGB. Crude but
   predictable, and the results only feed surfaces and rules. */
function mix(a, b, t) {
  const x = hexToRgb(a), y = hexToRgb(b);
  return rgbToHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
}
/* Push `colour` away from `bg` (toward `toward`, which is the text
   colour of the theme) until it reaches `target` contrast. Steps of
   4% keep the hue recognisable; 25 steps reach the text colour
   itself, which by construction passes 4.5, so the loop always
   terminates with a passing colour. */
function ensureContrast(colour, bg, target, toward) {
  let c = colour;
  for (let i = 0; i < 25 && contrast(c, bg) < target; i++) c = mix(c, toward, 0.04 * (i + 1));
  return c;
}

/* ---------- the rows ---------- */

/* Fields: id, name, mode ("light" | "dark"), family (for grouping
   and the notices), source + licence (third-party only), and the
   palette:
     bg      paper                 fg      ink (typed text)
     bgAlt   panel / line surface  fgSoft  secondary text
     bgInset code, kbd, tracks     muted   untyped text, labels
     border  UI boundary           accent  caret, links, active
     good / bad / warn             focus   focus ring (a blue)
     secondary (optional, defaults to focus)
   Anything the palette does not supply is derived in expand(). */
const T = (row) => row;

/* GuerillaType's own palettes (plans/options.md, section 5; 1 November
   2026). A row names only what makes the theme itself: the paper, the
   ink and the accent, a second color when it has one, and its own good,
   bad or warn where the defaults below would clash with it. own() fills
   in the rest before expand() ever sees the row:
     - the panel a small step from the paper toward the ink, and the
       inset a larger one, so the flat look has surfaces to fill;
     - secondary text and untyped text strong enough to read on the
       inset, the surface nearest the ink, and so on every surface (the
       upstream palettes promise only the paper; check-themes holds our
       own rows to all three);
     - the accent and the wrong-key color readable on the panel too;
     - good, bad, warn and a blue focus ring tuned for light or dark
       paper.
   Every name and every color here was chosen for this site. */
const OWN_DEFAULTS = {
  light: { good: "#2B7A3D", bad: "#B8322A", warn: "#8A6410", focus: "#1F5FD1" },
  dark: { good: "#7FCB8A", bad: "#F2766B", warn: "#E5BF66", focus: "#6FA4F5" },
};
function own(id, name, mode, bg, fg, accent, more = {}) {
  const dark = mode === "dark";
  const d = OWN_DEFAULTS[mode];
  const bgAlt = more.bgAlt || mix(bg, fg, dark ? 0.06 : 0.045);
  const bgInset = more.bgInset || mix(bg, fg, dark ? 0.11 : 0.09);
  const onInset = (c) => ensureContrast(c, bgInset, 4.6, fg);
  const onPanel = (c) => ensureContrast(c, bgAlt, 3.1, fg);
  return T({
    id, name, mode, family: "GuerillaType",
    bg, bgAlt, bgInset, fg,
    fgSoft: onInset(more.fgSoft || mix(fg, bg, 0.2)),
    muted: onInset(more.muted || mix(fg, bg, 0.4)),
    border: onPanel(more.border || mix(bg, fg, 0.42)),
    accent: onPanel(accent),
    secondary: more.secondary || d.focus,
    good: more.good || d.good,
    bad: onPanel(more.bad || d.bad),
    warn: more.warn || d.warn,
    focus: more.focus || d.focus,
  });
}

const themes = [
  /* -- the two originals, the same as tokens.css. Release 204 (the owner,
     November 28, 2026: "have the defaults light/dark themes be light high
     contrast/dark high contrast"): muted text is nearly the body color
     and the hairlines show. Black and white since
     31 October 2026 (plans/app.md, decision 4): white paper, neutral
     grey panels for the flat look, which fills surfaces instead of
     drawing borders round them; the warm newsprint paper went with it. -- */
  T({ id: "light", name: "Light", mode: "light", family: "GuerillaType",
    bg: "#FFFFFF", bgAlt: "#F4F4F3", bgInset: "#EBEBE9", bgDeep: "#DEDEDB",
    fg: "#111111", fgSoft: "#333333", muted: "#3A3A3F", border: "#5E5E63", borderSoft: "#6B6B70",
    accent: "#111111", accentSoft: "#333333", accentDeep: "#000000", secondary: "#5A5A5A", secondarySoft: "#333333",
    good: "#2E6B3F", bad: "#B3261E", warn: "#8A6A1F", focus: "#1E6AE8" }),
  T({ id: "dark", name: "Dark", mode: "dark", family: "GuerillaType",
    bg: "#111111", bgAlt: "#1B1B1B", bgInset: "#242424", bgDeep: "#2F2F2F",
    fg: "#EDEDED", fgSoft: "#C8C8C8", muted: "#C8C8CC", border: "#8E8E93", borderSoft: "#6E6E73",
    accent: "#EDEDED", accentSoft: "#C8C8C8", accentDeep: "#FFFFFF", secondary: "#8E877C", secondarySoft: "#C9C2B3",
    good: "#8FBF90", bad: "#E06A5E", warn: "#D9B46A", focus: "#4F7FA8" }),

  /* -- GuerillaType originals, M7a. Three accessibility-minded
     papers; the colourful ones come from the upstream palettes below. -- */
  T({ id: "high-contrast-light", name: "High contrast light", mode: "light", family: "GuerillaType",
    bg: "#FFFFFF", bgAlt: "#FFFFFF", bgInset: "#EDEDED", fg: "#000000", fgSoft: "#1A1A1A", muted: "#3D3D3D",
    border: "#5E5E5E", accent: "#0000CC", good: "#006400", bad: "#C00000", warn: "#7A5A00", focus: "#0033FF" }),
  T({ id: "midnight", name: "Midnight", mode: "dark", family: "GuerillaType",
    bg: "#000000", bgAlt: "#0A0A0A", bgInset: "#161616", fg: "#EDEDED", fgSoft: "#C8C8C8", muted: "#8F8F8F",
    border: "#5C5C5C", accent: "#EDEDED", good: "#7FC98A", bad: "#F07A6A", warn: "#E0C070", focus: "#5B8DEF" }),
  T({ id: "high-contrast-dark", name: "High contrast dark", mode: "dark", family: "GuerillaType",
    bg: "#000000", bgAlt: "#000000", bgInset: "#1C1C1C", fg: "#FFFFFF", fgSoft: "#EAEAEA", muted: "#C0C0C0",
    border: "#9A9A9A", accent: "#FFD700", good: "#3CFF7A", bad: "#FF5C5C", warn: "#FFD700", focus: "#4DA3FF" }),

  /* -- GuerillaType's own palettes, 1 November 2026: light papers.
     Fields after the id and name: mode, paper, ink, accent, then any
     extras. Warm papers first, then pinks and lilacs, blues, greens,
     yellows, grays, and the bold ones last. -- */
  own("bond-paper", "Bond Paper", "light", "#F7F5EF", "#22201C", "#2F5D8A", { secondary: "#9A4B2F" }),
  own("oat-milk", "Oat Milk", "light", "#F3EDE2", "#2B2620", "#A0522D", { secondary: "#4A7566" }),
  own("biscuit-tin", "Biscuit Tin", "light", "#F5E9D3", "#33281C", "#B0442A", { secondary: "#3A6688", bad: "#9E1B46" }),
  own("rice-paper", "Rice Paper", "light", "#F6F3EA", "#1F2420", "#557A35", { secondary: "#8A4E7A" }),
  own("parchment-map", "Parchment Map", "light", "#EFE4CC", "#3A2E1E", "#8A3B1E", { secondary: "#2E5E6E" }),
  own("beeswax-candle", "Beeswax Candle", "light", "#FAF0D2", "#3A2C12", "#A0600E", { secondary: "#5A4A8A" }),
  own("apricot-jam", "Apricot Jam", "light", "#FCEBDD", "#3A2418", "#C0501C", { secondary: "#356A8C", bad: "#A3173F" }),
  own("terracotta-pot", "Terracotta Pot", "light", "#F4E3D7", "#3B2219", "#AD4A2A", { secondary: "#44725A", bad: "#A01848" }),
  own("clay-court", "Clay Court", "light", "#F2DFD0", "#3A231A", "#B0421A", { secondary: "#2B6650", bad: "#9C1745" }),
  own("cinnamon-toast", "Cinnamon Toast", "light", "#F6E7D8", "#3C2618", "#94461A", { secondary: "#55692A" }),
  own("persimmon-tree", "Persimmon Tree", "light", "#FCEEE4", "#351E14", "#C9470F", { secondary: "#3B6B5A", bad: "#A3163F" }),
  own("seashell-cove", "Seashell Cove", "light", "#FBF1EA", "#2E2420", "#BA4F2C", { secondary: "#2B7279", bad: "#A2164A" }),
  own("driftwood-shore", "Driftwood Shore", "light", "#EDE7DF", "#2E2A25", "#94562B", { secondary: "#3A6879" }),
  own("sand-dune", "Sand Dune", "light", "#F2E8D5", "#33291A", "#A25B20", { secondary: "#2B6585" }),
  own("old-paperback", "Old Paperback", "light", "#F4ECD8", "#3B2F20", "#874712", { secondary: "#3B5A76" }),
  own("vintage-postcard", "Vintage Postcard", "light", "#F0E6D6", "#2E2A2A", "#2B6475", { secondary: "#A8372B" }),
  own("peony-petal", "Peony Petal", "light", "#FBEDEF", "#3A1F27", "#B53562", { secondary: "#386A8A" }),
  own("blush-linen", "Blush Linen", "light", "#F6E8E6", "#33242A", "#A8465A", { secondary: "#4A705E" }),
  own("camellia-garden", "Camellia Garden", "light", "#FDF0F3", "#2E1A22", "#C22A61", { secondary: "#237370" }),
  own("rhubarb-fool", "Rhubarb Fool", "light", "#F7E6EA", "#3A1E2A", "#A02651", { secondary: "#56722A" }),
  own("spun-sugar", "Spun Sugar", "light", "#FBF0FA", "#2E1A30", "#B03390", { secondary: "#1F78AA" }),
  own("orchid-house", "Orchid House", "light", "#F7EEF7", "#2E1D33", "#9229A5", { secondary: "#2B7469" }),
  own("wisteria-arbor", "Wisteria Arbor", "light", "#F1ECF7", "#2A2338", "#6A42AA", { secondary: "#3A7464" }),
  own("thistle-down", "Thistle Down", "light", "#EFE9F0", "#2E2533", "#844496", { secondary: "#456A94" }),
  own("lilac-ink", "Lilac Ink", "light", "#F4F0FB", "#241F33", "#563BBA", { secondary: "#A84366" }),
  own("heather-moor", "Heather Moor", "light", "#ECE6EE", "#2C2430", "#853C74", { secondary: "#4A6E4C" }),
  own("hyacinth-bed", "Hyacinth Bed", "light", "#F0EEFA", "#22203A", "#5046C8", { secondary: "#A0561E" }),
  own("harbor-fog", "Harbor Fog", "light", "#E9EEF1", "#1D2B33", "#276A89", { secondary: "#87552B" }),
  own("porcelain-vase", "Porcelain Vase", "light", "#F3F6FA", "#1A2433", "#234DA2", { secondary: "#A2402D" }),
  own("morning-frost", "Morning Frost", "light", "#EEF4F8", "#1C2B38", "#2A6CA6", { secondary: "#744B9A" }),
  own("cornflower-field", "Cornflower Field", "light", "#EEF1FB", "#1F2540", "#3A56D0", { secondary: "#B04A1B" }),
  own("delft-tile", "Delft Tile", "light", "#F2F5FA", "#182A4A", "#1D4B9A", { secondary: "#9C6522" }),
  own("denim-wash", "Denim Wash", "light", "#E6ECF2", "#1A2738", "#315B93", { secondary: "#A04838" }),
  own("glacier-melt", "Glacier Melt", "light", "#EAF3F5", "#15303A", "#0E7086", { secondary: "#654B9A" }),
  own("ice-rink", "Ice Rink", "light", "#F0F7FB", "#142838", "#0A6AB0", { secondary: "#B0305A" }),
  own("blue-note-card", "Blue Note Card", "light", "#E8F0FA", "#102030", "#1D579C", { secondary: "#84471C" }),
  own("watercolor-wash", "Watercolor Wash", "light", "#F2F4F7", "#232838", "#4A60C2", { secondary: "#B0506E" }),
  own("sea-glass", "Sea Glass", "light", "#E7F2EF", "#17302B", "#1C7465", { secondary: "#844A96" }),
  own("celadon-bowl", "Celadon Bowl", "light", "#E9F0E8", "#1E2B22", "#3B7755", { secondary: "#944E30" }),
  own("sage-bundle", "Sage Bundle", "light", "#EDF0E8", "#252B22", "#567134", { secondary: "#744A69" }),
  own("fern-hollow", "Fern Hollow", "light", "#EAF2E6", "#1D2E1C", "#38742B", { secondary: "#2B5A85" }),
  own("pistachio-cream", "Pistachio Cream", "light", "#F0F4E3", "#262E18", "#5C7819", { secondary: "#844766" }),
  own("tea-ceremony", "Tea Ceremony", "light", "#EEF0E2", "#2A2E1C", "#567326", { secondary: "#85392B" }),
  own("lichen-rock", "Lichen Rock", "light", "#E8EAE3", "#262A24", "#5C6E32", { secondary: "#565696" }),
  own("kiwi-slice", "Kiwi Slice", "light", "#F4FAE6", "#1C2A0A", "#457F06", { secondary: "#84399A" }),
  own("legal-pad", "Legal Pad", "light", "#FBF5C8", "#262416", "#2B59A0", { secondary: "#A0304A" }),
  own("lemon-curd", "Lemon Curd", "light", "#FBF6D9", "#2E2A12", "#806000", { secondary: "#3A68A8" }),
  own("mustard-seed", "Mustard Seed", "light", "#F4ECCF", "#2E2814", "#8A6100", { secondary: "#653B84" }),
  own("butter-churn", "Butter Churn", "light", "#FFF8E1", "#2D2615", "#A85A00", { secondary: "#2B6872" }),
  own("poured-concrete", "Poured Concrete", "light", "#E9E9E7", "#1E1E1E", "#B83D18", { secondary: "#2C5A94", bad: "#9E1A4C" }),
  own("pewter-plate", "Pewter Plate", "light", "#E4E6E8", "#22262A", "#43627F", { secondary: "#855636" }),
  own("fresh-snow", "Fresh Snow", "light", "#FBFCFD", "#1B2129", "#36699E", { secondary: "#9A4266" }),
  own("silver-birch", "Silver Birch", "light", "#F1F0EB", "#26261F", "#3B664B", { secondary: "#85563B" }),
  own("large-print", "Large Print", "light", "#FFFEF8", "#000000", "#0040C0", { secondary: "#8A2A00", muted: "#3A3A3A", fgSoft: "#1A1A1A" }),
  own("cobalt-print", "Cobalt Print", "light", "#F5F7FF", "#0D1A4A", "#1238C8", { secondary: "#C02E38" }),
  own("signal-red", "Signal Red", "light", "#FFF6F2", "#2A0F0A", "#C42710", { secondary: "#1D5AA0", bad: "#8C1D40" }),
  own("highlighter-pen", "Highlighter Pen", "light", "#FDFBE6", "#1C1C10", "#BA1580", { secondary: "#00706A" }),
  own("pop-art", "Pop Art", "light", "#FFFDF5", "#111111", "#D0213A", { secondary: "#1C50C8", bad: "#9A1458" }),
  own("primary-poster", "Primary Poster", "light", "#F4EFE3", "#171512", "#1C4A9A", { secondary: "#BE3522" }),
  own("tangram-pieces", "Tangram Pieces", "light", "#FDFDFF", "#1A1A2E", "#CF450E", { secondary: "#2B5FE6" }),
  own("marigold-parade", "Marigold Parade", "light", "#FFF7E0", "#2A1C05", "#B85A00", { secondary: "#74298A" }),
  own("swimming-pool", "Swimming Pool", "light", "#E8F7FA", "#08303A", "#007591", { secondary: "#B84A30" }),
  own("flamingo-lawn", "Flamingo Lawn", "light", "#FFF0F4", "#2E0E1C", "#C82C6B", { secondary: "#1B7552" }),
  own("electric-lilac", "Electric Lilac", "light", "#F5F0FF", "#1E1240", "#6C25EA", { secondary: "#B8286C" }),

  /* -- GuerillaType's own palettes, 1 November 2026: dark papers.
     Grays first, then browns, reds, purples, blues, greens, the glowing
     screens, and the quiet ones last. -- */
  own("graphite-sketch", "Graphite Sketch", "dark", "#1E1F21", "#E2E2DF", "#E8A33D", { secondary: "#6FA0D0" }),
  own("slate-roof", "Slate Roof", "dark", "#1F252B", "#DCE2E8", "#7FB2D9", { secondary: "#D99A6C" }),
  own("ink-well", "Ink Well", "dark", "#14161B", "#E6E8EE", "#8AA8FF", { secondary: "#E39A7A" }),
  own("coal-seam", "Coal Seam", "dark", "#161514", "#E8E3DA", "#F08A3C", { secondary: "#8FB3C9" }),
  own("basalt-cliff", "Basalt Cliff", "dark", "#1C1D1F", "#D9D9D6", "#A3C47A", { secondary: "#C79AD9" }),
  own("late-shift", "Late Shift", "dark", "#121417", "#D8DEE6", "#4FD1C5", { secondary: "#F0A35E" }),
  own("smoke-ring", "Smoke Ring", "dark", "#232325", "#E4E1DC", "#C8A2C8", { secondary: "#8CC0A0" }),
  own("onyx-inlay", "Onyx Inlay", "dark", "#0F0F10", "#EDEDED", "#D4AF37", { secondary: "#7FA8D0" }),
  own("signal-yellow", "Signal Yellow", "dark", "#0A0A0A", "#FFFFFF", "#FFE600", { secondary: "#00C8FF", muted: "#D0D0D0", fgSoft: "#EEEEEE" }),
  own("espresso-bar", "Espresso Bar", "dark", "#1E1612", "#EADBCB", "#D9965B", { secondary: "#8FB8A8" }),
  own("walnut-desk", "Walnut Desk", "dark", "#241B15", "#E7D8C5", "#C8873E", { secondary: "#8AAAC8" }),
  own("leather-bound", "Leather Bound", "dark", "#2A1E17", "#EBDCC6", "#D4A04A", { secondary: "#9DB88A" }),
  own("hearth-coals", "Hearth Coals", "dark", "#1A1210", "#F0DCC8", "#FF7A3D", { secondary: "#E8C25A" }),
  own("cocoa-bean", "Cocoa Bean", "dark", "#22170F", "#E8D6C2", "#E0A36B", { secondary: "#A7C49A" }),
  own("rust-belt", "Rust Belt", "dark", "#241612", "#EED8CC", "#E0673A", { secondary: "#7FB0B8" }),
  own("mahogany-room", "Mahogany Room", "dark", "#2B1714", "#EFDAD2", "#E8885A", { secondary: "#9CC0A8", bad: "#FF6F91" }),
  own("peat-bog", "Peat Bog", "dark", "#1A1712", "#DED7C5", "#B5C56A", { secondary: "#C88A6A" }),
  own("oxblood-leather", "Oxblood Leather", "dark", "#200E10", "#F0DADA", "#E8B86A", { secondary: "#E0525E" }),
  own("merlot-glass", "Merlot Glass", "dark", "#2A1219", "#F2DCE2", "#E86A8A", { secondary: "#9FC2B0", bad: "#FF5A4E" }),
  own("pomegranate-seed", "Pomegranate Seed", "dark", "#23101A", "#F4DCE6", "#FF5C8A", { secondary: "#6CC4C0" }),
  own("brick-kiln", "Brick Kiln", "dark", "#2A1814", "#F0DDD5", "#F07A4E", { secondary: "#8EB4D9", bad: "#FF6F9A" }),
  own("lantern-festival", "Lantern Festival", "dark", "#1F0F12", "#FBE3D5", "#FF8A3D", { secondary: "#FFD15C" }),
  own("ripe-aubergine", "Ripe Aubergine", "dark", "#1F1426", "#E8DDF0", "#C08AF0", { secondary: "#F0A06A" }),
  own("plum-velvet", "Plum Velvet", "dark", "#26152A", "#EEDDF0", "#E07AD0", { secondary: "#8ED0B8" }),
  own("violet-hour", "Violet Hour", "dark", "#1C1830", "#E2DEF5", "#A98BFF", { secondary: "#FFB37A" }),
  own("amethyst-geode", "Amethyst Geode", "dark", "#1A1426", "#E6DEF7", "#B57CFF", { secondary: "#5FD3C4" }),
  own("ultraviolet-lamp", "Ultraviolet Lamp", "dark", "#120A24", "#EDE6FF", "#A066FF", { secondary: "#FF5CB8" }),
  own("blackberry-bramble", "Blackberry Bramble", "dark", "#1C1220", "#EADCEB", "#D06AB0", { secondary: "#9CC86A" }),
  own("cathedral-glass", "Cathedral Glass", "dark", "#120F1F", "#EAE6F7", "#F5C451", { secondary: "#5CC8FF" }),
  own("deep-harbor", "Deep Harbor", "dark", "#0F1A26", "#D8E4EE", "#5AB0E0", { secondary: "#E8A060" }),
  own("navy-blazer", "Navy Blazer", "dark", "#121B2E", "#E0E6F2", "#E8C35A", { secondary: "#8AB4F8" }),
  own("cyanotype-print", "Cyanotype Print", "dark", "#12335E", "#E8F0FA", "#F2D06B", { secondary: "#9FD0F0" }),
  own("lapis-and-gold", "Lapis and Gold", "dark", "#13204A", "#E4E9FA", "#F0C04A", { secondary: "#8FB0FF" }),
  own("night-ferry", "Night Ferry", "dark", "#0E1620", "#D6E0EA", "#F2B544", { secondary: "#6FC0D8" }),
  own("low-orbit", "Low Orbit", "dark", "#0B0F1A", "#DCE3F5", "#7AA7FF", { secondary: "#FF8A65" }),
  own("storm-front", "Storm Front", "dark", "#1A2129", "#D7DEE5", "#6CB4EE", { secondary: "#E6B85C" }),
  own("thunderhead", "Thunderhead", "dark", "#1B1E26", "#E0E4EC", "#FFD24A", { secondary: "#7FB3FF" }),
  own("abyssal-plain", "Abyssal Plain", "dark", "#06121C", "#CFE2F0", "#2FC6E8", { secondary: "#F07F6A" }),
  own("raven-feather", "Raven Feather", "dark", "#101216", "#E1E4EA", "#6E9CFF", { secondary: "#B088FF" }),
  own("boreal-sky", "Boreal Sky", "dark", "#0D1621", "#DCE8F0", "#5CF2B0", { secondary: "#C38BFF" }),
  own("monsoon-rain", "Monsoon Rain", "dark", "#142028", "#D4E3EA", "#7FD1C2", { secondary: "#E2B07A" }),
  own("old-growth", "Old Growth", "dark", "#121C16", "#D9E6DC", "#8CCB7A", { secondary: "#E0B070" }),
  own("moss-stone", "Moss Stone", "dark", "#1B211A", "#DCE3D5", "#A8C46A", { secondary: "#C99AD0" }),
  own("kelp-bed", "Kelp Bed", "dark", "#0E1E1C", "#D2E8E2", "#4FD1A5", { secondary: "#F0A86A" }),
  own("jade-pavilion", "Jade Pavilion", "dark", "#10211D", "#D8EDE6", "#3FCB9B", { secondary: "#F28B82" }),
  own("spruce-ridge", "Spruce Ridge", "dark", "#142019", "#DCE8DF", "#6FCF97", { secondary: "#F2C46D" }),
  own("bottle-green", "Bottle Green", "dark", "#0F1F17", "#DDECE2", "#E8C35A", { secondary: "#7FC8B0" }),
  own("swamp-lantern", "Swamp Lantern", "dark", "#161C12", "#E0E6D2", "#D8E05A", { secondary: "#7AC0B0" }),
  own("teal-lagoon", "Teal Lagoon", "dark", "#0C2226", "#D4ECEE", "#3CD0C8", { secondary: "#FFB070" }),
  own("amber-phosphor", "Amber Phosphor", "dark", "#120C02", "#FFB547", "#FFE0A3", { secondary: "#FF8A3D", muted: "#C98A2E", good: "#9BE07A", bad: "#FF6B5A", focus: "#7FB8FF" }),
  own("green-phosphor", "Green Phosphor", "dark", "#04120A", "#6CF09A", "#C8FFD8", { secondary: "#F0E06A", muted: "#3FA866", good: "#C8F06A", bad: "#FF6A6A", focus: "#6AB8FF" }),
  own("vector-display", "Vector Display", "dark", "#050608", "#E8F7FF", "#00E5FF", { secondary: "#FF3D9A" }),
  own("arcade-cabinet", "Arcade Cabinet", "dark", "#14081F", "#F2E8FF", "#FFD400", { secondary: "#00E0FF" }),
  own("sodium-lamp", "Sodium Lamp", "dark", "#17110A", "#F5D9A8", "#FF9F1C", { secondary: "#8FB8E0" }),
  own("neon-alley", "Neon Alley", "dark", "#0D0B14", "#F2EEFF", "#FF2E88", { secondary: "#2EF2E0" }),
  own("glow-stick", "Glow Stick", "dark", "#0A0F0A", "#EAFFEA", "#9DFF3D", { secondary: "#FF4FD8" }),
  own("hot-sauce", "Hot Sauce", "dark", "#1A0B08", "#FFE8DE", "#FF4A1C", { secondary: "#FFD23D", bad: "#FF7FB0" }),
  own("electric-eel", "Electric Eel", "dark", "#071419", "#E0F9FF", "#00D9FF", { secondary: "#FFE14D" }),
  own("disco-ball", "Disco Ball", "dark", "#120F1C", "#F4F0FF", "#FF66C4", { secondary: "#66E0FF" }),
  own("cassette-deck", "Cassette Deck", "dark", "#18141F", "#EDE6F5", "#FF7A59", { secondary: "#59D6FF", bad: "#FF5C9A" }),
  own("volcanic-glass", "Volcanic Glass", "dark", "#141018", "#ECE6EE", "#FF6A3D", { secondary: "#9A8CFF" }),
  own("moth-wing", "Moth Wing", "dark", "#24221F", "#DCD6CC", "#C9B58A", { secondary: "#8AA8B8" }),
  own("fog-lamp", "Fog Lamp", "dark", "#1E2224", "#D0D6D8", "#E0C27A", { secondary: "#8FB0C0" }),
  own("dusk-field", "Dusk Field", "dark", "#22202A", "#DAD6E2", "#E2A0A0", { secondary: "#A0C4B0" }),
  own("barn-swallow", "Barn Swallow", "dark", "#1D1F27", "#DCDDE4", "#E08A5A", { secondary: "#7AA0D0", bad: "#FF6B81" }),
  own("cellar-door", "Cellar Door", "dark", "#1A1816", "#DDD5C8", "#A8B87A", { secondary: "#C8909A" }),

  /* -- third-party palettes, grouped by family -- */
  //@@THIRD_PARTY@@
  T({ id: "catppuccin-latte", name: "Catppuccin Latte", mode: "light", family: "Catppuccin", source: "https://github.com/catppuccin/catppuccin", licence: "MIT",
    bg: "#eff1f5", bgAlt: "#e6e9ef", bgInset: "#ccd0da", fg: "#4c4f69", fgSoft: "#5c5f77", muted: "#9ca0b0", border: "#bcc0cc",
    accent: "#8839ef", secondary: "#1e66f5", good: "#40a02b", bad: "#d20f39", warn: "#df8e1d", focus: "#1e66f5" }),
  T({ id: "catppuccin-frappe", name: "Catppuccin Frappe", mode: "dark", family: "Catppuccin", source: "https://github.com/catppuccin/catppuccin", licence: "MIT",
    bg: "#303446", bgAlt: "#292c3c", bgInset: "#414559", fg: "#c6d0f5", fgSoft: "#b5bfe2", muted: "#737994", border: "#51576d",
    accent: "#ca9ee6", secondary: "#8caaee", good: "#a6d189", bad: "#e78284", warn: "#e5c890", focus: "#8caaee" }),
  T({ id: "catppuccin-macchiato", name: "Catppuccin Macchiato", mode: "dark", family: "Catppuccin", source: "https://github.com/catppuccin/catppuccin", licence: "MIT",
    bg: "#24273a", bgAlt: "#1e2030", bgInset: "#363a4f", fg: "#cad3f5", fgSoft: "#b8c0e0", muted: "#6e738d", border: "#494d64",
    accent: "#c6a0f6", secondary: "#8aadf4", good: "#a6da95", bad: "#ed8796", warn: "#eed49f", focus: "#8aadf4" }),
  T({ id: "catppuccin", name: "Catppuccin Mocha", mode: "dark", family: "Catppuccin", source: "https://github.com/catppuccin/catppuccin", licence: "MIT",
    bg: "#1e1e2e", bgAlt: "#181825", bgInset: "#313244", fg: "#cdd6f4", fgSoft: "#bac2de", muted: "#6c7086", border: "#45475a",
    accent: "#cba6f7", secondary: "#89b4fa", good: "#a6e3a1", bad: "#f38ba8", warn: "#f9e2af", focus: "#89b4fa" }),
  T({ id: "dracula", name: "Dracula", mode: "dark", family: "Dracula", source: "https://github.com/dracula/dracula-theme", licence: "MIT",
    bg: "#282a36", bgAlt: "#21222c", bgInset: "#44475a", fg: "#f8f8f2", fgSoft: "#ffffff", muted: "#6272a4", border: "#44475a",
    accent: "#bd93f9", secondary: "#bd93f9", good: "#50fa7b", bad: "#ff5555", warn: "#f1fa8c", focus: "#bd93f9" }),
  T({ id: "nord", name: "Nord", mode: "dark", family: "Nord", source: "https://github.com/nordtheme/nord", licence: "MIT",
    bg: "#2e3440", bgAlt: "#3b4252", bgInset: "#434c5e", fg: "#eceff4", fgSoft: "#d8dee9", muted: "#4c566a", border: "#4c566a",
    accent: "#88c0d0", secondary: "#81a1c1", good: "#a3be8c", bad: "#bf616a", warn: "#ebcb8b", focus: "#81a1c1" }),
  T({ id: "nord-light", name: "Nord Light (Snow Storm)", mode: "light", family: "Nord", source: "https://github.com/nordtheme/nord", licence: "MIT",
    bg: "#eceff4", bgAlt: "#e5e9f0", bgInset: "#d8dee9", fg: "#2e3440", fgSoft: "#434c5e", muted: "#4c566a", border: "#d8dee9",
    accent: "#5e81ac", secondary: "#5e81ac", good: "#a3be8c", bad: "#bf616a", warn: "#ebcb8b", focus: "#5e81ac" }),
  T({ id: "gruvbox-dark", name: "Gruvbox Dark", mode: "dark", family: "Gruvbox", source: "https://github.com/morhetz/gruvbox", licence: "MIT/X11 (stated in README; repo has no LICENSE file)",
    bg: "#282828", bgAlt: "#32302f", bgInset: "#3c3836", fg: "#ebdbb2", fgSoft: "#d5c4a1", muted: "#928374", border: "#504945",
    accent: "#fe8019", secondary: "#83a598", good: "#b8bb26", bad: "#fb4934", warn: "#fabd2f", focus: "#83a598" }),
  T({ id: "gruvbox-light", name: "Gruvbox Light", mode: "light", family: "Gruvbox", source: "https://github.com/morhetz/gruvbox", licence: "MIT/X11 (stated in README; repo has no LICENSE file)",
    bg: "#fbf1c7", bgAlt: "#f2e5bc", bgInset: "#ebdbb2", fg: "#3c3836", fgSoft: "#504945", muted: "#928374", border: "#d5c4a1",
    accent: "#af3a03", secondary: "#076678", good: "#79740e", bad: "#9d0006", warn: "#b57614", focus: "#076678" }),
  T({ id: "solarized-dark", name: "Solarized Dark", mode: "dark", family: "Solarized", source: "https://github.com/altercation/solarized", licence: "MIT",
    bg: "#002b36", bgAlt: "#073642", bgInset: "#586e75", fg: "#839496", fgSoft: "#93a1a1", muted: "#586e75", border: "#073642",
    accent: "#268bd2", secondary: "#268bd2", good: "#859900", bad: "#dc322f", warn: "#b58900", focus: "#268bd2" }),
  T({ id: "solarized-light", name: "Solarized Light", mode: "light", family: "Solarized", source: "https://github.com/altercation/solarized", licence: "MIT",
    bg: "#fdf6e3", bgAlt: "#eee8d5", bgInset: "#93a1a1", fg: "#657b83", fgSoft: "#586e75", muted: "#93a1a1", border: "#eee8d5",
    accent: "#268bd2", secondary: "#268bd2", good: "#859900", bad: "#dc322f", warn: "#b58900", focus: "#268bd2" }),
  T({ id: "tokyo-night", name: "Tokyo Night", mode: "dark", family: "Tokyo Night", source: "https://github.com/folke/tokyonight.nvim", licence: "Apache-2.0",
    bg: "#1a1b26", bgAlt: "#16161e", bgInset: "#292e42", fg: "#c0caf5", fgSoft: "#a9b1d6", muted: "#565f89", border: "#3b4261",
    accent: "#7aa2f7", secondary: "#7aa2f7", good: "#9ece6a", bad: "#f7768e", warn: "#e0af68", focus: "#7aa2f7" }),
  T({ id: "tokyonight-storm", name: "Tokyo Night Storm", mode: "dark", family: "Tokyo Night", source: "https://github.com/folke/tokyonight.nvim", licence: "Apache-2.0",
    bg: "#24283b", bgAlt: "#1f2335", bgInset: "#292e42", fg: "#c0caf5", fgSoft: "#a9b1d6", muted: "#565f89", border: "#3b4261",
    accent: "#7aa2f7", secondary: "#7aa2f7", good: "#9ece6a", bad: "#f7768e", warn: "#e0af68", focus: "#7aa2f7" }),
  T({ id: "tokyonight-day", name: "Tokyo Night Day", mode: "light", family: "Tokyo Night", source: "https://github.com/folke/tokyonight.nvim", licence: "Apache-2.0",
    bg: "#e1e2e7", bgAlt: "#d0d5e3", bgInset: "#c4c8da", fg: "#3760bf", fgSoft: "#6172b0", muted: "#848cb5", border: "#a8aecb",
    accent: "#2e7de9", secondary: "#2e7de9", good: "#587539", bad: "#f52a65", warn: "#8c6c3e", focus: "#2e7de9" }),
  T({ id: "rose-pine", name: "Rose Pine", mode: "dark", family: "Rose Pine", source: "https://github.com/rose-pine/rose-pine-theme", licence: "MIT",
    bg: "#191724", bgAlt: "#1f1d2e", bgInset: "#26233a", fg: "#e0def4", fgSoft: "#908caa", muted: "#6e6a86", border: "#403d52",
    accent: "#c4a7e7", secondary: "#9ccfd8", good: "#31748f", bad: "#eb6f92", warn: "#f6c177", focus: "#9ccfd8" }),
  T({ id: "rose-pine-moon", name: "Rose Pine Moon", mode: "dark", family: "Rose Pine", source: "https://github.com/rose-pine/rose-pine-theme", licence: "MIT",
    bg: "#232136", bgAlt: "#2a273f", bgInset: "#393552", fg: "#e0def4", fgSoft: "#908caa", muted: "#6e6a86", border: "#44415a",
    accent: "#c4a7e7", secondary: "#9ccfd8", good: "#3e8fb0", bad: "#eb6f92", warn: "#f6c177", focus: "#9ccfd8" }),
  T({ id: "rose-pine-dawn", name: "Rose Pine Dawn", mode: "light", family: "Rose Pine", source: "https://github.com/rose-pine/rose-pine-theme", licence: "MIT",
    bg: "#faf4ed", bgAlt: "#fffaf3", bgInset: "#f2e9e1", fg: "#575279", fgSoft: "#797593", muted: "#9893a5", border: "#dfdad9",
    accent: "#907aa9", secondary: "#56949f", good: "#286983", bad: "#b4637a", warn: "#ea9d34", focus: "#56949f" }),
  T({ id: "one-dark", name: "One Dark", mode: "dark", family: "One", source: "https://github.com/atom/one-dark-syntax", licence: "MIT",
    bg: "#282c34", bgAlt: "#2d323c", bgInset: "#3e4451", fg: "#abb2bf", fgSoft: "#828997", muted: "#5c6370", border: "#636d83",
    accent: "#528bff", secondary: "#61afef", good: "#98c379", bad: "#e06c75", warn: "#e5c07b", focus: "#61afef" }),
  T({ id: "one-light", name: "One Light", mode: "light", family: "One", source: "https://github.com/atom/one-light-syntax", licence: "MIT",
    bg: "#fafafa", bgAlt: "#f0f0f1", bgInset: "#e5e5e6", fg: "#383a42", fgSoft: "#696c77", muted: "#a0a1a7", border: "#9d9d9f",
    accent: "#526fff", secondary: "#4078f2", good: "#50a14f", bad: "#e45649", warn: "#c18401", focus: "#4078f2" }),
  T({ id: "github-dark", name: "GitHub Dark", mode: "dark", family: "GitHub", source: "https://github.com/primer/github-vscode-theme", licence: "MIT",
    bg: "#0d1117", bgAlt: "#161b22", bgInset: "#21262d", fg: "#c9d1d9", fgSoft: "#8b949e", muted: "#8b949e", border: "#30363d",
    accent: "#58a6ff", secondary: "#58a6ff", good: "#3fb950", bad: "#ff7b72", warn: "#d29922", focus: "#58a6ff" }),
  T({ id: "github-light", name: "GitHub Light", mode: "light", family: "GitHub", source: "https://github.com/primer/github-vscode-theme", licence: "MIT",
    bg: "#ffffff", bgAlt: "#f6f8fa", bgInset: "#eaeef2", fg: "#24292f", fgSoft: "#57606a", muted: "#6e7781", border: "#d0d7de",
    accent: "#0969da", secondary: "#0969da", good: "#1a7f37", bad: "#cf222e", warn: "#9a6700", focus: "#0969da" }),
  T({ id: "everforest-dark", name: "Everforest Dark", mode: "dark", family: "Everforest", source: "https://github.com/sainnhe/everforest", licence: "MIT",
    bg: "#2d353b", bgAlt: "#232a2e", bgInset: "#3d484d", fg: "#d3c6aa", fgSoft: "#9da9a0", muted: "#859289", border: "#4f585e",
    accent: "#a7c080", secondary: "#7fbbb3", good: "#a7c080", bad: "#e67e80", warn: "#dbbc7f", focus: "#7fbbb3" }),
  T({ id: "everforest-light", name: "Everforest Light", mode: "light", family: "Everforest", source: "https://github.com/sainnhe/everforest", licence: "MIT",
    bg: "#fdf6e3", bgAlt: "#f4f0d9", bgInset: "#e6e2cc", fg: "#5c6a72", fgSoft: "#829181", muted: "#939f91", border: "#e0dcc7",
    accent: "#8da101", secondary: "#3a94c5", good: "#8da101", bad: "#f85552", warn: "#dfa000", focus: "#3a94c5" }),
  T({ id: "kanagawa-wave", name: "Kanagawa Wave", mode: "dark", family: "Kanagawa", source: "https://github.com/rebelot/kanagawa.nvim", licence: "MIT",
    bg: "#1f1f28", bgAlt: "#181820", bgInset: "#2a2a37", fg: "#dcd7ba", fgSoft: "#c8c093", muted: "#727169", border: "#54546d",
    accent: "#7e9cd8", secondary: "#7e9cd8", good: "#98bb6c", bad: "#c34043", warn: "#e6c384", focus: "#7e9cd8" }),
  T({ id: "kanagawa-lotus", name: "Kanagawa Lotus", mode: "light", family: "Kanagawa", source: "https://github.com/rebelot/kanagawa.nvim", licence: "MIT",
    bg: "#f2ecbc", bgAlt: "#dcd5ac", bgInset: "#e7dba0", fg: "#545464", fgSoft: "#43436c", muted: "#8a8980", border: "#a09cac",
    accent: "#4d699b", secondary: "#4d699b", good: "#6f894e", bad: "#c84053", warn: "#77713f", focus: "#4d699b" }),
  T({ id: "ayu-dark", name: "Ayu Dark", mode: "dark", family: "Ayu", source: "https://github.com/ayu-theme/ayu-colors", licence: "MIT",
    bg: "#10141c", bgAlt: "#0d1017", bgInset: "#161a24", fg: "#bfbdb6", fgSoft: "#5a6378", muted: "#5a6673", border: "#1b1f29",
    accent: "#e6b450", secondary: "#39bae6", good: "#aad94c", bad: "#f06b73", warn: "#ffb454", focus: "#39bae6" }),
  T({ id: "ayu-mirage", name: "Ayu Mirage", mode: "dark", family: "Ayu", source: "https://github.com/ayu-theme/ayu-colors", licence: "MIT",
    bg: "#242936", bgAlt: "#1f2430", bgInset: "#282e3b", fg: "#cccac2", fgSoft: "#707a8c", muted: "#6e7c8f", border: "#171b24",
    accent: "#ffcc66", secondary: "#5ccfe6", good: "#d5ff80", bad: "#f28273", warn: "#ffcd66", focus: "#5ccfe6" }),
  T({ id: "ayu-light", name: "Ayu Light", mode: "light", family: "Ayu", source: "https://github.com/ayu-theme/ayu-colors", licence: "MIT",
    bg: "#fcfcfc", bgAlt: "#fafafa", bgInset: "#f8f9fa", fg: "#5c6166", fgSoft: "#828e9f", muted: "#adaeb1", border: "#6b7d8f",
    accent: "#f29718", secondary: "#55b4d4", good: "#86b300", bad: "#e65050", warn: "#eba400", focus: "#55b4d4" }),
  T({ id: "material-oceanic", name: "Material Oceanic", mode: "dark", family: "Material", source: "https://github.com/kaicataldo/material.vim", licence: "MIT",
    bg: "#263238", bgAlt: "#1a2327", bgInset: "#2c3b41", fg: "#eeffff", fgSoft: "#b2ccd6", muted: "#546e7a", border: "#37474f",
    accent: "#89ddff", secondary: "#82aaff", good: "#c3e88d", bad: "#ff5370", warn: "#ffcb6b", focus: "#82aaff" }),
  T({ id: "material-palenight", name: "Material Palenight", mode: "dark", family: "Material", source: "https://github.com/kaicataldo/material.vim", licence: "MIT",
    bg: "#292d3e", bgAlt: "#1c1f2b", bgInset: "#343b51", fg: "#a6accd", fgSoft: "#b2ccd6", muted: "#676e95", border: "#4e5579",
    accent: "#89ddff", secondary: "#82aaff", good: "#c3e88d", bad: "#ff5370", warn: "#ffcb6b", focus: "#82aaff" }),
  T({ id: "material-darker", name: "Material Darker", mode: "dark", family: "Material", source: "https://github.com/kaicataldo/material.vim", licence: "MIT",
    bg: "#212121", bgAlt: "#171717", bgInset: "#2c2c2c", fg: "#eeffff", fgSoft: "#b2ccd6", muted: "#545454", border: "#424242",
    accent: "#89ddff", secondary: "#82aaff", good: "#c3e88d", bad: "#ff5370", warn: "#ffcb6b", focus: "#82aaff" }),
  T({ id: "material-lighter", name: "Material Lighter", mode: "light", family: "Material", source: "https://github.com/kaicataldo/material.vim", licence: "MIT",
    bg: "#fafafa", bgAlt: "#ecf0f1", bgInset: "#ebf4f3", fg: "#90a4ae", fgSoft: "#8796b0", muted: "#90a4ae", border: "#b0bec5",
    accent: "#39adb5", secondary: "#6182b8", good: "#91b859", bad: "#e53935", warn: "#ffb62c", focus: "#6182b8" }),
  T({ id: "nightfox", name: "Nightfox", mode: "dark", family: "Nightfox", source: "https://github.com/EdenEast/nightfox.nvim", licence: "MIT",
    bg: "#192330", bgAlt: "#131a24", bgInset: "#2b3b51", fg: "#cdcecf", fgSoft: "#aeafb0", muted: "#738091", border: "#39506d",
    accent: "#719cd6", secondary: "#719cd6", good: "#81b29a", bad: "#c94f6d", warn: "#dbc074", focus: "#719cd6" }),
  T({ id: "dayfox", name: "Dayfox", mode: "light", family: "Nightfox", source: "https://github.com/EdenEast/nightfox.nvim", licence: "MIT",
    bg: "#f6f2ee", bgAlt: "#e4dcd4", bgInset: "#e7d2be", fg: "#3d2b5a", fgSoft: "#643f61", muted: "#837a72", border: "#aab0ad",
    accent: "#2848a9", secondary: "#2848a9", good: "#396847", bad: "#a5222f", warn: "#ac5402", focus: "#2848a9" }),
  T({ id: "nordfox", name: "Nordfox", mode: "dark", family: "Nightfox", source: "https://github.com/EdenEast/nightfox.nvim", licence: "MIT",
    bg: "#2e3440", bgAlt: "#232831", bgInset: "#3e4a5b", fg: "#cdcecf", fgSoft: "#abb1bb", muted: "#60728a", border: "#5a657d",
    accent: "#81a1c1", secondary: "#81a1c1", good: "#a3be8c", bad: "#bf616a", warn: "#ebcb8b", focus: "#81a1c1" }),
  T({ id: "carbonfox", name: "Carbonfox", mode: "dark", family: "Nightfox", source: "https://github.com/EdenEast/nightfox.nvim", licence: "MIT",
    bg: "#161616", bgAlt: "#0c0c0c", bgInset: "#2a2a2a", fg: "#f2f4f8", fgSoft: "#dfdfe0", muted: "#6e6f70", border: "#535353",
    accent: "#78a9ff", secondary: "#78a9ff", good: "#25be6a", bad: "#ee5396", warn: "#08bdba", focus: "#78a9ff" }),
  T({ id: "duskfox", name: "Duskfox", mode: "dark", family: "Nightfox", source: "https://github.com/EdenEast/nightfox.nvim", licence: "MIT",
    bg: "#232136", bgAlt: "#191726", bgInset: "#433c59", fg: "#e0def4", fgSoft: "#cdcbe0", muted: "#817c9c", border: "#4b4673",
    accent: "#c4a7e7", secondary: "#569fba", good: "#a3be8c", bad: "#eb6f92", warn: "#f6c177", focus: "#569fba" }),
  T({ id: "dawnfox", name: "Dawnfox", mode: "light", family: "Nightfox", source: "https://github.com/EdenEast/nightfox.nvim", licence: "MIT",
    bg: "#faf4ed", bgAlt: "#ebe5df", bgInset: "#d0d8d8", fg: "#575279", fgSoft: "#625c87", muted: "#9893a5", border: "#bdbfc9",
    accent: "#286983", secondary: "#286983", good: "#618774", bad: "#b4637a", warn: "#ea9d34", focus: "#286983" }),
  T({ id: "terafox", name: "Terafox", mode: "dark", family: "Nightfox", source: "https://github.com/EdenEast/nightfox.nvim", licence: "MIT",
    bg: "#152528", bgAlt: "#0f1c1e", bgInset: "#293e40", fg: "#e6eaea", fgSoft: "#cbd9d8", muted: "#6d7f8b", border: "#2d4f56",
    accent: "#5a93aa", secondary: "#5a93aa", good: "#7aa4a1", bad: "#e85c51", warn: "#fda47f", focus: "#5a93aa" }),
  T({ id: "oxocarbon-dark", name: "Oxocarbon Dark", mode: "dark", family: "Oxocarbon", source: "https://github.com/nyoom-engineering/oxocarbon.nvim", licence: "MIT",
    bg: "#161616", bgAlt: "#262626", bgInset: "#393939", fg: "#f2f4f8", fgSoft: "#dde1e6", muted: "#525252", border: "#525252",
    accent: "#78a9ff", secondary: "#33b1ff", good: "#42be65", bad: "#ee5396", warn: "#ff6f00", focus: "#33b1ff" }),
  T({ id: "monokai", name: "Monokai", mode: "dark", family: "Monokai", source: "https://github.com/tanvirtin/monokai.nvim", licence: "MIT",
    bg: "#26292c", bgAlt: "#222426", bgInset: "#2e323c", fg: "#f8f8f0", fgSoft: "#e3e3e1", muted: "#8f908a", border: "#4d5154",
    accent: "#a6e22e", secondary: "#66d9ef", good: "#a6e22e", bad: "#f92672", warn: "#e6db74", focus: "#66d9ef" }),
  T({ id: "night-owl", name: "Night Owl", mode: "dark", family: "Night Owl", source: "https://github.com/sdras/night-owl-vscode-theme", licence: "MIT",
    bg: "#011627", bgAlt: "#021320", bgInset: "#1d3b53", fg: "#d6deeb", fgSoft: "#80a4c2", muted: "#637777", border: "#5f7e97",
    accent: "#82aaff", secondary: "#82aaff", good: "#22da6e", bad: "#ef5350", warn: "#ecc48d", focus: "#82aaff" }),
  T({ id: "light-owl", name: "Light Owl", mode: "light", family: "Night Owl", source: "https://github.com/sdras/night-owl-vscode-theme", licence: "MIT",
    bg: "#fbfbfb", bgAlt: "#f0f0f0", bgInset: "#e0e0e0", fg: "#403f53", fgSoft: "#90a7b2", muted: "#989fb1", border: "#d9d9d9",
    accent: "#994cc3", secondary: "#288ed7", good: "#08916a", bad: "#de3d3b", warn: "#e0af02", focus: "#288ed7" }),
  T({ id: "poimandres", name: "Poimandres", mode: "dark", family: "Poimandres", source: "https://github.com/drcmda/poimandres-theme", licence: "MIT",
    bg: "#1b1e28", bgAlt: "#303340", bgInset: "#717cb4", fg: "#a6accd", fgSoft: "#e4f0fb", muted: "#767c9d", border: "#303340",
    accent: "#5de4c7", secondary: "#add7ff", good: "#5de4c7", bad: "#d0679d", warn: "#fffac2", focus: "#add7ff" }),
  T({ id: "vesper", name: "Vesper", mode: "dark", family: "Vesper", source: "https://github.com/raunofreiberg/vesper", licence: "MIT",
    bg: "#101010", bgAlt: "#161616", bgInset: "#232323", fg: "#ffffff", fgSoft: "#a0a0a0", muted: "#8b8b8b", border: "#282828",
    accent: "#ffc799", secondary: "#99ffe4", good: "#99ffe4", bad: "#ff8080", warn: "#ffc799", focus: "#99ffe4" }),
  T({ id: "zenburn", name: "Zenburn", mode: "dark", family: "Zenburn", source: "https://github.com/tinted-theming/schemes", licence: "MIT",
    bg: "#383838", bgAlt: "#404040", bgInset: "#606060", fg: "#dcdccc", fgSoft: "#c0c0c0", muted: "#6f6f6f", border: "#808080",
    accent: "#7cb8bb", secondary: "#7cb8bb", good: "#5f7f5f", bad: "#dca3a3", warn: "#e0cf9f", focus: "#7cb8bb" }),
  T({ id: "melange-dark", name: "Melange Dark", mode: "dark", family: "Melange", source: "https://github.com/savq/melange-nvim", licence: "MIT",
    bg: "#292522", bgAlt: "#34302c", bgInset: "#403a36", fg: "#ece1d7", fgSoft: "#c1a78e", muted: "#867462", border: "#867462",
    accent: "#ebc06d", secondary: "#a3a9ce", good: "#85b695", bad: "#d47766", warn: "#ebc06d", focus: "#a3a9ce" }),
  T({ id: "flexoki-dark", name: "Flexoki Dark", mode: "dark", family: "Flexoki", source: "https://github.com/kepano/flexoki", licence: "MIT",
    bg: "#100f0f", bgAlt: "#1c1b1a", bgInset: "#282726", fg: "#cecdc3", fgSoft: "#878580", muted: "#575653", border: "#343331",
    accent: "#4385be", secondary: "#4385be", good: "#879a39", bad: "#d14d41", warn: "#d0a215", focus: "#4385be" }),
  T({ id: "flexoki-light", name: "Flexoki Light", mode: "light", family: "Flexoki", source: "https://github.com/kepano/flexoki", licence: "MIT",
    bg: "#fffcf0", bgAlt: "#f2f0e5", bgInset: "#e6e4d9", fg: "#100f0f", fgSoft: "#6f6e69", muted: "#b7b5ac", border: "#dad8ce",
    accent: "#205ea6", secondary: "#205ea6", good: "#66800b", bad: "#af3029", warn: "#ad8301", focus: "#205ea6" }),
  T({ id: "moonlight", name: "Moonlight", mode: "dark", family: "Moonlight", source: "https://github.com/atomiks/moonlight-vscode-theme", licence: "MIT",
    bg: "#222436", bgAlt: "#1e2030", bgInset: "#2f334d", fg: "#c8d3f5", fgSoft: "#a9b8e8", muted: "#7a88cf", border: "#444a73",
    accent: "#7cafff", secondary: "#7cafff", good: "#c3e88d", bad: "#ff757f", warn: "#ffc777", focus: "#7cafff" }),
  T({ id: "synthwave-84", name: "SynthWave '84", mode: "dark", family: "SynthWave", source: "https://github.com/robb0wen/synthwave-vscode", licence: "MIT",
    bg: "#262335", bgAlt: "#241b2f", bgInset: "#2a2139", fg: "#ffffff", fgSoft: "#848bbd", muted: "#848bbd", border: "#444251",
    accent: "#ff7edb", secondary: "#03edf9", good: "#72f1b8", bad: "#fe4450", warn: "#fede5d", focus: "#03edf9" }),
  T({ id: "cobalt2", name: "Cobalt2", mode: "dark", family: "Cobalt2", source: "https://github.com/wesbos/cobalt2-vscode", licence: "MIT",
    bg: "#193549", bgAlt: "#15232d", bgInset: "#1f4662", fg: "#ffffff", fgSoft: "#e1efff", muted: "#0088ff", border: "#0d3a58",
    accent: "#ffc600", secondary: "#0088ff", good: "#3ad900", bad: "#ff628c", warn: "#ffc600", focus: "#0088ff" }),
  T({ id: "horizon-dark", name: "Horizon Dark", mode: "dark", family: "Horizon", source: "https://github.com/jolaleye/horizon-theme-vscode", licence: "MIT",
    bg: "#1c1e26", bgAlt: "#232530", bgInset: "#2e303e", fg: "#d5d8da", fgSoft: "#bbbbbb", muted: "#bbbbbb", border: "#2e303e",
    accent: "#e95378", secondary: "#26bbd9", good: "#29d398", bad: "#e95678", warn: "#fac29a", focus: "#26bbd9" }),
  T({ id: "andromeda", name: "Andromeda", mode: "dark", family: "Andromeda", source: "https://github.com/EliverLara/Andromeda", licence: "MIT",
    bg: "#23262e", bgAlt: "#20232a", bgInset: "#3d4352", fg: "#d5ced9", fgSoft: "#746f77", muted: "#a0a1a7", border: "#1b1d23",
    accent: "#00e8c6", secondary: "#7cb7ff", good: "#96e072", bad: "#ee5d43", warn: "#ffe66d", focus: "#7cb7ff" }),
  T({ id: "iceberg-dark", name: "Iceberg Dark", mode: "dark", family: "Iceberg", source: "https://github.com/cocopon/iceberg.vim", licence: "MIT",
    bg: "#161821", bgAlt: "#1e2132", bgInset: "#272c42", fg: "#c6c8d1", fgSoft: "#818596", muted: "#6b7089", border: "#3e445e",
    accent: "#84a0c6", secondary: "#84a0c6", good: "#b4be82", bad: "#e27878", warn: "#e2a478", focus: "#84a0c6" }),
  //@@THIRD_PARTY_END@@
];

/* ---------- derivation ---------- */

const TOKEN_NAMES = [
  "bg-0", "bg-1", "bg-2", "bg-3", "fg-0", "fg-1", "fg-2", "fg-3", "rule", "rule-soft",
  "accent", "accent-soft", "accent-deep", "secondary", "secondary-soft",
  "good", "bad", "warn", "focus",
];

/* How much ink is in the tinted grounds a focus ring can lie on. */
const RING_TINTS = [0.07, 0.11, 0.14];

function expand(t) {
  const dark = t.mode === "dark";
  const away = dark ? "#FFFFFF" : "#000000";   // further from the paper
  const bg = t.bg;
  const fg = ensureContrast(t.fg, bg, 4.5, away);
  const fgSoft = ensureContrast(t.fgSoft || mix(fg, bg, 0.15), bg, 4.5, fg);
  const muted = ensureContrast(t.muted || mix(fg, bg, 0.45), bg, 4.5, fg);
  const accent = ensureContrast(t.accent, bg, 3, fg);
  /* Surfaces carry text too (cards, code, kbd), so an upstream
     "selection" colour that is really a mid-tone is replaced by a
     light tint of the paper rather than shipped as-is. */
  const tint = (from, steps) => { for (const k of steps) { const c = mix(from, fg, k); if (contrast(fg, c) >= 4.5) return c; } return from; };
  const surface = (c, fallback) => (c && contrast(fg, c) >= 4.5 ? c : fallback);
  const bg1 = surface(t.bgAlt, bg);
  const bg2 = surface(t.bgInset, tint(bg, [0.08, 0.05, 0.03]));
  /* Secondary and good are also used as FILLS with page-coloured text
     on them (the game's bonus-word capsules: freeze and clear), and
     those fills sit on the panel surface. So they must reach 4:1
     against the page, for the text on them, and 3:1 against bg-1, for
     the shape. The ordinary 3:1 for an outline or icon was not enough,
     and a dozen of the upstream palettes failed the game's gate. */
  const fillable = (c) => ensureContrast(ensureContrast(c, bg, 4, fg), bg1, 3, fg);
  const secondary = fillable(t.secondary || t.focus);
  const bg3 = surface(t.bgDeep, tint(bg2, [0.12, 0.08, 0.04]));
  /* The focus ring is drawn round things on every surface, not only on
     the paper: the panels, and the tints of the ink that the header's row
     (7%), Search under the pointer (11%), and the phone bar's plate (14%)
     are filled with (navigation.css). It reaches 3:1 on each of them. */
  const ring = [bg, bg1, bg2, bg3, ...RING_TINTS.map((k) => mix(bg, fg, k))].reduce((c, on) => ensureContrast(c, on, 3, fg), t.focus);
  const tokens = {
    "bg-0": bg,
    "bg-1": bg1,
    "bg-2": bg2,
    "bg-3": bg3,
    "fg-0": fg,
    "fg-1": fgSoft,
    "fg-2": muted,
    "fg-3": t.fg3 || muted,
    "rule": ensureContrast(t.border || mix(bg, fg, 0.4), bg, 3, fg),
    "rule-soft": t.borderSoft || mix(bg, fg, 0.14),
    "accent": accent,
    "accent-soft": t.accentSoft || mix(accent, bg, 0.22),
    "accent-deep": t.accentDeep || mix(accent, away, 0.25),
    "secondary": secondary,
    "secondary-soft": t.secondarySoft || mix(secondary, fg, 0.3),
    "good": fillable(t.good),
    "bad": ensureContrast(t.bad, bg, 3, fg),
    "warn": ensureContrast(t.warn, bg, 3, fg),
    "focus": ring,
  };
  return tokens;
}

/* The CSS block for one theme: its tokens. The two originals already
   carry the shadow and color-scheme declarations in tokens.css; every
   theme gets them from modeCss() below, so a dark preset also darkens
   shadows and tells the browser which scrollbar and form-control colors
   to use. */
function themeCss(t) {
  const tok = expand(t);
  const decls = TOKEN_NAMES.map((k) => `--${k}:${tok[k]}`).join(";");
  return `[data-theme="${t.id}"]{${decls}}`;
}

/* The first line of every third-party theme's file. The MIT and Apache
   palettes ask for their copyright notices to travel with the work; this
   line points at them. (It opened global.css while every palette was
   there; global.css now holds only the site's own Light and Dark.) */
const notice = "/*! Colour themes include third-party palettes; notices: /assets/vendor/licenses/colour-themes-LICENSES.txt */";

/* Where each theme's CSS goes (1 November 2026). With 190 themes, all of
   them in global.css cost every page about 12 KB compressed, for
   palettes most visitors never use. So global.css holds only the two
   defaults, Light and Dark, and every other theme is a small file of its
   own, /assets/css/themes/<id>.css, written by eleventy.config.js and
   loaded only while it is in use: by the pre-paint script in base.njk,
   as a parser-inserted stylesheet that holds the first paint until it
   has loaded, and by util/theme-css.js when a theme is chosen later. */
const DEFAULT_THEMES = ["light", "dark"];
const defaults = () => themes.filter((t) => DEFAULT_THEMES.includes(t.id));

/* What both defaults share with others of their kind (color-scheme, the
   shadows, the header toggle's icons) is written once per kind. A
   selector list keeps each theme's own specificity, one attribute. */
const MODE_CSS = {
  dark: {
    shadows: "--shadow-1:0 2px 8px rgba(0,0,0,.40);--shadow-2:0 8px 24px rgba(0,0,0,.50);--shadow-paper:0 1px 2px rgba(0,0,0,.30)",
    paper: "--shadow-paper:0 1px 2px rgba(0,0,0,.30)",
    sun: "block", moon: "none",
  },
  light: {
    shadows: "--shadow-1:0 2px 8px rgba(20,15,10,.08);--shadow-2:0 8px 24px rgba(20,15,10,.10);--shadow-paper:0 1px 2px rgba(20,15,10,.06)",
    paper: "--shadow-paper:0 1px 2px rgba(20,15,10,.06)",
    sun: "none", moon: "block",
  },
};
function modeCss(rows, mode) {
  const sel = rows.filter((t) => t.mode === mode).map((t) => `[data-theme="${t.id}"]`).join(",");
  if (!sel) return "";
  const m = MODE_CSS[mode];
  /* The header toggle shows the sun on a dark paper and the moon on a
     light one; theme-toggle.css only knows the two originals, so the
     rule for every other id is generated here. */
  return `${sel}{color-scheme:${mode};${m.shadows}}`
    + `:is(${sel}) .theme-toggle__sun{display:${m.sun}}:is(${sel}) .theme-toggle__moon{display:${m.moon}}`;
}

/* The defaults, for global.css, spliced in right after tokens.css. */
function themesCss() {
  const rows = defaults();
  return "/* generated from src/_data/themes.js -- do not edit by hand */\n"
    + modeCss(rows, "light") + "\n" + modeCss(rows, "dark") + "\n" + rows.map(themeCss).join("\n") + "\n";
}

/* One theme's own file. The selector is :root[data-theme="id"], one
   class of specificity above the defaults' :root and [data-theme] rules,
   so it wins wherever the file lands in the head: the pre-paint script
   writes it before global.css, so the two download side by side.
   --shadow-1 and --shadow-2 are left out on purpose: base.css sets both
   on :root after every theme block, so no theme's own ever showed, and
   leaving them out keeps every theme looking exactly as it did. A
   third-party palette's file opens with the pointer to its notice. */
function themeFileCss(t) {
  const tok = expand(t);
  const decls = TOKEN_NAMES.map((k) => `--${k}:${tok[k]}`).join(";");
  const m = MODE_CSS[t.mode];
  const sel = `:root[data-theme="${t.id}"]`;
  return (t.source ? notice + "\n" : "")
    + `${sel}{color-scheme:${t.mode};${decls};${m.paper}}`
    + `${sel} .theme-toggle__sun{display:${m.sun}}${sel} .theme-toggle__moon{display:${m.moon}}`
    /* A dark theme shows the guide's dark pictures and hides the light
       ones; a light theme's file says nothing, since light is the
       default (pages/guide-media.css). */
    + (t.mode === "dark" ? `${sel} .gw-shot__img--light{display:none}${sel} .gw-shot__img--dark{display:block}` : "")
    + "\n";
}

/* The files to write: { id: css } for every theme but the defaults. */
function themeFiles() {
  return Object.fromEntries(themes.filter((t) => !DEFAULT_THEMES.includes(t.id)).map((t) => [t.id, themeFileCss(t)]));
}

/* Nunjucks gets the rows with the expanded tokens attached, so a
   picker can draw a swatch without re-deriving anything. */
/* Eleventy hands Nunjucks the module namespace when a data file has
   named exports beside the default, which made `for t in themes`
   iterate nothing. So this file has ONE export: the expanded rows, with
   the generator and the helpers hung on the array as properties for
   eleventy.config.js and scripts/check-themes.mjs. */
const out = themes.map((t) => ({ ...t, tokens: expand(t) }));
Object.assign(out, { rows: themes, expand, themesCss, themeFileCss, themeFiles, DEFAULT_THEMES, notice, TOKEN_NAMES, contrast, luminance, mix, ensureContrast });
export default out;
