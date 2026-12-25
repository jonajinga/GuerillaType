/* How the person types running text, from their settings for the test
   (running-line.js, `how`). */
import { getActive, testConfig } from "../profiles.js";
import { howOf } from "./running-line.js";

export const howNow = () => howOf(testConfig(getActive()));
