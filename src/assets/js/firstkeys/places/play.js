/* Play (plans/young-children.md, release Y2): a field at night where any key
   does something of its own. There is no asking and no end. Every letter of
   the layout is a firefly asleep in the grass, set out as the keys are, row
   over row, so that a child who presses about finds that each key has its
   own place; a key wakes its firefly for a moment, with its letter and its
   note. It is where a child of four begins, and where anyone may rest. */
import { v, sky, pine, tent, label, frog, finish, tree } from "../places.js";

/* `rows` is the layout's letters, row by row, each with how far in its row begins, in widths of a key. */
export default function play(rows) {
  const wide = Math.max(...rows.map((r) => r.in + r.keys.length)), step = Math.min(58, 560 / wide), x0 = 600 - (wide * step) / 2 + step / 2;
  let at = 0;
  const flies = rows.map((r, j) => r.keys.map((k, i) => {
    if (!k.letter) return "";
    const x = x0 + (r.in + i) * step, y = 150 + j * 96 + ((i + j) % 2 ? 10 : -8);
    return `<g class="fkp-h" data-at="${at++}" data-ch="${k.ch}" transform="translate(${x.toFixed(1)} ${y})"><circle r="4" fill="#FFE58A" opacity=".45"/>
      <g class="fkp-on"><circle class="ff" r="34" fill="${v("glow")}"/><circle class="pf" r="52" fill="url(#fkp-glow)"/><ellipse cx="-13" cy="-22" rx="11" ry="7" transform="rotate(-28 -13 -22)" fill="#fff" opacity=".8"/><ellipse cx="13" cy="-22" rx="11" ry="7" transform="rotate(28 13 -22)" fill="#fff" opacity=".8"/>${label(k.ch, 0, 21)}</g></g>`;
  }).join("")).join("");
  return { says: "Fireflies in a field at night.", body: `${sky(1200, 500, { sun: [1010, 96], stars: 22 })}
    <path fill="${v("mtnd")}" d="M0 330L130 250L240 300L380 220L520 300L640 260L780 316L900 240L1040 300L1200 250V500H0Z"/>
    <rect class="pf" y="200" width="1200" height="170" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 372Q220 318 460 362T900 350T1200 360V500H0Z"/>
    ${pine(150, 366, 1)}${pine(196, 372, .7)}${pine(1040, 356, .9)}${pine(1084, 364, .6)}<g class="fkp-far">${tent(600, 368, .7, true)}</g>
    <path class="ff" fill="${v("near")}" d="M0 428Q300 396 600 420T1200 412V500H0Z"/><path class="pf" fill="url(#fkp-ground)" d="M0 428Q300 396 600 420T1200 412V500H0Z"/>
    <path fill="${v("neard")}" d="M0 474Q300 452 600 468T1200 462V500H0Z"/>
    ${tree(120, 40, .9)}${tree(1090, 60, .85, true)}${frog(600, 462, .9)}
    <rect width="1200" height="500" fill="#0B1232" opacity=".34"/>
    ${flies}${finish()}` };
}
