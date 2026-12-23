/* The picture stories, in the order of their shelf. The build reads this
   (src/_data/pictureStories.js), and so do the gates. */
import * as crow from "./crow.mjs";
import * as salad from "./salad.mjs";

export const STORIES = [crow, salad];
