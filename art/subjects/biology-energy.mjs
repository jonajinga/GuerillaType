/* Biology, unit 4: How cells get energy (plans/stories-and-courses.md, C2). Its words and its drawing are in
   art/stories/how-cells-get-energy.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/how-cells-get-energy.mjs";

export const unit = {
  id: "biology-energy", story, scene,
  lines: [["S1", "P1", "N3"], ["P1", "S1", "F3"], ["M1", "F2"], ["N1", "M7", "M2"], ["M2", "M3", "M6", "M7"], ["N1", "G1"], ["S1", "N1", "C1"], ["N1", "N3", "F1", "F4"], ["S1", "S2", "N3", "S3"]],
  terms: [
    { term: "photosynthesis", means: "How plants build sugar, with energy from sunlight, out of carbon dioxide and water.", from: ["S1", "P1", "N3"] },
    { term: "glucose", means: "A simple sugar that the blood carries. Cells break it down for energy.", from: ["M1", "M4"] },
    { term: "cellular respiration", means: "The steps by which cells break glucose down, with oxygen, and make ATP.", from: ["N1"] },
    { term: "mitochondria", means: "The parts that move the energy in food into a small molecule the cell can use.", from: ["N4", "N5", "G1"] },
    { term: "ATP", means: "The small molecule that stores energy and gives it up where a cell needs it.", from: ["N1", "N3"] },
    { term: "carbon dioxide", means: "A gas that plants use to build sugar. Plants and animals give it off when they break sugar down.", from: ["S1", "S2"] },
  ],
  check: [
    { term: "photosynthesis", ask: "What do plants build out of carbon dioxide and water, and break down later for energy?", keys: [[["sugar", "sugars", "glucose", "carbohydrate", "carbohydrates"]]], answer: "sugar", why: "Photosynthesis builds sugar and gives off oxygen.", from: ["S1", "P1"] },
    { term: "cellular respiration", ask: "Which gas do cells use in the last steps of breaking sugar down?", keys: [[["oxygen", "o2"]]], not: ["dioxide"], answer: "oxygen", why: "The mitochondria use oxygen, which the blood brings.", from: ["M2", "M6", "M4"] },
    { term: "mitochondria", part: 3, ask: "Name part 3.", seen: "Part 3 is a long, rounded part of the muscle cell. A membrane inside it is deeply folded.", keys: [[["mitochondria", "mitochondrion"]]], answer: "mitochondria", why: "Part 3 is one of the mitochondria, where most ATP is made.", from: ["G1", "N1"] },
    { term: "ATP", ask: "Which small molecule takes energy from the mitochondria to the work of the cell?", keys: [[["atp", "a t p", "adenosine"]]], not: ["diphosphate", "adp"], answer: "ATP", why: "ATP stores energy and gives it up where the cell needs it.", from: ["N1", "G1"] },
    { term: "carbon dioxide", ask: "What is wrong with this sentence: \"Only animals break sugar down for energy\"?", keys: [[["plant", "plants"]]], answer: "Plants do it too", why: "Plants build sugar, and then break it down for energy, with oxygen.", from: ["S1", "S2"] },
    { term: "cellular respiration", ask: "Cells break glucose down with oxygen, and store energy in ATP. What is the whole process called?", keys: [[["respiration"]]], not: ["photosynthesis", "perspiration"], answer: "cellular respiration", why: "Cellular respiration turns glucose and oxygen into carbon dioxide and water, and the energy it frees goes partly into ATP.", from: ["N1", "M2"] },
  ],
  sources: {
    N1: { title: "Science Snippet: ATP's Amazing Power", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2022/11/science-snippet-atps-amazing-power", read: "2026-12-23" },
    N3: { title: "Glossary (entries: ATP, Eukaryotic cell, Photosynthesis)", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/education/glossary", read: "2026-12-23" },
    N4: { title: "Take a Tour of Your Cells' Organelles!", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2021/03/take-a-tour-of-your-cells-organelles", read: "2026-12-23" },
    N5: { title: "A Labor Day-Themed Collection: Hard-Working Cell Structures", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2016/09/a-labor-day-themed-collection-hard-working-cell-structures", read: "2026-12-23" },
    G1: { title: "Mitochondria", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Mitochondria", read: "2026-12-23" },
    P1: { title: "Matter in Motion", publisher: "National Park Service", url: "https://www.nps.gov/teachers/classrooms/matter-in-motion.htm", read: "2026-12-23" },
    S1: { title: "The Carbon Cycle", publisher: "NASA Science", url: "https://science.nasa.gov/earth/earth-observatory/the-carbon-cycle/", read: "2026-12-23" },
    S2: { title: "What is a biosignature?", publisher: "NASA Science", url: "https://science.nasa.gov/astrobiology/learning-resources/alp/what-is-a-biosignature/", read: "2026-12-23" },
    M1: { title: "Blood Glucose (Blood Sugar)", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/bloodglucose.html", read: "2026-12-23" },
    M2: { title: "MT-ATP6 gene", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/gene/mt-atp6/", read: "2026-12-23" },
    M3: { title: "PDHA1 gene", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/gene/pdha1/", read: "2026-12-23" },
    M4: { title: "Pyruvate kinase deficiency", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/condition/pyruvate-kinase-deficiency/", read: "2026-12-23" },
    M6: { title: "MT-CYB gene", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/gene/mt-cyb/", read: "2026-12-23" },
    M7: { title: "PKLR gene", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/gene/pklr/", read: "2026-12-23" },
    C1: { title: "Carbon Dioxide (CO2) in Blood", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/lab-tests/carbon-dioxide-co2-in-blood/", read: "2026-12-23" },
    F1: { title: "Myofibrillar myopathy", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/condition/myofibrillar-myopathy/", read: "2026-12-23" },
    F2: { title: "Carbohydrates", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/carbohydrates.html", read: "2026-12-23" },
    F3: { title: "Measuring Plant Health from Fluorescent Light", publisher: "NASA Science", url: "https://science.nasa.gov/earth/earth-observatory/measuring-plant-health-from-fluorescent-light-51121/", read: "2026-12-23" },
    F4: { title: "ACTA1 gene", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/gene/acta1/", read: "2026-12-23" },
    S3: { title: "Prokaryotic and Eukaryotic Cells (educator guide)", publisher: "NASA", url: "https://www.nasa.gov/wp-content/uploads/2024/08/cell-organelles-classroom-connection-508.pdf", read: "2026-12-23" },
  },
  read: { day: "2026-12-23", by: "a second reader who had not written it" },
};
