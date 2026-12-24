import { compose, themeOf } from "../notes.js";
import { PLACES } from "../../../src/assets/js/games/bout/sound.js";
onmessage = ({ data: { id, name } }) => {
  const t = performance.now(), theme = themeOf(name, PLACES), m = compose(theme); m.took = performance.now() - t;
  postMessage({ id, m }, [...Object.values(m.layers).flat(), ...m.win, ...m.loss].map((d) => d.buffer));
};
