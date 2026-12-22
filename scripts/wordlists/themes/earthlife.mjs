/* Earth and life science: medicine, the body, the cell, and the earth.
   The fields are described in ../themes.mjs. Each theme holds its whole
   field, best known first. */
const EN = `?i rdfs:label ?en . FILTER(LANG(?en) = "en")`;
/* Items with an article somewhere and an English name. */
const known = (body, min = 1) => `${body} ?i wikibase:sitelinks ?s . FILTER(?s >= ${min}) ${EN}`;
/* A medicine's own ATC code has seven characters (a class has fewer).
   Left out by code: opioids (N02A, N07BC, N01AH), sex hormones and
   contraceptives (G03, L02AA, H01CA), erectile medicines (G04BE),
   benzodiazepines, barbiturates and other sedatives (N05BA, N05CD,
   N05CA, N03AE), stimulants (N06BA), and dissociatives and cannabinoids
   (N01AX03, A04AD10, N02BG10), anabolic steroids (A14A) and appetite
   suppressants (A08AA). */
const NOT_MEDICINES = "^(N02A|N07BC|N01AH|G03|G04BE|N05BA|N05CC|N05CD|N05CE|N05CA|N05CM01|N03AE|N06BA|N01AX03|N01BC|A04AD10|N02BG10|A14A|A08AA)";

