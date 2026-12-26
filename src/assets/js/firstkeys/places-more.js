/* The other places of First keys, each in a file of its own (places/). This file only gathers them, so that the page has one thing to load. */
import { addPlace } from "./places.js";
import pond from "./places/pond.js";
import orchard from "./places/orchard.js";
import hill from "./places/hill.js";
import brook from "./places/brook.js";

addPlace("pond", pond);
addPlace("orchard", orchard);
addPlace("hill", hill);
addPlace("brook", brook);
