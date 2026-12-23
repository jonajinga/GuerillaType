/* Biology, unit 2: Making proteins (plans/stories-and-courses.md, C2). Its words and its drawing are in
   art/stories/making-proteins.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/making-proteins.mjs";

export const unit = {
  id: "biology-proteins", story, scene,
  lines: [["G1", "G2", "M1"], ["G3", "N1", "M2"], ["G3", "G4", "N1"], ["G5", "G6", "M2"], ["N2", "N3", "G7"], ["G7", "N2", "N4"], ["N1", "N4", "N5", "G8"], ["N5", "G8", "N2"], ["G8", "N4", "M3"]],
  terms: [
    { term: "amino acid", means: "One of the small parts that are joined in chains to make proteins. Proteins are built from 20 kinds.", from: ["G2", "M1", "N1"] },
    { term: "messenger RNA", means: "A copy of the instructions for a protein, which travels from the nucleus to the cytoplasm.", from: ["G3", "G6", "M2"] },
    { term: "ribosome", means: "The part that reads messenger RNA and joins amino acids into a chain.", from: ["G5"] },
    { term: "endoplasmic reticulum", means: "A network of membranes joined to the nucleus that many new proteins move through.", from: ["N2", "N3", "G7"] },
    { term: "vesicle", means: "A small sac that carries things about the cell, and to and from its membrane.", from: ["N1"] },
    { term: "Golgi apparatus", means: "A stack of flat sacs where new proteins are finished and packed.", from: ["N5", "G8", "N1"] },
  ],
  check: [
    { term: "amino acid", ask: "What small parts is every protein built from?", keys: [[["amino acids", "amino acid", "aminoacids", "amino", "animo"]]], answer: "amino acids", why: "Proteins are made of chains of amino acids, and cells build them from 20 kinds.", from: ["G2", "M1", "N1"] },
    { term: "messenger RNA", ask: "The DNA stays in the nucleus. What carries its instructions out to the ribosomes?", keys: [[["rna", "mrna", "messengerrna"]]], not: ["transfer", "ribosomal"], answer: "messenger RNA", why: "Messenger RNA is the copy that leaves the nucleus.", from: ["G6", "G3", "M2"] },
    { term: "ribosome", ask: "Which part of a cell joins amino acids in the order that the copy gives?", keys: [[["ribosome", "ribosomes"]]], answer: "ribosome", why: "A ribosome reads the copy and builds the chain.", from: ["G5"] },
    { term: "endoplasmic reticulum", part: 3, ask: "Name part 3.", seen: "Part 3 is a set of three long folds that curve around the nucleus, dotted with ribosomes.", keys: [[["endoplasmic", "reticulum", "er", "rer", "e r"]]], not: ["smooth", "sarcoplasmic"], answer: "endoplasmic reticulum", why: "Part 3 is the endoplasmic reticulum. With ribosomes on it, it is called rough.", from: ["G7", "G11"] },
    { term: "Golgi apparatus", part: 5, ask: "Name part 5.", seen: "Part 5 is a stack of five curved sacs between the nucleus and the edge of the cell.", keys: [[["golgi"]]], answer: "Golgi apparatus", why: "Part 5 is the Golgi apparatus, where proteins are finished and packed.", from: ["N5", "G8"] },
    { term: "vesicle", ask: "What small round sac takes a finished protein to the edge of the cell?", keys: [[["vesicle", "vesicles", "vesical"]]], answer: "vesicle", why: "A vesicle carries it there, joins the membrane, and lets it out.", from: ["G8", "N1", "M3"] },
  ],
  sources: {
    G1: { title: "Protein", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Protein", read: "2026-12-23" },
    G2: { title: "Amino Acids", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Amino-Acids", read: "2026-12-23" },
    G3: { title: "Transcription", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Transcription", read: "2026-12-23" },
    G4: { title: "Nuclear Membrane", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Nuclear-Membrane", read: "2026-12-23" },
    G5: { title: "Ribosome", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Ribosome", read: "2026-12-23" },
    G6: { title: "Messenger RNA (mRNA)", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Messenger-RNA-mRNA", read: "2026-12-23" },
    G7: { title: "Endoplasmic Reticulum (Rough)", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Endoplasmic-Reticulum-Rough", read: "2026-12-23" },
    G8: { title: "Golgi Body", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/golgi-body", read: "2026-12-23" },
    G11: { title: "Endoplasmic Reticulum (Smooth)", publisher: "National Human Genome Research Institute", url: "https://www.genome.gov/genetics-glossary/Endoplasmic-Reticulum-Smooth", read: "2026-12-23" },
    M1: { title: "What are proteins and what do they do?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/howgeneswork/protein/", read: "2026-12-23" },
    M2: { title: "How do genes direct the production of proteins?", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/understanding/howgeneswork/makingprotein/", read: "2026-12-23" },
    M3: { title: "PRRT2 gene", publisher: "MedlinePlus, National Library of Medicine", url: "https://medlineplus.gov/genetics/gene/prrt2/", read: "2026-12-23" },
    N1: { title: "Glossary (entries: Amino acid, Golgi, Transcription, Vesicle)", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/education/glossary", read: "2026-12-23" },
    N2: { title: "The Endoplasmic Reticulum: Networking Inside the Cell", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2017/05/the-endoplasmic-reticulum-networking-inside-the-cell", read: "2026-12-23" },
    N3: { title: "Nucleus and rough ER (Image Gallery, 1290)", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/image-gallery/1290", read: "2026-12-23" },
    N4: { title: "Bil Clemons: Following Scientific Curiosity", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2024/12/bil-clemons-following-scientific-curiosity", read: "2026-12-23" },
    N5: { title: "Take a Tour of Your Cells' Organelles!", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2021/03/take-a-tour-of-your-cells-organelles", read: "2026-12-23" },
  },
  read: { day: "2026-12-23", by: "a second reader who had not written it" },
};
