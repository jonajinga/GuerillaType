/* The Space pictures (the owner's request of 8 November 2026: "Add NASA
 * and James Webb telescope images as background image options").
 *
 * A group of its own in the background picker, after the museum's kinds
 * and before the covers: pictures from the James Webb and Hubble space
 * telescopes, as released by ESA/Webb and ESA/Hubble under CC BY 4.0,
 * and NASA's own pictures from the NASA Image and Video Library, which
 * are not under copyright in the United States. engine/backgrounds.js
 * folds them into the choice of a picture (backgroundById,
 * backgroundFiles) and a random picture after each run (the set "A
 * space picture").
 *
 * Each row was read from the item's own page on the date in `fetched`
 * (THIRD-PARTY-NOTICES.md, "Space pictures"): `credit` is the credit line
 * exactly as that page gives it, and Settings shows it under the picker
 * when the picture is chosen, with a link to the page and the license.
 * `title` is the site's own short name for the picture and
 * `sourceTitle` the page's; `object` holds the names of what it shows,
 * so the picker's search finds it by them. Left out on purpose: any item
 * marked as copyrighted or credited to anyone but NASA and its centers
 * (for NASA's), anything with a logo in the frame, and pictures of people.
 *
 * scripts/fetch-space-backgrounds.mjs downloads `img`, crops it around
 * `focus` (fractions across and down) and writes two AVIF files into
 * src/assets/img/space/ (SPACE_SIZES), and the picker's thumbnails as a
 * few sheets of forty (SPACE_SHEETS, which it writes below). It measures
 * `tone`, light or dark, for the picker's Light and Dark filters. `v` is
 * part of the file names: a picture cut again gets the next number.
 *
 * Runs in the browser and in Node: no window or document at the top level. */

export const SPACE_GROUP = { id: "space", name: "Space" };

