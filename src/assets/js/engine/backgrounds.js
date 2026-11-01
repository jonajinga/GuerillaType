/* Background pictures (plans/parity.md, section 10; the owner asked for
 * dozens of them on 1 November 2026).
 *
 * The one list of pictures. Settings draws its picker from it
 * (background-picker.js), look.js and backdrop.js show the chosen one,
 * src/_data/backgrounds.js hands it to the templates, and any other
 * chooser (the test's More menu) can import it the same way.
 *
 * Every picture is a public-domain work from a museum that releases its
 * images of such works without restriction, and each one's status was
 * read from the museum's own API on 1 November 2026 (THIRD-PARTY-NOTICES.md,
 * "Background pictures"):
 *   - the Cleveland Museum of Art: share_license_status "CC0";
 *   - the Metropolitan Museum of Art: isPublicDomain true, the Met's
 *     Open Access images.
 *
 * scripts/fetch-backgrounds.mjs downloads each one from the museum,
 * trims the paper, frame or cloth around it (`trim`: top, right, bottom,
 * left, as fractions), crops it around `focus` (fractions across and
 * down) and writes into src/assets/img/backgrounds/: a wide AVIF (1920
 * by 1200), a tall AVIF (900 by 1600), one smaller JPEG for a browser
 * without AVIF, and a thumbnail for the picker (thumbs/, WebP, 240 by
 * 150).
 * `tone` says whether the picture is light or dark overall, measured by
 * that script, so the picker can offer the light ones or the dark ones.
 *
 * `v` is part of every file name. The files are cached for a year
 * (src/_headers), so a re-cut picture gets the next number rather than
 * new bytes at an old address.
 *
 * This file runs in the browser and in Node (src/_data/backgrounds.js,
 * the fetch script, the gate): no window or document at the top level. */

/* The kinds, in the order the picker shows them. */
export const BACKGROUND_GROUPS = [
  { id: "land", name: "Land and mountains" },
  { id: "water", name: "Sea, rivers and sky" },
  { id: "green", name: "Woods, gardens and flowers" },
  { id: "japan", name: "Japanese prints and screens" },
  { id: "nature", name: "Plants and birds" },
  { id: "pattern", name: "Patterns and textiles" },
  { id: "color", name: "Color and light" },
  { id: "city", name: "Cities and night" },
];

/* Where the pictures come from, and how each is credited. */
export const SOURCES = {
  cma: { name: "Cleveland Museum of Art", license: "public domain (CC0)", release: "which releases them under CC0" },
  met: { name: "Metropolitan Museum of Art", license: "public domain (Open Access)", release: "from its Open Access images of public-domain works" },
};

