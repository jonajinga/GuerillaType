/* The guide's pictures: each is a real page of the built site, in a state
   a few steps reach, for each size and each theme kind (light, dark).
   scripts/guide-shots.mjs makes them; scripts/check-guide-media.mjs
   opens the same states and checks that each picture still shows its page.

     name    the picture's name, as {% guideShot "name", ... %} says it
     url     the page
     sizes   "phone" (390 x 844, a touch screen) and/or "computer" (1024 x 640)
     frame   a CSS selector for what the picture shows; the viewport when absent
     steps   what a person does first: ["click", sel] | ["type", sel, text]
             | ["wait", ms] | ["waitFor", sel] | ["settle"] (pointer away, tooltips gone)
     chrome  true keeps the whole viewport, the site's header and bar too; by
             default a picture is the page's content, from the header down
     scale   deviceScaleFactor by size (default 2), for a picture over its ceiling
     builds  "both" (default), "on" or "off": the builds the page is in
             (on: with accounts)
     seed    true opens the page as a person who has typed for a year
             (lib/heavy-profile.mjs), for a page that is empty until
             there are runs: Stats and Coach, on the About page */
export const SHOTS = [
  { name: "depot", url: "/you/shop/", sizes: ["phone", "computer"] },
  { name: "missions", url: "/you/missions/", sizes: ["phone", "computer"] },
  { name: "practice", url: "/", sizes: ["phone", "computer"] },
  { name: "test-options", url: "/", sizes: ["computer"], steps: [["click", "#tt-options"], ["wait", 400]] },
  { name: "test-sheet", url: "/", sizes: ["phone"], steps: [["click", "#tt-mode-summary"], ["wait", 600]], chrome: true },
  { name: "pinned-menu", url: "/", sizes: ["computer"], steps: [["click", "#tt-pins-btn"], ["click", "#tt-pin"], ["wait", 4500]] },
  { name: "share-page", url: "/r/?v=1&wpm=62&raw=65&acc=97&con=88&dur=30&n=155&err=5&mode=time&lang=en-1k&lay=qwerty&pb=1", sizes: ["phone", "computer"] },
  { name: "wordlists", url: "/wordlists/", sizes: ["phone", "computer"] },
  { name: "lessons", url: "/lessons/", sizes: ["phone", "computer"] },
  { name: "games", url: "/games/", sizes: ["phone", "computer"] },
  { name: "library", url: "/library/", sizes: ["phone", "computer"], scale: { computer: 1.5 } },
  { name: "tour", url: "/?tour", sizes: ["phone", "computer"], steps: [["waitFor", ".tour-card"], ["wait", 400]], chrome: true },
  { name: "test-rules", url: "/", sizes: ["phone", "computer"], frame: "#tt-rules-dialog", steps: [["click", "#tt-options:visible, #tt-mode-summary:visible"], ["click", "#tt-rules:visible"], ["waitFor", "#tt-rules-dialog[open]"], ["wait", 400], ["settle"], ["wait", 200]] },
  { name: "modifiers", url: "/", sizes: ["phone", "computer"], frame: "#tt-mods-dialog", steps: [["click", "#tt-options:visible, #tt-mode-summary:visible"], ["click", "#tt-mods:visible"], ["click", "#tt-mods-dialog [data-mods-group=\"view\"] .mods__toggle"], ["click", "#tt-mods-dialog label:has(input[name=\"mirror\"])"], ["wait", 400], ["settle"], ["wait", 200]] },
  { name: "mirrored", url: "/", sizes: ["phone", "computer"], steps: [["click", "#tt-options:visible, #tt-mode-summary:visible"], ["click", "#tt-mods:visible"], ["click", "#tt-mods-dialog [data-mods-group=\"view\"] .mods__toggle"], ["click", "#tt-mods-dialog label:has(input[name=\"mirror\"])"], ["click", "#tt-mods-close"], ["wait", 800]] },
  /* The About page's pictures (src/about.njk), beside lessons, library,
     games and practice above. */
  { name: "your-texts", url: "/texts/", sizes: ["phone", "computer"] },
  { name: "stats", url: "/stats/", sizes: ["phone", "computer"], seed: true, frame: ".stats-sum", steps: [["wait", 1200]] },
  { name: "coach", url: "/coach/", sizes: ["phone", "computer"], seed: true, steps: [["waitFor", ".coach-finding"], ["wait", 400]] },
];
export const inBuild = (shot, build) => (shot.builds || "both") === "both" || shot.builds === build;
