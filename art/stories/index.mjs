/* The picture stories, in the order of their shelf. The build reads this
   (src/_data/pictureStories.js), and so do the gates. */
import * as crow from "./crow.mjs";
import * as salad from "./salad.mjs";
import * as owl from "./owl.mjs";
import * as ozymandias from "./ozymandias.mjs";
import * as ship from "./ship.mjs";

export const STORIES = [crow, salad, ship, owl, ozymandias];