const T0 = [0.004, 0.004, 0.004, 0.004];
const C = [0.5, 0.5];
export const BACKGROUNDS = [
  /* Land and mountains */
  { id: "twilight", title: "Twilight in the Wilderness", artist: "Frederic Edwin Church", year: "1860",
    group: "land", source: "cma", ref: "1965.233", trim: [0.006, 0.006, 0.006, 0.006], focus: C, tone: "dark", v: 1 },
  { id: "alps", title: "Panoramic View of the Alps, Les Dents du Midi", artist: "Gustave Courbet", year: "1877",
    group: "land", source: "cma", ref: "1964.420", trim: T0, focus: [0.5, 0.45], tone: "dark", v: 1 },
  { id: "schroon-mountain", title: "View of Schroon Mountain, After a Storm", artist: "Thomas Cole", year: "1838",
    group: "land", source: "cma", ref: "1917.1335", trim: T0, focus: [0.4, 0.5], tone: "dark", v: 1 },
  { id: "lake-louise", title: "Canadian Rockies (Lake Louise)", artist: "Albert Bierstadt", year: "about 1889",
    group: "land", source: "met", ref: "10149", img: "https://images.metmuseum.org/CRDImages/ad/original/DT7282.jpg",
    trim: [0.016, 0.012, 0.02, 0.014], focus: [0.5, 0.45], tone: "dark", v: 1 },
  { id: "sainte-victoire", title: "Mont Sainte-Victoire", artist: "Paul Cézanne", year: "about 1902 to 1906",
    group: "land", source: "met", ref: "435878", img: "https://images.metmuseum.org/CRDImages/ep/original/77J_045R2M.jpg",
    trim: [0.022, 0.017, 0.026, 0.017], focus: [0.55, 0.5], tone: "dark", v: 1 },
  { id: "white-mountains", title: "An October Day in the White Mountains", artist: "John Frederick Kensett", year: "1854",
    group: "land", source: "cma", ref: "1967.5", trim: [0.008, 0.008, 0.008, 0.008], focus: C, tone: "light", v: 1 },
  { id: "campagna", title: "Across the Campagna", artist: "George Inness", year: "1872",
    group: "land", source: "met", ref: "11225", img: "https://images.metmuseum.org/CRDImages/ad/original/APS2410.jpg",
    trim: [0.02, 0.014, 0.017, 0.012], focus: C, tone: "dark", v: 1 },
  { id: "wheat-cypresses", title: "Wheat Field with Cypresses", artist: "Vincent van Gogh", year: "1889",
    group: "land", source: "met", ref: "436535", img: "https://images.metmuseum.org/CRDImages/ep/original/DP-42549-001.jpg",
    trim: [0.044, 0.04, 0.038, 0.034], focus: [0.6, 0.45], tone: "dark", v: 1 },
  { id: "road-to-sea", title: "The Old Road to the Sea", artist: "William Merritt Chase", year: "about 1893",
    group: "land", source: "cma", ref: "1938.333", trim: [0.008, 0.008, 0.008, 0.008], focus: C, tone: "light", v: 1 },

  /* Sea, rivers and sky */
  { id: "storm-at-sea", title: "Early Morning After a Storm at Sea", artist: "Winslow Homer", year: "1900 to 1903",
    group: "water", source: "cma", ref: "1924.195", trim: T0, focus: C, tone: "dark", v: 1 },
  { id: "cloud-study", title: "Cloud Study", artist: "John Constable", year: "1830 to 1835",
    group: "water", source: "met", ref: "727706", img: "https://images.metmuseum.org/CRDImages/dp/original/DP865817.jpg",
    trim: [0.012, 0.034, 0.055, 0.028], focus: [0.5, 0.45], tone: "light", v: 1 },
  { id: "cole-clouds", title: "Clouds", artist: "Thomas Cole", year: "about 1838",
    group: "water", source: "met", ref: "21693", img: "https://images.metmuseum.org/CRDImages/ad/original/DP300700.jpg",
    trim: [0.016, 0.018, 0.016, 0.02], focus: [0.5, 0.4], tone: "light", v: 1 },
  { id: "calm-sea", title: "The Calm Sea", artist: "Gustave Courbet", year: "1869",
    group: "water", source: "met", ref: "436005", img: "https://images.metmuseum.org/CRDImages/ep/original/DT1973.jpg",
    trim: [0.024, 0.02, 0.026, 0.014], focus: [0.5, 0.4], tone: "light", v: 1 },
  { id: "waterspout", title: "Marine: The Waterspout", artist: "Gustave Courbet", year: "1870",
    group: "water", source: "met", ref: "436006", img: "https://images.metmuseum.org/CRDImages/ep/original/DT1965.jpg",
    trim: [0.01, 0.01, 0.01, 0.012], focus: C, tone: "dark", v: 1 },
  { id: "pourville", title: "Low Tide at Pourville, near Dieppe", artist: "Claude Monet", year: "1882",
    group: "water", source: "cma", ref: "1947.196", trim: [0.008, 0.008, 0.008, 0.008], focus: C, tone: "dark", v: 1 },
  { id: "beg-ar-fry", title: "The Cliffs at Beg-ar-Fry, Saint-Jean-du-Doigt", artist: "Maxime Maufra", year: "1895",
    group: "water", source: "cma", ref: "1966.382", trim: [0.008, 0.008, 0.008, 0.008], focus: [0.55, 0.5], tone: "dark", v: 1 },
  { id: "boston-harbor", title: "Harbor of Boston, with the City in the Distance", artist: "Fitz Henry Lane", year: "about 1846 to 1847",
    group: "water", source: "cma", ref: "2004.35", trim: [0.008, 0.008, 0.008, 0.008], focus: [0.6, 0.5], tone: "light", v: 1 },

  /* Woods, gardens and flowers */
  { id: "plane-trees", title: "The Large Plane Trees", artist: "Vincent van Gogh", year: "1889",
    group: "green", source: "cma", ref: "1947.209", trim: T0, focus: [0.45, 0.5], tone: "dark", v: 1 },
  { id: "fontainebleau-oaks", title: "Fontainebleau: Oak Trees at Bas-Bréau", artist: "Camille Corot", year: "1832 or 1833",
    group: "green", source: "met", ref: "435970", img: "https://images.metmuseum.org/CRDImages/ep/original/DT2009.jpg",
    trim: [0.012, 0.01, 0.012, 0.014], focus: [0.5, 0.45], tone: "dark", v: 1 },
  { id: "haystacks", title: "Haystacks, Morning, Eragny", artist: "Camille Pissarro", year: "1899",
    group: "green", source: "met", ref: "438738", img: "https://images.metmuseum.org/CRDImages/ep/original/DP-20613-001.jpg",
    trim: [0.026, 0.026, 0.024, 0.026], focus: C, tone: "dark", v: 1 },
  { id: "brook-woods", title: "The Brook in the Woods", artist: "Worthington Whittredge", year: "about 1885 to 1886",
    group: "green", source: "met", ref: "16875", img: "https://images.metmuseum.org/CRDImages/ad/original/DT5642.jpg",
    trim: [0.014, 0.014, 0.014, 0.014], focus: [0.5, 0.55], tone: "dark", v: 1 },
  { id: "ruisdael-waterfall", title: "Low Waterfall in a Wooded Landscape", artist: "Jacob van Ruisdael", year: "about 1660 to 1670",
    group: "green", source: "cma", ref: "1967.63", trim: [0.008, 0.008, 0.014, 0.008], focus: C, tone: "dark", v: 1 },
  { id: "cezanne-brook", title: "The Brook", artist: "Paul Cézanne", year: "about 1895 to 1900",
    group: "green", source: "cma", ref: "1958.20", trim: [0.008, 0.008, 0.008, 0.008], focus: C, tone: "dark", v: 1 },
  { id: "irises", title: "Irises", artist: "Vincent van Gogh", year: "1890",
    group: "green", source: "met", ref: "436528", img: "https://images.metmuseum.org/CRDImages/ep/original/DP346474.jpg",
    trim: [0.01, 0.01, 0.01, 0.01], focus: [0.5, 0.4], tone: "light", v: 1 },
  { id: "roses", title: "Roses", artist: "Vincent van Gogh", year: "1890",
    group: "green", source: "met", ref: "436534", img: "https://images.metmuseum.org/CRDImages/ep/original/DP346475.jpg",
    trim: [0.05, 0.01, 0.028, 0.01], focus: [0.5, 0.35], tone: "light", v: 1 },
  { id: "de-kay-lilies", title: "Water Lilies", artist: "Helena de Kay", year: "about 1870 to 1877",
    group: "green", source: "met", ref: "899646", img: "https://images.metmuseum.org/CRDImages/ad/original/DP-31861-001.jpg",
    trim: [0.008, 0.008, 0.008, 0.008], focus: [0.5, 0.55], tone: "dark", v: 1 },

  /* Japanese prints and screens */
  { id: "red-fuji", title: "South Wind, Clear Sky", artist: "Katsushika Hokusai", year: "early 1830s",
    group: "japan", source: "cma", ref: "1930.189", trim: [0.03, 0.03, 0.03, 0.03], focus: [0.6, 0.5], tone: "light", v: 1 },
  { id: "great-wave", title: "Under the Wave off Kanagawa (The Great Wave)", artist: "Katsushika Hokusai", year: "about 1830 to 1832",
    group: "japan", source: "met", ref: "45434", img: "https://images.metmuseum.org/CRDImages/as/original/DP130155.jpg",
    trim: [0.012, 0.012, 0.012, 0.012], focus: [0.42, 0.5], tone: "light", v: 1 },
  { id: "kiso-snow", title: "The Kiso Mountains in Snow", artist: "Utagawa Hiroshige", year: "1857",
    group: "japan", source: "met", ref: "36545", img: "https://images.metmuseum.org/CRDImages/as/original/DP146827.jpg",
    trim: [0.03, 0.024, 0.03, 0.03], focus: [0.55, 0.5], tone: "light", v: 1 },
  { id: "rough-waves", title: "Rough Waves", artist: "Ogata Kōrin", year: "about 1704 to 1709",
    group: "japan", source: "met", ref: "44918", img: "https://images.metmuseum.org/CRDImages/as/original/DT1615.jpg",
    trim: [0.036, 0.032, 0.032, 0.032], focus: [0.5, 0.55], tone: "dark", v: 1 },
  { id: "yatsuhashi", title: "Irises at Yatsuhashi (Eight Bridges)", artist: "Ogata Kōrin", year: "after 1709",
    group: "japan", source: "met", ref: "39664", img: "https://images.metmuseum.org/CRDImages/as/original/DT231.jpg",
    trim: [0.026, 0.032, 0.022, 0.02], focus: [0.5, 0.55], tone: "light", v: 1 },
  { id: "ochanomizu-rain", title: "Ochanomizu in the Rain", artist: "Utagawa Kuniyoshi", year: "mid-1800s",
    group: "japan", source: "met", ref: "51084", img: "https://images.metmuseum.org/CRDImages/as/original/DP124469.jpg",
    trim: [0.024, 0.02, 0.024, 0.02], focus: [0.5, 0.5], tone: "dark", v: 1 },
  { id: "kanazawa-night", title: "Eight Views of Kanazawa at Night", artist: "Utagawa Hiroshige", year: "1857",
    group: "japan", source: "cma", ref: "1924.967", trim: [0.03, 0.022, 0.04, 0.022], focus: [0.45, 0.45], tone: "dark", v: 1 },
  { id: "rain-below-fuji", title: "Rain Below the Mountain", artist: "Katsushika Hokusai", year: "early 1830s",
    group: "japan", source: "cma", ref: "1940.1002", trim: [0.03, 0.028, 0.036, 0.024], focus: [0.55, 0.45], tone: "dark", v: 1 },

  /* Plants and birds */
  { id: "orange-lilies", title: "Orange Lily, from The Botanical Magazine", artist: "Thomas Curtis", year: "1807",
    group: "nature", source: "cma", ref: "1955.144", trim: [0.11, 0.12, 0.12, 0.12], focus: [0.5, 0.35], tone: "light", v: 1 },
  { id: "plums", title: "Plums, from Pomona Britannica", artist: "George Brookshaw", year: "1806",
    group: "nature", source: "cma", ref: "1955.310", trim: [0.036, 0.04, 0.036, 0.05], focus: [0.5, 0.42], tone: "dark", v: 1 },
  { id: "josephine-rose", title: "Empress Josephine Rose, from Les Roses", artist: "Pierre-Joseph Redouté", year: "1817 to 1824",
    group: "nature", source: "met", ref: "762055", img: "https://images.metmuseum.org/CRDImages/dp/original/DP-24399-001.jpg",
    trim: [0.1, 0.12, 0.05, 0.1], focus: [0.5, 0.3], tone: "light", v: 1 },
  { id: "morning-glory", title: "Star-glory Morning-glory", artist: "Henri-Joseph Redouté", year: "1827",
    group: "nature", source: "cma", ref: "1939.292", trim: [0.09, 0.12, 0.09, 0.12], focus: [0.5, 0.4], tone: "light", v: 1 },
  { id: "atkins-spiraea", title: "Spiraea aruncus (Tyrol)", artist: "Anna Atkins", year: "1851 to 1854",
    group: "nature", source: "met", ref: "285421", img: "https://images.metmuseum.org/CRDImages/ph/original/DP-510-024.jpg",
    trim: [0.03, 0.044, 0.036, 0.04], focus: [0.5, 0.45], tone: "dark", v: 1 },
  { id: "birds-flowers-screen", title: "Birds and Flowers", artist: "Kano Mitsunobu", year: "late 1500s",
    group: "nature", source: "cma", ref: "1948.128.2", trim: [0.02, 0.016, 0.02, 0.016], focus: [0.5, 0.5], tone: "light", v: 1 },

  /* Patterns and textiles */
  { id: "strawberry-thief", title: "Strawberry Thief", artist: "William Morris", year: "designed 1883, printed about 1936",
    group: "pattern", source: "cma", ref: "1937.696", trim: [0.03, 0.075, 0.03, 0.06], focus: C, tone: "dark", v: 1 },
  { id: "willow-bough", title: "Willow Bough", artist: "William Morris", year: "1887",
    group: "pattern", source: "met", ref: "384022", img: "https://images.metmuseum.org/CRDImages/dp/original/DP306734.jpg",
    trim: [0.028, 0.014, 0.018, 0.016], focus: C, tone: "light", v: 1 },
  { id: "kennet", title: "Kennet", artist: "William Morris", year: "designed 1883, printed about 1920",
    group: "pattern", source: "cma", ref: "1937.698", trim: [0.016, 0.02, 0.016, 0.02], focus: C, tone: "dark", v: 1 },
  { id: "violet-columbine", title: "Violet and Columbine", artist: "William Morris", year: "1883",
    group: "pattern", source: "cma", ref: "1953.329", trim: [0.032, 0.028, 0.032, 0.024], focus: C, tone: "dark", v: 1 },
  { id: "daisy", title: "Daisy", artist: "William Morris", year: "1864",
    group: "pattern", source: "met", ref: "384017", img: "https://images.metmuseum.org/CRDImages/dp/original/DP306732.jpg",
    trim: [0.018, 0.02, 0.018, 0.016], focus: C, tone: "light", v: 1 },
  { id: "chintz", title: "Woodblock Printed Chintz", artist: "Bannister Hall", year: "1833",
    group: "pattern", source: "cma", ref: "1928.209", trim: [0.055, 0.04, 0.034, 0.048], focus: C, tone: "light", v: 1 },
  { id: "phoenix-brocade", title: "Brocade with Soaring Phoenixes among Clouds", artist: "a weaver of the Jin dynasty, China", year: "1100s to 1200s",
    group: "pattern", source: "cma", ref: "1994.292", trim: [0.07, 0.07, 0.07, 0.09], focus: C, tone: "dark", v: 1 },
  { id: "water-pattern", title: "Water-pattern Textile", artist: "Associated Artists", year: "1883 to 1900",
    group: "pattern", source: "met", ref: "14029", img: "https://images.metmuseum.org/CRDImages/ad/original/DP14670.jpg",
    trim: [0.01, 0.01, 0.01, 0.01], focus: C, tone: "light", v: 1 },

  /* Color and light */
  { id: "water-lilies", title: "Water Lilies (Agapanthus)", artist: "Claude Monet", year: "about 1915 to 1926",
    group: "color", source: "cma", ref: "1960.81", trim: T0, focus: C, tone: "dark", v: 1 },
  { id: "lake-zug", title: "The Lake of Zug", artist: "J. M. W. Turner", year: "1843",
    group: "color", source: "met", ref: "337499", img: "https://images.metmuseum.org/CRDImages/dp/original/DP821057.jpg",
    trim: [0.034, 0.018, 0.026, 0.018], focus: [0.5, 0.45], tone: "light", v: 1 },
  { id: "corn-fields", title: "Corn Fields", artist: "Félix Vallotton", year: "1900",
    group: "color", source: "cma", ref: "2020.115", trim: [0.01, 0.008, 0.03, 0.008], focus: C, tone: "dark", v: 1 },
  { id: "oise-dawn", title: "Banks of the Oise at Dawn", artist: "Louis Hayet", year: "1888",
    group: "color", source: "cma", ref: "2019.18", trim: [0.008, 0.008, 0.008, 0.008], focus: C, tone: "light", v: 1 },
  { id: "redon-flowers", title: "Vase of Flowers", artist: "Odilon Redon", year: "about 1905",
    group: "color", source: "cma", ref: "1935.233", trim: [0.008, 0.008, 0.008, 0.008], focus: [0.5, 0.45], tone: "light", v: 1 },
  { id: "inness-sunrise", title: "Sunrise", artist: "George Inness", year: "1887",
    group: "color", source: "met", ref: "11235", img: "https://images.metmuseum.org/CRDImages/ad/original/DP232470.jpg",
    trim: [0.008, 0.008, 0.008, 0.008], focus: C, tone: "dark", v: 1 },

  /* Cities and night */
  { id: "parliament-fire", title: "The Burning of the Houses of Lords and Commons", artist: "J. M. W. Turner", year: "1835",
    group: "city", source: "cma", ref: "1942.647", trim: T0, focus: [0.45, 0.45], tone: "light", v: 1 },
  { id: "vesuvius", title: "Mount Vesuvius at Midnight", artist: "Albert Bierstadt", year: "1868",
    group: "city", source: "cma", ref: "1949.541", trim: T0, focus: [0.42, 0.5], tone: "dark", v: 1 },
  { id: "san-michele", title: "The Island of San Michele, Venice", artist: "Francesco Guardi", year: "1770s",
    group: "city", source: "met", ref: "438117", img: "https://images.metmuseum.org/CRDImages/ep/original/Wrightsman23.jpg",
    trim: [0.045, 0.045, 0.045, 0.032], focus: [0.5, 0.5], tone: "light", v: 1 },
  { id: "florence", title: "View of Florence", artist: "Thomas Cole", year: "1837",
    group: "city", source: "cma", ref: "1961.39", trim: [0.008, 0.008, 0.008, 0.008], focus: [0.55, 0.5], tone: "light", v: 1 },
  { id: "bas-meudon", title: "The Seine at Bas-Meudon", artist: "Johan Barthold Jongkind", year: "1865",
    group: "city", source: "cma", ref: "1993.236", trim: [0.008, 0.008, 0.014, 0.008], focus: C, tone: "light", v: 1 },
  { id: "battersea-nocturne", title: "Nocturne: The Thames at Battersea", artist: "James McNeill Whistler", year: "1878",
    group: "city", source: "met", ref: "337702", img: "https://images.metmuseum.org/CRDImages/dp/original/DP813769.jpg",
    trim: [0.036, 0.026, 0.036, 0.032], focus: [0.5, 0.45], tone: "light", v: 1 },
  { id: "point-judith", title: "Point Judith, Rhode Island", artist: "Martin Johnson Heade", year: "1867 to 1868",
    group: "city", source: "cma", ref: "1970.161", trim: [0.012, 0.008, 0.008, 0.008], focus: C, tone: "dark", v: 1 },
  { id: "oise-sunset", title: "Sunset on the River Oise", artist: "Charles-François Daubigny", year: "1866",
    group: "city", source: "cma", ref: "1964.289", trim: [0.008, 0.008, 0.026, 0.008], focus: C, tone: "dark", v: 1 },
];

