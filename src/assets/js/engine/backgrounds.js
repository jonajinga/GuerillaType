/* Background pictures (plans/options.md, section 10; the owner asked for
 * dozens of them on 1 November 2026).
 *
 * The one list of pictures. Settings draws its picker from it
 * (background-picker.js), look.js and backdrop.js show the chosen one,
 * src/_data/backgrounds.js hands it to the templates, and any other
 * chooser (the test's More menu) can import it the same way.
 *
 * Every picture is a public-domain work from a museum that releases its
 * images of such works without restriction, and each one's status was
 * read from the museum's own data (THIRD-PARTY-NOTICES.md, "Background
 * pictures"): on 1 November 2026,
 *   - the Cleveland Museum of Art: share_license_status "CC0";
 *   - the Metropolitan Museum of Art: isPublicDomain true, the Met's
 *     Open Access images;
 * and on 2 November 2026 (the owner asked for as many more as free
 * sources allow),
 *   - the National Gallery of Art: openaccess 1 in its open data
 *     (published_images.csv), "open access image with no usage
 *     restrictions"; the file is the gallery's IIIF image;
 *   - Statens Museum for Kunst: public_domain true and the Public Domain
 *     Mark in its API; the file is its IIIF image;
 *   - the Rijksmuseum: the CC0 right on the object's own Linked Art
 *     record; the file is its IIIF image.
 * For those three and the Met, `img` is the file the fetch script reads.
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

/* The Space pictures (engine/space-backgrounds.js) are a list of their
   own, with their own sources and licenses; the functions below that
   find a picture, its files and a random one take them too. */
import { SPACE_BACKGROUNDS, isSpaceBackground, spaceById, spaceFiles } from "./space-backgrounds.js";
import { dataUrl } from "./data-url.js";
export { SPACE_BACKGROUNDS, SPACE_GROUP, isSpaceBackground } from "./space-backgrounds.js";

/* The kinds, in the order the picker shows them. */
export const BACKGROUND_GROUPS = [
  { id: "land", name: "Land and mountains" },
  { id: "fields", name: "Fields and meadows" },
  { id: "water", name: "Sea and shore" },
  { id: "lakes", name: "Rivers and lakes" },
  { id: "sky", name: "Clouds and sky" },
  { id: "green", name: "Woods, gardens and flowers" },
  { id: "winter", name: "Snow and winter" },
  { id: "night", name: "Night and moonlight" },
  { id: "japan", name: "Japanese prints and screens" },
  { id: "nature", name: "Plants and birds" },
  { id: "pattern", name: "Patterns, papers and textiles" },
  { id: "color", name: "Color and light" },
  { id: "city", name: "Cities and towns" },
];

/* Where the pictures come from, and how each is credited. */
export const SOURCES = {
  cma: { name: "Cleveland Museum of Art", license: "public domain (CC0)", release: "which releases them under CC0" },
  met: { name: "Metropolitan Museum of Art", license: "public domain (Open Access)", release: "from its Open Access images of public-domain works" },
  nga: { name: "National Gallery of Art", license: "public domain (Open Access)", release: "from its open access images, which it offers with no restriction on use" },
  smk: { name: "Statens Museum for Kunst", license: "public domain (Public Domain Mark)", release: "which marks them as public domain" },
  rijks: { name: "Rijksmuseum", license: "public domain (CC0)", release: "which releases them under CC0" },
};