export const SPACE_SOURCES = {
  webb: { name: "ESA/Webb", telescope: "James Webb Space Telescope", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
  hubble: { name: "ESA/Hubble", telescope: "Hubble Space Telescope", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
  nasa: { name: "NASA Image and Video Library", telescope: "", license: "public domain in the United States", licenseUrl: "" },
};

/* A computer's shape and a phone's. The wide cut is sharp on a laptop
   at twice its pixels and on a 2560-pixel screen; the tall one on a
   phone at about three times. Under the dimming, a quality of 34 keeps
   every shape at about 200 KB for the two. */
export const SPACE_SIZES = { wide: [2560, 1600], tall: [1080, 1920] };
/* The picker's thumbnails: cells of 240 by 150, ten to a row, forty to a sheet. */
export const SPACE_CELL = [240, 150];
export const SPACE_COLS = 10;
export const SPACE_PER_SHEET = 40;

/* sheets:start */
export const SPACE_SHEETS = ["space-1-e47082ead3","space-2-2f8408d0dc"];
/* sheets:end */

export const SPACE_BACKGROUNDS = [
  { id: "webb-cosmic-cliffs", title: "Cosmic Cliffs in Carina", sourceTitle: "NIRCam Image of the “Cosmic Cliffs” in Carina", object: "Carina Nebula, NGC 3324", credit: "NASA, ESA, CSA, and STScI", source: "webb", ref: "weic2205a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2205a.jpg", fetched: "2026-11-08", focus: [0.5, 0.55], tone: "dark", v: 1 },
  { id: "webb-carina-jets", title: "Jets in the Carina Nebula", sourceTitle: "Carina Nebula Jets (NIRCam Narrowband Filters)", object: "Carina Nebula, NGC 3324", credit: "NASA, ESA, CSA, and STScI, J. DePasquale (STScI)", source: "webb", ref: "carinanebula3", img: "https://cdn.esawebb.org/archives/images/publicationjpg/carinanebula3.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-pillars", title: "Pillars of Creation, Webb", sourceTitle: "Pillars of Creation (NIRCam and MIRI Composite Image)", object: "Eagle Nebula, M16, NGC 6611", credit: "NASA, ESA, CSA, STScI, J. DePasquale (STScI), A. Pagan (STScI), A. M. Koekemoer (STScI)", source: "webb", ref: "pillarsofcreation_composite", img: "https://cdn.esawebb.org/archives/images/publicationjpg/pillarsofcreation_composite.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-pillars", title: "Pillars of Creation, Hubble", sourceTitle: "New view of the Pillars of Creation — visible", object: "Eagle Nebula, M 16, Messier 16", credit: "NASA, ESA/Hubble and the Hubble Heritage Team", source: "hubble", ref: "heic1501a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic1501a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-eagle-spire", title: "Spire in the Eagle Nebula", sourceTitle: "The Eagle has risen: stellar spire in the Eagle Nebula", object: "Eagle Nebula, Messier 16", credit: "NASA, ESA, and The Hubble Heritage Team (STScI/AURA)", source: "hubble", ref: "heic0506b", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic0506b.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-tarantula", title: "Tarantula Nebula, Webb", sourceTitle: "Tarantula Nebula (NIRCam Image)", object: "30 Doradus, RMC 136, Tarantula Nebula", credit: "NASA, ESA, CSA, and STScI", source: "webb", ref: "weic2212a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2212a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-tarantula", title: "Tarantula Nebula, Hubble", sourceTitle: "Hubble snaps close-up of the Tarantula", object: "30 Doradus, NGC 2060, NGC 2070, Tarantula Nebula", credit: "NASA, ESA", source: "hubble", ref: "heic1105a", img: "https://cdn.esahubble.org/archives/images/large/heic1105a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-tarantula", title: "Tarantula Nebula, Spitzer", sourceTitle: "Tarantula Nebula Spitzer 3-Color Image", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA23647", img: "https://images-assets.nasa.gov/image/PIA23647/PIA23647~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-tapestry", title: "Tapestry of blazing starbirth", sourceTitle: "Tapestry of Blazing Starbirth", object: "NGC 2014, NGC 2020", credit: "NASA, ESA, and STScI", source: "hubble", ref: "heic2007a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic2007a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-orion", title: "Orion Nebula", sourceTitle: "Hubble's sharpest view of the Orion Nebula", object: "Messier 42, Messier 43, Orion Nebula", credit: "NASA, ESA, M. Robberto ( Space Telescope Science Institute/ESA) and the Hubble Space Telescope Orion Treasury Project Team", source: "hubble", ref: "heic0601a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic0601a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-carina", title: "Star birth in Carina", sourceTitle: "Star birth in the extreme", object: "Carina Nebula, NGC 3372", credit: "NASA, ESA, N. Smith (University of California, Berkeley), and The Hubble Heritage Team (STScI/AURA)", source: "hubble", ref: "heic0707a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic0707a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "light", v: 1 },
  { id: "hubble-carina-wfc3", title: "Carina Nebula, Hubble", sourceTitle: "WFC3 visible image of the Carina Nebula", object: "Carina Nebula", credit: "NASA, ESA and the Hubble SM4 ERO Team", source: "hubble", ref: "heic0910e", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic0910e.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-carina-shadow", title: "Light and shadow in Carina", sourceTitle: "Light and shadow in the Carina Nebula", object: "Carina Nebula, Keyhole Nebula", credit: "NASA/ESA, The Hubble Heritage Team (AURA/STScI)", source: "hubble", ref: "opo0006a", img: "https://cdn.esahubble.org/archives/images/large/opo0006a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "light", v: 1 },
  { id: "hubble-mystic-mountain", title: "Mystic Mountain", sourceTitle: "Hubble captures view of “Mystic Mountain”", object: "Carina Nebula, HH 901, HH 902", credit: "NASA, ESA, M. Livio and the Hubble 20th Anniversary Team (STScI)", source: "hubble", ref: "heic1007a", img: "https://cdn.esahubble.org/archives/images/large/heic1007a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-eta-carinae", title: "Clouds of Eta Carinae", sourceTitle: "The Tortured Clouds of Eta Carinae", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA17257", img: "https://images-assets.nasa.gov/image/PIA17257/PIA17257~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-lagoon", title: "Lagoon Nebula, Hubble", sourceTitle: "Hubble's 28th birthday picture: The Lagoon Nebula", object: "Lagoon Nebula", credit: "NASA, ESA, STScI", source: "hubble", ref: "heic1808a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic1808a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-horsehead", title: "Horsehead Nebula, Webb", sourceTitle: "Horsehead Nebula (NIRCam image)", object: "Horsehead Nebula", credit: "ESA/Webb, NASA, CSA, K. Misselt (University of Arizona) and A. Abergel (IAS/University Paris-Saclay, CNRS)", source: "webb", ref: "weic2411a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2411a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-horsehead", title: "Horsehead Nebula, Hubble", sourceTitle: "New infrared view of the Horsehead Nebula — Hubble’s 23rd anniversary image", object: "Barnard 33, Horsehead Nebula", credit: "NASA, ESA, and the Hubble Heritage Team (AURA/STScI)", source: "hubble", ref: "heic1307a", img: "https://cdn.esahubble.org/archives/images/large/heic1307a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-horsehead", title: "Horsehead of a different color", sourceTitle: "Horsehead of a Different Color", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA18905", img: "https://images-assets.nasa.gov/image/PIA18905/PIA18905~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-rho-ophiuchi", title: "Rho Ophiuchi", sourceTitle: "Rho Ophiuchi cloud complex", object: "", credit: "NASA, ESA, CSA, STScI, K. Pontoppidan (STScI), A. Pagan (STScI)", source: "webb", ref: "weic2316a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2316a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-chameleon", title: "Chameleon I cloud", sourceTitle: "Webb’s View of the Molecular Cloud Chameleon I", object: "Cha 1, IRAS 11051-7706, [PMG2001] NIR 38, SSTSL2 J110621.64-772354.1", credit: "NASA, ESA, CSA, and M. Zamani (ESA/Webb); Science: F. Sun (Steward Observatory), Z. Smith (Open University), and the Ice Age ERS Team.", source: "webb", ref: "weic2303a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2303a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-hh46", title: "Herbig-Haro 46/47", sourceTitle: "Herbig-Haro 46/47 (NIRCam image)", object: "", credit: "NASA, ESA, CSA, J. DePasquale (STScI)", source: "webb", ref: "weic2319a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2319a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-l1527", title: "Protostar L1527", sourceTitle: "Protostar L1527", object: "LDN 1527", credit: "NASA, ESA, CSA, and STScI, J. DePasquale (STScI)", source: "webb", ref: "weic2219a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2219a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-young-stars", title: "Young stars at every stage", sourceTitle: "Webb unveils young stars across every stage of formation", object: "", credit: "ESA/Webb, NASA & CSA, T. Megeath, M. Zamani (ESA/Webb) Acknowledgement: M. H. Özsaraç", source: "webb", ref: "potm2605a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/potm2605a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "light", v: 1 },
  { id: "webb-cauldron", title: "A nebulous cauldron", sourceTitle: "Stars brewing in a nebulous cauldron", object: "", credit: "ESA/Webb, NASA & CSA, E. Sabbi, M. Zamani (ESA/Webb) Acknowledgement: M. H. Özsaraç", source: "webb", ref: "potm2610a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/potm2610a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-cats-paw", title: "Cat’s Paw Nebula", sourceTitle: "Cat’s Paw Nebula (NIRCam)", object: "NGC 6334", credit: "NASA, ESA, CSA, STScI", source: "webb", ref: "weic2513a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2513a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-sagittarius-c", title: "Sagittarius C", sourceTitle: "Sagittarius C (NIRCam Image)", object: "Sagittarius C", credit: "NASA, ESA, CSA, STScI, S. Crowe (UVA)", source: "webb", ref: "weic2328a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2328a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-sagittarius-b2", title: "Sagittarius B2", sourceTitle: "Sagittarius B2 (NIRCam image)", object: "Sagittarius B2", credit: "NASA, ESA, CSA, STScI, A. Ginsburg (University of Florida), N. Budaiev (University of Florida), T. Yoo (University of Florida). Image processing: A. Pagan (STScI)", source: "webb", ref: "weic2520a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2520a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-godzilla", title: "Godzilla Nebula", sourceTitle: "Godzilla Nebula Imaged by Spitzer", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA24579", img: "https://images-assets.nasa.gov/image/PIA24579/PIA24579~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-w51", title: "Star factory W51", sourceTitle: "Spitzer Image of Star Factory W51", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA23865", img: "https://images-assets.nasa.gov/image/PIA23865/PIA23865~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-witch-head", title: "Witch Head Nebula", sourceTitle: "Witch Head Brews Baby Stars", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA17553", img: "https://images-assets.nasa.gov/image/PIA17553/PIA17553~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-eagle", title: "Eagle Nebula, WISE", sourceTitle: "The Eagle Nebula Observed by WISE", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA25433", img: "https://images-assets.nasa.gov/image/PIA25433/PIA25433~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-southern-ring", title: "Southern Ring Nebula", sourceTitle: "Southern Ring Nebula (NIRCam Image)", object: "NGC 3132", credit: "NASA, ESA, CSA, STScI, and the Webb ERO Production Team", source: "webb", ref: "weic2207b", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2207b.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-helix", title: "Helix Nebula, Webb", sourceTitle: "Helix Nebula (NIRCam image)", object: "", credit: "NASA, ESA, CSA, STScI, A. Pagan (STScI)", source: "webb", ref: "weic2601a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2601a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-helix", title: "Helix Nebula, Spitzer", sourceTitle: "Spitzer Celebrates Fourth Anniversary with Celestial Fireworks", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA09962", img: "https://images-assets.nasa.gov/image/PIA09962/PIA09962~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-butterfly", title: "Butterfly Nebula", sourceTitle: "Butterfly emerges from stellar demise in planetary nebula NGC 6302", object: "Bug Nebula, Butterfly Nebula, NGC 6302", credit: "NASA, ESA and the Hubble SM4 ERO Team", source: "hubble", ref: "heic0910h", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic0910h.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-bubble", title: "Bubble Nebula", sourceTitle: "The Bubble Nebula", object: "Bubble Nebula, NGC 7635", credit: "NASA, ESA, Hubble Heritage Team", source: "hubble", ref: "heic1608a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic1608a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-crab", title: "Crab Nebula, Webb", sourceTitle: "The Crab Nebula", object: "Crab Nebula, M1", credit: "NASA, ESA, CSA, STScI, T. Temim (Princeton University)", source: "webb", ref: "weic2326a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2326a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-crab", title: "Crab Nebula, Hubble", sourceTitle: "Most detailed image of the Crab Nebula", object: "Crab Nebula, Messier 1", credit: "NASA, ESA and Allison Loll/Jeff Hester (Arizona State University). Acknowledgement: Davide De Martin (ESA/Hubble)", source: "hubble", ref: "heic0515a", img: "https://cdn.esahubble.org/archives/images/large/heic0515a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-cassiopeia-a", title: "Cassiopeia A", sourceTitle: "Cas A (NIRCam image)", object: "Cas A", credit: "NASA, ESA, CSA, STScI, D. Milisavljevic (Purdue University), T. Temim (Princeton University), I. De Looze (University of Gent)", source: "webb", ref: "weic2330a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2330a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-veil", title: "Veil Nebula", sourceTitle: "Revisiting the Veil Nebula", object: "Cygnus Loop, NGC 6960, Veil Nebula", credit: "NASA, ESA, Hubble Heritage Team", source: "hubble", ref: "heic1520a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic1520a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-cygnus-loop", title: "Cygnus Loop", sourceTitle: "Cygnus Loop Nebula", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA15415", img: "https://images-assets.nasa.gov/image/PIA15415/PIA15415~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-wolf-rayet-124", title: "Wolf-Rayet 124", sourceTitle: "Wolf-Rayet 124 (NIRCam and MIRI composite image)", object: "WR 124", credit: "NASA, ESA, CSA, STScI, Webb ERO Production Team", source: "webb", ref: "weic2307a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2307a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-ag-carinae", title: "AG Carinae", sourceTitle: "Hubble Celebrates its 31st anniversary with a magnificent view of AG Carinae", object: "AG Carinae, V* AG Car", credit: "NASA, ESA and STScI", source: "hubble", ref: "heic2105a", img: "https://cdn.esahubble.org/archives/images/large/heic2105a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-rs-puppis", title: "RS Puppis", sourceTitle: "Hubble image of variable star RS Puppis", object: "RS Puppis", credit: "NASA, ESA, and the Hubble Heritage Team (STScI/AURA)-Hubble/Europe Collaboration Acknowledgment: H. Bond (STScI and Penn State University)", source: "hubble", ref: "heic1323a", img: "https://cdn.esahubble.org/archives/images/large/heic1323a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-westerlund-2", title: "Westerlund 2", sourceTitle: "Westerlund 2 — Hubble’s 25th anniversary image", object: "Gum 29, RCW 49, Westerlund 2, WR 20a", credit: "NASA, ESA, the Hubble Heritage Team (STScI/AURA), A. Nota (ESA/STScI), and the Westerlund 2 Science Team The original observations of Westerlund 2 were obtained by the science team: Antonella Nota (ESA/STScI), Elena Sabbi (STScI), Eva Grebel and Peter Zeidler (Astronomisches Rechen-Institut Heidelberg), Monica Tosi (INAF, Osservatorio Astronomico di Bologna), Alceste Bonanos (National Observatory of Athens, Astronomical Institute), Carol Christian (STScI/AURA) and Selma de Mink (University of Amsterdam). Follow-up observations were made by the Hubble Heritage team: Zoltan Levay (STScI), Max Mutchler, Jennifer Mack, Lisa Frattare, Shelly Meyett, Mario Livio, Carol Christian (STScI/AURA), and Keith Noll (NASA/GSFC).", source: "hubble", ref: "heic1509a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic1509a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-ngc-602", title: "NGC 602", sourceTitle: "NGC 602 (NIRCam and MIRI image)", object: "NGC 602", credit: "ESA/Webb, NASA & CSA, P. Zeidler, E. Sabbi, A. Nota, M. Zamani (ESA/Webb)", source: "webb", ref: "weic2425a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2425a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-ngc-604", title: "NGC 604", sourceTitle: "NGC 604 (NIRCam image)", object: "NGC 604", credit: "NASA, ESA, CSA, STScI", source: "webb", ref: "weic2407a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2407a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-ngc-7129", title: "NGC 7129", sourceTitle: "NGC 7129 (NIRCam image)", object: "NGC 7129", credit: "NASA, ESA, CSA, STScI; Image Processing: A. Pagan (STScI)", source: "webb", ref: "weic2620a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2620a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-pleiades", title: "Pleiades in infrared", sourceTitle: "Pink Pleiades", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA09262", img: "https://images-assets.nasa.gov/image/PIA09262/PIA09262~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "light", v: 1 },
  { id: "webb-stephans-quintet", title: "Stephan’s Quintet", sourceTitle: "Stephan’s Quintet (NIRCam + MIRI Imaging)", object: "", credit: "NASA, ESA, CSA, and STScI", source: "webb", ref: "weic2208a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2208a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-cartwheel", title: "Cartwheel Galaxy", sourceTitle: "Cartwheel Galaxy (NIRCam and MIRI Composite Image)", object: "", credit: "NASA, ESA, CSA, STScI", source: "webb", ref: "weic2211a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2211a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-ic-2163", title: "IC 2163 and NGC 2207", sourceTitle: "Galaxies IC 2163 and NGC 2207 (Webb and Hubble image)", object: "IC 2163, NGC 2207", credit: "NASA, ESA, CSA, STScI", source: "webb", ref: "weic2426a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2426a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-arp-107", title: "Arp 107", sourceTitle: "Arp 107 composite image (NIRCam + MIRI)", object: "Arp 107", credit: "NASA, ESA, CSA, STScI", source: "webb", ref: "weic2423a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2423a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-phantom", title: "Phantom Galaxy", sourceTitle: "Catching the edge of the Phantom Galaxy", object: "M 74", credit: "ESA/Webb, NASA & CSA, A. Adamo (Stockholm University) and the FEAST JWST team", source: "webb", ref: "potm2410a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/potm2410a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-whirlpool", title: "Whirlpool Galaxy, Webb", sourceTitle: "M51 (NIRCam image)", object: "", credit: "ESA/Webb, NASA & CSA, A. Adamo (Stockholm University) and the FEAST JWST team", source: "webb", ref: "potm2308b", img: "https://cdn.esawebb.org/archives/images/publicationjpg/potm2308b.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-whirlpool", title: "Whirlpool Galaxy, Hubble", sourceTitle: "Out of this whirl: The Whirlpool Galaxy (M51) and companion galaxy", object: "Messier 51, Whirlpool Galaxy", credit: "NASA, ESA, S. Beckwith (STScI), and The Hubble Heritage Team (STScI/AURA)", source: "hubble", ref: "heic0506a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic0506a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-m83", title: "Southern Pinwheel", sourceTitle: "No tricks, just treats (M83 NIRCam image)", object: "M83", credit: "ESA/Webb, NASA & CSA, A. Adamo (Stockholm University) and the FEAST JWST team", source: "webb", ref: "potm2310b", img: "https://cdn.esawebb.org/archives/images/publicationjpg/potm2310b.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-starburst", title: "A starburst in infrared", sourceTitle: "A starburst shines in infrared", object: "M82", credit: "ESA/Webb, NASA & CSA, A. Bolatto", source: "webb", ref: "potm2506a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/potm2506a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-cigar", title: "Cigar Galaxy, Webb and Hubble", sourceTitle: "The Cigar Galaxy: M82 (Webb and Hubble image)", object: "M82", credit: "NASA, ESA, CSA, A. Smercina (STScI), T. Williams (University of Manchester). Image processing: A. Pagan (STScI).", source: "webb", ref: "weic2612a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2612a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-cigar", title: "Cigar Galaxy, Hubble", sourceTitle: "The magnificent starburst galaxy Messier 82", object: "Cigar Galaxy, Messier 82", credit: "NASA, ESA and the Hubble Heritage Team (STScI/AURA). Acknowledgment: J. Gallagher (University of Wisconsin), M. Mountain (STScI) and P. Puxley (NSF).", source: "hubble", ref: "heic0604a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic0604a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-centaurus-a", title: "Centaurus A, Webb", sourceTitle: "Centaurus A (MIRI + NIRCam image)", object: "Centaurus A", credit: "NASA, ESA, CSA, STScI. Image Processing: A. Pagan (STScI), J. Depasquale (STScI), M. Garcia Marin (ESA Office at STScI)", source: "webb", ref: "weic2615b", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2615b.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-centaurus-a", title: "Centaurus A, Hubble", sourceTitle: "Spectacular Hubble view of Centaurus A", object: "Centaurus A, NGC 5128", credit: "NASA, ESA, and the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration. Acknowledgment: R. O’Connell (University of Virginia) and the WFC3 Scientific Oversight Committee", source: "hubble", ref: "heic1110a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic1110a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-sombrero", title: "Sombrero Galaxy", sourceTitle: "Hubble mosaic of the majestic Sombrero Galaxy", object: "M 104, Sombrero Galaxy", credit: "NASA/ESA and The Hubble Heritage Team (STScI/AURA)", source: "hubble", ref: "opo0328a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/opo0328a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-ngc-1300", title: "NGC 1300", sourceTitle: "A poster-size image of the beautiful barred spiral galaxy NGC 1300", object: "NGC 1300", credit: "NASA, ESA, and The Hubble Heritage Team (STScI/AURA)", source: "hubble", ref: "opo0501a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/opo0501a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-bodes-galaxy", title: "Bode’s Galaxy", sourceTitle: "Spiral galaxy M81", object: "M81", credit: "NASA, ESA, A. Zezas (CfA), and A. Filippenko (UC Berkeley) Acknowledgment: Hubble Heritage Team (STScI/AURA) & O. Fox (University of California, Berkeley)", source: "hubble", ref: "opo1438b", img: "https://cdn.esahubble.org/archives/images/publicationjpg/opo1438b.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-ngc-1672", title: "NGC 1672", sourceTitle: "Stellar nursery in the arms of NGC 1672", object: "NGC 1672", credit: "NASA, ESA", source: "hubble", ref: "heic0706a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic0706a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-andromeda", title: "Andromeda in infrared", sourceTitle: "The Infrared Face of the Andromeda Galaxy", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA26276", img: "https://images-assets.nasa.gov/image/PIA26276/PIA26276~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-sculptor", title: "Sculptor Galaxy", sourceTitle: "The Barred Sculptor Galaxy", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA17256", img: "https://images-assets.nasa.gov/image/PIA17256/PIA17256~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-ngc-1097", title: "NGC 1097", sourceTitle: "Coiled Creature of the Night", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA12151", img: "https://images-assets.nasa.gov/image/PIA12151/PIA12151~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-milky-way-center", title: "Heart of the Milky Way", sourceTitle: "Stars Gather in Downtown Milky Way", object: "", credit: "NASA/JPL-Caltech", source: "nasa", ref: "PIA13932", img: "https://images-assets.nasa.gov/image/PIA13932/PIA13932~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-construction", title: "A cosmic construction project", sourceTitle: "A cosmic construction project", object: "MACS J0553.4-3342", credit: "ESA/Webb, NASA & CSA, S. Fujimoto", source: "webb", ref: "potm2606a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/potm2606a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-deep-field", title: "Webb’s First Deep Field", sourceTitle: "Webb’s First Deep Field (NIRCam Image)", object: "", credit: "NASA, ESA, CSA, and STScI", source: "webb", ref: "weic2209a", img: "https://cdn.esawebb.org/archives/images/publicationjpg/weic2209a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-ultra-deep-field", title: "Hubble Ultra Deep Field", sourceTitle: "Hubble sees galaxies galore", object: "Hubble Ultra Deep Field, HUDF", credit: "NASA, ESA, and S. Beckwith (STScI) and the HUDF Team", source: "hubble", ref: "heic0406a", img: "https://cdn.esahubble.org/archives/images/publicationjpg/heic0406a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "webb-jupiter", title: "Jupiter, Webb", sourceTitle: "Jupiter Showcases Auroras, Hazes (NIRCam Widefield View)", object: "", credit: "NASA, ESA, Jupiter ERS Team; image processing by Ricardo Hueso (UPV/EHU) and Judy Schmidt", source: "webb", ref: "jupiter-auroras2", img: "https://cdn.esawebb.org/archives/images/large/jupiter-auroras2.jpg", fetched: "2026-11-08", focus: [0.5, 0.4], tone: "dark", v: 1 },
  { id: "hubble-jupiter", title: "Jupiter and Europa", sourceTitle: "Hubble's View of Jupiter and Europa in August 2020", object: "Europa, Jupiter", credit: "NASA, ESA, A. Simon (Goddard Space Flight Center), and M. H. Wong (University of California, Berkeley) and the OPAL team.", source: "hubble", ref: "heic2017a", img: "https://cdn.esahubble.org/archives/images/large/heic2017a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "hubble-saturn", title: "Saturn", sourceTitle: "Latest Saturn Portrait", object: "Saturn", credit: "NASA, ESA, A. Simon (Goddard Space Flight Center), and M.H. Wong (University of California, Berkeley)", source: "hubble", ref: "heic1917a", img: "https://cdn.esahubble.org/archives/images/large/heic1917a.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-neptune", title: "Neptune", sourceTitle: "PIA01492", object: "", credit: "NASA/JPL", source: "nasa", ref: "PIA01492", img: "https://images-assets.nasa.gov/image/PIA01492/PIA01492~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-earth", title: "Earth", sourceTitle: "Earth", object: "", credit: "NASA", source: "nasa", ref: "PIA18033", img: "https://images-assets.nasa.gov/image/PIA18033/PIA18033~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "nasa-earthset", title: "Earthset from Orion", sourceTitle: "A Breathtaking Earthset from Orion", object: "", credit: "NASA", source: "nasa", ref: "art002e021278", img: "https://images-assets.nasa.gov/image/art002e021278/art002e021278~orig.jpg", fetched: "2026-11-08", focus: [0.5, 0.5], tone: "dark", v: 1 },
];

const IDS = new Map(SPACE_BACKGROUNDS.map((b, i) => [b.id, i]));
export const isSpaceBackground = (b) => !!b && IDS.has(typeof b === "string" ? b : b.id);
export const spaceById = (id) => (IDS.has(id) ? SPACE_BACKGROUNDS[IDS.get(id)] : null);

/* The source's own page for a picture. */
export function spacePage(b) {
  if (b.source === "webb") return `https://esawebb.org/images/${b.ref}/`;
  if (b.source === "hubble") return `https://esahubble.org/images/${b.ref}/`;
  return `https://images.nasa.gov/details/${b.ref}`;
}
export const spaceSource = (b) => SPACE_SOURCES[b.source] || SPACE_SOURCES.nasa;
/* Under the card's title: the telescope, or NASA's own credit. */
export const spaceBy = (b) => spaceSource(b).telescope || b.credit;

/* The files of one picture, as served by this site. */
export function spaceFiles(b) {
  const base = `/assets/img/space/${b.id}-${b.v}`;
  return { wideAvif: `${base}-wide.avif`, tallAvif: `${base}-tall.avif` };
}

/* The sheets: [{ first, count, cols, rows }], forty pictures each. */
export function spaceSheetPlan(n) {
  const out = [];
  for (let first = 0; first < n; first += SPACE_PER_SHEET) {
    const count = Math.min(SPACE_PER_SHEET, n - first);
    out.push({ first, count, cols: Math.min(SPACE_COLS, count), rows: Math.ceil(count / SPACE_COLS) });
  }
  return out;
}
/* Where a picture's thumbnail is: its sheet's address and its cell, and
   the CSS that draws that cell in a box of any size (percentages, so the
   card can grow with the grid). Null for a picture the sheets do not yet
   hold. */
export function spaceThumb(b) {
  const i = IDS.get(b.id);
  if (i == null) return null;
  const n = Math.floor(i / SPACE_PER_SHEET);
  const name = SPACE_SHEETS[n];
  if (!name) return null;
  const plan = spaceSheetPlan(SPACE_BACKGROUNDS.length)[n];
  const k = i - plan.first, col = k % SPACE_COLS, row = Math.floor(k / SPACE_COLS);
  const pct = (v, of) => (of > 1 ? (v / (of - 1)) * 100 : 0);
  const url = `/assets/img/space/sheets/${name}.webp`;
  return { url, col, row, cols: plan.cols, rows: plan.rows,
    css: `background-image:url(${url});background-size:${plan.cols * 100}% ${plan.rows * 100}%;background-position:${pct(col, plan.cols)}% ${pct(row, plan.rows)}%` };
}
