/* The person's light theme and dark theme: the theme last used on each
   side, so the light and dark button never drops a chosen one
   (plans/navigation.md, section 5). Kept in this browser as
   tt:theme-pair = { light: { theme, custom }, dark: { theme, custom } },
   where custom is "custom:<id>" when a theme built in Settings was on.

   main.js reads and writes it when the button switches sides. The theme
   grid in Settings and the random theme after a run write it too, so a
   theme chosen either way is the one the button, and Follow my system,
   come back to. */

export const PAIR_KEY = "tt:theme-pair";

export function readPair() {
  try {
    const v = JSON.parse(localStorage.getItem(PAIR_KEY) || "null");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}

export function writePair(pair) {
  try { localStorage.setItem(PAIR_KEY, JSON.stringify(pair)); } catch {}
}

/* Record `theme` as the choice for its side ("light" or "dark"). */
export function rememberSide(mode, theme, custom = null) {
  if ((mode !== "light" && mode !== "dark") || typeof theme !== "string" || !theme) return;
  const pair = readPair();
  pair[mode] = { theme, custom: typeof custom === "string" && custom ? custom : null };
  writePair(pair);
}

/* Which kind of paper is on screen. Every theme block declares
   color-scheme (src/_data/themes.js), so a style read answers for all. */
export const modeNow = () => (getComputedStyle(document.documentElement).colorScheme === "dark" ? "dark" : "light");
