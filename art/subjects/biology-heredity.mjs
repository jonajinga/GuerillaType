/* Biology, unit 5: Heredity (plans/stories-and-courses.md, C2). Its words and its drawing are in
   art/stories/heredity.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/heredity.mjs";

export const unit = {
  id: "biology-heredity", story, scene,
  lines: [["G3", "M1", "G9"], ["G1", "M1"], ["E1", "N1"], ["E1"], ["G2", "E1"], ["G2"], ["G3", "E1"], ["E1", "R1"], ["G8", "N1", "M2", "G4"]],
  terms: [
    { term: "trait", means: "Something about a living thing that can be seen or measured, such as its color or height.", from: ["G6"] },
    { term: "allele", means: "One version of a gene. We get one from each parent.", from: ["G1"] },
    { term: "dominant", means: "Said of an allele that shows even when there is only one copy of it. It need not be strong or good.", from: ["G2"] },
    { term: "recessive", means: "Said of an allele that shows only when both copies are that allele.", from: ["G3"] },
    { term: "genotype", means: "The alleles that a living thing has for a gene.", from: ["G5", "G9"] },
    { term: "phenotype", means: "The traits that a living thing shows. Many of them are shaped by many genes, and by how it lives.", from: ["G5", "G4"] },
  ],
  check: [
    { term: "allele", ask: "What is a version of a gene called?", keys: [[["allele", "alleles", "variant", "variants"]]], answer: "allele", why: "Two copies of a gene can be the same allele or two different ones.", from: ["G1", "M1", "G9"] },
    { term: "dominant", ask: "A pea has one yellow allele and one green one. What color is it?", keys: [[["yellow"]]], not: ["half", "both", "mix", "mixed", "greenish", "yellowish", "what"], answer: "yellow", why: "Yellow is dominant, and one copy is enough.", from: ["G2", "E1"] },
    { term: "recessive", ask: "What kind of allele shows only when both copies of the gene are that allele?", keys: [[["recessive"]]], not: ["dominant"], answer: "recessive", why: "One copy of the other allele is enough to mask a recessive one.", from: ["G3", "G2"] },
    { term: "recessive", ask: "A pea plant has one yellow allele and one green one, and pollinates itself. About one in how many of its peas is green?", keys: [[["four", "4", "quarter", "fourth", "25"]]], not: ["three", "3", "75"], answer: "four", why: "Only a pea that gets the green allele twice is green.", from: ["E1", "G3", "R1"] },
    { term: "recessive", ask: "Two yellow peas are grown and crossed, and some of the young peas are green. What must each yellow pea have carried?", keys: [[["green", "recessive"]]], not: ["what"], answer: "a green allele", why: "A green pea needs a green allele from each parent, and in a yellow pea the green allele is masked.", from: ["E1", "G3", "G2"] },
    { term: "phenotype", ask: "What is wrong with this sentence: \"One gene sets how tall a person grows\"?", keys: [[["many", "several", "lots", "a lot", "more than one", "not one", "not just one", "not only one", "hundreds", "multiple", "polygenic"]], [["food", "diet", "nutrition", "environment", "eat", "health", "surroundings"]]], answer: "Many genes do, and food does too", why: "Many genes shape height, and so do food and the rest of how we live.", from: ["M2", "G4", "N1"] },
  ],
  sources: {
    G1: { title: "Allele", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Allele", read: "2026-12-23" },
    G2: { title: "Dominant Traits and Alleles", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Dominant-Traits-and-Alleles", read: "2026-12-23" },
    G3: { title: "Recessive Traits and Alleles", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Recessive-Traits-Alleles", read: "2026-12-23" },
    G4: { title: "Polygenic Trait", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Polygenic-Trait", read: "2026-12-23" },
    G5: { title: "Phenotype", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Phenotype", read: "2026-12-23" },
    G6: { title: "Trait", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Trait", read: "2026-12-23" },
    G8: { title: "Mendel, Johann (Gregor)", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Gregor-Johann-Mendel", read: "2026-12-23" },
    G9: { title: "Heterozygous", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/heterozygous", read: "2026-12-23" },
    E1: { title: "1865: Mendel's Peas", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/25520230/online-education-kit-1865-mendels-peas", read: "2026-12-23" },
    N1: { title: "Four Ways Inheritance Is More Complex Than Mendel Knew", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2016/03/four-ways-inheritance-is-more-complex-than-mendel-knew", read: "2026-12-23" },
    M1: { title: "What is a gene?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/basics/gene/", read: "2026-12-23" },
    M2: { title: "Is height determined by genetics?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/traits/height/", read: "2026-12-23" },
    R1: { title: "If a genetic disorder runs in my family, what are the chances that my children will have the condition?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/inheritance/riskassessment/", read: "2026-12-23" },
  },
  read: { day: "2026-12-23", by: "a second reader who had not written it" },
};
