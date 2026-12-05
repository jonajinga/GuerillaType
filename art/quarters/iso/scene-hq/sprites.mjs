/* The figures as nodes of the painter's sort: the gorilla typing at the desk and the dog asleep in its bed.
   In the live page these two groups are the ones that move (ids mGor and mDog); their poses are swapped in from
   a dictionary, so the page holds one pose of each at a time. */
import { basePoses, dogSet, BED_TOP } from "./figures-hq.mjs";
import { STOOL } from "../scene/props.mjs";
import { S } from "./hq-lib.mjs";

const shadowE = (rx, ry, S) => `<ellipse cx="${(0.06 * S).toFixed(1)}" cy="${(0.02 * S).toFixed(1)}" rx="${(rx * S).toFixed(1)}" ry="${(ry * S).toFixed(1)}" fill="var(--sx-shadow)" fill-opacity=".34" filter="url(#hb1)"/>`;
export function sprites(h) {
  const base = basePoses(S), dogs = dogSet(S), pj = h.pj;
  const [gx, gy] = pj(h.seat.x, h.seat.y, 0);
  const gor = `<g id="mGor" transform="translate(${gx.toFixed(1)} ${gy.toFixed(1)})">${shadowE(0.5, 0.2, S)}<g class="rimwrap" filter="url(#mrim)"><g class="mir"${h.seat.mir ? ' transform="scale(-1 1)"' : ""}>${base.type0}</g></g></g>`;
  const [bx, by] = h.extras.dogBed, [dx, dy] = pj(bx, by, 0.22);
  const dog = `<g id="mDog" transform="translate(${dx.toFixed(1)} ${(dy + 0.06 * S).toFixed(1)})">${shadowE(0.46, 0.17, S)}<g class="rimwrap" filter="url(#mrim)"><g class="mir" transform="scale(-1 1)">${dogs.lie}</g></g></g>`;
  const sx = h.seat.x, sy = h.seat.y;
  return { base, dogs, list: [
    { id: "gorilla", bb: [sx - 0.34, sy - 0.3, STOOL.seat + 0.02, sx + 0.34, sy + 0.3, 2.4], raw: gor, room: "main" },
    { id: "dog", bb: [bx - 0.35, by - 0.25, 0.22, bx + 0.35, by + 0.25, 0.7], raw: dog, room: "main" },
  ] };
}
