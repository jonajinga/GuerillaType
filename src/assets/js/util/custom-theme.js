/* A theme built on /settings/ is painted as inline custom properties on
   <html>. Inline style beats every [data-theme] block in the stylesheet,
   so while a built theme is on, changing data-theme changes nothing you
   can see: the header picker's preview stayed put, and choosing a preset
   from the header did nothing at all. Everything that paints, previews or
   removes a built theme goes through here, so the set of tokens it owns is
   known in one place and never confused with the other inline properties
   on <html> (--header-h, the typing font, the font size, the line width). */

/* The eight tokens the builder edits. A theme imported from pasted JSON
   may carry others; paintCustomTheme records those as it paints them. */
export const THEME_TOKENS = ["--bg-0", "--bg-1", "--bg-2", "--fg-0", "--fg-2", "--accent", "--good", "--bad"];

const ROOT = document.documentElement;
const painted = new Set(THEME_TOKENS);
/* Tokens painted before the first frame from the last page's copy
   (base.njk, util/paint-mirror.js) are this module's too, so lifting the
   theme takes them all off. */
for (let i = 0; i < ROOT.style.length; i++) {
  const tok = ROOT.style[i];
  if (/^--[a-z0-9-]+$/i.test(tok) && /^#[0-9a-f]{3,8}$/i.test(ROOT.style.getPropertyValue(tok).trim())) painted.add(tok);
}

/* Values are restricted to hex colours: a pasted theme may hold url(),
   which would fetch from a host the person never agreed to. */
export function paintCustomTheme(tokens) {
  if (!tokens) return;
  Object.keys(tokens).forEach((tok) => {
    const val = tokens[tok];
    if (/^--[a-z0-9-]+$/i.test(tok) && typeof val === "string" && /^#[0-9a-f]{3,8}$/i.test(val)) {
      ROOT.style.setProperty(tok, val);
      painted.add(tok);
    }
  });
}

/* Take a built theme off the page and hand back what was there, so a
   preview can put it back. Returns null when no built theme was on. */
export function liftCustomTheme() {
  const kept = {};
  let any = false;
  painted.forEach((tok) => {
    const val = ROOT.style.getPropertyValue(tok);
    if (val) { kept[tok] = val; any = true; ROOT.style.removeProperty(tok); }
  });
  return any ? kept : null;
}

export function restoreCustomTheme(kept) {
  if (!kept) return;
  Object.keys(kept).forEach((tok) => ROOT.style.setProperty(tok, kept[tok]));
}

export function isCustomThemeChoice(prefs) {
  return !!prefs && typeof prefs.theme === "string" && prefs.theme.indexOf("custom:") === 0;
}