export const backgroundById = (id) => BACKGROUNDS.find((b) => b.id === id) || null;

/* The museum's page for a picture, and the file the fetch script reads. */
export function museumPage(b) {
  if (b.source === "met") return `https://www.metmuseum.org/art/collection/search/${b.ref}`;
  return `https://clevelandart.org/art/${b.ref}`;
}
export function museumImage(b) {
  if (b.source === "met") return b.img;
  return `https://openaccess-cdn.clevelandart.org/${b.ref}/${b.ref}_print.jpg`;
}
export const sourceOf = (b) => SOURCES[b.source] || SOURCES.cma;

/* The files of one picture, as served by this site. There is one JPEG,
   the wide one: a browser without AVIF gets it on a phone too, and the
   page crops it to fit. */
export const SIZES = { wide: [1920, 1200], tall: [900, 1600] };
export const THUMB = [240, 150];
export function backgroundFiles(b) {
  const base = `/assets/img/backgrounds/${b.id}-${b.v}`;
  return {
    wideAvif: `${base}-wide.avif`, tallAvif: `${base}-tall.avif`, wideJpg: `${base}-wide.jpg`,
    thumb: `/assets/img/backgrounds/thumbs/${b.id}-${b.v}.webp`,
  };
}

/* How much of the page's own color lies over the picture. The dimmed
   choices start at 82 percent: the most the picture may show while the
   contrast plan below can keep every kind of text readable on every
   theme with only a small change to its colors. None shows the picture
   at full strength; the plan cannot hold the ratios over a picture with
   nothing between, so under None backdrop.js leaves the colors alone
   and gives the text a thin edge of the page color instead
   (components/backdrop.css). */
