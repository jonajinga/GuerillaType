/* Nunjucks view of the background pictures (assets/js/engine/
   backgrounds.js): the Settings picker, its credits, the guide and the
   license page are all drawn from the one list. Each row carries its
   museum page as `page` and its museum's name and license as `museum`
   and `license`; the list carries the kinds, the museums with their
   counts, the dimming, blur, brightness, saturation and opacity
   choices, what Your picture takes, and the sets a random picture
   after each run can come from, so a template never spells
   one out by hand or counts anything itself. */
import { BACKGROUNDS, BACKGROUND_GROUPS, SOURCES, DIM_LEVELS, BLUR_LEVELS, DEFAULT_DIM, DEFAULT_BLUR, RANDOM_BACKGROUND_SETS, BRIGHTNESS_LEVELS, SATURATION_LEVELS, OPACITY_LEVELS, museumPage, sourceOf } from "../assets/js/engine/backgrounds.js";
import { OWN_TYPES, OWN_TYPE_NAMES, MAX_FILE_MB, MAX_SIDE } from "../assets/js/own-picture.js";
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
/* The picture's brightness, saturation and opacity, and what Your
   picture takes (own-picture.js), so the hint says what the code does. */
out.brightness = BRIGHTNESS_LEVELS;
out.saturation = SATURATION_LEVELS;
out.opacity = OPACITY_LEVELS;
out.ownTypes = OWN_TYPE_NAMES;
out.ownAccept = OWN_TYPES.join(",");
out.ownMaxMb = MAX_FILE_MB;
out.ownMaxSide = MAX_SIDE;
export default out;
