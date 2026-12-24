/* The kinds of picture the chooser in Settings offers (picture-chooser.js),
 * in its order. The library's pictures name a kind themselves
 * (scripts/lib/pictures-source.json); the museum pictures were sorted into
 * kinds of their own before it (backgrounds.js, BACKGROUND_GROUPS), and
 * each of those joins one here, so the sea is one place whether it was
 * painted or photographed. Space and the covers follow, as they are.
 *
 * The brown and gray photographs of the first hundred years stand together
 * (the owner's session, December 24, 2026), so the other rows stay in
 * color; each carries the words of what it shows, for the search.
 *
 * Runs in the browser and in Node. */
export const PICTURE_KINDS = [
  { id: "mountains", name: "Mountains" },
  { id: "sea", name: "Sea and shore" },
  { id: "forests", name: "Woods and gardens" },
  { id: "deserts", name: "Deserts and canyons" },
  { id: "lakes", name: "Rivers, lakes, and waterfalls" },
  { id: "sky", name: "Weather and sky" },
  { id: "night", name: "Night" },
  { id: "snow", name: "Snow and ice" },
  { id: "fire", name: "Volcanoes and hot springs" },
  { id: "fields", name: "Fields and grasslands" },
  { id: "animals", name: "Animals" },
  { id: "birds", name: "Birds" },
  { id: "plants", name: "Plants and flowers" },
  { id: "under", name: "Under the sea" },
  { id: "earth", name: "The Earth from above" },
  { id: "planets", name: "Planets and moons" },
  { id: "places", name: "Cities, towns, and bridges" },
  { id: "color", name: "Color and light" },
  { id: "textures", name: "Patterns and textures" },
  { id: "asia", name: "Pictures from China and Japan" },
  { id: "photographs", name: "Early photographs" },
  { id: "maps", name: "Old maps" },
];
export const MUSEUM_KINDS = {
  land: "mountains", fields: "fields", water: "sea", lakes: "lakes", sky: "sky", green: "forests", winter: "snow",
  night: "night", japan: "asia", nature: "plants", pattern: "textures", color: "color", city: "places",
};
