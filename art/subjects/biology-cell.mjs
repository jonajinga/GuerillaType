/* Biology, unit 1: The cell (plans/stories-and-courses.md, C1). The words to type and the drawing are a
   picture story told by the line (art/stories/cell.mjs); here is what makes it a unit: its terms, its
   check, and where every line of it was checked. Its history is in notes/boards/stories/unit-the-cell.md. */
import { story, scene } from "../stories/cell.mjs";

const no = ["no", "not", "none", "never", "without", "lack", "lacks", "lacking", "missing", "dont", "do not", "doesnt", "cant", "cannot", "havent", "hasnt", "isnt", "arent", "didnt", "zero"];

export const unit = {
  id: "biology-cell", story, scene,
  /* Which sources stand behind each sentence to type, in order. */
  lines: [["N2", "S2", "G2"], ["S3", "G3", "N6"], ["G3", "S2", "N6"], ["N1"], ["M2", "N1", "G7"], ["G13", "M3"], ["N3", "N4", "G1"], ["S1", "N2", "G3", "G11"], ["S1", "N1", "N8"]],
  terms: [
    { term: "cell", means: "The smallest thing that can be called alive. Every living thing is one or more of these.", from: ["N2", "S2", "G2"] },
    { term: "cell membrane", means: "The thin, flexible layer around a cell that controls what enters and leaves.", from: ["S3", "S2", "G3"] },
    { term: "cytoplasm", means: "Everything inside the cell membrane except the nucleus.", from: ["N1"] },
    { term: "nucleus", means: "The part with a double membrane that holds most of a cell's DNA.", from: ["N1", "G7", "M2"] },
    { term: "DNA", means: "The molecule that carries the instructions a cell uses to build proteins.", from: ["G13"] },
    { term: "protein", means: "A large molecule made of one or more folded chains. Proteins do much of the work in a cell.", from: ["G8", "M4"] },
    { term: "mitochondria", means: "The parts that move the energy in food into a small molecule the cell can use.", from: ["N3", "N4", "G1"] },
  ],
  /* Each asks its idea another way than the sentence did. `part` shows the drawing with its numbers and
     without its names, and `seen` tells a person who cannot see it what the part looks like. */
  check: [
    { term: "nucleus", ask: "Where in an animal cell is most of its DNA kept?", keys: [[["nucleus", "nuclei"]]], answer: "nucleus", why: "The nucleus holds most of it. Mitochondria hold a little DNA of their own.", from: ["M2", "N1"] },
    { term: "cell membrane", ask: "A cell must take in food and keep some things out. Which part controls what crosses?", keys: [[["membrane", "membranes", "cellmembrane"]]], not: ["nuclear", "nucleus", "wall", "mitochondria", "mitochondrial", "vacuole"], answer: "cell membrane", why: "The cell membrane lets some things through and stops others.", from: ["G3", "N6", "M1"] },
    { term: "nucleus", part: 3, ask: "Name part 3.", seen: "Part 3 is the round body near the middle, inside a double line.", keys: [[["nucleus", "nuclei"]]], answer: "nucleus", why: "Part 3 is the nucleus, with its double membrane and the DNA inside.", from: ["G7", "G5"] },
    { term: "mitochondria", part: 4, ask: "Name part 4.", seen: "Part 4 is one of four bean shapes with folds inside.", keys: [[["mitochondria", "mitochondrion"]]], answer: "mitochondria", why: "Part 4 is one of the mitochondria. One alone is a mitochondrion.", from: ["N5", "G1"] },
    { term: "cell wall", ask: "A plant cell has a tough outer layer that an animal cell lacks. What is it called?", keys: [[["wall", "walls", "cellwall"]]], answer: "cell wall", why: "The cell wall stands outside the plant cell's membrane.", from: ["G3", "N9"] },
    { term: "bacteria", ask: "What is wrong with this sentence: \"Bacteria keep their DNA in a nucleus\"?", keys: [[["nucleus", "nuclei", "nuclear membrane"], no], [["dont have one", "do not have one", "have none", "lack one", "havent got one"]], [["nucleoid"]], [["cytoplasm"]]], answer: "Bacteria have no nucleus.", why: "Bacteria have no nucleus. Their DNA sits in the cytoplasm.", from: ["S1", "N1", "N8"] },
  ],
  sources: {
    G1: { title: "Mitochondria", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Mitochondria", read: "2026-12-23" },
    G2: { title: "Cell", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Cell", read: "2026-12-23" },
    G3: { title: "Cell Membrane (Plasma Membrane)", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Cell-Membrane-Plasma-Membrane", read: "2026-12-23" },
    G5: { title: "Nucleus", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Nucleus", read: "2026-12-23" },
    G7: { title: "Nuclear Membrane", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Nuclear-Membrane", read: "2026-12-23" },
    G8: { title: "Protein", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Protein", read: "2026-12-23" },
    G11: { title: "Vacuole", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Vacuole", read: "2026-12-23" },
    G13: { title: "Deoxyribonucleic Acid (DNA)", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Deoxyribonucleic-Acid-DNA", read: "2026-12-23" },
    M1: { title: "What is a cell?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/basics/cell/", read: "2026-12-23" },
    M2: { title: "What is DNA?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/basics/dna/", read: "2026-12-23" },
    M3: { title: "How do genes direct the production of proteins?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/howgeneswork/makingprotein/", read: "2026-12-23" },
    M4: { title: "What are proteins and what do they do?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/howgeneswork/protein/", read: "2026-12-23" },
    N1: { title: "Glossary (entries: Cytoplasm, Nucleus, Bacterium, Prokaryotic cell, Flagellum)", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/education/glossary", read: "2026-12-23" },
    N2: { title: "Quiz: How Does Your Knowledge of Life's Building Blocks Stack Up?", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2020/11/quiz-how-does-your-knowledge-of-lifes-building-blocks-stack-up", read: "2026-12-23" },
    N3: { title: "Take a Tour of Your Cells' Organelles!", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2021/03/take-a-tour-of-your-cells-organelles", read: "2026-12-23" },
    N4: { title: "A Labor Day-Themed Collection: Hard-Working Cell Structures", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2016/09/a-labor-day-themed-collection-hard-working-cell-structures", read: "2026-12-23" },
    N5: { title: "Mitochondria (Image Gallery, 1287)", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/image-gallery/1287", read: "2026-12-23" },
    N6: { title: "Science Snippet: The Marvels of Membranes", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2021/12/science-snippet-the-marvels-of-membranes", read: "2026-12-23" },
    N8: { title: "Cells by the Numbers", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2024/09/cells-by-the-numbers-2", read: "2026-12-23" },
    N9: { title: "Newly Identified Cell Wall Construction Workers: A Novel Antibiotic Target?", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2016/10/newly-identified-cell-wall-construction-workers-a-novel-antibiotic-target", read: "2026-12-23" },
    S1: { title: "Prokaryotic and Eukaryotic Cells (educator guide, PDF)", publisher: "NASA", url: "https://www.nasa.gov/wp-content/uploads/2024/08/cell-organelles-classroom-connection-508.pdf", read: "2026-12-23" },
    S2: { title: "How can we tell if something is alive or not?", publisher: "NASA Science", url: "https://science.nasa.gov/astrobiology/learning-resources/alp/alive-or-not/", read: "2026-12-23" },
    S3: { title: "NASA Finds Moon of Saturn Has Chemical That Could Form 'Membranes'", publisher: "NASA Science", url: "https://science.nasa.gov/missions/cassini/nasa-finds-moon-of-saturn-has-chemical-that-could-form-membranes/", read: "2026-12-23" },
  },
  read: { day: "2026-12-23", by: "a second reader who had not written it" },
};
