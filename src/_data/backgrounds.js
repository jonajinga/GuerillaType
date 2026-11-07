/* Nunjucks view of the background pictures (assets/js/engine/
   backgrounds.js): the Settings picker, its credits, the guide and the
   license page are all drawn from the one list. Each row carries its
   museum page as `page` and its museum's name and license as `museum`
   and `license`; the list carries the kinds, the museums with their
   counts, the dimming and blur choices and the sets a random picture
   after each run can come from, so a template never spells
   one out by hand or counts anything itself. */
import { BACKGROUNDS, BACKGROUND_GROUPS, SOURCES, DIM_LEVELS, BLUR_LEVELS, DEFAULT_DIM, DEFAULT_BLUR, RANDOM_BACKGROUND_SETS, museumPage, sourceOf } from "../assets/js/engine/backgrounds.js";
const out = BACKGROUNDS.map((b) => ({ ...b, page: museumPage(b), museum: sourceOf(b).name, license: sourceOf(b).license }));
out.groups = BACKGROUND_GROUPS.map((g) => ({ ...g, count: BACKGROUNDS.filter((b) => b.group === g.id).length }));
out.sources = Object.entries(SOURCES).map(([id, s]) => {
  const items = out.filter((b) => b.source === id);
  return { id, ...s, count: items.length, items };
});
out.dims = DIM_LEVELS;
out.randomSets = RANDOM_BACKGROUND_SETS;
out.blurs = BLUR_LEVELS;
out.defaultDim = DEFAULT_DIM;
out.defaultBlur = DEFAULT_BLUR;
export default out;
