/* Nunjucks view of the background pictures (assets/js/engine/
   backgrounds.js): the Settings picker, its credits, the guide and the
   license page are all drawn from the one list. Each row carries its
   museum page as `page`, and the list carries the dimming and blur
   choices, so a template never spells one out by hand. */
import { BACKGROUNDS, DIM_LEVELS, BLUR_LEVELS, DEFAULT_DIM, DEFAULT_BLUR, museumPage } from "../assets/js/engine/backgrounds.js";
const out = BACKGROUNDS.map((b) => ({ ...b, page: museumPage(b) }));
out.dims = DIM_LEVELS;
out.blurs = BLUR_LEVELS;
out.defaultDim = DEFAULT_DIM;
out.defaultBlur = DEFAULT_BLUR;
export default out;
