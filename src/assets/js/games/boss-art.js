/* The five bosses, drawn for Boss Battle (art/STANDARD.md; plans/
   games.md, rule 2: a game's stage may keep up to five colors). Each is
   one SVG on a 200-unit square, feet at 188, light from the top left:
   ink and paper follow the theme, and each boss has one color of its
   own, --tint (game-boss.css), with a darker side, --shade.

   The parts that move have names the stylesheet and games/boss.js use:
     .ba-brow   lowers as it winds up
     .ba-open   the eyes; .ba-dazed takes their place when it is staggered
     .ba-jaw    The Backspace's lower jaw, opened by the time to its bite
     .ba-hand   The Deadline's long hand, turned by its bar
   Every pose reads as a still, since with reduced motion that is what
   shows. */

const eye = (x, y, r, look = [0, 0]) => `<circle class="ba-paper" cx="${x}" cy="${y}" r="${r}"/><circle class="ba-pupil" cx="${x + look[0]}" cy="${y + look[1]}" r="${(r * 0.45).toFixed(1)}"/>`;
const cross = (x, y, r) => `<path class="ba-line" d="M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}"/>`;
const eyes = (list, r2 = 0.6) => `<g class="ba-open">${list.map((e) => eye(...e)).join("")}</g><g class="ba-dazed">${list.map(([x, y, r]) => `<circle class="ba-paper" cx="${x}" cy="${y}" r="${r}"/>${cross(x, y, r * r2)}`).join("")}</g>`;

