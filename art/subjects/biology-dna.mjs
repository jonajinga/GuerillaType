/* Biology, unit 3: DNA and genes (plans/stories-and-courses.md, C2). Its words and its drawing are in
   art/stories/dna-and-genes.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/dna-and-genes.mjs";

export const unit = {
  id: "biology-dna", story, scene,
  lines: [["G1", "G2", "M1", "M2"], ["G4", "G3"], ["G8", "G6"], ["G8", "G6", "G7", "G7b"], ["G9", "G7", "G7b"], ["M3", "G9", "G10"], ["G7", "G7b", "G11", "M4"], ["G9", "G12"], ["M5", "M6", "G13", "N1"]],
  terms: [
    { term: "chromosome", means: "A long molecule of DNA together with the proteins it is wound around.", from: ["G4", "G3"] },
    { term: "histone", means: "A protein that DNA is wound around.", from: ["N1", "G3"] },
    { term: "double helix", means: "The shape of DNA: two strands twisted around each other.", from: ["G6", "M3"] },
    { term: "base", means: "One of the four chemical parts that spell out DNA: adenine (A), cytosine (C), guanine (G), or thymine (T).", from: ["G7", "G7b", "G8"] },
    { term: "gene", means: "A stretch of DNA that is passed from parent to child. Many genes hold the instructions for a protein.", from: ["G11", "G7", "G7b", "M4"] },
    { term: "variant", means: "A change in the order of the bases. It is also called a mutation.", from: ["M5", "M6", "G13"] },
  ],
  check: [
    { term: "chromosome", ask: "How many chromosomes does a human cell with a nucleus usually hold?", keys: [[["46", "forty six", "fortysix", "23 pairs", "twenty three pairs"]]], answer: "46", why: "It usually holds 46, in 23 pairs. One of each pair comes from each parent. Egg and sperm cells hold only 23.", from: ["G1", "G4", "M1", "M2"] },
    { term: "base", ask: "One strand has A, C, G, from left to right. Which bases sit across from them, in the same order?", keys: [[["t g c", "tgc", "t g and c", "t and g and c", "t then g then c", "thymine guanine cytosine", "thymine guanine and cytosine"]]], answer: "T, G, C", why: "A pairs with T, and C with G, so either strand gives the other.", from: ["G9", "G7", "G7b"] },
    { term: "base", part: 3, ask: "What is part 3 a pair of?", seen: "Part 3 is one rung of the ladder, where two letters face each other.", keys: [[["base", "bases", "basepair", "basepairs", "nucleobases", "nucleotide", "nucleotides"]], [["a and t", "t and a", "a t", "t a"]], [["adenine"], ["thymine"]]], answer: "bases", why: "Part 3 is a pair of bases, one from each strand.", from: ["G7", "G7b", "G8"] },
    { term: "gene", part: 4, ask: "What does part 4 stand for?", seen: "Part 4 is a box around a stretch of the ladder, six pairs long.", keys: [[["gene", "genes"]]], answer: "gene", why: "A gene is a stretch of DNA. Real ones have hundreds of pairs or more.", from: ["G7", "G7b", "M4"] },
    { term: "double helix", ask: "What is the twisted shape of DNA called?", keys: [[["helix", "doublehelix"]]], not: ["alpha", "triple", "single"], answer: "double helix", why: "Two strands wind around each other in a double helix.", from: ["G6"] },
    { term: "variant", ask: "A cell copies its DNA and one letter comes out wrong. What is such a change called?", keys: [[["variant", "variants", "variation", "mutation", "mutations"]]], answer: "variant", why: "It is a variant, or a mutation. Many do no harm.", from: ["M5", "M6", "G13"] },
  ],
  sources: {
    G1: { title: "Diploid", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Diploid", read: "2026-12-23" },
    G2: { title: "Haploid", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/haploid", read: "2026-12-23" },
    G3: { title: "Histone", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/histone", read: "2026-12-23" },
    G4: { title: "Chromosome", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Chromosome", read: "2026-12-23" },
    G6: { title: "Double Helix", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Double-Helix", read: "2026-12-23" },
    G7: { title: "ACGT", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/acgt", read: "2026-12-23" },
    G7b: { title: "Base Pair", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Base-Pair", read: "2026-12-23" },
    G8: { title: "Deoxyribonucleic Acid (DNA)", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Deoxyribonucleic-Acid-DNA", read: "2026-12-23" },
    G9: { title: "Deoxyribonucleic Acid (DNA) Fact Sheet", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet", read: "2026-12-23" },
    G10: { title: "Genetic Code", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Genetic-Code", read: "2026-12-23" },
    G11: { title: "Gene", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Gene", read: "2026-12-23" },
    G12: { title: "DNA Replication", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/DNA-Replication", read: "2026-12-23" },
    G13: { title: "Mutation", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Mutation", read: "2026-12-23" },
    M1: { title: "How many chromosomes do people have?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/basics/howmanychromosomes/", read: "2026-12-23" },
    M2: { title: "How do cells divide?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/howgeneswork/cellsdivide/", read: "2026-12-23" },
    M3: { title: "What is DNA?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/basics/dna/", read: "2026-12-23" },
    M4: { title: "What is a gene?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/basics/gene/", read: "2026-12-23" },
    M5: { title: "What is a gene variant and how do variants occur?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/mutationsanddisorders/genemutation/", read: "2026-12-23" },
    M6: { title: "Do all gene variants affect health and development?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/mutationsanddisorders/neutralmutations/", read: "2026-12-23" },
    N1: { title: "Glossary (entries: Histone, Mutation, Variant)", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/education/glossary", read: "2026-12-23" },
  },
  read: { day: "2026-12-23", by: "a second reader who had not written it" },
};
