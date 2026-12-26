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
     out     a CSS selector for parts the picture leaves out, because they
             differ from one device to the next
     pad     px of the page kept around the frame
     scale   deviceScaleFactor by size (default 2), for a picture over its ceiling
     builds  "both" (default), "on" or "off": the builds the page is in
             (on: with accounts)
     seed    true opens the page as a person who has typed for a year
             (lib/heavy-profile.mjs), for a page that is empty until
             there are runs: Stats and Coach, on the About page */
import { helpOn } from "../help-switch.mjs";
export const SHOTS = [
  { name: "depot", url: "/you/shop/", sizes: ["phone", "computer"] },
  { name: "missions", url: "/you/missions/", sizes: ["phone", "computer"] },
  { name: "ranks", url: "/ranks/", sizes: ["phone", "computer"] },
  { name: "practice", url: "/", sizes: ["phone", "computer"] },
  { name: "test-options", url: "/", sizes: ["computer"], steps: [["click", "#tt-options"], ["wait", 400]] },
  { name: "test-sheet", url: "/", sizes: ["phone"], steps: [["click", "#tt-mode-summary"], ["wait", 600]], chrome: true },
  { name: "pinned-menu", url: "/", sizes: ["computer"], steps: [["click", "#tt-pins-btn"], ["click", "#tt-pin"], ["wait", 4500]] },
  { name: "share-page", url: "/r/?v=1&wpm=62&raw=65&acc=97&con=88&dur=30&n=155&err=5&mode=time&lang=en-1k&lay=qwerty&pb=1", sizes: ["phone", "computer"] },
  { name: "wordlists", url: "/wordlists/", sizes: ["phone", "computer"] },
  { name: "lessons", url: "/lessons/", sizes: ["phone", "computer"] },
  { name: "lesson-page", url: "/practice/?lesson=81", sizes: ["phone", "computer"], steps: [["waitFor", ".hands:not([hidden]), #tt-vkbd .vkbd__row"], ["wait", 600], ["settle"]] },
  { name: "hand-guide", url: "/practice/?lesson=81", sizes: ["computer"], frame: "#tt-hands", steps: [["waitFor", "#tt-hands"], ["wait", 600], ["settle"]] },
  { name: "training", url: "/lessons/?view=training", sizes: ["phone", "computer"], steps: [["waitFor", ".train-key"], ["wait", 600]] },
  { name: "picture-story", url: "/picture-stories/play/?s=crow", sizes: ["phone", "computer"], steps: [["waitFor", "#story[data-ready]"], ["click", "#story-go"], ["type", "#story-input", "A crow flew far in the summer heat. She found a pitcher"], ["wait", 900], ["settle"]] },
  { name: "subjects", url: "/courses/unit/?c=biology&u=1", sizes: ["phone", "computer"], steps: [["waitFor", "#story[data-ready]"], ["click", "#story-go"], ["type", "#story-input", "Every living thing is made of one or more cells, the smallest units of life. The cell membrane is a thin, flexible layer that surrounds the whole cell. It controls which substances enter the cell and which ones leave. The cytoplasm is everything inside the cell membrane except the nucleus. The nucleus holds most of the cell's DNA"], ["wait", 900], ["settle"]] },
  { name: "drills", url: "/drills/", sizes: ["phone", "computer"] },
  { name: "drills-french", url: "/drills/fr/", sizes: ["phone", "computer"] },
  { name: "challenge-ladder", url: "/challenges/", sizes: ["phone", "computer"], frame: ".challenge-row[data-id=\"sp-60\"]", steps: [["click", ".challenge-row[data-id=\"sp-60\"] .ch-ladder__open"], ["wait", 400], ["settle"]] },
  { name: "games", url: "/games/", sizes: ["phone", "computer"], scale: { phone: 1.7, computer: 1.5 } },
  { name: "game-catch", url: "/practice/game/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-race", url: "/practice/race/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-boss", url: "/practice/boss/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-storm", url: "/practice/storm/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-stars", url: "/practice/star-shooter/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-golf", url: "/practice/typing-golf/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-skyline", url: "/practice/guard/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-fire", url: "/practice/keep-the-fire/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-starbystar", url: "/practice/star-by-star/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-worldbyworld", url: "/practice/world-by-world/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-offtheearth", url: "/practice/off-the-earth/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-crew", url: "/practice/all-hands/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-comingtolight", url: "/practice/coming-to-light/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "game-fireworks", url: "/practice/fireworks/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  /* The scenery is painted on canvases, and each is changed for a still of
     itself a moment later (games/course/paint.js): the picture waits for all. */
  { name: "race-of-two", url: "/games/race-of-two/", sizes: ["phone", "computer"], frame: "#duo", pad: 8, steps: [["waitFor", "#duo[data-ready]:not(:has(.duo__scene > * canvas, .duo__scene > canvas[style*='bottom: auto']))"], ["settle"]] },
  { name: "game-ciphers", url: "/practice/ciphers/", sizes: ["phone", "computer"], frame: "#gx-start", pad: 8, steps: [["waitFor", "#gx-start .pin-btn:not([hidden])"], ["settle"]] },
  { name: "endurance", url: "/endurance/", sizes: ["phone", "computer"] },
  { name: "dispatcher", url: "/dispatcher/", sizes: ["phone", "computer"], out: "section[aria-labelledby=\"dispatcher-voice-title\"]" },
  { name: "library", url: "/library/", sizes: ["phone", "computer"], scale: { computer: 1.5 } },
  { name: "book-page", url: "/library/pride-and-prejudice/", sizes: ["phone", "computer"], steps: [["waitFor", "#book-resume"], ["wait", 400]] },
  { name: "plays", url: "/plays/", sizes: ["phone", "computer"], scale: { computer: 1.5 } },
  { name: "stories", url: "/stories/", sizes: ["phone", "computer"], scale: { computer: 1.35 } },
  { name: "speeches", url: "/speeches/", sizes: ["phone", "computer"] },
  { name: "encyclopedia", url: "/library/encyclopedia/", sizes: ["phone", "computer"] },
  { name: "quotes", url: "/quotes/", sizes: ["phone", "computer"], scale: { phone: 1.6 } },
  { name: "idioms", url: "/idioms/", sizes: ["phone", "computer"] },
  { name: "parables", url: "/parables/", sizes: ["phone", "computer"], scale: { computer: 1.5 } },
  { name: "poetry", url: "/poetry/", sizes: ["phone", "computer"], long: true },
  { name: "songs", url: "/songs/", sizes: ["phone", "computer"] },
  { name: "rhymes", url: "/rhymes/", sizes: ["phone", "computer"] },
  { name: "self-talk", url: "/self-talk/", sizes: ["phone", "computer"], scale: { phone: 1.5, computer: 1.5 } },
  { name: "facts", url: "/facts/", sizes: ["phone", "computer"] },
  { name: "first-lines", url: "/first-lines/", sizes: ["phone", "computer"], scale: { phone: 1.5 } },
  { name: "tour", url: "/?tour", sizes: ["phone", "computer"], steps: [["waitFor", ".tour-card"], ["wait", 400]], chrome: true },
  { name: "test-rules", url: "/", sizes: ["phone", "computer"], frame: "#tt-rules-dialog", steps: [["click", "#tt-options:visible, #tt-mode-summary:visible"], ["click", "#tt-rules:visible"], ["waitFor", "#tt-rules-dialog[open]"], ["wait", 400], ["settle"], ["wait", 200]] },
  { name: "list-mix", url: "/", sizes: ["phone", "computer"], frame: "#tt-find-dialog", steps: [["click", "#tt-options:visible, #tt-mode-summary:visible"], ["select", "#tt-wordlist", ""], ["waitFor", "#tt-find-rows input[data-mix='en-bones']"], ["click", "#tt-find-rows input[data-mix='en-muscles']"], ["click", "#tt-find-rows input[data-mix='en-bones']"], ["wait", 400], ["settle"], ["wait", 200]] },
  { name: "modifiers", url: "/", sizes: ["phone", "computer"], frame: "#tt-mods-dialog", steps: [["click", "#tt-options:visible, #tt-mode-summary:visible"], ["click", "#tt-mods:visible"], ["click", "#tt-mods-dialog [data-mods-group=\"view\"] .mods__toggle"], ["click", "#tt-mods-dialog label:has(input[name=\"mirror\"])"], ["wait", 400], ["settle"], ["wait", 200]] },
  { name: "mirrored", url: "/", sizes: ["phone", "computer"], steps: [["click", "#tt-options:visible, #tt-mode-summary:visible"], ["click", "#tt-mods:visible"], ["click", "#tt-mods-dialog [data-mods-group=\"view\"] .mods__toggle"], ["click", "#tt-mods-dialog label:has(input[name=\"mirror\"])"], ["click", "#tt-mods-close"], ["wait", 800]] },
  { name: "modes-list", url: "/modes/", sizes: ["phone", "computer"] },
  { name: "pi-run", url: "/practice/?mode=pi", sizes: ["phone", "computer"], steps: [["wait", 800]] },
  { name: "riddle-run", url: "/practice/?mode=riddle&pz=a-riddle-a-riddle-as-i-suppose", sizes: ["phone", "computer"], steps: [["wait", 800]] },
  { name: "morse-run", url: "/practice/?mode=morse&pz=7", sizes: ["phone", "computer"], steps: [["wait", 800]] },
  { name: "blank-run", url: "/practice/?mode=blank&pz=q-adams-all-the-steam-in-the-world-could-not-lik", sizes: ["phone", "computer"], steps: [["wait", 800]] },
  { name: "your-picture", url: "/you/picture/", sizes: ["phone", "computer"], steps: [["wait", 600]] },
  { name: "workbench", url: "/keyboard/", sizes: ["phone", "computer"], steps: [["waitFor", "#wb-line"], ["wait", 800], ["settle"]] },
  { name: "stats-first", url: "/stats/", sizes: ["phone", "computer"], frame: ".stats-first", steps: [["waitFor", ".stats-first .btn"], ["settle"]] },
  { name: "achievements", url: "/stats/#achievements", sizes: ["phone", "computer"], steps: [["waitFor", "#achievements-next li"], ["wait", 600]] },
  { name: "contact", url: "/contact/", sizes: ["phone", "computer"], frame: "#contact-form", steps: [["waitFor", ".contact__topics-head"], ["click", ".glist__group:first-child .contact__topics-head"], ["wait", 400], ["settle"]] },
  { name: "help-panel", url: "/library/", sizes: ["phone", "computer"], frame: "#help-panel", builds: "on", help: true, steps: [["click", "#help-fab-button"], ["waitFor", "#help-panel[open]"], ["wait", 600], ["settle"]] },
  { name: "search-panel", url: "/", sizes: ["phone", "computer"], frame: "dialog.site-search", steps: [["click", "#header-search"], ["waitFor", "dialog.site-search[open] .site-search__input, dialog.site-search[open] input"], ["wait", 900], ["settle"]] },
  { name: "sign-in", url: "/you/account/", sizes: ["phone", "computer"], builds: "on" },
  { name: "join-class", url: "/classes/join/", sizes: ["phone", "computer"], builds: "on" },
  { name: "shelves", url: "/shelves/", sizes: ["phone", "computer"] },
  { name: "custom", url: "/texts/add/", sizes: ["phone", "computer"], steps: [["wait", 800]] },
  { name: "reader-more", url: "/read/?book=alice-in-wonderland&ch=0", sizes: ["computer"], steps: [["waitFor", ".reader__more"], ["click", ".reader__more"], ["wait", 600], ["settle"]] },
  /* The About page's pictures (src/about.njk), beside lessons, library,
     games and practice above. */
  { name: "your-texts", url: "/texts/", sizes: ["phone", "computer"] },
  { name: "stats", url: "/stats/", sizes: ["phone", "computer"], seed: true, frame: ".stats-sum", steps: [["wait", 1200]] },
  { name: "coach", url: "/coach/", sizes: ["phone", "computer"], seed: true, steps: [["waitFor", ".coach-finding"], ["wait", 400]] },
];
/* A picture marked `help` (Ask the guide's panel) is taken only while the
   guide is shown (src/_data/site.js, help; put away on December 15, 2026). */
export const inBuild = (shot, build) => ((shot.builds || "both") === "both" || shot.builds === build) && (!shot.help || helpOn(build === "on"));
