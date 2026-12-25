/* Builds unlike one another, for the trial page and for the pictures of the
   workbench's keyboard beside the one a thumb types on. */
const K = (...ids) => ids.map((id) => `keyboard-${id}`);
export const BUILDS = [
  { id: "plain", name: "Plain", parts: ["board-plain"], settings: {} },
  { id: "orchard", name: "Olive and walnut", parts: K("form-60", "caps-olive", "case-walnut", "profile-round", "artisan-banana"), settings: { light: { mode: "steady", color: "amber", brightness: "medium" }, legend: { size: "large" } } },
  { id: "harbor", name: "Navy and silver", parts: K("form-75", "caps-navy", "case-silver", "profile-sculpted", "artisan-coin"), settings: { feel: "clicky", depth: "deep", light: { mode: "trail", color: "blue", brightness: "bright" }, legend: { position: "top-left", size: "small" } } },
  { id: "arcade", name: "Retro, with a ripple", parts: K("form-ortho", "caps-retro", "case-red", "artisan-leaf", "lights-ripple"), settings: { feel: "tactile", light: { mode: "ripple", color: "green", brightness: "bright", speed: "fast" }, underglow: "green" } },
  { id: "night", name: "Carbon, with a wave", parts: K("form-tkl", "caps-carbon", "case-graphite", "profile-sculpted", "artisan-gorilla", "lights-wave"), settings: { light: { mode: "wave", color: "violet", color2: "blue", brightness: "bright", speed: "medium" }, underglow: "violet" } },
  { id: "meadow", name: "Lavender, marks in front", parts: K("form-60", "caps-lavender", "case-acrylic", "profile-round"), settings: { light: { mode: "breathing", color: "violet", brightness: "medium", speed: "slow" }, legend: { position: "front" } } },
];
/* Run in the page: the profile given a build, and what it is made of. */
export const wear = async ({ b, mod, more = {} }) => {
  const m = await import(mod);
  m.updateActive((p) => {
    p.preferences = { ...p.preferences, keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: b.parts, settings: b.settings }] }, ...more };
    p.depot = { ...p.depot, bought: Object.fromEntries(b.parts.filter((x) => /^keyboard-/.test(x)).map((id) => [id, { at: "2026-11-01T00:00:00Z", price: 50 }])) };
    return p;
  });
};
