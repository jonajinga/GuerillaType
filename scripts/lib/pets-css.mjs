/* The pets' motion in the quarters' stylesheet: the board's loops, kept
   to the drawings that carry the class, under .qart, and stopped when the
   device asks for less motion (quarters-art.css does that for all). */
export async function petCss() {
  const { PET_MOTION } = await import("../../art/pets/motion.mjs");
  return PET_MOTION.filter((r) => !/^\.sway\{/.test(r)).map((r) => {
    const i = r.indexOf("@keyframes");
    const sel = r.slice(0, i).replace(/(^|\})\s*([^{}]+)\{/g, (m, a, s) => `${a}${s.split(",").map((x) => `.qart ${x.trim()}`).join(",")}{`);
    return sel + r.slice(i);
  }).join("\n");
}