const T0 = [0.004, 0.004, 0.004, 0.004];
const T1 = [0.008, 0.008, 0.008, 0.008];
const T2 = [0.02, 0.02, 0.02, 0.02];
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
    group: "fields", source: "met", ref: "11225", img: "https://images.metmuseum.org/CRDImages/ad/original/APS2410.jpg",
    trim: [0.02, 0.014, 0.017, 0.012], focus: C, tone: "dark", v: 1 },
  { id: "wheat-cypresses", title: "Wheat Field with Cypresses", artist: "Vincent van Gogh", year: "1889",
    group: "fields", source: "met", ref: "436535", img: "https://images.metmuseum.org/CRDImages/ep/original/DP-42549-001.jpg",
    trim: [0.044, 0.04, 0.038, 0.034], focus: [0.6, 0.45], tone: "dark", v: 1 },
  { id: "road-to-sea", title: "The Old Road to the Sea", artist: "William Merritt Chase", year: "about 1893",
    group: "fields", source: "cma", ref: "1938.333", trim: [0.008, 0.008, 0.008, 0.008], focus: C, tone: "light", v: 1 },

  /* Sea, rivers and sky */
  { id: "storm-at-sea", title: "Early Morning After a Storm at Sea", artist: "Winslow Homer", year: "1900 to 1903",
    group: "water", source: "cma", ref: "1924.195", trim: T0, focus: C, tone: "dark", v: 1 },
  { id: "cloud-study", title: "Cloud Study", artist: "John Constable", year: "1830 to 1835",
    group: "sky", source: "met", ref: "727706", img: "https://images.metmuseum.org/CRDImages/dp/original/DP865817.jpg",
    trim: [0.012, 0.034, 0.055, 0.028], focus: [0.5, 0.45], tone: "light", v: 1 },
  { id: "cole-clouds", title: "Clouds", artist: "Thomas Cole", year: "about 1838",
    group: "sky", source: "met", ref: "21693", img: "https://images.metmuseum.org/CRDImages/ad/original/DP300700.jpg",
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
    group: "fields", source: "met", ref: "438738", img: "https://images.metmuseum.org/CRDImages/ep/original/DP-20613-001.jpg",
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
    group: "night", source: "cma", ref: "1949.541", trim: T0, focus: [0.42, 0.5], tone: "dark", v: 1 },
  { id: "san-michele", title: "The Island of San Michele, Venice", artist: "Francesco Guardi", year: "1770s",
    group: "city", source: "met", ref: "438117", img: "https://images.metmuseum.org/CRDImages/ep/original/Wrightsman23.jpg",
    trim: [0.045, 0.045, 0.045, 0.032], focus: [0.5, 0.5], tone: "light", v: 1 },
  { id: "florence", title: "View of Florence", artist: "Thomas Cole", year: "1837",
    group: "city", source: "cma", ref: "1961.39", trim: [0.008, 0.008, 0.008, 0.008], focus: [0.55, 0.5], tone: "light", v: 1 },
  { id: "bas-meudon", title: "The Seine at Bas-Meudon", artist: "Johan Barthold Jongkind", year: "1865",
    group: "lakes", source: "cma", ref: "1993.236", trim: [0.008, 0.008, 0.014, 0.008], focus: C, tone: "light", v: 1 },
  { id: "battersea-nocturne", title: "Nocturne: The Thames at Battersea", artist: "James McNeill Whistler", year: "1878",
    group: "night", source: "met", ref: "337702", img: "https://images.metmuseum.org/CRDImages/dp/original/DP813769.jpg",
    trim: [0.036, 0.026, 0.036, 0.032], focus: [0.5, 0.45], tone: "light", v: 1 },
  { id: "point-judith", title: "Point Judith, Rhode Island", artist: "Martin Johnson Heade", year: "1867 to 1868",
    group: "water", source: "cma", ref: "1970.161", trim: [0.012, 0.008, 0.008, 0.008], focus: C, tone: "dark", v: 1 },
  { id: "oise-sunset", title: "Sunset on the River Oise", artist: "Charles-François Daubigny", year: "1866",
    group: "lakes", source: "cma", ref: "1964.289", trim: [0.008, 0.008, 0.026, 0.008], focus: C, tone: "dark", v: 1 },

  /* Added 2 November 2026, from the National Gallery of Art, Statens
     Museum for Kunst and the Rijksmuseum, by kind. */
  /* Land and mountains */
  { id: "dunes-by-sea", title: "Dunes by the Sea", artist: "Jacob van Ruisdael", year: "1648",
    group: "land", source: "nga", ref: "210038", img: "https://api.nga.gov/iiif/325a5f6f-0f8d-42af-9710-297ef32df080/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "italianate-evening", title: "An Italianate Evening Landscape", artist: "Jan Both", year: "about 1650",
    group: "land", source: "nga", ref: "117150", img: "https://api.nga.gov/iiif/125d79bc-0a09-4428-bfb2-ceaf995400cd/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "konigstein", title: "The Fortress of Königstein", artist: "Bernardo Bellotto", year: "1756 to 1758",
    group: "land", source: "nga", ref: "80924", img: "https://api.nga.gov/iiif/8b3b5c3e-0b36-4229-bbcf-645cd16126f9/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "catskills-sunrise", title: "Sunrise in the Catskills", artist: "Thomas Cole", year: "1826",
    group: "land", source: "nga", ref: "71025", img: "https://api.nga.gov/iiif/7ce06963-2e5f-4d9e-9a38-3c1b59e80a81/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "white-mountain-notch", title: "The Notch of the White Mountains", artist: "Thomas Cole", year: "1839",
    group: "land", source: "nga", ref: "50727", img: "https://api.nga.gov/iiif/47966446-8944-44fa-9166-be2c68bbc30a/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "lake-lucerne", title: "Lake Lucerne", artist: "Albert Bierstadt", year: "1858",
    group: "land", source: "nga", ref: "71503", img: "https://api.nga.gov/iiif/5f1692b3-d8ed-4a65-a4f5-281387550c8d/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "peaceful-valley", title: "Peaceful Valley", artist: "Alexander Helwig Wyant", year: "about 1872",
    group: "land", source: "nga", ref: "50295", img: "https://api.nga.gov/iiif/d5d2e9fe-0964-4067-8e2f-23a45fea5f7d/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "mount-corcoran", title: "Mount Corcoran", artist: "Albert Bierstadt", year: "about 1876 to 1877",
    group: "land", source: "nga", ref: "166428", img: "https://api.nga.gov/iiif/b5657933-52bc-4bfa-9bb9-12ea235e7198/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "green-river-cliffs", title: "Green River Cliffs, Wyoming", artist: "Thomas Moran", year: "1881",
    group: "land", source: "nga", ref: "82648", img: "https://api.nga.gov/iiif/d03eb796-1bff-4221-99a7-58d139d3ec96/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "riaux-valley", title: "Houses in Provence: The Riaux Valley near L'Estaque", artist: "Paul Cézanne", year: "about 1883",
    group: "land", source: "nga", ref: "54129", img: "https://api.nga.gov/iiif/96a750e5-76bb-4773-892e-d73d79d671a8/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "simplon-pass", title: "Simplon Pass", artist: "John Singer Sargent", year: "1911",
    group: "land", source: "nga", ref: "166471", img: "https://api.nga.gov/iiif/482e9978-5e15-4947-bf8b-67275347b13d/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "umbrian-mountains", title: "The Umbrian Mountains", artist: "Arthur B. Davies", year: "1925",
    group: "land", source: "nga", ref: "177895", img: "https://api.nga.gov/iiif/f57dade2-0200-4fc8-9966-912e0a8f83bc/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "dutch-panorama", title: "Dutch Panoramic Landscape", artist: "Philips Koninck", year: "1654",
    group: "land", source: "smk", ref: "KMS3876", img: "https://iip.smk.dk/iiif/jp2/1v53k1102_KMS3876.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "himmelbjerget-mist", title: "Mist Lifting over the Woods at Himmelbjerget", artist: "Harald Foss", year: "1895",
    group: "land", source: "smk", ref: "KMS1504", img: "https://iip.smk.dk/iiif/jp2/mc87pv632_kms1504.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "civitella", title: "Landscape near Civitella", artist: "P. C. Skovgaard", year: "1869",
    group: "land", source: "smk", ref: "KMS1789", img: "https://iip.smk.dk/iiif/jp2/5999n6595_KMS1789.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "momper-mountains", title: "Mountain Landscape", artist: "Joos de Momper the Younger", year: "1613 to 1616",
    group: "land", source: "smk", ref: "KMSsp214", img: "https://iip.smk.dk/iiif/jp2/c821gp00t_KMSKMSsp214.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "himmelbjerget", title: "A Landscape near Himmelbjerget", artist: "Louis Gurlitt", year: "1842",
    group: "land", source: "smk", ref: "KMS409", img: "https://iip.smk.dk/iiif/jp2/k930c116h_KMS409.tif.reconstructed.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  /* Fields and meadows */
  { id: "wivenhoe-park", title: "Wivenhoe Park, Essex", artist: "John Constable", year: "1816",
    group: "fields", source: "nga", ref: "1147", img: "https://api.nga.gov/iiif/c49fa4a0-1e3a-4038-b7dd-ad9036146e73/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "northern-spring", title: "Northern Landscape, Spring", artist: "Caspar David Friedrich", year: "about 1825",
    group: "fields", source: "nga", ref: "130555", img: "https://api.nga.gov/iiif/40bb6453-0326-4377-8ffd-872226a0e5d8/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "swiss-landscape", title: "Swiss Landscape", artist: "Alexandre Calame", year: "about 1830",
    group: "fields", source: "nga", ref: "127219", img: "https://api.nga.gov/iiif/3edbebac-16d5-48d2-a57f-54bad01e19b1/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "towpath", title: "The Towpath", artist: "Johan Barthold Jongkind", year: "1864",
    group: "fields", source: "nga", ref: "136018", img: "https://api.nga.gov/iiif/1b205f03-ef58-4ce4-9980-ed4a777ff30b/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "delaware-harvest", title: "Harvest Scene in the Delaware Valley", artist: "George Inness", year: "1867",
    group: "fields", source: "nga", ref: "125748", img: "https://api.nga.gov/iiif/11dc7010-58a3-465a-8134-7a08a563294a/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "newbury-marshes", title: "Sunlight and Shadow: The Newbury Marshes", artist: "Martin Johnson Heade", year: "about 1871 to 1875",
    group: "fields", source: "nga", ref: "126145", img: "https://api.nga.gov/iiif/0a11bd7a-9993-4e27-939d-dc264bb2cba4/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "sisley-meadow", title: "Meadow", artist: "Alfred Sisley", year: "1875",
    group: "fields", source: "nga", ref: "52227", img: "https://api.nga.gov/iiif/1c2440bb-63a8-434b-8cd9-8307226aa917/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "flying-shadows", title: "Flying Shadows", artist: "Kenyon Cox", year: "1883",
    group: "fields", source: "nga", ref: "195765", img: "https://api.nga.gov/iiif/01092c55-0d2e-4e45-a01a-10396c4597fa/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "auvers-wheat", title: "Green Wheat Fields, Auvers", artist: "Vincent van Gogh", year: "1890",
    group: "fields", source: "nga", ref: "163323", img: "https://api.nga.gov/iiif/b479275a-4f8a-4702-83c2-9dcc4cbe60ce/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "seine-valley", title: "The Valley of the Seine, from the Hills of Giverny", artist: "Theodore Robinson", year: "1892",
    group: "fields", source: "nga", ref: "166468", img: "https://api.nga.gov/iiif/31b66660-52db-433c-a969-033fb716c138/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "obweebetuck", title: "Obweebetuck", artist: "Julian Alden Weir", year: "about 1908",
    group: "fields", source: "nga", ref: "176886", img: "https://api.nga.gov/iiif/f7b63edb-7c72-4afa-832d-1fe89820da2e/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "dronningmolle", title: "The North Coast of Zealand near Dronningmølle", artist: "P. C. Skovgaard", year: "1844",
    group: "fields", source: "smk", ref: "KMS448", img: "https://iip.smk.dk/iiif/jp2/sx61dq498_KMS448-cropped.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "rolling-rye", title: "Rolling Rye", artist: "Peter Hansen", year: "1894",
    group: "fields", source: "smk", ref: "KMS3800", img: "https://iip.smk.dk/iiif/jp2/c534fs12c_KMSKMS3800.cropped.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "parup-heath", title: "The Heath at Pårup near Silkeborg", artist: "Hans Friis", year: "1868",
    group: "fields", source: "smk", ref: "KMS862", img: "https://iip.smk.dk/iiif/jp2/z603r165m_kms862.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "zealand-evening", title: "Zealand Landscape, Evening", artist: "Heinrich Grosch", year: "1810",
    group: "fields", source: "smk", ref: "KMS792", img: "https://iip.smk.dk/iiif/jp2/qn59q4848_KMS792.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "harvest-landscape", title: "Harvest Landscape", artist: "Dankvart Dreyer", year: "1846",
    group: "fields", source: "smk", ref: "KMS4277", img: "https://iip.smk.dk/iiif/jp2/cc08hj70t_kms4277.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  /* Sea and shore */
  { id: "estuary-day-end", title: "Estuary at Day's End", artist: "Simon de Vlieger", year: "about 1640 to 1645",
    group: "water", source: "nga", ref: "102631", img: "https://api.nga.gov/iiif/7b291c7b-c0ab-4e88-af6c-31a821a3f8cc/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "view-of-hoorn", title: "View of Hoorn", artist: "Abraham de Verwer", year: "about 1650",
    group: "water", source: "nga", ref: "140376", img: "https://api.nga.gov/iiif/787d420b-974d-4949-8564-df84a9a12816/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "thames-medway", title: "The Junction of the Thames and the Medway", artist: "J. M. W. Turner", year: "1807",
    group: "water", source: "nga", ref: "1226", img: "https://api.nga.gov/iiif/4c91e476-adc9-4dbd-be17-0d81069af41b/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "bay-of-naples", title: "On the Bay of Naples", artist: "Léon-François-Antoine Fleury", year: "about 1830",
    group: "water", source: "nga", ref: "130880", img: "https://api.nga.gov/iiif/d25ae4f0-6e09-4ae3-9229-5d45ca3dec56/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "mount-desert-fog", title: "Fog off Mount Desert", artist: "Frederic Edwin Church", year: "1850",
    group: "water", source: "nga", ref: "126132", img: "https://api.nga.gov/iiif/5e688f46-2045-4de7-8ec1-bc73115d15d3/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "beacon-rock", title: "Beacon Rock, Newport Harbor", artist: "John Frederick Kensett", year: "1857",
    group: "water", source: "nga", ref: "42389", img: "https://api.nga.gov/iiif/c31769b8-f5f8-41bd-b204-1e838690c219/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "rio-bay", title: "Rio de Janeiro Bay", artist: "Martin Johnson Heade", year: "1864",
    group: "water", source: "nga", ref: "50281", img: "https://api.nga.gov/iiif/8175e345-711c-463c-9192-9814abaac5b6/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "braces-rock", title: "Brace's Rock, Eastern Point, Gloucester", artist: "Fitz Henry Lane", year: "about 1864",
    group: "water", source: "nga", ref: "127202", img: "https://api.nga.gov/iiif/fef1b526-c5c8-4055-8e30-da1a06d895fc/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "narragansett-bay", title: "Narragansett Bay", artist: "William Stanley Haseltine", year: "1864",
    group: "water", source: "nga", ref: "150384", img: "https://api.nga.gov/iiif/a40be973-8479-4dd8-a4b8-f878924ebf78/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "capri-arch", title: "Natural Arch at Capri", artist: "William Stanley Haseltine", year: "1871",
    group: "water", source: "nga", ref: "70987", img: "https://api.nga.gov/iiif/87b960fb-4699-4e53-9964-f5ce5808f936/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "etretat-beach", title: "Beach near Etretat", artist: "Camille Corot", year: "about 1872",
    group: "water", source: "nga", ref: "52261", img: "https://api.nga.gov/iiif/fc7081c4-1dcb-4436-84e8-3ea0dd73ee1f/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "quiet-day-manchester", title: "A Quiet Day near Manchester", artist: "Alfred Thompson Bricher", year: "1873",
    group: "water", source: "nga", ref: "140908", img: "https://api.nga.gov/iiif/d8f03e63-5d23-4db8-931b-35d82e8233f4/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "new-jersey-coast", title: "On the Coast of New Jersey", artist: "William Trost Richards", year: "1883",
    group: "water", source: "nga", ref: "195170", img: "https://api.nga.gov/iiif/bbcdf5c0-104b-47c4-bd1c-dd4d3f66e8b7/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "resounding-sea", title: "The Much Resounding Sea", artist: "Thomas Moran", year: "1884",
    group: "water", source: "nga", ref: "50729", img: "https://api.nga.gov/iiif/05213163-b2fc-4523-b963-575f85884783/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "capri-sunrise", title: "Capri, Shortly after Sunrise", artist: "Christen Købke", year: "1841 to 1843",
    group: "water", source: "smk", ref: "KMS445", img: "https://iip.smk.dk/iiif/jp2/cj82kb687_kms445.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "rageleje-beach", title: "Beach at Rågeleje", artist: "P. C. Skovgaard", year: "1843",
    group: "water", source: "smk", ref: "KMS7213", img: "https://iip.smk.dk/iiif/jp2/jq085p399_kms7213.tif.reconstructed.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "danish-coast", title: "A Danish Coast, Kitnæs on Roskilde Fjord", artist: "Johan Thomas Lundbye", year: "1843",
    group: "water", source: "smk", ref: "KMS412", img: "https://iip.smk.dk/iiif/jp2/df65vb95j_KMSKMS412.tif.reconstructed__1_.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "greenland-midnight", title: "Midnight on the Coast of Greenland", artist: "Carl Rasmussen", year: "1872",
    group: "water", source: "smk", ref: "KMS993", img: "https://iip.smk.dk/iiif/jp2/k0698d786_kms993.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "oresund", title: "The Sound North of Kronborg", artist: "C. W. Eckersberg", year: "1847",
    group: "water", source: "smk", ref: "KMS536", img: "https://iip.smk.dk/iiif/jp2/vd66w326c_KMS536.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "jutland-swell", title: "Heavy Swell off the West Coast of Jutland", artist: "Niels Skovgaard", year: "1894",
    group: "water", source: "smk", ref: "KMS3983", img: "https://iip.smk.dk/iiif/jp2/r207ts984_KMS3983_crop.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "jutland-dunes", title: "Beach with Dunes, West Coast of Jutland", artist: "Dankvart Dreyer", year: "1843",
    group: "water", source: "smk", ref: "KMS4860", img: "https://iip.smk.dk/iiif/jp2/12579t19w_KMSKMS4860.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "tisvilde-gray", title: "Tisvilde Beach, Gray Weather", artist: "Joakim Skovgaard", year: "1897",
    group: "water", source: "smk", ref: "KMS1629", img: "https://iip.smk.dk/iiif/jp2/dj52w761z_KMSKMS1629.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "diest-seascape", title: "Seascape with a Town Beyond", artist: "Willem van Diest", year: "1625 to 1663",
    group: "water", source: "smk", ref: "KMS969", img: "https://iip.smk.dk/iiif/jp2/x920g1168_KMS969.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "ships-in-sound", title: "Ships in the Sound", artist: "Poul S. Christiansen", year: "1910 to 1917",
    group: "water", source: "smk", ref: "KMS3905", img: "https://iip.smk.dk/iiif/jp2/hx11xj822_KMS3905.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "refsnaes-beach", title: "Beach at Refsnæs", artist: "Johan Thomas Lundbye", year: "1847",
    group: "water", source: "smk", ref: "KMS827", img: "https://iip.smk.dk/iiif/jp2/x346d905p_kms827.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "naples-vesuvius", title: "The Bay of Naples with Vesuvius", artist: "Christen Købke", year: "1838 to 1839",
    group: "water", source: "smk", ref: "KMS3947", img: "https://iip.smk.dk/iiif/jp2/4j03d348h_KMS3947_crop.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "kronborg-coast", title: "The North Coast of Zealand with Kronborg", artist: "Vilhelm Kyhn", year: "1880",
    group: "water", source: "smk", ref: "KMS1318", img: "https://iip.smk.dk/iiif/jp2/1c18dk202_kms1318.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "lime-kiln-bay", title: "A Quiet Summer Afternoon by the Lime Kiln", artist: "Christen Købke", year: "1837",
    group: "water", source: "smk", ref: "KMS1700", img: "https://iip.smk.dk/iiif/jp2/5425kd80p_KMSKMS1700.tif.reconstructed.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "kullen", title: "Kullen Seen from the Sea", artist: "C. W. Eckersberg", year: "1829",
    group: "water", source: "smk", ref: "KMS3933", img: "https://iip.smk.dk/iiif/jp2/j3860c25j_kms3933.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  /* Rivers and lakes */
  { id: "carracci-river", title: "River Landscape", artist: "Annibale Carracci", year: "about 1590",
    group: "lakes", source: "nga", ref: "41673", img: "https://api.nga.gov/iiif/0e373a5e-718d-40a2-bc6b-47be1812459b/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "dordrecht-kil", title: "View of Dordrecht from the Dordtse Kil", artist: "Jan van Goyen", year: "1644",
    group: "lakes", source: "nga", ref: "56597", img: "https://api.nga.gov/iiif/8fc41b7d-58de-4d53-a86d-5d4d4ca12f48/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "ferry-river", title: "River Landscape with Ferry", artist: "Salomon van Ruysdael", year: "1649",
    group: "lakes", source: "nga", ref: "139458", img: "https://api.nga.gov/iiif/53d4f9d0-0c6c-4e01-a858-733f9a6ed60e/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "maas-dordrecht", title: "The Maas at Dordrecht", artist: "Aelbert Cuyp", year: "about 1650",
    group: "lakes", source: "nga", ref: "576", img: "https://api.nga.gov/iiif/317eb85d-cb70-4408-837b-bcaff6de5f85/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "saftleven-river", title: "Imaginary River Landscape", artist: "Herman Saftleven", year: "1670",
    group: "lakes", source: "nga", ref: "208068", img: "https://api.nga.gov/iiif/c06ddeed-8689-41ef-a927-faa88f873cc3/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "lake-george", title: "Lake George", artist: "John William Casilear", year: "after 1851",
    group: "lakes", source: "nga", ref: "195112", img: "https://api.nga.gov/iiif/016249c7-c3d7-4203-9b7f-decf29692d6d/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "sabbath-day-point", title: "Landing at Sabbath Day Point", artist: "John Frederick Kensett", year: "about 1853",
    group: "lakes", source: "nga", ref: "50852", img: "https://api.nga.gov/iiif/68302937-48bd-43e2-a4b1-9a73b8e88ad3/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "niagara", title: "Niagara", artist: "Frederic Edwin Church", year: "1857",
    group: "lakes", source: "nga", ref: "166436", img: "https://api.nga.gov/iiif/4d6a4fa1-db74-4586-a753-9951bc5945a3/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "ville-davray", title: "Ville-d'Avray", artist: "Camille Corot", year: "about 1865",
    group: "lakes", source: "nga", ref: "43430", img: "https://api.nga.gov/iiif/924bd29d-5c19-4627-8a56-89d9f7cd9a95/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "argenteuil-bridge", title: "The Bridge at Argenteuil", artist: "Claude Monet", year: "1874",
    group: "lakes", source: "nga", ref: "61374", img: "https://api.nga.gov/iiif/7372b15a-3830-43bf-8c41-4836619312b7/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "vetheuil-banks", title: "Banks of the Seine, Vétheuil", artist: "Claude Monet", year: "1880",
    group: "lakes", source: "nga", ref: "46652", img: "https://api.nga.gov/iiif/5dd2009f-7782-43d8-9892-be5733d8f43b/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "giverny-seine", title: "The Seine at Giverny", artist: "Claude Monet", year: "1897",
    group: "lakes", source: "nga", ref: "46655", img: "https://api.nga.gov/iiif/9b536eb8-6b53-42d5-aa3c-5e8b02f0b37a/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "karrebaeksminde", title: "The Fjord at Karrebæksminde", artist: "L. A. Ring", year: "1910",
    group: "lakes", source: "smk", ref: "KMS3120", img: "https://iip.smk.dk/iiif/jp2/1c18dg726_KMSKMS3120.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "roskilde-fjord", title: "Roskilde Fjord near Frederikssund", artist: "Vilhelm Kyhn", year: "1849",
    group: "lakes", source: "smk", ref: "KMS7103", img: "https://iip.smk.dk/iiif/jp2/jq085p381_KMS7103.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "lake-esrum", title: "Lake Esrum", artist: "Vilhelm Groth", year: "1879",
    group: "lakes", source: "smk", ref: "KMS1647", img: "https://iip.smk.dk/iiif/jp2/qr46r391b_KMSKMS1647.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  /* Clouds and sky */
  { id: "campagna-clouds", title: "Study of Clouds over the Roman Campagna", artist: "Pierre-Henri de Valenciennes", year: "about 1782 to 1785",
    group: "sky", source: "nga", ref: "98872", img: "https://api.nga.gov/iiif/049b735e-a9a4-46d9-9754-ef2a5baa1910/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "catskill-creek-sky", title: "Study for Catskill Creek", artist: "Thomas Cole", year: "about 1844 to 1845",
    group: "sky", source: "nga", ref: "106485", img: "https://api.nga.gov/iiif/79939607-17c6-4860-84d0-8c5984eae81a/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "villerville-beach", title: "The Beach at Villerville", artist: "Eugène Boudin", year: "1864",
    group: "sky", source: "nga", ref: "46479", img: "https://api.nga.gov/iiif/b94db39d-9c08-4e31-9373-a042b662ead6/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "le-havre", title: "Le Havre", artist: "Eugène Boudin", year: "1883",
    group: "sky", source: "nga", ref: "195115", img: "https://api.nga.gov/iiif/fa591eb0-29d2-44fb-81e7-42d25e8642b0/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "eckersberg-clouds", title: "Study of Clouds over the Sea", artist: "C. W. Eckersberg", year: "1826",
    group: "sky", source: "smk", ref: "KMS6433", img: "https://iip.smk.dk/iiif/jp2/sq87bx612_KMS6433.tif.reconstructed.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "sunlit-clouds", title: "Landscape with Sunlit Clouds", artist: "Dankvart Dreyer", year: "1844 to 1845",
    group: "sky", source: "smk", ref: "KMS1827", img: "https://iip.smk.dk/iiif/jp2/b8515r70n_KMS1827-cropped.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  /* Woods, gardens and flowers */
  { id: "ruisdael-forest", title: "Forest Scene", artist: "Jacob van Ruisdael", year: "about 1655",
    group: "green", source: "nga", ref: "1219", img: "https://api.nga.gov/iiif/207a1259-910e-4519-87d6-f1ad23e6b209/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "hobbema-woods", title: "A Wooded Landscape", artist: "Meindert Hobbema", year: "1663",
    group: "green", source: "nga", ref: "68", img: "https://api.nga.gov/iiif/2e2230e3-0d44-4437-a9b2-e8743f137653/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "tamaca-palms", title: "Tamaca Palms", artist: "Frederic Edwin Church", year: "1854",
    group: "green", source: "nga", ref: "166437", img: "https://api.nga.gov/iiif/10dcd16f-7fc6-4ac4-a93c-f77be29b39ec/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "hudson-autumn", title: "Autumn on the Hudson River", artist: "Jasper Francis Cropsey", year: "1860",
    group: "green", source: "nga", ref: "46474", img: "https://api.nga.gov/iiif/0253c293-4cc1-4131-89a9-f2c997aebba0/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "orchard-bloom", title: "Orchard in Bloom, Louveciennes", artist: "Camille Pissarro", year: "1872",
    group: "green", source: "nga", ref: "52195", img: "https://api.nga.gov/iiif/73f10a5d-7d60-4d8f-916e-1ad76ef25421/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "flower-beds-holland", title: "Flower Beds in Holland", artist: "Vincent van Gogh", year: "about 1883",
    group: "green", source: "nga", ref: "61371", img: "https://api.nga.gov/iiif/de9ed4a3-3aed-4e56-b4c0-8c64a6ca4cc5/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "shoals-poppies", title: "Poppies, Isles of Shoals", artist: "Childe Hassam", year: "1891",
    group: "green", source: "nga", ref: "103172", img: "https://api.nga.gov/iiif/eae1e446-f067-4f1e-8eb4-b212b3ea0f35/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "japanese-footbridge", title: "The Japanese Footbridge", artist: "Claude Monet", year: "1899",
    group: "green", source: "nga", ref: "74796", img: "https://api.nga.gov/iiif/0b9cefb5-1ee4-401a-8154-8d4039191a28/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "spring-woods", title: "Spring Woods", artist: "Henry Ward Ranger", year: "about 1910",
    group: "green", source: "nga", ref: "46677", img: "https://api.nga.gov/iiif/79cb3eba-4af9-4197-87a3-d61ca03ed227/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "tropical-forest", title: "Tropical Forest with Monkeys", artist: "Henri Rousseau", year: "1910",
    group: "green", source: "nga", ref: "61253", img: "https://api.nga.gov/iiif/95f1ff73-c4e9-45d4-ae3a-79837c4926d8/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "the-wind", title: "The Wind", artist: "Félix Vallotton", year: "1910",
    group: "green", source: "nga", ref: "66439", img: "https://api.nga.gov/iiif/d667be6d-6d30-47f4-8160-ca5971691ad4/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "arresodal-trees", title: "Tree Trunks, Arresødal", artist: "Vilhelm Hammershøi", year: "1904",
    group: "green", source: "smk", ref: "KMS8010", img: "https://iip.smk.dk/iiif/jp2/5712m747g_KMS8010.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "deer-park-autumn", title: "A Late Autumn Day in the Deer Park", artist: "Theodor Philipsen", year: "1886",
    group: "green", source: "smk", ref: "KMS1950", img: "https://iip.smk.dk/iiif/jp2/pz50gz81j_KMSKMS1950.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "villa-deste-pool", title: "A Pool in the Garden of the Villa d'Este", artist: "Janus la Cour", year: "1899",
    group: "green", source: "smk", ref: "KMS1657", img: "https://iip.smk.dk/iiif/jp2/m900nx70s_kms1657.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "oak-wood-spring", title: "Edge of an Oak Wood, Early Spring Morning", artist: "Janus la Cour", year: "1863",
    group: "green", source: "smk", ref: "kms831", img: "https://iip.smk.dk/iiif/jp2/q524js79h_kms831.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "dyrnaes-road", title: "Forest Road at Dyrnæs", artist: "Poul S. Christiansen", year: "1915",
    group: "green", source: "smk", ref: "KMS4446", img: "https://iip.smk.dk/iiif/jp2/tm70mz16k_KMS4446.tif.reconstructed.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "praestevangen-forest", title: "Inside a Forest, Præstevangen", artist: "Godtfred Rump", year: "1831 to 1851",
    group: "green", source: "smk", ref: "KMS611", img: "https://iip.smk.dk/iiif/jp2/2227ms79d_KMSKMS611.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  /* Snow and winter */
  { id: "winter-country", title: "Winter in the Country", artist: "George Henry Durrie", year: "about 1859",
    group: "winter", source: "nga", ref: "109732", img: "https://api.nga.gov/iiif/458896db-3993-40ff-a3ad-c67106243ed9/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "first-snow", title: "First Snow at Veneux-Nadon", artist: "Alfred Sisley", year: "1878",
    group: "winter", source: "nga", ref: "62641", img: "https://api.nga.gov/iiif/391cb2aa-b6d1-4417-979c-9e29337ce027/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "woods-in-winter", title: "Woods in Winter", artist: "Charles Warren Eaton", year: "1886",
    group: "winter", source: "nga", ref: "205411", img: "https://api.nga.gov/iiif/34e5e933-22a6-4c4a-8e69-98c5011f97a6/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "winter-harmony", title: "Winter Harmony", artist: "John Henry Twachtman", year: "about 1890 to 1900",
    group: "winter", source: "nga", ref: "50257", img: "https://api.nga.gov/iiif/24f75bef-6596-4eac-8470-719b2f9876ec/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "harlem-boathouse", title: "Boathouse, Winter, Harlem River", artist: "Ernest Lawson", year: "about 1916",
    group: "winter", source: "nga", ref: "195433", img: "https://api.nga.gov/iiif/7d161202-0488-4730-ae08-c175a8e85c93/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "nordstrand-winter", title: "Winter at Nordstrand", artist: "Edvard Munch", year: "1900 to 1901",
    group: "winter", source: "smk", ref: "DEP717", img: "https://iip.smk.dk/iiif/jp2/pg15bj05v_DEP717-cropped.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "winter-forest-evening", title: "Winter Evening in a Forest", artist: "Vilhelm Kyhn", year: "1853",
    group: "winter", source: "smk", ref: "KMS719", img: "https://iip.smk.dk/iiif/jp2/nk322h97z_KMS719_crop.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "susa-winter", title: "Winter Evening by the Suså", artist: "Frederik Vermehren", year: "1800s",
    group: "winter", source: "smk", ref: "KMS3365", img: "https://iip.smk.dk/iiif/jp2/cn69m7356_KMS3365.TIF.reconstructed.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "first-frost", title: "The First Frost over the Lake", artist: "Gustaf Fjæstad", year: "1895",
    group: "winter", source: "smk", ref: "KMS1938", img: "https://iip.smk.dk/iiif/jp2/sq87bx591_KMS1938.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "snow-hill-sunset", title: "Snowy Landscape with a Hill, Sunset", artist: "Adolph Larsen", year: "1895",
    group: "winter", source: "smk", ref: "KMS1501", img: "https://iip.smk.dk/iiif/jp2/5h73q114h_kms1501.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  /* Night and moonlight */
  { id: "moonlit-bridge", title: "Moonlit Landscape with Bridge", artist: "Aert van der Neer", year: "probably 1648 to 1650",
    group: "night", source: "nga", ref: "71369", img: "https://api.nga.gov/iiif/642620fe-1a26-4ae8-b93a-a84f8c695b60/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "windmill-evening", title: "River Scene with Windmill and Boats, Evening", artist: "Anthonie van Borssom", year: "probably 1655 to 1660",
    group: "night", source: "nga", ref: "106339", img: "https://api.nga.gov/iiif/9fc379a7-243c-4929-874f-dfda21671eea/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "vernet-moonlight", title: "Moonlight", artist: "Claude-Joseph Vernet", year: "1772",
    group: "night", source: "nga", ref: "214332", img: "https://api.nga.gov/iiif/372938c9-5631-4591-a485-fafef0780bb7/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "keelmen-moonlight", title: "Keelmen Heaving in Coals by Moonlight", artist: "J. M. W. Turner", year: "1835",
    group: "night", source: "nga", ref: "1225", img: "https://api.nga.gov/iiif/c1e33e8d-ffe4-4d20-a267-87ffcf94f7ce/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "blakelock-moonlight", title: "Moonlight", artist: "Ralph Albert Blakelock", year: "1886 to 1895",
    group: "night", source: "nga", ref: "177627", img: "https://api.nga.gov/iiif/fb0fe6a4-2acb-428c-afa9-f569fddd9dd6/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "dahl-moonlight", title: "Moonlight over the Sea", artist: "J. C. Dahl", year: "1820 to 1834",
    group: "night", source: "smk", ref: "KMS8405", img: "https://iip.smk.dk/iiif/jp2/xd07gw81q_KMS8405.tif.reconstructed.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "skagen-moonlight", title: "Moonlight on Skagen Beach", artist: "P. S. Krøyer", year: "1899",
    group: "night", source: "smk", ref: "KMS8273", img: "https://iip.smk.dk/iiif/jp2/bn999b18w_KMS8273-cropped.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "tisvilde-midsummer", title: "Midsummer Night at Tisvilde Beach", artist: "Julius Paulsen", year: "1886",
    group: "night", source: "smk", ref: "KMS7127", img: "https://iip.smk.dk/iiif/jp2/f1881q21q_KMSKMS7127.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  /* Japanese prints and screens */
  { id: "kanbara-snow", title: "Kanbara, Evening Snow", artist: "Utagawa Hiroshige", year: "1828 to 1835",
    group: "japan", source: "rijks", ref: "RP-P-1960-378", img: "https://iiif.micr.io/Vdkkm/full/3000,/0/default.jpg",
    trim: [0.109, 0.071, 0.016, 0.08], focus: C, tone: "light", v: 1 },
  { id: "sanjo-bridge", title: "The Great Bridge at Sanjō, Kyoto", artist: "Utagawa Hiroshige", year: "1828 to 1835",
    group: "japan", source: "rijks", ref: "RP-P-1960-280", img: "https://iiif.micr.io/BYbja/full/3000,/0/default.jpg",
    trim: [0.024, 0.021, 0.023, 0.023], focus: C, tone: "light", v: 1 },
  { id: "ishiyama-moon", title: "Autumn Moon at Ishiyama", artist: "Utagawa Hiroshige", year: "1833 to 1837",
    group: "japan", source: "rijks", ref: "RP-P-1956-737", img: "https://iiif.micr.io/XuKvO/full/3000,/0/default.jpg",
    trim: [0.033, 0.024, 0.018, 0.019], focus: C, tone: "light", v: 1 },
  { id: "seba", title: "Seba, on the Kiso Road", artist: "Utagawa Hiroshige", year: "1835 to 1840",
    group: "japan", source: "rijks", ref: "RP-P-1956-739", img: "https://iiif.micr.io/iiQxl/full/3000,/0/default.jpg",
    trim: [0.043, 0.014, 0.035, 0.027], focus: C, tone: "light", v: 1 },
  { id: "koishikawa-snow", title: "Snowy Morning at Koishikawa", artist: "Katsushika Hokusai", year: "about 1830 to 1835",
    group: "japan", source: "rijks", ref: "AK-MAK-1588", img: "https://iiif.micr.io/wLhDL/full/max/0/default.jpg",
    trim: [0.024, 0.019, 0.012, 0.012], focus: C, tone: "light", v: 1 },
  { id: "yodo-moonlight", title: "The Yodo River in Moonlight", artist: "Katsushika Hokusai", year: "1831 to 1835",
    group: "japan", source: "rijks", ref: "RP-P-1980-4", img: "https://iiif.micr.io/kpeet/full/3000,/0/default.jpg",
    trim: [0.025, 0.02, 0.022, 0.02], focus: C, tone: "light", v: 1 },
  { id: "lake-suwa", title: "Lake Suwa in Shinano Province", artist: "Katsushika Hokusai", year: "1829 to 1833",
    group: "japan", source: "rijks", ref: "RP-P-1956-730", img: "https://iiif.micr.io/dxatQ/full/3000,/0/default.jpg",
    trim: [0.087, 0.061, 0.06, 0.064], focus: C, tone: "light", v: 1 },
  { id: "shichiri-beach", title: "Shichiri Beach in Sagami Province", artist: "Katsushika Hokusai", year: "1830 to 1834",
    group: "japan", source: "rijks", ref: "RP-P-1956-731", img: "https://iiif.micr.io/KVhAR/full/3000,/0/default.jpg",
    trim: [0.088, 0.073, 0.064, 0.07], focus: C, tone: "light", v: 1 },
  { id: "boats-at-sunset", title: "Boats at Sunset", artist: "Ohara Koson", year: "1900 to 1936",
    group: "japan", source: "rijks", ref: "RP-P-2005-478", img: "https://iiif.micr.io/hWZVx/full/3000,/0/default.jpg",
    trim: [0.085, 0.072, 0.084, 0.069], focus: C, tone: "light", v: 1 },
  { id: "fishing-boats", title: "Fishing Boats", artist: "Ohara Koson", year: "1900 to 1920",
    group: "japan", source: "rijks", ref: "RP-P-1994-12", img: "https://iiif.micr.io/zcAkL/full/3000,/0/default.jpg",
    trim: [0.039, 0.032, 0.025, 0.035], focus: C, tone: "light", v: 1 },
  /* Plants and birds */
  { id: "birds-and-monkey", title: "Study of Birds and Monkey", artist: "circle of Jan van Kessel the Elder", year: "1660 to 1670",
    group: "nature", source: "nga", ref: "62293", img: "https://api.nga.gov/iiif/d7e6a8d6-f957-4a9c-a75c-994c9b5373d9/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "giant-magnolias", title: "Giant Magnolias on a Blue Velvet Cloth", artist: "Martin Johnson Heade", year: "about 1890",
    group: "nature", source: "nga", ref: "93464", img: "https://api.nga.gov/iiif/e29393c7-cdc5-431b-b3ca-7999e7205d05/full/3000,/0/default.jpg",
    trim: [0.008, 0.08, 0.07, 0.008], focus: C, tone: "dark", v: 1 },
  { id: "lovmand-flowers", title: "Flower Piece", artist: "Christine Løvmand", year: "1841",
    group: "nature", source: "smk", ref: "KMS403", img: "https://iip.smk.dk/iiif/jp2/3r074x93v_KMS403.tif.reconstructed.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "bellflower-dragonfly", title: "Bellflower and Dragonfly", artist: "Katsushika Hokusai", year: "1830 to 1833",
    group: "nature", source: "rijks", ref: "RP-P-1988-349", img: "https://iiif.micr.io/qhEIS/full/3000,/0/default.jpg",
    trim: [0.05, 0.038, 0.012, 0.026], focus: C, tone: "light", v: 1 },
  { id: "hokusai-poppies", title: "Poppies", artist: "Katsushika Hokusai", year: "about 1832",
    group: "nature", source: "rijks", ref: "RP-P-2023-32", img: "https://iiif.micr.io/GKxYc/full/3000,/0/default.jpg",
    trim: [0.06, 0.085, 0.075, 0.075], focus: C, tone: "light", v: 1 },
  { id: "cormorant", title: "Cormorant with a Fish", artist: "Ohara Koson", year: "1900 to 1910",
    group: "nature", source: "rijks", ref: "RP-P-1999-360", img: "https://iiif.micr.io/QAWPt/full/3000,/0/default.jpg",
    trim: [0.054, 0.043, 0.057, 0.033], focus: C, tone: "light", v: 1 },
  { id: "geese-full-moon", title: "Geese and Full Moon", artist: "Ohara Koson", year: "1925 to 1936",
    group: "nature", source: "rijks", ref: "RP-P-2001-729", img: "https://iiif.micr.io/vjPWJ/full/3000,/0/default.jpg",
    trim: [0.073, 0.05, 0.012, 0.039], focus: C, tone: "light", v: 1 },
  { id: "songbird-blossom", title: "Songbird on a Blossoming Branch", artist: "Ohara Koson", year: "1900 to 1936",
    group: "nature", source: "rijks", ref: "RP-P-1999-485", img: "https://iiif.micr.io/tExzZ/full/3000,/0/default.jpg",
    trim: [0.09, 0.126, 0.03, 0.142], focus: C, tone: "light", v: 1 },
  { id: "egret", title: "Egret", artist: "Ohara Koson", year: "1900 to 1930",
    group: "nature", source: "rijks", ref: "RP-P-1999-372", img: "https://iiif.micr.io/pprPJ/full/3000,/0/default.jpg",
    trim: [0.055, 0.076, 0.05, 0.035], focus: C, tone: "light", v: 1 },
  /* Patterns, papers and textiles */
  { id: "loop-marbled", title: "Marbled Paper with Loops, in Blue and Pink", artist: "an unknown paper maker", year: "1700 to 1850",
    group: "pattern", source: "rijks", ref: "RP-D-00-123", img: "https://iiif.micr.io/tdEKM/full/max/0/default.jpg",
    trim: [0.012, 0.012, 0.012, 0.071], focus: C, tone: "dark", v: 1 },
  { id: "fountain-marbled", title: "Fountain Marbled Paper in Blue", artist: "an unknown paper maker", year: "1700 to 1850",
    group: "pattern", source: "rijks", ref: "RP-D-00-124", img: "https://iiif.micr.io/yEBQB/full/max/0/default.jpg",
    trim: [0.078, 0.065, 0.062, 0.058], focus: C, tone: "light", v: 1 },
  { id: "granite-marbled", title: "Granite Marbled Paper", artist: "an unknown paper maker", year: "1700 to 1850",
    group: "pattern", source: "rijks", ref: "RP-D-00-67", img: "https://iiif.micr.io/bIQvo/full/3000,/0/default.jpg",
    trim: [0.044, 0.035, 0.066, 0.035], focus: C, tone: "light", v: 1 },
  { id: "comb-marbled", title: "Comb Marbled Paper in Red, Yellow, Blue and Green", artist: "an unknown paper maker", year: "1700 to 1850",
    group: "pattern", source: "rijks", ref: "RP-D-00-42", img: "https://iiif.micr.io/XGQCF/full/max/0/default.jpg",
    trim: [0.079, 0.059, 0.056, 0.061], focus: C, tone: "light", v: 1 },
  { id: "pebble-marbled", title: "Pebble Marbled Paper in Pink, Blue and Black", artist: "an unknown paper maker", year: "1700 to 1850",
    group: "pattern", source: "rijks", ref: "RP-D-00-94", img: "https://iiif.micr.io/BhMKU/full/max/0/default.jpg",
    trim: [0.069, 0.056, 0.054, 0.058], focus: C, tone: "light", v: 1 },
  { id: "birds-twigs-paper", title: "Birds with Twigs and Fruits", artist: "an unknown paper maker", year: "1750 to 1800",
    group: "pattern", source: "rijks", ref: "RP-D-00-176", img: "https://iiif.micr.io/WHZXI/full/3000,/0/default.jpg",
    trim: [0.04, 0.06, 0.035, 0.05], focus: C, tone: "dark", v: 1 },
  { id: "brocade-paper", title: "Brocade Paper with Flowers and Birds", artist: "an unknown paper maker", year: "1727 to 1768",
    group: "pattern", source: "rijks", ref: "RP-D-00-220", img: "https://iiif.micr.io/iMUVR/full/3000,/0/default.jpg",
    trim: [0.039, 0.029, 0.029, 0.026], focus: C, tone: "light", v: 1 },
  { id: "bindweed-paper", title: "Decorated Paper with Bindweed Tendrils", artist: "an unknown paper maker", year: "1860 to 1930",
    group: "pattern", source: "rijks", ref: "RP-D-00-968", img: "https://iiif.micr.io/sOtBo/full/3000,/0/default.jpg",
    trim: [0.043, 0.038, 0.044, 0.033], focus: C, tone: "light", v: 1 },
  { id: "carnation-paper", title: "Decorated Paper with Scattered Carnations", artist: "an unknown paper maker", year: "1860 to 1930",
    group: "pattern", source: "rijks", ref: "RP-D-00-950", img: "https://iiif.micr.io/ngaTR/full/3000,/0/default.jpg",
    trim: [0.036, 0.037, 0.039, 0.033], focus: C, tone: "light", v: 1 },
  /* Color and light */
  { id: "after-sunset", title: "A Landscape after Sunset", artist: "Washington Allston", year: "about 1819",
    group: "color", source: "nga", ref: "177332", img: "https://api.nga.gov/iiif/73376925-fc04-4e3c-913d-31679bb12f80/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "mortlake-terrace", title: "Mortlake Terrace", artist: "J. M. W. Turner", year: "1827",
    group: "color", source: "nga", ref: "116", img: "https://api.nga.gov/iiif/d90b641f-b6fe-4fc4-a520-69accf46513b/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "approach-to-venice", title: "Approach to Venice", artist: "J. M. W. Turner", year: "1844",
    group: "color", source: "nga", ref: "117", img: "https://api.nga.gov/iiif/4f117b4f-4efe-4b2e-88e7-a01975003d95/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "trouville-rocks", title: "The Black Rocks at Trouville", artist: "Gustave Courbet", year: "1865 to 1866",
    group: "color", source: "nga", ref: "154844", img: "https://api.nga.gov/iiif/c0d7780f-d00d-4c01-b5f8-c138420d2340/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "lake-albano", title: "Lake Albano, Sunset", artist: "George Inness", year: "about 1874",
    group: "color", source: "nga", ref: "46426", img: "https://api.nga.gov/iiif/9fdba581-b3f5-43c5-977a-f0d4c4835581/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "siout-egypt", title: "Siout, Egypt", artist: "Sanford Robinson Gifford", year: "1874",
    group: "color", source: "nga", ref: "107525", img: "https://api.nga.gov/iiif/aa4304ee-6168-4bde-99fd-d3416dd4b527/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "river-of-light", title: "El Rio de Luz (The River of Light)", artist: "Frederic Edwin Church", year: "1877",
    group: "color", source: "nga", ref: "50299", img: "https://api.nga.gov/iiif/9d96691b-10b2-44c9-8670-a642e0cd9ce2/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "morning-haze", title: "Morning Haze", artist: "Claude Monet", year: "1888",
    group: "color", source: "nga", ref: "45872", img: "https://api.nga.gov/iiif/36bd94fc-291f-43cb-9fd4-7b391fe3f0e5/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "antibois", title: "Calanque des Antibois", artist: "Henri Edmond Cross", year: "1891 to 1892",
    group: "color", source: "nga", ref: "61248", img: "https://api.nga.gov/iiif/b7ab66f0-1522-46e6-b6e0-128875563fbb/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "collioure", title: "Landscape at Collioure", artist: "Henri Matisse", year: "1905",
    group: "color", source: "smk", ref: "KMSr79", img: "https://iip.smk.dk/iiif/jp2/7d278x27m_KMSkmsr79_-_cropped.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "skagen-evening", title: "Evening at Skagen", artist: "P. S. Krøyer", year: "1893",
    group: "color", source: "smk", ref: "KMS8272", img: "https://iip.smk.dk/iiif/jp2/dz010t569_KMS8272.TIF.reconstructed-cropped.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "tisvilde-evening", title: "Evening Landscape, Tisvilde", artist: "Albert Gottschalk", year: "1905",
    group: "color", source: "smk", ref: "KMS4614", img: "https://iip.smk.dk/iiif/jp2/3197xq47z_KMS4614.tif.reconstructed.tif.jp2/full/max/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "bistrup", title: "Landscape near Bistrup", artist: "Harald Giersing", year: "1918",
    group: "color", source: "smk", ref: "KMS4046", img: "https://iip.smk.dk/iiif/jp2/bc386p159_kms4046.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "dark", v: 1 },
  { id: "mediterranean-evening", title: "Evening on the Mediterranean", artist: "Emanuel Larsen", year: "1854",
    group: "color", source: "smk", ref: "KMS716", img: "https://iip.smk.dk/iiif/jp2/q811kn966_KMSKMS716.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  /* Cities and towns */
  { id: "grand-canal-molo", title: "Entrance to the Grand Canal from the Molo, Venice", artist: "Canaletto", year: "1742 to 1744",
    group: "city", source: "nga", ref: "32589", img: "https://api.nga.gov/iiif/619045a2-672b-4e41-bf0d-f87633686d3b/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "salute-guardi", title: "Santa Maria della Salute", artist: "Francesco Guardi", year: "about 1770",
    group: "city", source: "nga", ref: "195496", img: "https://api.nga.gov/iiif/67b748de-a1f7-4281-93f6-fa854aaba690/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "san-bartolomeo", title: "The Island and Bridge of San Bartolomeo, Rome", artist: "Camille Corot", year: "1825 to 1828",
    group: "city", source: "nga", ref: "88615", img: "https://api.nga.gov/iiif/b65ea558-0cd2-4abc-8a76-56d9b6c44f7f/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "charing-cross", title: "Charing Cross Bridge, London", artist: "Camille Pissarro", year: "1890",
    group: "city", source: "nga", ref: "66430", img: "https://api.nga.gov/iiif/b4419dc5-cea3-4a69-9c48-60a896901ca1/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "tanner-seine", title: "The Seine", artist: "Henry Ossawa Tanner", year: "about 1902",
    group: "city", source: "nga", ref: "52624", img: "https://api.nga.gov/iiif/ed0b70d3-a43b-4a00-89ac-657b7e396689/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "light", v: 1 },
  { id: "waterloo-dusk", title: "Waterloo Bridge, London, at Dusk", artist: "Claude Monet", year: "1904",
    group: "city", source: "nga", ref: "61377", img: "https://api.nga.gov/iiif/a7858589-5528-4273-bb1a-638c6a3caca7/full/3000,/0/default.jpg",
    trim: [0.008, 0.07, 0.08, 0.008], focus: C, tone: "dark", v: 1 },
  { id: "palazzo-da-mula", title: "Palazzo da Mula, Venice", artist: "Claude Monet", year: "1908",
    group: "city", source: "nga", ref: "46657", img: "https://api.nga.gov/iiif/f339a180-c87a-446b-8605-060f7b53f1a3/full/3000,/0/default.jpg",
    trim: T1, focus: C, tone: "dark", v: 1 },
  { id: "copenhagen-harbor", title: "View over Copenhagen Harbor from Kvæsthusgade", artist: "Vilhelm Hammershøi", year: "1908",
    group: "city", source: "smk", ref: "DEP713", img: "https://iip.smk.dk/iiif/jp2/9c67wr426_dep713-cropped.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
  { id: "langelinie", title: "View from Langelinie toward Nyholm, Morning", artist: "Emanuel Larsen", year: "1850",
    group: "city", source: "smk", ref: "KMS4281", img: "https://iip.smk.dk/iiif/jp2/cv43p1092_KMS4281.tif.reconstructed.tif.jp2/full/3000,/0/default.jpg",
    trim: T2, focus: C, tone: "light", v: 1 },
];

/* A museum picture or a Space picture, by its id. */
export const backgroundById = (id) => BACKGROUNDS.find((b) => b.id === id) || spaceById(id) || null;

/* Your own picture (the owner's decision of 2 November 2026,
   plans/options.md, section 12, item 10): preferences.background is
   "own", and the picture itself is a file kept in this browser alone
   (own-picture.js), never in the profile. No picture in the list has
   this id. The picker shows it first, as "Your picture"; a random
   picture after each run never picks it, since it is not in the list. */
export const OWN_BACKGROUND = "own";
export const OWN_BACKGROUND_NAME = "Your picture";
export const isOwnBackground = (id) => id === OWN_BACKGROUND;

/* The covers on the site as backgrounds (the owner's decision of 8
   November 2026: "Any book cover on the site should be available as a
   background as well"): every book's and story collection's cover and
   every parable's picture (lib/covers.js). preferences.background is
   "cover:<key>", the picture's key in scripts/lib/covers.json. The
   covers are not in BACKGROUNDS: there are well over a thousand, so the
   picker fetches their list (/data/cover-backgrounds.json) when it is
   drawn, and backdrop.js the file versions (/data/cover-files.json) when
   one is chosen (engine/cover-backgrounds.js). Each is one AVIF of the
   picture, 1000 by 1500 for a book's cover, the file its page shows. */
export const COVER_PREFIX = "cover:";
export const isCoverBackground = (id) => typeof id === "string" && id.startsWith(COVER_PREFIX) && /^[a-z0-9_-]+$/i.test(id.slice(COVER_PREFIX.length));
export const coverKeyOf = (id) => (isCoverBackground(id) ? id.slice(COVER_PREFIX.length) : "");
export const coverBackgroundId = (key) => COVER_PREFIX + key;
/* From the data host in production (engine/data-url.js). */
export const coverFile = (key, v) => dataUrl(`/assets/img/covers/${key}-${v}.avif`);
/* The picker's groups for them, after the museum's kinds. */
export const COVER_GROUPS = [
  { id: "book-covers", name: "Book covers" },
  { id: "story-covers", name: "Story covers" },
  { id: "fable-pictures", name: "Fable pictures" },
];
/* A row of /data/cover-backgrounds.json (src/_data/coverSheets.js):
   [key, v, group, title, by, more, tone, sheet, col, row, picture
   title, artist, year, work], read by name. */
export function coverChoice(row) {
  const [key, v, group, title, by, more, tone, sheet, col, row_, picTitle, artist, year, work] = row;
  return { id: coverBackgroundId(key), key, v, group, title, by, more, tone, sheet, col, row: row_, picTitle, artist, year, work };
}
/* The credit of a cover as a background, in two parts (release 296):
   the line Settings shows under the picker, the work in italics, the
   artist and the year ([work, "artist, year"]), and where it comes from
   and why it is free, which waits behind the i button beside the line:
   [text, link text, address, text after]. A Standard Ebooks cover links
   its edition, a fable's picture the scanned book. */
export function coverLine(c) {
  return [c.picTitle || "A picture", [c.artist || "artist unknown", c.year].filter(Boolean).join(", ")];
}
export function coverRights(c) {
  if (/^aesop-/.test(c.key)) {
    const winter = /^aesop-winter-/.test(c.key);
    return ["From ", winter ? "The Aesop for Children" : "Aesop's Fables", `https://www.gutenberg.org/ebooks/${winter ? 19994 : 11339}`, ", scanned by Project Gutenberg, public domain."];
  }
  return ["The cover of ", `the Standard Ebooks edition of ${c.work || c.title}`, `https://standardebooks.org/ebooks/${c.key.replace(/_/g, "/")}`, ", public domain (CC0)."];
}
/* The whole credit as one sentence, as it was written before. */
export function coverCredit(c) {
  const [work, rest] = coverLine(c);
  const [before, label, href, after] = coverRights(c);
  return [`${[work, rest].filter(Boolean).join(", ")}. ${before}`, label, href, after];
}

/* A random picture after each run (the owner's request of 2 November
   2026), preferences.randomBackground. Its values: "off", the default;
   "any", "light" or "dark", by the tone the fetch script measured; or
   "kind:<id>" for one kind; "space" for a Space picture; or, with the covers, "covers" for a cover
   only and "everything" for a picture or a cover. When a run is saved,
   look.js puts on a picture picked from that set, never the one already
   showing, and saves it as the choice, as the random theme after each
   run saves its theme (theme-auto.js). Settings and Quick settings
   offer these.

   "Any picture" stays the museum's pictures. A cover was made to stand
   upright on a book, and on a wide screen it is cut to a band across
   its middle and made larger than its file, so it is a choice to make,
   not a surprise; and a random cover needs the list of covers fetched
   first. So the covers join the random set only when asked for. The
   Space pictures, too, are a set of their own: a person who chose "Any
   picture" before they were added keeps the museum's pictures. */
export const RANDOM_BACKGROUND_SETS = [
  { id: "off", name: "Off" },
  { id: "any", name: "Any picture" },
  { id: "light", name: "A light picture" },
  { id: "dark", name: "A dark picture" },
  { id: "space", name: "A space picture" },
  { id: "covers", name: "A cover" },
  { id: "everything", name: "Any picture or cover" },
];
export const randomKindValue = (groupId) => `kind:${groupId}`;
/* Whether a set takes the covers, so the list of them must be fetched. */
export const randomTakesCovers = (v) => v === "covers" || v === "everything";
/* Any value that is not one of these, from an old backup or a kind
   since removed, counts as off. */
export function randomBackgroundSet(v) {
  if (RANDOM_BACKGROUND_SETS.some((s) => s.id === v)) return v;
  if (typeof v === "string" && v.startsWith("kind:") && BACKGROUND_GROUPS.some((g) => g.id === v.slice(5))) return v;
  return "off";
}
/* The pictures of a set. `coverKeys` are the covers' keys, from
   /data/cover-files.json; without them a set of covers holds none. */
export function randomBackgroundPool(v, coverKeys = []) {
  const set = randomBackgroundSet(v);
  const covers = () => coverKeys.map((k) => ({ id: coverBackgroundId(k), cover: true }));
  if (set === "off") return [];
  if (set === "any") return BACKGROUNDS.slice();
  if (set === "covers") return covers();
  if (set === "everything") return [...BACKGROUNDS, ...covers()];
  if (set === "space") return SPACE_BACKGROUNDS.slice();
  if (set === "light" || set === "dark") return BACKGROUNDS.filter((b) => b.tone === set);
  return BACKGROUNDS.filter((b) => b.group === set.slice(5));
}
/* The name a set goes by in a list: "Any picture", or the kind's own name. */
export function randomBackgroundName(v) {
  const set = randomBackgroundSet(v);
  const fixed = RANDOM_BACKGROUND_SETS.find((s) => s.id === set);
  if (fixed) return fixed.name;
  const g = BACKGROUND_GROUPS.find((x) => x.id === set.slice(5));
  return g ? g.name : "Off";
}
/* One picture from the set, never `current`; null when the set is off
   or holds nothing else. `rand` is Math.random unless a test pins it. */
export function pickRandomBackground(v, current, rand = Math.random, coverKeys = []) {
  const pool = randomBackgroundPool(v, coverKeys).filter((b) => b.id !== current);
  return pool.length ? pool[Math.floor(rand() * pool.length)] : null;
}

/* The museum's page for a picture, and the file the fetch script reads. */
export function museumPage(b) {
  if (b.source === "met") return `https://www.metmuseum.org/art/collection/search/${b.ref}`;
  if (b.source === "nga") return `https://www.nga.gov/collection/art-object-page.${b.ref}.html`;
  if (b.source === "smk") return `https://open.smk.dk/artwork/image/${b.ref}`;
  if (b.source === "rijks") return `https://www.rijksmuseum.nl/en/collection/${b.ref}`;
  return `https://clevelandart.org/art/${b.ref}`;
}
export function museumImage(b) {
  if (b.source === "cma") return `https://openaccess-cdn.clevelandart.org/${b.ref}/${b.ref}_print.jpg`;
  return b.img;
}
export const sourceOf = (b) => SOURCES[b.source] || SOURCES.cma;

/* The files of one picture, as served by this site: a wide and a tall
   AVIF. A browser without AVIF shows no picture, only the theme's own
   background under the page (backdrop.js), as before one is chosen. */
export const SIZES = { wide: [1920, 1200], tall: [900, 1600] };
export const THUMB = [240, 150];
/* The picker's thumbnails, in sheets (December 21, 2026: a file each
   cost 231 files under the deploy's limit). A sheet is an SVG holding
   THUMB_PER_SHEET thumbnails, each the very WebP it was as a file, and a
   <view> for each, so a thumbnail's address is its sheet and the
   picture's name as the fragment (sheet.svg#alps-1), shown by an img, a
   CSS background or an SVG image as the file was. The sheets follow
   the picker's order (its groups, then the list), so the cards in view
   share a sheet. scripts/background-sheets.mjs writes them from the
   cells in scripts/lib/background-cells/ and their names below. */
export const THUMB_PER_SHEET = 16;
/* thumb-sheets:start */
export const THUMB_SHEETS = ["museum-1-0a12975141","museum-2-83a42c9363","museum-3-e377076b86","museum-4-8f85f8c490","museum-5-43e465f4ac","museum-6-adf0848e85","museum-7-76a988943b","museum-8-81646c0031","museum-9-6f92eda189","museum-10-a4f563df1e","museum-11-166dd770bc","museum-12-06ecdf60f6","museum-13-356c0d02c4","museum-14-1f01389efd","museum-15-8492ad0a26"];
/* thumb-sheets:end */
let thumbAt = null;
export const thumbOrder = () => BACKGROUND_GROUPS.flatMap((g) => BACKGROUNDS.filter((b) => b.group === g.id));
export function thumbOf(b) {
  if (!thumbAt) thumbAt = new Map(thumbOrder().map((x, i) => [x.id, i]));
  const i = thumbAt.get(b.id);
  const name = i == null ? "" : THUMB_SHEETS[Math.floor(i / THUMB_PER_SHEET)];
  return name ? `/assets/img/backgrounds/sheets/${name}.svg#${b.id}-${b.v}` : "";
}
export function backgroundFiles(b) {
  /* A Space picture: a wide and a tall AVIF, its thumbnail in its own sheets. */
  if (isSpaceBackground(b)) return spaceFiles(b);
  const base = dataUrl(`/assets/img/backgrounds/${b.id}-${b.v}`);
  return {
    wideAvif: `${base}-wide.avif`, tallAvif: `${base}-tall.avif`,
    thumb: thumbOf(b),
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
/* The picture's brightness, saturation and opacity, in percent, for any
   picture (preferences.backgroundBrightness, backgroundSaturation and
   backgroundOpacity). 100 is the picture as it is. Opacity lets the page
   color through the picture itself, before the dimming goes over it. */
export const BRIGHTNESS_LEVELS = [
  { value: 50, name: "50%, much darker" },
  { value: 75, name: "75%, darker" },
  { value: 100, name: "100%, as it is" },
  { value: 125, name: "125%, brighter" },
  { value: 150, name: "150%, much brighter" },
];
export const SATURATION_LEVELS = [
  { value: 0, name: "0%, gray" },
  { value: 50, name: "50%, softer" },
  { value: 100, name: "100%, as it is" },
  { value: 150, name: "150%, richer" },
  { value: 200, name: "200%, much richer" },
];
export const OPACITY_LEVELS = [
  { value: 100, name: "100%, solid" },
  { value: 75, name: "75%" },
  { value: 50, name: "50%" },
  { value: 25, name: "25%, faintest" },
];
const levelOf = (list, v) => { const n = Number(v); return list.some((l) => l.value === n) ? n : 100; };
/* One tolerant read of the three: anything not offered is 100. */
export function pictureFilters(prefs) {
  const p = prefs || {};
  return {
    brightness: levelOf(BRIGHTNESS_LEVELS, p.backgroundBrightness),
    saturation: levelOf(SATURATION_LEVELS, p.backgroundSaturation),
    opacity: levelOf(OPACITY_LEVELS, p.backgroundOpacity),
  };
}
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

/* The picture's lightest and darkest points, [light, dark], as the
   browser draws them through brightness() and saturate() (CSS filter
   functions work in sRGB, and clamp after each step).

   A picture from the list can hold anything from black to white, so
   for it the two are white and black, with white dimmed by a brightness
   under 100 (raised again, to be safe, by a saturation over 100, which
   can push one channel of a dark color up). Your own picture was
   sampled when it was chosen (own-picture.js): `sample` holds its
   pixels, three bytes each, and the two are the lightest and darkest of
   them after the filters, so the plan below fits that picture rather
   than every picture. A blur only ever brings the two closer, so it is
   left out, to be safe. */
const clamp255 = (v) => Math.max(0, Math.min(255, v));
export function filterRgb(c, filters) {
  const b = (filters && filters.brightness != null ? filters.brightness : 100) / 100;
  const s = (filters && filters.saturation != null ? filters.saturation : 100) / 100;
  const [r, g, bl] = c.map((v) => clamp255(v * b));
  return [
    clamp255((0.213 + 0.787 * s) * r + (0.715 - 0.715 * s) * g + (0.072 - 0.072 * s) * bl),
    clamp255((0.213 - 0.213 * s) * r + (0.715 + 0.285 * s) * g + (0.072 - 0.072 * s) * bl),
    clamp255((0.213 - 0.213 * s) * r + (0.715 - 0.715 * s) * g + (0.072 + 0.928 * s) * bl),
  ];
}
export function pictureExtremes(sample, filters) {
  const f = filters || {};
  if (!sample || sample.length < 3) {
    const k = Math.min(1, ((f.brightness != null ? f.brightness : 100) / 100) * Math.max(1, (f.saturation != null ? f.saturation : 100) / 100));
    return [WHITE.map((v) => v * k), BLACK.slice()];
  }
  let light = null, dark = null, lo = Infinity, hi = -Infinity;
  for (let i = 0; i + 2 < sample.length; i += 3) {
    const c = filterRgb([sample[i], sample[i + 1], sample[i + 2]], f);
    const l = luminance(c);
    if (l > hi) { hi = l; light = c; }
    if (l < lo) { lo = l; dark = c; }
  }
  return [light, dark];
}

/* The two worst backgrounds a token can meet at this dimming: the
   picture's lightest and darkest points (white and black unless told
   otherwise), seen through its opacity over the paper (0 to 1, 1 when
   not given), then under the layer of paper at `dim`. */
export function worstBackgrounds(paper, dim, extremes, opacity = 1) {
  const ends = extremes || [WHITE, BLACK];
  return ends.map((e) => mixRgb(mixRgb(paper, e, opacity), paper, dim));
}

/* tokens: { "bg-0": "#14161e", "fg-0": ..., ... } (strings).
   picture (optional): { extremes: [light, dark], opacity: 0 to 1 }, from
   pictureExtremes() and the picture's opacity; without it, the plan
   holds over any picture at all.
   Returns { dim, overrides: { "fg-2": "#hex", ... } } where dim is the
   user's dimming or the least higher one that works. A dimming of 0
   (None) comes back as it went in, with no colors moved. */
export function contrastPlan(tokens, dim, picture) {
  /* None: the picture as it is, nothing raised and nothing moved. */
  if (!(dim > 0)) return { dim: 0, overrides: {} };
  const paper = parseColor(tokens["bg-0"]);
  if (!paper) return { dim, overrides: {} };
  const extremes = picture && picture.extremes;
  const opacity = picture && picture.opacity >= 0 && picture.opacity <= 1 ? picture.opacity : 1;
  const away = luminance(paper) < 0.18 ? WHITE : BLACK;
  for (let d = dim; d <= 1.0001; d += 0.01) {
    const worst = worstBackgrounds(paper, Math.min(1, d), extremes, opacity);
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
