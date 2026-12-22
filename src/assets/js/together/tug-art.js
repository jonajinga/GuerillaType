/* Tug of War's picture (art/STANDARD.md): two camps on one rope, ink and
   paper in the theme, each side with a bandana of its own color. One SVG;
   a heave moves whole groups by transform, so a frame draws nothing.

   One puller, on a 60 by 100 box, feet at 98, hands on the rope at
   (60, 54), leaning back to the left. The other side is the same, turned
   round. Every pose is a still that reads alone. */
const PULLER = `
  <path class="tw-limb" d="M30 62L38 80 34 97M26 62L14 78 6 96"/>
  <path class="tw-body" d="M14 34c4-6 14-7 19-2l5 20c1 8-3 14-10 14s-13-4-14-12z"/>
  <path class="tw-limb" d="M26 40L42 50 60 54"/>
  <circle class="tw-body" cx="21" cy="17" r="12.500"/>
  <path class="tw-band" d="M9.500 13.500C16 9 26 9 33 14l-.6 5.500C26 15.500 16 15 9 18.500zM9.500 14L-1 9l2 8-4 6 13-4.500z"/>
  <circle class="tw-eye" cx="27.500" cy="21.500" r="1.900"/>`;
const GAP = 46, GROUND = 146;
const REACH = 70;                    // how far the rope moves to a line at its widest

export function tugSvg(seats) {
  /* As wide as the camps and the rope's way, so fewer people stand larger. */
  const size = seats.length / 2, MID = 34 + size * GAP + 36 + REACH, W = MID * 2;
  const one = (x) => {
    const place = x.side === 0 ? x.n : x.n - size, from = 34 + place * GAP;
    const at = x.side === 0 ? `translate(${MID - from - 60} ${GROUND - 98})` : `translate(${MID + from + 60} ${GROUND - 98}) scale(-1 1)`;
    return `<g transform="${at}"><g class="tw-who tw-who--${x.side}" data-seat="${x.n}"><g class="tw-lean">${PULLER}</g></g></g>`
      + `<g transform="translate(${x.side === 0 ? MID - from - 40 : MID + from + 40} ${GROUND - 106})"><text class="tw-got" data-got="${x.n}" text-anchor="middle"></text>${x.n === 0 ? '<path class="tw-you" d="M-6 -20h12l-6 8z"/>' : ""}</g>`;
  };
  return `<svg class="tw-svg" viewBox="0 0 ${W} 178" preserveAspectRatio="xMidYMid meet" focusable="false">
    <path class="tw-ground" d="M0 ${GROUND}H${W}"/>
    <path class="tw-mid" d="M${MID} ${GROUND}v10"/>
    <g class="tw-line tw-line--0"><path d="M${MID} ${GROUND - 62}V${GROUND + 8}"/><text y="${GROUND + 28}" x="${MID + 5}" text-anchor="end">Yours</text></g>
    <g class="tw-line tw-line--1"><path d="M${MID} ${GROUND - 62}V${GROUND + 8}"/><text y="${GROUND + 28}" x="${MID - 5}" text-anchor="start">Theirs</text></g>
    <g class="tw-all">
      <path class="tw-rope" d="M${MID - 34 - size * GAP - 20} ${GROUND - 44}H${MID + 34 + size * GAP + 20}"/>
      ${seats.map(one).join("")}
      <path class="tw-flag" d="M${MID - 9} ${GROUND - 44}h18l-9 30z"/>
    </g></svg>`;
}

/* `rope` 1 is a full line's way to the left side, -1 to the right. */
export function poseTug(stage, { rope, line, last, step, took, beat, still, waiting }) {
  const all = stage.querySelector(".tw-all");
  if (beat && !still) { for (const g of stage.querySelectorAll(".tw-lean")) { g.classList.remove("is-heave"); void g.getBoundingClientRect(); g.classList.add("is-heave"); } }
  if (rope == null) return;
  all.style.transform = `translateX(${(-rope * REACH).toFixed(1)}px)`;
  stage.querySelector(".tw-line--0").style.transform = `translateX(${(-line * REACH).toFixed(1)}px)`;
  stage.querySelector(".tw-line--1").style.transform = `translateX(${(line * REACH).toFixed(1)}px)`;
  for (const w of stage.querySelectorAll(".tw-who")) {
    const side = w.classList.contains("tw-who--0") ? 0 : 1, got = last ? last[Number(w.dataset.seat)] : null;
    w.classList.toggle("is-slip", got === 0);
    w.classList.toggle("is-long", got === 2);
    w.classList.toggle("is-won", took === side);
    w.classList.toggle("is-lost", took >= 0 && took !== side);
    w.classList.toggle("is-step", !!(step && step[side]));
  }
  for (const g of stage.querySelectorAll(".tw-got")) { const v = last && !waiting ? last[Number(g.dataset.got)] : null; g.textContent = v == null ? "" : v ? `+${v}` : "0"; }
}
