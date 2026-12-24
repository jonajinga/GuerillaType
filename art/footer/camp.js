/* Direction 2's picture: a camp in ink, at the visitor's own hour and
   month, with a fire that shows whether they have typed today. */
function campArt(m, { hour, month, fire, dark, W = 1920 }) {
  const H = 270, G = 236, c = W / 2, f = (n) => +n.toFixed(1);
  const night = hour < 5 || hour >= 21, low = !night && (hour < 8 || hour >= 18);
  const ink = dark ? "#EDEDED" : "#111111", paper = dark ? "#111111" : "#FFFFFF", mix = (n) => `color-mix(in srgb, ${ink} ${n}%, ${paper})`;
  /* Night is dark in both themes; the drawing in front turns light on it. */
  const sky = night ? "#111111" : low ? mix(dark ? 20 : 16) : mix(dark ? 12 : 5), on = night ? "#EDEDED" : ink, off = night ? "#111111" : paper;
  const far = night ? "#2b2b2b" : mix(low ? 34 : 20), near = night ? "#3d3d3d" : mix(low ? 52 : 36), land = night ? "#EDEDED" : ink;
  const winter = month === 12 || month < 3, fall = month > 8 && month < 12, spring = month > 2 && month < 6;
  const day = (hour - 5) / 16, sx = night ? c + 250 : c - 460 + 920 * day, sy = night ? 58 : 190 - 150 * Math.sin(Math.PI * day);
  let s = `<rect width="${W}" height="${H}" fill="${sky}"/>`;
  if (night) for (let i = 0; i < 46; i++) s += `<circle cx="${(i * 331) % W}" cy="${12 + (i * 67) % 120}" r="${i % 5 ? 1.3 : 2.2}" fill="${on}"/>`;
  s += night ? `<path d="M${sx} ${sy - 26}a26 26 0 1 0 22 40a22 22 0 0 1-22-40Z" fill="${on}"/>` : `<circle cx="${f(sx)}" cy="${f(sy)}" r="27" fill="${low ? on : off}" stroke="${on}" stroke-width="3"/>`;
  s += `<path fill="${far}" d="M0 178C180 120 320 150 470 128S760 90 930 138 1240 84 1420 120 1760 100 ${W} 150V${H}H0Z"/><path fill="${near}" d="M0 206C240 168 430 214 700 190S1130 176 1330 200 1700 170 ${W} 196V${H}H0Z"/>`;
  const pine = (x, h) => { let d = ""; for (let i = 0; i < 4; i++) { const y = G - h + i * h * .2, w = h * (.1 + i * .065); d += `M${f(x)} ${f(y)}L${f(x + w)} ${f(y + h * .3)}H${f(x - w)}Z`; } return `<path fill="${land}" d="${d}M${x - 3} ${G - 14}h6v16h-6Z"/>${winter ? `<path fill="${off}" d="M${f(x)} ${f(G - h)}l${f(h * .055)} ${f(h * .16)}q-${f(h * .03)} -${f(h * .03)} -${f(h * .055)} 0t-${f(h * .055)} 0Z"/>` : ""}`; };
  const birch = (x, h) => `<path d="M${x} ${G + 2}V${G - h}M${x} ${G - h * .45}l${h * .2} -${h * .24}M${x} ${G - h * .6}l-${h * .18} -${h * .2}M${x} ${G - h * .76}l${h * .13} -${h * .16}" fill="none" stroke="${land}" stroke-width="4" stroke-linecap="round"/>${winter ? "" : [[0, -1, 17], [.2, -.72, 15], [-.18, -.82, 14], [.13, -.95, 13]].slice(0, fall ? 2 : 4).map(([a, b, r]) => `<circle cx="${x + a * h}" cy="${G + b * h}" r="${fall ? r * .7 : r}" fill="${land}"/>`).join("")}`;
  for (const [x, h] of [[-820, 150], [-770, 110], [-660, 172], [-575, 120], [-430, 96], [400, 128], [560, 160], [630, 112], [760, 176], [850, 130]]) s += pine(c + x, h);
  s += birch(c - 330, 104) + birch(c + 330, 92);
  s += `<path fill="${land}" d="M${c - 262} ${G + 2}L${c - 190} ${G - 86}L${c - 84} ${G - 76}L${c - 44} ${G + 2}Z"/><path fill="${off}" d="M${c - 190} ${G - 70}L${c - 158} ${G + 2}H${c - 214}Z"/><path fill="${land}" d="M${c - 190} ${G - 70}L${c - 190} ${G + 2}H${c - 214}Z"/>`;
  s += `<path fill="${land}" d="M0 ${G}Q${c * .5} ${G - 7} ${c} ${G}T${W} ${G - 2}V${H}H0Z"/>`;
  if (spring) for (let i = 0; i < 26; i++) s += `<circle cx="${(i * 197) % W}" cy="${G + 9 + (i * 13) % 16}" r="2.6" fill="${off}"/>`;
  if (fall) for (let i = 0; i < 30; i++) s += `<path d="M${(i * 173) % W} ${G + 8 + (i * 11) % 18}l7 -4 5 4 -5 4Z" fill="${off}"/>`;
  if (winter) s += `<path fill="${off}" d="M0 ${G + 6}Q${c * .5} ${G - 1} ${c} ${G + 6}T${W} ${G + 4}V${G + 13}Q${c * 1.4} ${G + 9} ${c} ${G + 14}T0 ${G + 12}Z"/>`;
  /* The fire: laid, lit, or high; then the gorilla, the mark as it is. */
  const x = c + 150, y = G - 2;
  if (fire) s += `<g transform="translate(${x} ${y - 6}) scale(${fire > 1 ? 1.15 : .72})"><path fill="${land}" d="M-2-78C6-58 28-48 28-22C28-4 14 4 0 4S-28-6-26-26C-24-40-16-44-14-56C-8-52-6-46-4-42C0-52-4-64-2-78Z"/><path fill="${off}" d="M3-44C8-32 15-26 14-13C13-4 6 0 0 0S-13-5-12-14C-11-22-5-24-3-31C0-29 1-27 2-24C4-31 3-38 3-44Z"/></g>`;
  s += `<path stroke="${land}" stroke-width="9" stroke-linecap="round" d="M${x - 32} ${y}L${x + 30} ${y - 13}M${x + 32} ${y}L${x - 30} ${y - 13}"/>`;
  s += `<g transform="translate(${c - 24} ${G - 142}) scale(.366)"><g transform="translate(-98 -62)"><path fill="${land}" fill-rule="evenodd" d="${m.body}"/><path fill="${off}" d="${m.boardMark}"/>${m.keys.map(([a, b, w, h]) => `<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="3" fill="${land}"/>`).join("")}${[["paper", m.ear], ...m.band, ...m.faces.calm].map(([k, d]) => `<path fill="${/ink|band$|pupil/.test(k) ? land : off}" fill-rule="evenodd" d="${d}"/>`).join("")}</g></g>`;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
}
