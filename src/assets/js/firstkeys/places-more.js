/* The other places of First keys, each in a file of its own (places/). This file only gathers them, so that the page has one thing to load. */
import { addPlace } from "./places.js";
import rowPicnic from "./words/picnic.js";
import rowTable from "./words/table.js";
import pond from "./places/pond.js";
import orchard from "./places/orchard.js";
import hill from "./places/hill.js";
import brook from "./places/brook.js";

import play from "./places/play.js";
import echo from "./places/echo.js";
import rest from "./places/rest.js";
import wordMeadow from "./words/meadow.js";
import wordFarm from "./words/farm.js";
import wordPorch from "./words/porch.js";
import wordWood from "./words/wood.js";

addPlace("play", play);
addPlace("echo", echo);
addPlace("rest", rest);
addPlace("word-meadow", wordMeadow);
addPlace("word-farm", wordFarm);
addPlace("word-porch", wordPorch);
addPlace("word-wood", wordWood);
addPlace("row-picnic", rowPicnic);
addPlace("row-table", rowTable);
addPlace("pond", pond);
addPlace("orchard", orchard);
addPlace("hill", hill);
addPlace("brook", brook);