export const DIM_LEVELS = [
  { id: "strong", name: "Strong", value: 0.94 },
  { id: "medium", name: "Medium", value: 0.88 },
  { id: "light", name: "Light", value: 0.82 },
  { id: "none", name: "None", value: 0 },
];
export const DEFAULT_DIM = "medium";
export const BLUR_LEVELS = [
  { id: "off", name: "None", px: 0 },
  { id: "soft", name: "Soft", px: 6 },
  { id: "strong", name: "Strong", px: 18 },
];
export const DEFAULT_BLUR = "off";
export const dimValue = (id) => (DIM_LEVELS.find((d) => d.id === id) || DIM_LEVELS.find((d) => d.id === DEFAULT_DIM)).value;
export const blurPx = (id) => (BLUR_LEVELS.find((d) => d.id === id) || BLUR_LEVELS[0]).px;

/* ---------- keeping text readable ----------

   The layer over the picture is the page color at `dim` opacity, so a
   point of the page shows dim * paper + (1 - dim) * picture, mixed in
   sRGB the way a browser mixes an opaque color over a picture. The
   picture can hold anything from black to white, so the plan assumes
   it does: each color below must reach its ratio against the paper
   mixed with white and against the paper mixed with black. These are
   the colors and ratios check-themes.mjs holds every theme to on the
   plain paper.

   A theme tunes its faint text close to 4.5:1, so most themes need
   their text colors moved a little away from the paper while a picture
   is behind them. contrastPlan() moves each one the least that will do,
   toward white on a dark paper and black on a light one; a color that
   already passes is left alone. If even pure white or black would not
   pass, the dimming is raised for that theme until it does. */
