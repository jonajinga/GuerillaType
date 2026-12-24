/* Poems a book sets under one heading's level with the poem before them,
   or under no heading a program can tell from a line in capitals. Each was
   found by looking at every heading that stood inside a poem. A name here
   begins a new poem. */

/** @type {Record<string, (string | [string, string])[]>} a second word is the poet of the poem before, where the book names poets after their poems */
export const JOINED = {
  1019: ["the wood"],
  592: ["heres to the mice", "when bryan speaks", "to jane addams at the hague", "the tale of the tiger tree"],
  617: ["lyonesse"],
  1279: ["ah woe is me my mother dear", "epitaph for robert aiken esq", "epitaph for gavin hamilton esq", "inscribed under fergussons portrait", "boat song hey ca thro", "how long and dreary is the night", "it is na jean thy bonie face", "youre welcome willie stewart", "lines written under the picture of the celebrated miss burns"],
  11986: ["the negro soldiers"],
  1247: ["memorial to d c"],
  12843: ["etienne de la boece", "s h"],
  15652: ["ii ode to peace", "iii a few lines on completing forty seven", "iv to mary housemaid on valentines day", "iii a parental ode to my son aged three years and five months", "iv a serenade", "ode to peace", "a few lines on completing forty seven", "to mary housemaid on valentines day"],
  1612: ["a thing forgotten", "i went to sea", "i am"],
  2619: [["the raggedy man", "Anna Maria Pratt"]],
  2620: [["good night", "Norman Gale"]],
  30501: ["in the cool of the evening"],
  3255: ["afterwards"],
  3295: ["how long", "links"],
  37214: ["the rocky road to dublin"],
  3753: ["the old stone house", "the ruin"],
  38594: ["presaging"],
  39741: ["my japanese fan"],
  46702: ["i love you dear"],
  4758: ["according to the mighty working"],
  596: ["the look", "the old maid", "from the woolworth tower", "at night", "april song"],
  66785: ["the sleeper of marathon"],
  7400: ["our banker", "parson turells legacy", "to james russell lowell"],
  7846: ["a legend", "the overland mail", "what the people said", "cleared", "fuzzy wuzzy"],
  8187: ["extract xiv"],
  8208: ["to nature", "fancy in nubibus", "constancy to an ideal object", "a tombless epitaph", "something childish but very natural"],
  8426: ["oer the woods brow", "the rosy hearth the lamplights narrow beam", "it shall be then upon a summers day", "spleen", "what sayst thou traveller of all thou sawst afar", "hope shines as in a stable a wisp of straw", "son thou must love me see my saviour said", "it is you", "tis the feast of corn", "apres trois ans", "mon reve familier", "a une femme", "le rossignol"],
  8774: ["4 alice fell", "she was a phantom of delight"],
  8775: ["a simile", "a love for winged things", "a lament", "i am content", "a queen five summers old", "a fleeting glimpse of a village", "a storm simile"],
  8820: ["sonnets written in the fall of 1914"],
  9574: ["the merrimac", "mountain pictures", "le cri de lame", "the healer to a young physician with dores picture of christ healing the sick"],
};
/** A poem that goes by the name of what stands over it. */
export const RETITLE = {
  "13310|prelude to part second": ["The Vision of Sir Launfal: Part Second", "With its prelude"],
  "4800|the cenci a tragedy in five acts": ["Peter Bell the Third"],
  "7400|and other poems": ["Grandmother’s Story of Bunker-Hill Battle", "As She Saw It from the Belfry"],
  "7400|rhymes of an hour": ["Address", "For the Opening of the Fifth Avenue Theatre, New York, December 3, 1873"],
  "7400|rhymes of a life time": ["At My Fireside"],
  "592|second section": ["Where Is the Real Non-Resistant?"],
  "8775|the peri": ["The Fay and the Peri"],
  "53621|songs of peace at home": ["A Dream of Artemis"],
};
/** Not a poem, or not a whole one: a title page, a letter, a publisher's list. */
export const NO_POEM = {
  1279: /^after \d+(st|th) stanza/,
  36098: /^cyril scott/, 353: /^(three weeks later|a few strokes)/, 214: /^when the world was wide$/, 8497: /^(in preface for adelaide|the scene$)/, 66785: /^(things a lady|the night before the holidays|the little folks)/, 8187: /^(juvenile poems)$/, 4800: /^(the cyclops)$/,
};
