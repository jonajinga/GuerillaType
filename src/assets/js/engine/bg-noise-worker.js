/* Builds a background sound made in the browser (bg-noise.js) off the
   page's thread, so a press of play never makes the page stutter. Asked
   with { id, sr }; answers { id, sr, channels } with the two channels'
   buffers handed over, not copied, or { id, error }. */
import { buildNoise } from "./bg-noise.js";

self.onmessage = (e) => {
  const { id, sr } = e.data || {};
  try {
    const channels = buildNoise(id, sr);
    self.postMessage({ id, sr, channels }, channels.map((c) => c.buffer));
  } catch (err) {
    self.postMessage({ id, error: String((err && err.message) || err) });
  }
};