export const CHECKED_TOKENS = [
  ["fg-0", 4.5], ["fg-1", 4.5], ["fg-2", 4.5], ["fg-3", 4.5],
  ["accent", 3], ["bad", 3], ["good", 3], ["warn", 3], ["focus", 3], ["rule", 3], ["secondary", 3],
];

export function parseColor(str) {
  const s = String(str || "").trim().toLowerCase();
  let m = /^#([0-9a-f]{3})$/.exec(s);
  if (m) return m[1].split("").map((h) => parseInt(h + h, 16));
  m = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/.exec(s);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s);
  if (m) return [m[1], m[2], m[3]].map((v) => Math.round(Number(v)));
  return null;
}
const hex2 = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
export const toHex = (c) => "#" + c.map(hex2).join("");
const lin = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
export const luminance = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
export const ratio = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/* `t` of the way from a to b. */
export const mixRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const WHITE = [255, 255, 255], BLACK = [0, 0, 0];

/* The two worst backgrounds a token can meet at this dimming. */
export function worstBackgrounds(paper, dim) {
  return [mixRgb(WHITE, paper, dim), mixRgb(BLACK, paper, dim)];
}

/* tokens: { "bg-0": "#14161e", "fg-0": ..., ... } (strings).
   Returns { dim, overrides: { "fg-2": "#hex", ... } } where dim is the
   user's dimming or the least higher one that works. A dimming of 0
   (None) comes back as it went in, with no colors moved. */
