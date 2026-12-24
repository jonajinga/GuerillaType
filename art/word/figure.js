/* The player's own gorilla for the trial, through lib/og/figure.js. On the
   site it is the person's own picture in what they wear, as Keep the Fire
   has it (games/fire.js); here it is the plain mark, in one red bandana. */
import { figureSvgWith } from "../../lib/og/figure.js";
import { outfitSvgWith } from "../../lib/og/outfit-core.js";
import { keep } from "./stage.js";
export const ME = { band: "red", face: "original" };
const headOf = (o) => outfitSvgWith(() => null, o);
export const gorilla = (tall, o = {}) => keep(figureSvgWith(headOf, { ...ME, ink: "#15110f", paper: "#f4ead6", size: 430, ...o }).svg, tall);