export default [
  {
    slug: "diseases", family: "medicine", name: "Diseases and disorders", short: "Diseases", about: "diseases and disorders",
    select: known("?i wdt:P31 wd:Q112193867 ."),
    max: 5000, terms: true, noNumerals: true,
    drop: /oncovirus|diphall|genit|sexual|vagin|vulv|peni|testic|scrot|\bAB variant$|amyloid$|- $/i,
    facts: { has: { en: "malaria" }, not: "stethoscope" },
  },
  {
    slug: "medicines", family: "medicine", name: "Medicines by generic name", short: "Medicines", about: "medicines by their generic names",
    select: known(`?i wdt:P267 ?atc . FILTER(STRLEN(?atc) = 7) FILTER NOT EXISTS { ?i wdt:P267 ?no . FILTER(REGEX(?no, "${NOT_MEDICINES}")) }`, 0),
    max: 5000, terms: true,
    drop: /compound|medical air|of different|poison|[a-z][A-Z]|\b[A-Z]{5,}\b/, lower: /^(?:Ringer|Japanese|Von|Saccharomyces|Polygala|Japan)/,
    facts: { has: { en: "ibuprofen" }, not: "heroin" },
  },
  {
    slug: "medical-procedures", family: "medicine", name: "Medical procedures and tests", short: "Procedures", about: "medical procedures, operations, and tests",
    /* What Wikidata files under medical procedures and tests, two steps
       down the tree at most (further down it reaches music and whole
       diseases, by way of therapies), and every kind of surgery. */
    select: [known("?i wdt:P31|wdt:P279|(wdt:P279/wdt:P279) wd:Q796194 ."), known("?i wdt:P279+ wd:Q40821 ."), known("?i wdt:P31|wdt:P279|(wdt:P279/wdt:P279) wd:Q2671652 .")],
    max: 5000, terms: true, noNumerals: true,
    keep: /(?:tomy|stomy|plasty|pexy|scopy|graphy|gram|metry|desis|centesis|tripsy|rrhaphy|lysis|section|therapy|therapies|surgery|autopsy|necropsy|biopsy|operation|procedure|procedures|incision|repair|test|tests|testing|examination|imaging|scan|screening|tomography|elastography|ultrasound|ultrasonography|an(?:a)?esthesia|analgesia|catheterization|cannulation|bypass|resection|dissection|graft|grafting|reconstruction|replacement|fixation|fusion|lavage|irrigation|drainage|injection|infusion|transfusion|puncture|ablation|embolization|maneuver|manoeuvre|technique|massage|dialysis|dialfiltration|filtration|apheresis|pheresis|intubation|extubation|ventilation|resuscitation|sedation|suture|suturing|excision|extraction|closure|stenting|auscultation|palpation|percussion|monitoring|culture|smear|count|treatment|rehabilitation|defibrillation|cardioversion|cauterization|electrocautery|coagulation|curettage|dilation|dilatation|implantation|removal|traction|transplantation|transplant|amputation|circumflex|enema|vaccination|immunization|inoculation|LASIK|aid|debridement|cholecystectomy|enucleation|evisceration|liposuction|abrasion|dermabrasion|osteosynthesis|phoresis|scintigraphy|spirometry|oximetry|oxygenation|stimulation|angioplasty|pulpectomy|extraction|instillation|urinalysis|trepanning|lithotomy|shunt|flap|PET-CT|PET-MRI|hypothermia|cupping|acupuncture|brachytherapy|anastomosis|decompression|augmentation|lift|reduction|banding|ligation|sclerotherapy|assay|electrophoresis)$/i,
    drop: [/management of|treatments? (?:of|for)|therap(?:y|ies) for|diagnosis of|\bin ancient|inventory|questionnaire|recreational|canine|equine|animal|veterinary|spaying|neutering|intersex|genit|vagin|vulv|penile|penis|phall|labia|hymen|clitor|nymph|sex|gender|circumcis|castrat|vasectomy|feminiz|masculiniz|termination|abortion|fertili|insemin|contracep|steriliz|breast implant|psychic|solitary|prison|young blood|autism|homeopath|crystal|honey|fur massage|laughter|meditation|spiritual|cinema|martial|internet|forgiveness|cadaveric|coronavirus|drug test|aptitude|judgement|objective test|clock test|electroconvulsive|lobotomy|frog|Provenance|coffee|blind massage|graphotherapy|online therapy|smell training|video game/i, /[a-z][A-Z]|\b[A-Z]{4,}\b|\bin [A-Z]/],
    facts: { has: { en: "biopsy" }, not: "malaria" },
  },
  {
    slug: "medical-instruments", family: "medicine", name: "Medical instruments and devices", short: "Medical tools", about: "medical instruments and devices",
    select: [known("?i wdt:P279+ wd:Q6554101 ."), known("?i wdt:P31/wdt:P279* wd:Q1074814 .")],
    max: 3000, terms: true,
    drop: /[a-z][A-Z]|veterinary|dental gold|management|stitch|levonorgestrel|intrauterine device|\b[A-Z]{3,}\b(?! hearing)/,
    facts: { has: { en: "stethoscope" }, not: "malaria" },
  },
  {
    slug: "symptoms", family: "medicine", name: "Symptoms and signs", short: "Symptoms", about: "symptoms and medical signs",
    select: known("VALUES ?c { wd:Q169872 wd:Q1441305 wd:Q1807452 } ?i wdt:P31|wdt:P279 ?c ."),
    max: 2000, terms: true, noNumerals: true,
    drop: /\blaw$|triad of|victimization|cognitive triad|maneuver$|body temperature|secretion|saltiness|catheter/i,
    facts: { has: { en: "fatigue" }, not: "stethoscope" },
  },
  {
    slug: "medical-specialties", family: "medicine", name: "Medical specialties", short: "Specialties", about: "medical specialties",
    select: known("?i wdt:P31 wd:Q930752 ."),
    max: 1000, terms: true,
    facts: { has: { en: "cardiology" }, not: "astronomy" },
  },
  {
    slug: "anatomy", notIn: ["cell-types"], family: "medicine", name: "Human anatomy", short: "Anatomy", about: "parts of the human body",
    /* The parts that the anatomists' own lists number: Terminologia
       Anatomica (both editions) and the Foundational Model of Anatomy.
       Substances those lists also number are left to other lists. */
    select: ["?i wdt:P1323 ?ta .", "?i wdt:P7173 ?ta2 .", "?i wdt:P1402 ?fma ."]
      .map((b) => known(`${b} FILTER NOT EXISTS { ?i wdt:P231 ?cas } FILTER NOT EXISTS { ?i wdt:P274 ?formula }`)),
    max: 10000, terms: true, noNumerals: true,
    drop: /hormone|integrins|dynein|calmodulin|receptor$|protein|lipid|steroid|phosphatidyl|glyco|galacto|gangliosid|sulfat|nucleotide|purines|valines|chemokine|lymphokine|calsequestrin|fodrin|actinin|connexins|tenascin|neurophysin|rhodopsin|macromolecule|biogenic amine|troponin|transudate|supination|pronation|flexion|protraction|retraction|Carnegie|^apical$|^ball$|circulation$|genit|cooltooth/i,
    facts: { has: { en: "femur" }, not: "stethoscope" },
  },
  {
    slug: "muscles", family: "medicine", name: "Muscles", short: "Muscles", about: "muscles of the body",
    select: known("?i wdt:P279+ wd:Q7365 ."),
    max: 1000, terms: true, noNumerals: true,
    facts: { has: { en: "deltoid muscle" }, not: "femur" },
  },
  {
    slug: "bones", family: "medicine", name: "Bones", short: "Bones", about: "bones and their kinds",
    select: known("?i wdt:P279+ wd:Q265868 ."),
    max: 1000, terms: true, noNumerals: true,
    facts: { has: { en: "femur" }, not: "deltoid muscle" },
  },
  {
    slug: "cell-types", family: "medicine", name: "Types of cells", short: "Cell types", about: "types of cells",
    select: known("?i wdt:P31|wdt:P279+ wd:Q189118 ."),
    max: 2000, terms: true,
    facts: { has: { en: "neuron" }, not: "femur" },
  },
  {
    slug: "enzymes", family: "medicine", name: "Enzymes", short: "Enzymes", about: "enzymes",
    select: known("?i wdt:P591 ?ec ."),
    max: 5000, terms: true, noNumerals: true, drop: /sperm|semen/i,
    lower: /^(?:Taq|Pfu)$/,
    facts: { has: { en: "pepsin" }, not: "neuron" },
  },
  {
    slug: "minerals", family: "science", name: "Minerals", short: "Minerals", about: "minerals",
    select: `?i wdt:P31 wd:Q12089225 ; wikibase:sitelinks ?s . ${EN}`,
    max: 10000, terms: true,
    facts: { has: { en: "quartz" }, not: "granite" },
  },
  {
    slug: "rocks", family: "science", name: "Rocks", short: "Rocks", about: "kinds of rock",
    select: known("?i wdt:P279+ wd:Q8063 ."),
    max: 3000, oneSmall: true, terms: true,
    facts: { has: { en: "granite" }, not: "quartz" },
  },
  {
    slug: "landforms", family: "science", name: "Landforms", short: "Landforms", about: "kinds of landforms",
    select: known("?i wdt:P279+ wd:Q271669 .", 3),
    max: 3000, oneSmall: true, terms: true,
    facts: { has: { en: "volcano" }, not: "granite" },
  },
  {
    slug: "weather", family: "science", name: "Weather words", short: "Weather", about: "weather words: clouds, winds, rain, and storms",
    select: [known("?i wdt:P279+ wd:Q16332653 ."), known("?i wdt:P279* wd:Q8074 ."), known("?i wdt:P31|wdt:P279 wd:Q8094 ."), known("?i wdt:P279+ wd:Q25257 .")],
    max: 2000, oneSmall: true, terms: true,
    facts: { has: { en: "fog" }, not: "granite" },
  },
  {
    slug: "geologic-time", family: "science", name: "Geologic time", short: "Geologic time", about: "eons, eras, periods, epochs, and ages of geologic time",
    select: known("VALUES ?c { wd:Q568683 wd:Q754897 wd:Q392928 wd:Q630830 wd:Q6046059 } ?i wdt:P31 ?c ."),
    max: 500,
    facts: { has: { en: "Jurassic" }, not: "granite" },
  },
  {
    slug: "branches-of-science", family: "science", name: "Branches of science", short: "Sciences", about: "branches of science",
    select: known("?i wdt:P31 wd:Q2465832 ."),
    max: 1000, terms: true,
    facts: { has: { en: "geology" }, not: "granite" },
  },
];
