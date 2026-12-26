/* Every story of World by World, for the build and the gate. A page never reads
   this. Where each line's facts were read, and by whom a second time, is in
   art/worlds/sources.json, which the gate (scripts/check-world-by-world.mjs)
   holds to the stories line for line. Written by art/worlds/index.mjs; do not edit by hand. */
import { story as sun } from "./worlds/sun.js";
import { story as mercury } from "./worlds/mercury.js";
import { story as venus } from "./worlds/venus.js";
import { story as earth } from "./worlds/earth.js";
import { story as moon } from "./worlds/moon.js";
import { story as mars } from "./worlds/mars.js";
import { story as jupiter } from "./worlds/jupiter.js";
import { story as io } from "./worlds/io.js";
import { story as europa } from "./worlds/europa.js";
import { story as ganymede } from "./worlds/ganymede.js";
import { story as saturn } from "./worlds/saturn.js";
import { story as enceladus } from "./worlds/enceladus.js";
import { story as titan } from "./worlds/titan.js";
import { story as uranus } from "./worlds/uranus.js";
import { story as neptune } from "./worlds/neptune.js";
import { story as triton } from "./worlds/triton.js";
import { story as pluto } from "./worlds/pluto.js";
import { story as outward } from "./worlds/outward.js";
import { story as seas } from "./worlds/seas.js";
import { story as craters } from "./worlds/craters.js";
import { story as heights } from "./worlds/heights.js";
import { story as landings } from "./worlds/landings.js";
import { story as poles } from "./worlds/poles.js";
import { story as farside } from "./worlds/farside.js";
export const STORIES = Object.freeze([sun, mercury, venus, earth, moon, mars, jupiter, io, europa, ganymede, saturn, enceladus, titan, uranus, neptune, triton, pluto, outward, seas, craters, heights, landings, poles, farside]);
