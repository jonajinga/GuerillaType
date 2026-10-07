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
 *   - the CSS token block, by eleventy.config.js, which calls
 *     themesCss() and splices the result in right after tokens.css
 *     so the base light/dark tokens cascade underneath;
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
 * Licensing: this site is proprietary, so a palette may be adopted
 * only from a permissively licensed upstream (MIT, BSD, Apache,
 * CC0...). Each third-party row carries `source` and `licence`, and
 * the gate insists that every such row has a matching entry in
 * THIRD-PARTY-NOTICES.md. Nothing here was copied from MonkeyType or
 * any other GPL project; where a palette exists under several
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
 * These are the ratios the eleven original themes met, measured
 * before the rewrite; see scripts/check-themes.mjs.
 */

/* ---------- colour arithmetic (sRGB, WCAG 2.x) ---------- */

export function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex([r, g, b]) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return "#" + c(r) + c(g) + c(b);
}
function chan(v) {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b);
}
export function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}
/* mix(a, b, t): t of the way from a to b, in sRGB. Crude but
   predictable, and the results only feed surfaces and rules. */
export function mix(a, b, t) {
  const x = hexToRgb(a), y = hexToRgb(b);
  return rgbToHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
}
/* Push `colour` away from `bg` (toward `toward`, which is the text
   colour of the theme) until it reaches `target` contrast. Steps of
   4% keep the hue recognisable; 25 steps reach the text colour
   itself, which by construction passes 4.5, so the loop always
   terminates with a passing colour. */
