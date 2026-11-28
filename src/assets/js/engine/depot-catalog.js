/* The Supply Depot's catalog (plans/guerrilla-theme.md, "The Supply
   Depot's catalog" and "The Trading Post": four grades). Written by
   scripts/depot-art.mjs from the approved board, art/depot/; do not
   edit by hand, scripts/check-depot.mjs fails if it drifts.

   Each item: id, name, slot (frame, bandana, head, face, neck, back,
   flag or look), group (pieces of one group are not worn together),
   grade (standard, rare, unique or revolutionary), season (a holiday's
   id, or null), small (shows on small pictures too), fits (the
   characters it is drawn on, when not every one). The drawings are
   lib/og/depot-art.js. Pure data.

   Then a flag of every country and territory in ISO 3166-1
   (engine/countries.js; plans/guerrilla-theme.md, "Country flags"):
   Standard, sold the year round, worn in the flag slot in place of a
   camp flag. Each carries its code as `country`; its drawing is the
   flag's own file (lib/og/flags.js), not a fragment in depot-art.js. */

import { COUNTRIES } from "./countries.js";

const DRAWN = [{"id":"frame-rope","name":"Rope frame","slot":"frame","grade":"standard","season":null},
  {"id":"frame-bamboo","name":"Bamboo frame","slot":"frame","grade":"rare","season":null},
  {"id":"frame-brass","name":"Brass frame","slot":"frame","grade":"unique","season":null},
  {"id":"frame-woodland","name":"Woodland camouflage frame","slot":"frame","grade":"rare","season":null},
  {"id":"frame-patriot","name":"Patriot frame","slot":"frame","grade":"rare","season":"july4"},
  {"id":"frame-spooky","name":"Spooky frame","slot":"frame","grade":"rare","season":"halloween"},
  {"id":"frame-lights","name":"String lights frame","slot":"frame","grade":"unique","season":"christmas"},
  {"id":"frame-gold","name":"Gold frame","slot":"frame","grade":"rare","season":"newyear"},
  {"id":"frame-marigold","name":"Marigold frame","slot":"frame","grade":"rare","season":"dead"},
  {"id":"frame-leaves","name":"Autumn leaves frame","slot":"frame","grade":"standard","season":"thanks"},
  {"id":"frame-birthday","name":"Birthday frame","slot":"frame","grade":"rare","season":"birthday"},
  {"id":"band-olive","name":"Olive drab bandana","slot":"bandana","grade":"standard","season":null},
  {"id":"band-coyote","name":"Coyote bandana","slot":"bandana","grade":"standard","season":null},
  {"id":"band-rust","name":"Rust bandana","slot":"bandana","grade":"standard","season":null},
  {"id":"band-slate","name":"Slate bandana","slot":"bandana","grade":"standard","season":null},
  {"id":"band-indigo","name":"Indigo bandana","slot":"bandana","grade":"standard","season":null},
  {"id":"band-berry","name":"Berry bandana","slot":"bandana","grade":"standard","season":null},
  {"id":"band-jade","name":"Jade bandana","slot":"bandana","grade":"standard","season":null},
  {"id":"band-plum","name":"Plum bandana","slot":"bandana","grade":"standard","season":null},
  {"id":"band-woodland","name":"Woodland bandana","slot":"bandana","grade":"standard","season":null},
  {"id":"band-tiger","name":"Tiger pattern bandana","slot":"bandana","grade":"rare","season":null},
  {"id":"band-stars","name":"Star field bandana","slot":"bandana","grade":"rare","season":null},
  {"id":"band-night","name":"Night bandana","slot":"bandana","grade":"rare","season":null},
  {"id":"band-spangled","name":"Star-spangled bandana","slot":"bandana","grade":"rare","season":"july4"},
  {"id":"band-hearts","name":"Hearts bandana","slot":"bandana","grade":"standard","season":"valentine"},
  {"id":"band-cloud","name":"Lucky clouds bandana","slot":"bandana","grade":"rare","season":"lunar"},
  {"id":"band-sprinkles","name":"Sprinkles bandana","slot":"bandana","grade":"standard","season":"birthday"},
  {"id":"head-boonie","name":"Boonie hat","slot":"head","group":"hat","grade":"rare","season":null},
  {"id":"head-cap","name":"Field cap","slot":"head","group":"hat","grade":"standard","season":null},
  {"id":"head-headphones","name":"Studio headphones","slot":"head","group":"hat","grade":"rare","season":null},
  {"id":"head-headset","name":"Field headset","slot":"head","group":"hat","grade":"rare","season":null},
  {"id":"head-pumpkin","name":"Jack-o'-lantern","slot":"head","group":"hat","grade":"rare","season":"halloween"},
  {"id":"head-beanie","name":"Knit beanie","slot":"head","group":"hat","grade":"standard","season":"christmas"},
  {"id":"head-party","name":"Party hat","slot":"head","group":"hat","grade":"standard","season":"newyear"},
  {"id":"neck-tags","name":"Dog tags","slot":"neck","group":"neck","grade":"standard","season":null},
  {"id":"neck-compass","name":"Compass on a cord","slot":"neck","group":"neck","grade":"rare","season":null},
  {"id":"face-aviators","name":"Aviators","slot":"face","group":"eyes","grade":"rare","season":null},
  {"id":"face-round","name":"Round field glasses","slot":"face","group":"eyes","grade":"rare","season":null},
  {"id":"face-paint-olive","name":"Face paint, olive","slot":"face","group":"paint","grade":"standard","season":null,"small":true},
  {"id":"face-paint-ochre","name":"Face paint, ochre","slot":"face","group":"paint","grade":"standard","season":null,"small":true},
  {"id":"face-paint-blue","name":"Face paint, blue","slot":"face","group":"paint","grade":"standard","season":null,"small":true},
  {"id":"neck-scarf","name":"Field scarf","slot":"neck","group":"neck","grade":"standard","season":null},
  {"id":"neck-shemagh","name":"Shemagh","slot":"neck","group":"neck","grade":"rare","season":null},
  {"id":"back-strap-olive","name":"Pack strap, mountain patch","slot":"back","group":"back","grade":"standard","season":null},
  {"id":"back-strap-coyote","name":"Pack strap, key patch","slot":"back","group":"back","grade":"standard","season":null},
  {"id":"back-antenna-whip","name":"Whip antenna","slot":"back","group":"back","grade":"rare","season":null},
  {"id":"back-antenna-pennant","name":"Antenna with a pennant","slot":"back","group":"back","grade":"rare","season":null},
  {"id":"face-grass","name":"Grass stem","slot":"face","group":"mouth","grade":"standard","season":null},
  {"id":"face-toothpick","name":"Toothpick","slot":"face","group":"mouth","grade":"standard","season":null},
  {"id":"face-monocle-brass","name":"Brass monocle","slot":"face","group":"eyes","grade":"unique","season":null},
  {"id":"face-monocle-silver","name":"Silver monocle","slot":"face","group":"eyes","grade":"rare","season":null},
  {"id":"flag-flag-green","name":"Camp flag, green","slot":"flag","group":"flag","grade":"rare","season":null},
  {"id":"flag-flag-red","name":"Camp flag, red","slot":"flag","group":"flag","grade":"rare","season":null},
  {"id":"flag-flag-blue","name":"Camp flag, swallowtail","slot":"flag","group":"flag","grade":"rare","season":null},
  {"id":"face-glow-eyes","name":"Glowing eyes","slot":"face","group":"eyes","grade":"standard","season":"halloween","small":true},
  {"id":"neck-xmas-scarf","name":"Holiday scarf","slot":"neck","group":"neck","grade":"standard","season":"christmas"},
  {"id":"neck-flannel","name":"Flannel scarf","slot":"neck","group":"neck","grade":"standard","season":"thanks"},
  {"id":"face-rose","name":"Rose","slot":"face","group":"mouth","grade":"rare","season":"valentine"},
  {"id":"flag-lantern","name":"Red lantern","slot":"flag","group":"flag","grade":"rare","season":"lunar"},
  {"id":"back-papel","name":"Papel picado","slot":"back","group":"back","grade":"rare","season":"dead"},
  {"id":"look-tattoo-key","name":"Key cap tattoo","slot":"look","group":"tattoo","grade":"rare","season":null,"small":true},
  {"id":"look-tattoo-star","name":"Star tattoo","slot":"look","group":"tattoo","grade":"standard","season":null,"small":true},
  {"id":"look-tattoo-leaf","name":"Jungle leaf tattoo","slot":"look","group":"tattoo","grade":"standard","season":null,"small":true},
  {"id":"look-scar-brow","name":"Brow scar","slot":"look","group":"scar","grade":"standard","season":null,"small":true},
  {"id":"look-scar-cheek","name":"Cheek scar","slot":"look","group":"scar","grade":"standard","season":null,"small":true},
  {"id":"look-beard-short","name":"Short beard","slot":"look","group":"beard","grade":"standard","season":null,"small":true},
  {"id":"look-beard-full","name":"Full beard","slot":"look","group":"beard","grade":"rare","season":null,"small":true},
  {"id":"look-goatee","name":"Goatee","slot":"look","group":"beard","grade":"standard","season":null,"small":true},
  {"id":"look-mustache-handlebar","name":"Handlebar mustache","slot":"look","group":"mustache","grade":"rare","season":null,"small":true},
  {"id":"look-mustache-field","name":"Field mustache","slot":"look","group":"mustache","grade":"standard","season":null,"small":true},
  {"id":"look-mustache-thin","name":"Thin mustache","slot":"look","group":"mustache","grade":"standard","season":null,"small":true},
  {"id":"look-sideburns","name":"Sideburns","slot":"look","group":"sideburns","grade":"standard","season":null,"small":true,"fits":["gorilla","female","female-tuft","chimpanzee"]},
  {"id":"face-halfmoon","name":"Half-moon reading glasses","slot":"face","group":"eyes","grade":"standard","season":null},
  {"id":"face-hearts","name":"Heart glasses","slot":"face","group":"eyes","grade":"standard","season":"valentine"},
  {"id":"face-quill","name":"Quill behind the ear","slot":"face","group":"ear","grade":"standard","season":null},
  {"id":"face-earring","name":"Key cap earring","slot":"face","group":"ear","grade":"standard","season":null},
  {"id":"head-jungle","name":"Jungle hat","slot":"head","group":"hat","grade":"standard","season":null},
  {"id":"head-helmet","name":"Helmet with leaves","slot":"head","group":"hat","grade":"rare","season":null},
  {"id":"head-goggles","name":"Goggles, pushed up","slot":"head","group":"hat","grade":"rare","season":null},
  {"id":"head-eyeshade","name":"Green eyeshade","slot":"head","group":"hat","grade":"standard","season":null},
  {"id":"head-straw","name":"Straw hat","slot":"head","group":"hat","grade":"standard","season":null},
  {"id":"head-antlers","name":"Antler headband","slot":"head","group":"hat","grade":"standard","season":"christmas"},
  {"id":"head-beret-owner","name":"Red beret with a gold star","slot":"head","group":"hat","grade":"unique","season":null},
  {"id":"head-beret-olive","name":"Olive beret","slot":"head","group":"hat","grade":"rare","season":null},
  {"id":"head-beret-navy","name":"Navy beret","slot":"head","group":"hat","grade":"rare","season":null},
  {"id":"head-beret-sand","name":"Sand beret","slot":"head","group":"hat","grade":"rare","season":null}];

const FLAGS = COUNTRIES.map(([cc, name, the]) => ({ id: `flag-cc-${cc}`, name: `Flag of ${the ? "the " : ""}${name}`, slot: "flag", group: "flag", grade: "standard", season: null, country: cc }));

export const ITEMS = Object.freeze([...DRAWN, ...FLAGS]);

export const SEASON_NAMES = Object.freeze({"july4":"Fourth of July","halloween":"Halloween","christmas":"Christmas","newyear":"New Year","valentine":"Valentine's Day","lunar":"Lunar New Year","dead":"Day of the Dead","thanks":"Thanksgiving","birthday":"GuerillaType's birthday"});
