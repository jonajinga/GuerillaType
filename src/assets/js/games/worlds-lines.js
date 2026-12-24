/* Every story of World by World, for the build and the gate. A page never reads
   this. Where each line's facts were read, and by whom a second time, is in
   art/worlds/sources.json, which the gate (scripts/check-world-by-world.mjs)
   holds to the stories line for line. Written by art/worlds/index.mjs; do not edit by hand. */
import { story as sun } from "./worlds/sun.js";
import { story as moon } from "./worlds/moon.js";
import { story as mars } from "./worlds/mars.js";
import { story as jupiter } from "./worlds/jupiter.js";
import { story as saturn } from "./worlds/saturn.js";
export const STORIES = Object.freeze([sun, moon, mars, jupiter, saturn]);
