/* Writes a theme's loops off the page's thread, before a round needs them.
   Asked with { id, theme }; answers { id, music }, the samples handed over and
   not copied, or { id, error }. */
import { compose } from "./notes.js";

self.onmessage = ({ data: { id, theme } }) => {
  try {
    const music = compose(theme);
    self.postMessage({ id, music }, [...Object.values(music.layers).flat(), ...music.win, ...music.loss].map((d) => d.buffer));
  } catch (e) { self.postMessage({ id, error: String((e && e.message) || e) }); }
};
