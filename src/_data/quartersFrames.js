/* The Art place's frames (release 253) for the guide: read from
   engine/quarters.js (FRAMES and the quarters' prices, priceOfKey), never
   written by hand, as src/_data/depotPrices.js does for the gear. `line`
   names the frames sold, by price, lowest first. */
import { FRAMES, FREE_FRAME, frameById, priceOfKey } from "../assets/js/engine/quarters.js";

const n = (v) => Number(v).toLocaleString("en-US");
const low = (s) => s.replace(/^./, (c) => c.toLowerCase());
const and = (xs) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`);
const sold = FRAMES.filter((f) => priceOfKey(`q:${f.id}`) != null).map((f) => ({ ...f, price: priceOfKey(`q:${f.id}`) }));
const prices = [...new Set(sold.map((f) => f.price))].sort((a, b) => a - b);
const groups = prices.map((p, i) => {
  const names = sold.filter((f) => f.price === p).map((f) => `the ${low(f.name)}`);
  return `${names.join(" and ")} at ${n(p)}${i === 0 ? " coins" : ""}${names.length > 1 ? " each" : ""}`;
});

export default {
  free: low(frameById(FREE_FRAME).name),
  sold,
  line: and(groups),
};