export function contrastPlan(tokens, dim) {
  /* None: the picture as it is, nothing raised and nothing moved. */
  if (!(dim > 0)) return { dim: 0, overrides: {} };
  const paper = parseColor(tokens["bg-0"]);
  if (!paper) return { dim, overrides: {} };
  const away = luminance(paper) < 0.18 ? WHITE : BLACK;
  for (let d = dim; d <= 1.0001; d += 0.01) {
    const worst = worstBackgrounds(paper, Math.min(1, d));
    const passes = (c, min) => worst.every((w) => ratio(c, w) >= min) && ratio(c, paper) >= min;
    const overrides = {};
    let ok = true;
    for (const [name, min] of CHECKED_TOKENS) {
      const c = parseColor(tokens[name]);
      if (!c) continue;
      if (passes(c, min)) continue;
      if (!passes(away, min)) { ok = false; break; }
      /* The least move toward white or black that passes, to 1/256. */
      let lo = 0, hi = 1;
      for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (passes(mixRgb(c, away, m), min)) hi = m; else lo = m; }
      let out = mixRgb(c, away, hi).map((v) => Math.round(v));
      /* Rounding to whole numbers can land a hair short; step on. */
      for (let k = 0; k < 8 && !passes(out, min); k++) out = mixRgb(out, away, 0.02).map((v) => Math.round(v));
      overrides[name] = toHex(out);
    }
    if (ok) return { dim: Math.min(1, Math.round(d * 100) / 100), overrides };
  }
  return { dim: 1, overrides: {} };
}
