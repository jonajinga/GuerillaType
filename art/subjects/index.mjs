/* The subjects, in the order of their page, each with its units in order (src/_data/subjects.js;
   npm run courses). A unit is added here when its sentences, terms, and questions have all been read
   against their sources by somebody who did not write them. */
import { unit as cell } from "./biology-cell.mjs";
import { unit as proteins } from "./biology-proteins.mjs";
import { unit as dna } from "./biology-dna.mjs";

export const SUBJECTS = [
  { id: "biology", title: "Biology", about: "What living things are made of, and how they work.", units: [cell, proteins, dna] },
];