export const BOSS_ART = {
  /* A blot that got into the word: mismatched eyes, a struck-out line for
     a mouth, and two wrong keys in its fists. */
  typo: `
    <path class="ba-ink" d="M72 168l-6 20h20l4-18zM116 170l4 18h20l-8-20z"/>
    <path class="ba-tint" d="M100 26c10 0 13 14 23 17 11 3 22-9 30-2 8 8-3 19 1 30 3 9 20 12 20 24s-17 13-20 23c-4 12 8 24 0 33-9 10-22-2-33 2-9 4-11 21-22 21s-13-17-22-21c-11-4-24 8-33-2-8-9 4-21 0-33-3-10-18-11-18-23s17-15 20-24c4-11-7-22 1-30 8-7 19 5 30 2 10-3 13-17 23-17z"/>
    <path class="ba-shade" d="M154 118c-4 12 8 24 0 33-9 10-22-2-33 2-9 4-11 21-22 21-6 0-10-6-13-12 30-2 56-20 68-44z"/>
    <path class="ba-edge" d="M100 26c10 0 13 14 23 17 11 3 22-9 30-2 8 8-3 19 1 30 3 9 20 12 20 24s-17 13-20 23c-4 12 8 24 0 33-9 10-22-2-33 2-9 4-11 21-22 21s-13-17-22-21c-11-4-24 8-33-2-8-9 4-21 0-33-3-10-18-11-18-23s17-15 20-24c4-11-7-22 1-30 8-7 19 5 30 2 10-3 13-17 23-17z"/>
    ${eyes([[80, 82, 19, [4, 3]], [122, 86, 12, [-2, 2]]])}
    <path class="ba-line ba-brow" d="M58 60l40 8M110 70l28-9"/>
    <path class="ba-line" d="M66 122c8-8 14 8 22 0s14 8 22 0 14 8 22 0"/>
    <path class="ba-line" d="M58 130l84-14"/>
    <g transform="rotate(-14 24 128)"><rect class="ba-paper" x="6" y="110" width="36" height="34" rx="7"/><path class="ba-line" d="M17 120l14 14M31 120l-14 14"/></g>
    <g transform="rotate(12 178 130)"><rect class="ba-paper" x="160" y="112" width="36" height="34" rx="7"/><path class="ba-line" d="M171 122h7a5 5 0 010 10v3M178 139.500v.5"/></g>`,

  /* A snail whose shell is a keycap, wound like a spring. */
  slow: `
    <path class="ba-paper" d="M16 188c-6-10 4-16 18-16h92c12 0 18-8 18-22V96c0-12 8-20 19-20s21 9 21 22v52c0 24-16 38-42 38z"/>
    <path class="ba-line" d="M154 80l-12-32M172 80l4-32"/>
    ${eyes([[140, 38, 12, [3, 3]], [177, 38, 12, [1, 3]]])}
    <path class="ba-line ba-brow" d="M126 23l26 6M166 29l26-6"/>
    <path class="ba-line" d="M160 116c6 5 12 5 18 0"/>
    <path class="ba-shade" d="M24 70l14-24h84l14 24v88a14 14 0 01-14 14H38a14 14 0 01-14-14z"/>
    <path class="ba-edge" d="M24 70l14-24h84l14 24v88a14 14 0 01-14 14H38a14 14 0 01-14-14z"/>
    <rect class="ba-tint" x="36" y="42" width="88" height="100" rx="14"/>
    <rect class="ba-edge" x="36" y="42" width="88" height="100" rx="14"/>
    <path class="ba-spiral" d="M82 94c0-5 7-5 8 1 1 9-11 12-17 5-8-10 2-25 16-23 17 3 21 24 9 36-14 13-38 6-43-14"/>`,

  /* A key pressed down once and never up again: arrow for a helmet, teeth
     set, both fists on the desk. */
  shift: `
    <path class="ba-ink" d="M64 174h26v14H56zM110 174h26l8 14h-34z"/>
    <path class="ba-shade" d="M46 92h108v76a10 10 0 01-10 10H56a10 10 0 01-10-10z"/>
    <path class="ba-tint" d="M46 92h92v64a10 10 0 01-10 10H56a10 10 0 01-10-10z"/>
    <path class="ba-edge" d="M46 92h108v76a10 10 0 01-10 10H56a10 10 0 01-10-10z"/>
    <path class="ba-paper" d="M100 12l72 70a6 6 0 01-4 10H32a6 6 0 01-4-10z"/>
    <path class="ba-tint" d="M100 30l30 30h-16v20H86V60H70z"/><path class="ba-line ba-thin" d="M100 30l30 30h-16v20H86V60H70z"/>
    ${eyes([[78, 116, 14, [3, 2]], [122, 116, 14, [-3, 2]]])}
    <path class="ba-line ba-brow" d="M58 99l34 8M142 99l-34 8"/>
    <rect class="ba-paper" x="70" y="140" width="60" height="18" rx="4"/>
    <path class="ba-line ba-thin" d="M85 140v18M100 140v18M115 140v18M70 149h60"/>
    <path class="ba-paper" d="M46 112c-20 4-30 22-28 44h-4a8 8 0 00-8 8v16a8 8 0 008 8h24a8 8 0 008-8v-16c-2-14-2-22 0-28zM154 112c20 4 30 22 28 44h4a8 8 0 018 8v16a8 8 0 01-8 8h-24a8 8 0 01-8-8v-16c2-14 2-22 0-28z"/>`,

  /* The Backspace key itself, its point split into a jaw. */
  back: `
    <path class="ba-ink" d="M104 160h22v28h-30zM156 160h22l6 28h-28z"/>
    <path class="ba-line" d="M186 96c10-4 12-16 6-24"/>
    <g class="ba-jaw"><path class="ba-paper" d="M96 112H18l46 48a10 10 0 007 3h25z"/><path class="ba-tooth" d="M34 113l8-15 8 15zM56 113l8-15 8 15zM78 113l7-15 8 15z"/></g>
    <path class="ba-shade" d="M92 40h84a12 12 0 0112 12v100a12 12 0 01-12 12H92z"/>
    <path class="ba-tint" d="M92 40h72a12 12 0 0112 12v88a12 12 0 01-12 12H92z"/>
    <path class="ba-edge" d="M92 40h84a12 12 0 0112 12v100a12 12 0 01-12 12H92z"/>
    <path class="ba-paper" d="M108 40H71a10 10 0 00-7 3L10 100a4 4 0 003 7h95z"/>
    <path class="ba-tooth" d="M22 107l8 15 8-15zM44 107l8 15 8-15zM66 107l8 15 8-15z"/>
    <circle class="ba-ink" cx="32" cy="88" r="3.500"/>
    ${eyes([[80, 68, 15, [-5, 3]]])}
    <path class="ba-line ba-brow" d="M60 58l40-11"/>
    <path class="ba-line" d="M128 84l30 30M158 84l-30 30"/>`,

  /* An alarm clock that will ring whatever you do. */
  dead: `
    <path class="ba-line ba-leg" d="M58 164l-14 24M142 164l14 24"/>
    <path class="ba-ink" d="M34 183h22v7H34zM144 183h22v7h-22z"/>
    <path class="ba-line" d="M100 40V22"/><rect class="ba-ink" x="88" y="12" width="24" height="11" rx="4"/>
    <path class="ba-tint" d="M22 66a30 30 0 0152-28zM178 66a30 30 0 00-52-28z"/>
    <path class="ba-edge" d="M22 66a30 30 0 0152-28zM178 66a30 30 0 00-52-28z"/>
    <circle class="ba-shade" cx="100" cy="112" r="72"/>
    <path class="ba-tint" d="M100 40a72 72 0 00-51 123A72 72 0 00151 61 72 72 0 00100 40z"/>
    <circle class="ba-edge" cx="100" cy="112" r="72"/>
    <circle class="ba-paper" cx="100" cy="112" r="56"/>
    <path class="ba-line ba-thin" d="M100 60v9M100 155v9M48 112h9M143 112h9M63 75l6 6M137 75l-6 6M63 149l6-6M137 149l-6-6"/>
    ${eyes([[80, 100, 13, [2, 2]], [120, 100, 13, [-2, 2]]])}
    <path class="ba-line ba-brow" d="M62 80l30 9M138 80l-30 9"/>
    <path class="ba-line" d="M82 142c8-9 28-9 36 0"/>
    <g class="ba-hand"><path class="ba-line" d="M100 120V72"/></g><circle class="ba-ink" cx="100" cy="120" r="5"/>`,
};

export const bossSvg = (id) => `<svg class="ba" viewBox="0 0 200 200" aria-hidden="true" focusable="false">${BOSS_ART[id]}</svg>`;
