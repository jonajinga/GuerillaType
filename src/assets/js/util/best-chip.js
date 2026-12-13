/* A line that names a best, drawn as a soft chip with its figure in
   bold (the owner, December 12, 2026: "fancier/prettier yet still
   subtle"): "Your first best for numbers and dates: 253.75 wpm.", "A new
   best on this quote: 254.62 wpm.", "A new best for these choices: 41.5
   problems a minute, past 38.0.", "Your best on this quote: 71.20 wpm."
   A first best or a new one is on soft gold, as a first place on a
   board is; a best that stands is on the plain chip of the card's best
   and usual. Every word, the colon and the stop are still in the text;
   only the weight and the ground change. A line of another shape comes
   back as plain escaped text. */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function bestChipHtml(text) {
  const t = String(text);
  const m = /^(.+?): (.+?)(, past .+?)?\.$/.exec(t);
  if (!m) return esc(t);
  const fresh = /^(Your first best|A new best)\b/.test(m[1]);
  return `<span class="results__chip results__chip--best${fresh ? " is-new" : ""}"><span class="results__chip-k">${esc(m[1])}:</span> <b class="results__chip-v">${esc(m[2])}</b>${m[3] ? `<span class="results__chip-k">${esc(m[3])}</span>` : ""}<span class="results__chip-stop">.</span></span>`;
}
