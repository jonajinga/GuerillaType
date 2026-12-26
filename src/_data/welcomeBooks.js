/* The twelve books on the welcome's shelf (src/welcome.njk): the Library's
   own short books to start with (libraryStarters.js), then six more that
   are as well known, no author twice, so that the twelve are of many kinds:
   manners, a detective, a governess, a horse, a cyclone, and a boy who will
   not grow up. Each opens straight into its story, since its first
   paragraph is what the welcome gives to type. A slug that has left the
   library stops the build (the `bookOf` filter); the small build shows those
   of the twelve that it holds. */
import { bookInSample } from "../../lib/small.js";
import starters from "./libraryStarters.js";

export default [...starters, "pride-and-prejudice", "sherlock-holmes", "jane-eyre", "black-beauty", "wizard-of-oz", "peter-pan"].filter(bookInSample);
