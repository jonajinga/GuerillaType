/* Biology, unit 6: Evolution (plans/stories-and-courses.md, C2). Its words and its drawing are in
   art/stories/evolution.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/evolution.mjs";

const NO = ["no", "not", "none", "never", "dont", "do not", "doesnt", "didnt", "did not", "isnt", "wasnt", "werent", "nothing"];

export const unit = {
  id: "biology-evolution", story, scene,
  lines: [["W2", "W1", "T4"], ["W3", "W1"], ["E4", "E3", "W3"], ["W2", "W1", "W3", "W4"], ["E1", "W4", "S3"], ["W1", "E1"], ["W4", "E1"], ["F1", "F7", "T1", "T2", "T5"], ["E4", "S1", "C1", "T3"]],
  terms: [
    { term: "population", means: "All the living things of one kind in one place, that can have young together.", from: ["E7"] },
    { term: "mutation", means: "A change in the DNA of a living thing. It comes by chance, and not because it is needed.", from: ["E3", "E4", "E5"] },
    { term: "natural selection", means: "When an inherited trait helps some to live and have young, more of the next generation have it.", from: ["E1", "S3"] },
    { term: "evolution", means: "How the inherited traits of a population change from one generation to the next.", from: ["E1", "E2"] },
    { term: "fossil", means: "The remains, or a trace, of a living thing of the past, kept in rock or earth. The deeper layers mostly hold the older ones.", from: ["P3", "F1"] },
    { term: "common ancestor", means: "A kind of living thing in the past from which two or more later kinds descend.", from: ["C1", "S1"] },
  ],
  check: [
    { term: "evolution", ask: "Which evolves, one lizard or a population of lizards?", keys: [[["population", "populations", "group"]]], not: ["which"], answer: "a population", why: "One lizard keeps the genes it hatched with. The share of pale ones changes from one generation to the next.", from: ["E1", "W4"] },
    { term: "mutation", ask: "What is wrong with this sentence: \"The lizards turned pale because they needed to\"?", keys: [[["chance", "random", "randomly", "luck", "accident"]], [["mutation", "mutations", "mutated"]], [["need", "needs", "needed", "needing"], NO], [["population"]]], answer: "Mutations come by chance", why: "Mutations come by chance. What helps may then spread.", from: ["E4", "E5"] },
    { term: "natural selection", ask: "Pale lizards lived longer and had more young. What is it called when a helpful trait spreads this way?", keys: [[["natural selection", "selection"]]], not: ["artificial"], answer: "natural selection", why: "The trait is inherited, and those that have it leave more young.", from: ["E1"] },
    { term: "fossil", ask: "Rock lies in level layers that nothing has moved. Which layer is the oldest?", keys: [[["lowest", "lower", "bottom", "deepest", "deeper", "below", "underneath"]]], not: ["top", "highest", "upper"], answer: "the lowest", why: "Each layer was laid down on top of the one before it.", from: ["F1"] },
    { term: "common ancestor", ask: "People did not come from the chimpanzees of today. From what did both come?", keys: [[["ancestor", "ancestors", "ancestral", "ancestry"]]], answer: "a common ancestor", why: "People and chimpanzees both descend from a kind of animal that is gone now.", from: ["C1", "C2"] },
    { term: "natural selection", ask: "In a long drought, only those plants live that need little water, and they pass this on. What trait becomes common?", keys: [[["little water", "less water", "low water", "not much water", "without water", "drought", "dry", "dryness"]]], not: ["more water", "lots", "rain", "what"], answer: "needing little water", why: "The plants that live have the young, and the young inherit the trait.", from: ["S2"] },
  ],
  sources: {
    W1: { title: "White Species", publisher: "White Sands National Park, National Park Service", url: "https://www.nps.gov/whsa/learn/nature/white-species.htm", read: "2026-12-23" },
    W2: { title: "Bleached Earless Lizard", publisher: "White Sands National Park, National Park Service", url: "https://www.nps.gov/whsa/learn/nature/bleachedearlesslizard.htm", read: "2026-12-23" },
    W3: { title: "Replicated Ecological Speciation in White Sands Lizards", publisher: "National Park Service", url: "https://www.nps.gov/articles/replicated-ecological-speciation-in-white-sands-lizards.htm", read: "2026-12-23" },
    W4: { title: "White Animals at White Sands", publisher: "White Sands National Park, National Park Service", url: "https://www.nps.gov/whsa/learn/nature/white-animals-at-white-sands.htm", read: "2026-12-23" },
    E1: { title: "How are gene variants involved in evolution?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/mutationsanddisorders/evolution/", read: "2026-12-23" },
    E2: { title: "Evolution", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Evolution", read: "2026-12-23" },
    E3: { title: "Mutation", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Mutation", read: "2026-12-23" },
    E4: { title: "Geologic Principles: Organic Evolution", publisher: "National Park Service", url: "https://www.nps.gov/articles/geologic-principles-organic-evolution.htm", read: "2026-12-23" },
    E5: { title: "Unit Three Background", publisher: "Florissant Fossil Beds National Monument, National Park Service", url: "https://www.nps.gov/flfo/learn/education/unit-three-background.htm", read: "2026-12-23" },
    E7: { title: "A Biodiversity Glossary", publisher: "Park Science, National Park Service", url: "https://www.nps.gov/articles/parkscience31-1_eckert-plumb.htm", read: "2026-12-23" },
    C1: { title: "Neogene Period", publisher: "National Park Service", url: "https://www.nps.gov/articles/000/neogene-period.htm", read: "2026-12-23" },
    C2: { title: "New Genome Comparison Finds Chimps, Humans Very Similar at the DNA Level", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/15515096/2005-release-new-genome-comparison-finds-chimps-humans-very-similar-at-dna-level", read: "2026-12-23" },
    F1: { title: "Geologic Principles: Superposition and Original Horizontality", publisher: "National Park Service", url: "https://www.nps.gov/articles/geologic-principles-superposition-and-original-horizontality.htm", read: "2026-12-23" },
    F7: { title: "Evolution on Land", publisher: "National Park Service", url: "https://www.nps.gov/subjects/fossils/evolution-on-land.htm", read: "2026-12-23" },
    P3: { title: "What is a Fossil?", publisher: "National Park Service", url: "https://www.nps.gov/subjects/fossils/what-is-a-fossil.htm", read: "2026-12-24" },
    S1: { title: "How did the first cells arise?", publisher: "NASA Science", url: "https://science.nasa.gov/astrobiology/learning-resources/alp/first-cells-arise/", read: "2026-12-24" },
    S2: { title: "What are the characteristics of life?", publisher: "NASA Science", url: "https://science.nasa.gov/astrobiology/learning-resources/alp/characteristics-of-life/", read: "2026-12-24" },
    S3: { title: "How did life become something that competes for resources and evolves?", publisher: "NASA Science", url: "https://science.nasa.gov/astrobiology/learning-resources/alp/life-competes-and-evolves/", read: "2026-12-24" },
    T1: { title: "Fossils Through Geologic Time", publisher: "National Park Service", url: "https://www.nps.gov/subjects/fossils/fossils-through-geologic-time.htm", read: "2026-12-24" },
    T2: { title: "Fossil Arthropods", publisher: "National Park Service", url: "https://www.nps.gov/articles/000/fossil-arthropods.htm", read: "2026-12-24" },
    T3: { title: "The Tree of Life", publisher: "Yellowstone National Park, National Park Service", url: "https://www.nps.gov/features/yell/ofvec/exhibits/ecology/microbes/microbes2.htm", read: "2026-12-24" },
    T4: { title: "Plant Survival Strategies", publisher: "White Sands National Park, National Park Service", url: "https://www.nps.gov/whsa/learn/nature/plant-survival-strategies.htm", read: "2026-12-24" },
    T5: { title: "Paleontology of Dinosaur Trackway National Natural Landmark", publisher: "National Park Service", url: "https://www.nps.gov/articles/000/paleontology-of-dinosaur-trackway-national-natural-landmark.htm", read: "2026-12-24" },
  },
  read: { day: "2026-12-24", by: "a second reader who had not written it" },
};