export function ensureContrast(colour, bg, target, toward) {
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

export const themes = [
  /* -- the two originals, unchanged from tokens.css -- */
  T({ id: "light", name: "Light", mode: "light", family: "GuerillaType",
    bg: "#F6F5F1", bgAlt: "#F6F5F1", bgInset: "#ECEAE4", bgDeep: "#DEDBD2",
    fg: "#111111", fgSoft: "#333333", muted: "#5A5A5A", border: "#908E83", borderSoft: "#D5D3C9",
    accent: "#111111", accentSoft: "#333333", accentDeep: "#000000", secondary: "#5A5A5A", secondarySoft: "#333333",
    good: "#2E6B3F", bad: "#B3261E", warn: "#8A6A1F", focus: "#1E6AE8" }),
  T({ id: "dark", name: "Dark", mode: "dark", family: "GuerillaType",
    bg: "#12110E", bgAlt: "#12110E", bgInset: "#1D1B17", bgDeep: "#2A2722",
    fg: "#EEE8D8", fgSoft: "#C9C2B3", muted: "#8E877C", border: "#6E685D", borderSoft: "#38332C",
    accent: "#EEE8D8", accentSoft: "#C9C2B3", accentDeep: "#FFFFFF", secondary: "#8E877C", secondarySoft: "#C9C2B3",
    good: "#8FBF90", bad: "#E06A5E", warn: "#D9B46A", focus: "#4F7FA8" }),

  /* -- GuerillaType originals, M7a -- */
  T({ id: "sepia", name: "Sepia", mode: "light", family: "GuerillaType",
    bg: "#F3E9D7", bgAlt: "#EEE2CC", bgInset: "#E4D5BA", fg: "#2B2118", fgSoft: "#4A3B2E", muted: "#6B5A49",
    border: "#9C8A72", accent: "#8A4B2A", good: "#3F6B3A", bad: "#A8321F", warn: "#8A6218", focus: "#2B63B8" }),
  T({ id: "linen", name: "Linen", mode: "light", family: "GuerillaType",
    bg: "#FAF7F2", bgAlt: "#F4EFE6", bgInset: "#EAE3D6", fg: "#26231F", fgSoft: "#4C4741", muted: "#625B53",
    border: "#A39C91", accent: "#6B5438", good: "#2F6A42", bad: "#B2271F", warn: "#866414", focus: "#1F62D6" }),
  T({ id: "mist", name: "Mist", mode: "light", family: "GuerillaType",
    bg: "#EEF2F4", bgAlt: "#E6ECEF", bgInset: "#D9E2E6", fg: "#1C262B", fgSoft: "#3B4950", muted: "#56666E",
    border: "#8A9BA3", accent: "#2E5E73", good: "#2C6B4A", bad: "#B22D2D", warn: "#7F6218", focus: "#1D5FCC" }),
  T({ id: "meadow", name: "Meadow", mode: "light", family: "GuerillaType",
    bg: "#F1F5EC", bgAlt: "#E9EFE1", bgInset: "#DCE5D0", fg: "#1F2A1C", fgSoft: "#3D4A38", muted: "#56644F",
    border: "#8E9C85", accent: "#3A6B2E", good: "#2E6B3F", bad: "#B03024", warn: "#7F6418", focus: "#1F5FCF" }),
  T({ id: "lavender", name: "Lavender", mode: "light", family: "GuerillaType",
    bg: "#F4F1F9", bgAlt: "#EDE8F5", bgInset: "#E1DAEE", fg: "#241F33", fgSoft: "#443C5A", muted: "#5E5676",
    border: "#9A91B0", accent: "#5B3F9E", good: "#2E6B49", bad: "#B32A3C", warn: "#83621C", focus: "#2A5BD8" }),
  T({ id: "high-contrast-light", name: "High contrast light", mode: "light", family: "GuerillaType",
    bg: "#FFFFFF", bgAlt: "#FFFFFF", bgInset: "#EDEDED", fg: "#000000", fgSoft: "#1A1A1A", muted: "#3D3D3D",
    border: "#5E5E5E", accent: "#0000CC", good: "#006400", bad: "#C00000", warn: "#7A5A00", focus: "#0033FF" }),
  T({ id: "midnight", name: "Midnight", mode: "dark", family: "GuerillaType",
    bg: "#000000", bgAlt: "#0A0A0A", bgInset: "#161616", fg: "#EDEDED", fgSoft: "#C8C8C8", muted: "#8F8F8F",
    border: "#5C5C5C", accent: "#EDEDED", good: "#7FC98A", bad: "#F07A6A", warn: "#E0C070", focus: "#5B8DEF" }),
  T({ id: "high-contrast-dark", name: "High contrast dark", mode: "dark", family: "GuerillaType",
    bg: "#000000", bgAlt: "#000000", bgInset: "#1C1C1C", fg: "#FFFFFF", fgSoft: "#EAEAEA", muted: "#C0C0C0",
    border: "#9A9A9A", accent: "#FFD700", good: "#3CFF7A", bad: "#FF5C5C", warn: "#FFD700", focus: "#4DA3FF" }),
  T({ id: "ink", name: "Ink", mode: "dark", family: "GuerillaType",
    bg: "#0F1419", bgAlt: "#131920", bgInset: "#1C242D", fg: "#DCE3EA", fgSoft: "#B6C0CA", muted: "#8392A0",
    border: "#55636F", accent: "#8FB8D8", good: "#8CC594", bad: "#E8766B", warn: "#D9B76A", focus: "#5A8FD6" }),
  T({ id: "ember", name: "Ember", mode: "dark", family: "GuerillaType",
    bg: "#1A1210", bgAlt: "#201613", bgInset: "#2B1E19", fg: "#F0E2D6", fgSoft: "#CDB9AA", muted: "#9B8678",
    border: "#6B5648", accent: "#E8875A", good: "#9DC08B", bad: "#F06B5B", warn: "#E6B566", focus: "#6B93C9" }),
  T({ id: "forest", name: "Forest", mode: "dark", family: "GuerillaType",
    bg: "#101712", bgAlt: "#151D17", bgInset: "#1E2A21", fg: "#DDE8DC", fgSoft: "#B5C6B5", muted: "#86998A",
    border: "#546656", accent: "#9BCB8E", good: "#8ED08A", bad: "#EC7568", warn: "#D9B968", focus: "#5A93CF" }),
  T({ id: "slate", name: "Slate", mode: "dark", family: "GuerillaType",
    bg: "#1E2228", bgAlt: "#232830", bgInset: "#2C323B", fg: "#E2E6EB", fgSoft: "#BEC5CE", muted: "#8E98A4",
    border: "#5B6572", accent: "#C4CCD6", good: "#8FC69A", bad: "#EC7A72", warn: "#D8BB6E", focus: "#5F93D9" }),
  T({ id: "plum", name: "Plum", mode: "dark", family: "GuerillaType",
    bg: "#1B1420", bgAlt: "#211927", bgInset: "#2C2234", fg: "#ECE2F0", fgSoft: "#C8BAD0", muted: "#978AA2",
    border: "#64566F", accent: "#D7A6E6", good: "#99CC95", bad: "#EF7A86", warn: "#E0BC6E", focus: "#7C92E6" }),
  T({ id: "terminal-green", name: "Terminal green", mode: "dark", family: "GuerillaType",
    bg: "#0B0F0B", bgAlt: "#0F150F", bgInset: "#172017", fg: "#9CF59C", fgSoft: "#7ED47E", muted: "#5FA35F",
    border: "#3F6F3F", accent: "#33FF33", good: "#33FF33", bad: "#FF6B5B", warn: "#E3D36C", focus: "#5AA9FF" }),
  T({ id: "terminal-amber", name: "Terminal amber", mode: "dark", family: "GuerillaType",
    bg: "#100C06", bgAlt: "#16110A", bgInset: "#211A10", fg: "#FFC46B", fgSoft: "#E0A850", muted: "#B07F38",
    border: "#7A5A28", accent: "#FFB000", good: "#9CD47E", bad: "#FF6F5E", warn: "#FFB000", focus: "#6AA8FF" }),

  T({ id: "pastel-dark", name: "Pastel dark", mode: "dark", family: "GuerillaType", bg: "#202127", bgAlt: "#25262D", bgInset: "#30313A", fg: "#ECEBF3", fgSoft: "#C9C8D4", muted: "#9A99A8", border: "#636272", accent: "#F5B8D0", good: "#A8E0B0", bad: "#F59A93", warn: "#F2D48A", focus: "#8FB4F2" }),
  T({ id: "coral", name: "Coral", mode: "light", family: "GuerillaType", bg: "#FBF1EE", bgAlt: "#F6E7E2", bgInset: "#EED8D1", fg: "#2E1F1B", fgSoft: "#4F3A34", muted: "#6E564F", border: "#A88B82", accent: "#B5452E", good: "#2F6B47", bad: "#B0261F", warn: "#866014", focus: "#1F62D6" }),
  T({ id: "sky", name: "Sky", mode: "light", family: "GuerillaType", bg: "#EEF5FB", bgAlt: "#E4EEF7", bgInset: "#D6E4F1", fg: "#152331", fgSoft: "#334556", muted: "#4E6072", border: "#8AA0B4", accent: "#1F5E9E", good: "#2A6B49", bad: "#B22D2D", warn: "#7F6218", focus: "#1D5FCC" }),
  T({ id: "sand", name: "Sand", mode: "light", family: "GuerillaType", bg: "#F7F0DC", bgAlt: "#F1E8CE", bgInset: "#E7DBB8", fg: "#2A2415", fgSoft: "#4A4129", muted: "#665B3E", border: "#A3956C", accent: "#7A5A12", good: "#3C6A2E", bad: "#AD2E1F", warn: "#8A6218", focus: "#2458C7" }),
  T({ id: "paper-grey", name: "Paper grey", mode: "light", family: "GuerillaType", bg: "#E9E9E7", bgAlt: "#E1E1DE", bgInset: "#D4D4D0", fg: "#1B1B1A", fgSoft: "#3A3A38", muted: "#565654", border: "#8C8C88", accent: "#1B1B1A", good: "#2E6B3F", bad: "#B3261E", warn: "#8A6A1F", focus: "#1E6AE8" }),
  T({ id: "nocturne", name: "Nocturne", mode: "dark", family: "GuerillaType", bg: "#14131F", bgAlt: "#191826", bgInset: "#242236", fg: "#E6E3F2", fgSoft: "#C1BDD4", muted: "#918CA8", border: "#5E5978", accent: "#A9A1E8", good: "#93CC98", bad: "#F07A80", warn: "#E2BE6F", focus: "#7A93E8" }),
  T({ id: "charcoal", name: "Charcoal", mode: "dark", family: "GuerillaType", bg: "#232323", bgAlt: "#282828", bgInset: "#333333", fg: "#E8E8E8", fgSoft: "#C4C4C4", muted: "#979797", border: "#666666", accent: "#E8E8E8", good: "#8FC792", bad: "#EC7466", warn: "#D9BA6C", focus: "#6A97DB" }),
  T({ id: "moss", name: "Moss", mode: "dark", family: "GuerillaType", bg: "#171A12", bgAlt: "#1C2016", bgInset: "#272C1F", fg: "#E2E6D2", fgSoft: "#BDC3A8", muted: "#8F967A", border: "#5E654B", accent: "#C9D47A", good: "#9BCB7E", bad: "#EB7468", warn: "#DDB868", focus: "#6E9BD1" }),
  T({ id: "rust", name: "Rust", mode: "dark", family: "GuerillaType", bg: "#1C1512", bgAlt: "#221A16", bgInset: "#2E241F", fg: "#F1E4DA", fgSoft: "#CDBBAE", muted: "#9E8A7C", border: "#6E5A4C", accent: "#D9773F", good: "#9CC58B", bad: "#F26B5B", warn: "#E4B562", focus: "#6F95C8" }),
  T({ id: "aurora", name: "Aurora", mode: "dark", family: "GuerillaType", bg: "#0E1A1C", bgAlt: "#122022", bgInset: "#1B2D30", fg: "#DCEDEE", fgSoft: "#B3CBCC", muted: "#829FA1", border: "#4E6B6D", accent: "#6FD6C2", good: "#8AD39B", bad: "#EF7B74", warn: "#DDC06C", focus: "#5F9ED6" }),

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
  //@@THIRD_PARTY_END@@
];

/* ---------- derivation ---------- */

const TOKEN_NAMES = [
  "bg-0", "bg-1", "bg-2", "bg-3", "fg-0", "fg-1", "fg-2", "fg-3", "rule", "rule-soft",
  "accent", "accent-soft", "accent-deep", "secondary", "secondary-soft",
  "good", "bad", "warn", "focus",
];
export { TOKEN_NAMES };

export function expand(t) {
  const dark = t.mode === "dark";
  const away = dark ? "#FFFFFF" : "#000000";   // further from the paper
  const bg = t.bg;
  const fg = ensureContrast(t.fg, bg, 4.5, away);
  const fgSoft = ensureContrast(t.fgSoft || mix(fg, bg, 0.15), bg, 4.5, fg);
  const muted = ensureContrast(t.muted || mix(fg, bg, 0.45), bg, 4.5, fg);
  const accent = ensureContrast(t.accent, bg, 3, fg);
  const secondary = ensureContrast(t.secondary || t.focus, bg, 3, fg);
  /* Surfaces carry text too (cards, code, kbd), so an upstream
     "selection" colour that is really a mid-tone is replaced by a
     light tint of the paper rather than shipped as-is. */
  const tint = (from, steps) => { for (const k of steps) { const c = mix(from, fg, k); if (contrast(fg, c) >= 4.5) return c; } return from; };
  const surface = (c, fallback) => (c && contrast(fg, c) >= 4.5 ? c : fallback);
  const bg1 = surface(t.bgAlt, bg);
  const bg2 = surface(t.bgInset, tint(bg, [0.08, 0.05, 0.03]));
  const tokens = {
    "bg-0": bg,
    "bg-1": bg1,
    "bg-2": bg2,
    "bg-3": surface(t.bgDeep, tint(bg2, [0.12, 0.08, 0.04])),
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
    "good": ensureContrast(t.good, bg, 3, fg),
    "bad": ensureContrast(t.bad, bg, 3, fg),
    "warn": ensureContrast(t.warn, bg, 3, fg),
    "focus": ensureContrast(t.focus, bg, 3, fg),
  };
  return tokens;
}

/* The CSS block for one theme. The two originals already carry the
   shadow and colour-scheme declarations in tokens.css; every theme
   gets them here so a dark preset also darkens shadows and tells
   the browser which scrollbar and form-control colours to use. */
export function themeCss(t) {
  const tok = expand(t);
  const decls = TOKEN_NAMES.map((k) => `--${k}:${tok[k]}`).join(";");
  const shadows = t.mode === "dark"
    ? "--shadow-1:0 2px 8px rgba(0,0,0,.40);--shadow-2:0 8px 24px rgba(0,0,0,.50);--shadow-paper:0 1px 2px rgba(0,0,0,.30)"
    : "--shadow-1:0 2px 8px rgba(20,15,10,.08);--shadow-2:0 8px 24px rgba(20,15,10,.10);--shadow-paper:0 1px 2px rgba(20,15,10,.06)";
  /* The header toggle shows the sun on a dark paper and the moon on a
     light one; theme-toggle.css only knows the two originals, so the
     rule for every other id is generated here. */
  const icon = t.mode === "dark"
    ? `[data-theme="${t.id}"] .theme-toggle__sun{display:block}[data-theme="${t.id}"] .theme-toggle__moon{display:none}`
    : `[data-theme="${t.id}"] .theme-toggle__sun{display:none}[data-theme="${t.id}"] .theme-toggle__moon{display:block}`;
  return `[data-theme="${t.id}"]{color-scheme:${t.mode};${decls};${shadows}}${icon}`;
}

export function themesCss() {
  return "/* generated from src/_data/themes.js -- do not edit by hand */\n" + themes.map(themeCss).join("\n") + "\n";
}

/* Nunjucks gets the rows with the expanded tokens attached, so a
   picker can draw a swatch without re-deriving anything. */
export default function () {
  return themes.map((t) => ({ ...t, tokens: expand(t) }));
}
