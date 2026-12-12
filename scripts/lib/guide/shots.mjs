/* The guide's pictures: each is a real page of the built site, in a state
   a few steps reach, for each size and each theme kind (light, dark).
   scripts/guide-shots.mjs makes them; scripts/check-guide-media.mjs
   opens the same states and checks that each picture still shows its page.

     name    the picture's name, as {% guideShot "name", ... %} says it
     url     the page
     sizes   "phone" (390 x 844, a touch screen) and/or "computer" (1024 x 640)
     frame   a CSS selector for what the picture shows; the viewport when absent
     steps   what a person does first: ["click", sel] | ["type", sel, text]
             | ["wait", ms] | ["waitFor", sel]
     chrome  true keeps the whole viewport, the site's header and bar too; by
             default a picture is the page's content, from the header down
     scale   deviceScaleFactor by size (default 2), for a picture over its ceiling
     builds  "both" (default), "on" or "off": the builds the page is in
             (on: with accounts) */
export const SHOTS = [
  { name: "depot", url: "/you/depot/", sizes: ["phone", "computer"] },
  { name: "missions", url: "/you/missions/", sizes: ["phone", "computer"] },
  { name: "practice", url: "/", sizes: ["phone", "computer"] },
  { name: "lessons", url: "/lessons/", sizes: ["phone", "computer"] },
  { name: "games", url: "/games/", sizes: ["phone", "computer"] },
  { name: "library", url: "/library/", sizes: ["phone", "computer"], scale: { computer: 1.5 } },
  { name: "tour", url: "/?tour", sizes: ["phone", "computer"], steps: [["waitFor", ".tour-card"], ["wait", 400]], chrome: true },
];
export const inBuild = (shot, build) => (shot.builds || "both") === "both" || shot.builds === build;
