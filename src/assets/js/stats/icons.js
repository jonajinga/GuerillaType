/* Lucide drawings for markup the Stats scripts build. The page carries
   them once, in <template id="stats-icons"> (stats.njk, written there by
   the inlineSvg shortcode), and this hands out a copy by name. Decorative
   always: the words beside an icon carry its meaning. */
export function statsIcon(name) {
  const t = document.getElementById("stats-icons");
  const svg = t && t.content && t.content.querySelector(`.icon--${name}`);
  if (!svg) return "";
  const copy = svg.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  return copy.outerHTML;
}
