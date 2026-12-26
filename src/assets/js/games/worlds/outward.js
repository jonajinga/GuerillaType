/* The long way out, for World by World: from the Sun to Pluto with the light
   itself, five hours and a half. A stop for each line (worlds-trip.js). The
   strip at the foot has every world at its average distance. */
import { createTrip } from "../worlds-trip.js";
import { tale } from "../constellations-rules.js";
import { scene as sun } from "./sun.js";
import { scene as mercury } from "./mercury.js";
import { scene as venus } from "./venus.js";
import { scene as earth } from "./earth.js";
import { scene as mars } from "./mars.js";
import { scene as jupiter } from "./jupiter.js";
import { scene as saturn } from "./saturn.js";
import { scene as uranus } from "./uranus.js";
import { scene as neptune } from "./neptune.js";
import { scene as pluto } from "./pluto.js";

export const story = tale("outward", `
  a Light leaves the Sun, and the story goes with it.
  b In about three minutes it reaches Mercury, scarred by craters.
  c In six it comes to Venus, bright and wrapped in clouds.
  d In eight it reaches our home, Earth, and the Moon.
  e Mars is next, small and red, at about thirteen minutes.
  f Then come asteroids, in a belt that is mostly empty space.
  g Jupiter, the largest planet, is about forty-three minutes out.
  h At about eighty minutes, Saturn stands in its rings.
  i Uranus, tipped on its side, is two hours and forty minutes out.
  j Neptune waits at about four hours, blue and full of wind.
  k Pluto, marked with a heart, is about five and a half hours out.
  l Beyond Pluto are small icy worlds, more than anyone has counted.
`, "From the Sun to Pluto, about five and a half hours at the speed of light.");

/* Each stop: a world, its place in Earth's distances from the Sun, how large
   it stands, and what goes with it. */
export const trip = [
  { of: sun, at: 0, size: 1.15 }, { of: mercury, at: 0.39, size: 0.62 }, { of: venus, skin: 1, at: 0.72, size: 0.8 }, { of: earth, at: 1, size: 0.82, moon: true }, { of: mars, at: 1.52, size: 0.68 }, { rocks: true, at: 2.7 },
  { of: jupiter, at: 5.2, size: 1.08 }, { of: saturn, at: 9.5, size: 0.72 }, { of: uranus, at: 19.2, size: 0.74 }, { of: neptune, at: 30.1, size: 0.78 }, { of: pluto, at: 39.5, size: 0.56 }, { ice: true, at: 45 },
];
/* Its own sky, in place of a scene. */
export const sky = (box, how) => createTrip(box, trip, how);
