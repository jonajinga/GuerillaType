/* Three drawings for the Music page's icon (plans/music-and-radio.md), for the owner to choose from.
   Sketches: none is in the family yet. Each passes art/icons/check-family.mjs at 16, 20 and 24 px,
   at rest and filled. To join the family, the chosen one moves to art/icons/places.mjs. */
import { rect, circ, poly, union } from "../../../art/icons/kit.mjs";
export const MUSIC = {
  /* Recommended: a field radio, with its case, aerial, speaker and dial. */
  radio: (t) => {
    t.ink(t.l("M6.5,7.5L17.5,1.6", 1.9));
    t.form(t.box(1.2, 7, 21.6, 15.4), { marks: t.z ? [circ(8, 13.4, 3.3), t.b(13.6, 10.6, 6, 1.7), t.b(13.6, 14.4, 6, 1.7)] : [circ(8, 13.4, 3.1), t.b(13.4, 12.3, 6.2, 2.2)] });
  },
  /* Two notes under one beam, each head a keycap. Close to the icon for Songs. */
  notes: (t) => {
    t.ink(poly([[7.2, 2.6], [22, 1.2], [22, 5.4], [7.2, 6.8]]));
    t.ink(rect(7.2, 3.4, t.thin * 1.9, 14), rect(22 - t.thin * 1.9, 2.2, t.thin * 1.9, 14));
    t.form(rect(1.2, 14.2, 8, 8.4, 2));
    t.form(rect(14.2, 12.4, 7.8, 8.4, 2));
  },
  /* A note printed on a key. */
  key: (t) => {
    t.form(t.box(1.5, 1.6, 21, 20.8, 1.3), { marks: [union(circ(9.4, 14.2, 2.7), rect(10.3, 5, 1.9 * t.thin, 9.4), poly([[10.3, 4.6], [16.6, 6.2], [16.6, 9.6], [10.3, 8]]))] });
  },
};
