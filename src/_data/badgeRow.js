/* The five grades of a badge, drawn in a row for the guide (src/_includes/
   partials/guide/achievements.md): a picture says what the rays mean, in
   place of a sentence for each grade. From the same code the pages draw
   with (honors/badge-art.js). */
import { badgeSvg } from "../assets/js/honors/badge-art.js";

export default [1, 2, 3, 4, 5].map((grade) => badgeSvg("speed", grade, { size: 40 })).join("");
