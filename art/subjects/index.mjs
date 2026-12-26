/* The subjects, in the order of their page, each with its units in order (src/_data/subjects.js;
   npm run courses). A unit is added here when its sentences, terms, and questions have all been read
   against their sources by somebody who did not write them. */
import { unit as atoms } from "./chemistry-atoms.mjs";
import { unit as table } from "./chemistry-table.mjs";
import { unit as bonds } from "./chemistry-bonds.mjs";
import { unit as reactions } from "./chemistry-reactions.mjs";
import { unit as acids } from "./chemistry-acids.mjs";
import { unit as states } from "./chemistry-states.mjs";
import { unit as sentence } from "./writing-sentence.mjs";
import { unit as comma } from "./writing-comma.mjs";
import { unit as apostrophe } from "./writing-apostrophe.mjs";
import { unit as quotes } from "./writing-quotes.mjs";
import { unit as paragraph } from "./writing-paragraph.mjs";
import { unit as needless } from "./writing-needless.mjs";
import { unit as motion } from "./physics-motion.mjs";
import { unit as forces } from "./physics-forces.mjs";
import { unit as work } from "./physics-energy.mjs";
import { unit as waves } from "./physics-waves.mjs";
import { unit as light } from "./physics-light.mjs";
import { unit as electricity } from "./physics-electricity.mjs";
import { unit as seasons } from "./astronomy-seasons.mjs";
import { unit as moon } from "./astronomy-moon.mjs";
import { unit as eclipses } from "./astronomy-eclipses.mjs";
import { unit as planets } from "./astronomy-planets.mjs";
import { unit as orbits } from "./astronomy-orbits.mjs";
import { unit as stars } from "./astronomy-stars.mjs";
import { unit as rocks } from "./earth-rocks.mjs";
import { unit as inside } from "./earth-inside.mjs";
import { unit as volcano } from "./earth-volcanoes.mjs";
import { unit as water } from "./earth-water.mjs";
import { unit as weather } from "./earth-weather.mjs";
import { unit as ocean } from "./earth-sea.mjs";
import { unit as law } from "./laws-what.mjs";
import { unit as bill } from "./laws-bill.mjs";
import { unit as branches } from "./laws-branches.mjs";
import { unit as constitution } from "./laws-constitution.mjs";
import { unit as towns } from "./laws-towns.mjs";
import { unit as court } from "./laws-court.mjs";
import { unit as heart } from "./body-heart.mjs";
import { unit as breathing } from "./body-breathing.mjs";
import { unit as eating } from "./body-eating.mjs";
import { unit as senses } from "./body-senses.mjs";
import { unit as tones } from "./music-tones.mjs";
import { unit as high } from "./music-high.mjs";
import { unit as staff } from "./music-staff.mjs";
import { unit as beat } from "./music-beat.mjs";
import { unit as scale } from "./music-scales.mjs";
import { unit as band } from "./music-instruments.mjs";
import { unit as bits } from "./computers-bits.mjs";
import { unit as memory } from "./computers-memory.mjs";
import { unit as logic } from "./computers-logic.mjs";
import { unit as programs } from "./computers-programs.mjs";
import { unit as networks } from "./computers-networks.mjs";
import { unit as web } from "./computers-web.mjs";
import { unit as cell } from "./biology-cell.mjs";
import { unit as proteins } from "./biology-proteins.mjs";
import { unit as dna } from "./biology-dna.mjs";
import { unit as energy } from "./biology-energy.mjs";
import { unit as heredity } from "./biology-heredity.mjs";
import { unit as ecosystems } from "./biology-ecosystems.mjs";
import { unit as evolution } from "./biology-evolution.mjs";

/* A subject's units stand on the page in groups, each named for what it is about. A group shows its
   name once it has two units, or its subject two groups. */
const subject = (s) => ({ ...s, units: s.groups.flatMap((g) => g.units) });

export const SUBJECTS = [
  subject({ id: "biology", title: "Biology", about: "What living things are made of, and how they work.", groups: [
    { title: "Inside the cell", units: [cell, proteins, dna, energy] },
    { title: "From parent to child", units: [heredity, evolution] },
    { title: "Living together", units: [ecosystems] },
  ] }),
  subject({ id: "chemistry", title: "Chemistry", about: "What things are made of, and how they change.", groups: [
    { title: "What things are made of", units: [atoms, table, bonds, reactions, acids, states] },
  ] }),
  subject({ id: "writing", title: "Writing well", about: "How to mend a sentence, one rule at a time.", groups: [
    { title: "Sentences and their marks", units: [sentence, comma, apostrophe, quotes] },
    { title: "Sentences together", units: [paragraph, needless] },
  ] }),
  subject({ id: "physics", title: "Physics", about: "How things move, and what moves them.", groups: [
    { title: "How things move", units: [motion, forces, work] },
    { title: "Waves and light", units: [waves, light] },
    { title: "Electricity", units: [electricity] },
  ] }),
  subject({ id: "astronomy", title: "Astronomy", about: "What is in the sky, and why it moves as it does.", groups: [
    { title: "Earth and Moon", units: [seasons, moon, eclipses] },
    { title: "The solar system", units: [planets, orbits] },
    { title: "The stars", units: [stars] },
  ] }),
  subject({ id: "earth", title: "The Earth", about: "What the ground, the water, and the air are made of, and how they move.", groups: [
    { title: "The ground", units: [rocks, inside, volcano] },
    { title: "Water and air", units: [water, weather, ocean] },
  ] }),
  subject({ id: "body", title: "The body", about: "How the parts of the body work.", close: "If you are worried about your health, talk to a doctor or an adult you trust.", groups: [
    { title: "Inside the body", units: [heart, breathing, eating] },
    { title: "Light and sound", units: [senses] },
  ] }),
  subject({ id: "laws", title: "How laws are made", about: "How a law is made in the United States, and who makes it.", groups: [
    { title: "The law", units: [law, bill] },
    { title: "Those who make it and judge it", units: [branches, court] },
    { title: "The Constitution and the states", units: [constitution, towns] },
  ] }),
  subject({ id: "music", title: "Music", about: "What a tone is, and how tones make a tune.", groups: [
    { title: "Tones", units: [tones, high] },
    { title: "Written music", units: [staff, beat] },
    { title: "Tones together", units: [scale] },
    { title: "Who plays them", units: [band] },
  ] }),
  subject({ id: "computers", title: "How computers work", about: "How a machine made of switches keeps numbers, words, pictures, and sounds.", groups: [
    { title: "Inside a computer", units: [bits, memory, logic, programs] },
    { title: "Between computers", units: [networks, web] },
  ] }),
];
