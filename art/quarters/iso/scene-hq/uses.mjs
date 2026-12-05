/* What can be used, by what it is called in the drawing (the data-id of a thing): what pressing it makes the gorilla do and
   what it is called in plain words for the announcements. The page reads this table (CFG.useMap); the checks read it too.
     task    go to a room's task (type, sleep, read, work at the bench, look at the cases)
     chair   sit in the armchair (read if a book was taken)
     book    walk to a bookcase, take a book, and read in the armchair
     look    stand in front of it and look
     window  stand at it and look out
     switch  the light's switch (the arg is the room)
     chalk   write on the chalkboard
     bowls   fill the dog's bowls
     bed     send the dog to its bed
     water, flag, porch, feeder   the yard's things
   place says where it stands: "in" the house or "out" in the yard. */
export const USE_MAP = {
  desk: { act: "task", arg: "main", name: "the desk" }, computer: { act: "task", arg: "main", name: "the desk" }, stool: { act: "task", arg: "main", name: "the stool" },
  mug: { act: "task", arg: "main", name: "the desk" }, pencils: { act: "task", arg: "main", name: "the desk" },
  bed: { act: "task", arg: "bunk", name: "the bed" },
  armchair: { act: "chair", name: "the armchair" },
  bookcase: { act: "book", arg: "bookcase", name: "the bookcase" }, "bookcase-a": { act: "book", arg: "bookcase-a", name: "the bookcase" }, "bookcase-b": { act: "book", arg: "bookcase-b", name: "the bookcase" },
  workbench: { act: "task", arg: "workshop", name: "the workbench" }, "stool-bench": { act: "task", arg: "workshop", name: "the workbench" },
  "case-a": { act: "look", name: "the trophy case" }, "case-b": { act: "look", name: "the trophy case" }, "case-c": { act: "look", name: "the trophy case" },
  "pedestal-1": { act: "look", name: "a trophy" }, "pedestal-2": { act: "look", name: "a trophy" }, "flag-stand": { act: "look", name: "the flag" },
  "jar-shelf": { act: "look", name: "the jar shelf" }, "side-table": { act: "look", name: "the globe" }, globe: { act: "look", name: "the globe" }, "peg-board-w": { act: "look", name: "the pegboard" }, "peg-board-e": { act: "look", name: "the pegboard" },
  stove: { act: "switch", arg: "main", name: "the stove" }, "lamp-main": { act: "switch", arg: "main", name: "the main lamp" }, "lamp-study": { act: "switch", arg: "study", name: "the study lamp" },
  "lantern-bunk": { act: "switch", arg: "bunk", name: "the bunk lantern" }, locker: { act: "switch", arg: "bunk", name: "the bunk lantern" },
  "lantern-workshop": { act: "switch", arg: "workshop", name: "the workshop lantern" }, chest: { act: "switch", arg: "workshop", name: "the workshop lantern" }, "post-hall": { act: "switch", arg: "hall", name: "the hall lights" },
  chalkboard: { act: "chalk", name: "the chalkboard" }, bowls: { act: "bowls", name: "the bowls" }, dogbed: { act: "bed", name: "the dog bed" },
  sills: { act: "window", name: "the window" },
  picture: { act: "look", name: "the picture" }, radio: { act: "look", name: "the radio" }, clock: { act: "look", name: "the clock" }, plant: { act: "look", name: "the plant" }, pipe: { act: "look", name: "the pipe" },
  "door-in": { act: "door", name: "the front door" },
  /* the deck */
  "deck-chair-a": { act: "task", arg: "deck", name: "the deck chair" }, "deck-chair-b": { act: "task", arg: "deckB", name: "the other deck chair" },
  "deck-table": { act: "look", name: "the deck table" }, "deck-mug": { act: "look", name: "the mug on the deck" }, telescope: { act: "scope", name: "the telescope" },
  "post-deck": { act: "switch", arg: "deck", name: "the deck lights" }, "post-deck-w": { act: "switch", arg: "deck", name: "the deck lights" },
  "pot-deck-a": { act: "look", name: "a potted plant" }, "pot-deck-b": { act: "look", name: "the potted pine" }, "step-a": { act: "look", name: "the deck steps" },
  /* the cellar: hatch in the workshop floor; the rest are down the stair */
  hatch: { act: "down", name: "the cellar hatch" },
  stair: { act: "up", place: "cel", name: "the stair" }, ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`stair-${i}`, { act: "up", place: "cel", name: "the stair" }])), stringer: { act: "up", place: "cel", name: "the stair" },
  "jar-take": { act: "jar", place: "cel", name: "the jar" }, "jar-ledge": { act: "jar", place: "cel", name: "the jar ledge" },
  "jar-shelf-a": { act: "look", place: "cel", name: "the jar shelf" }, "jar-shelf-b": { act: "look", place: "cel", name: "the second jar shelf" },
  "barrel-a": { act: "look", place: "cel", name: "a barrel" }, "barrel-b": { act: "look", place: "cel", name: "the second barrel" }, cask: { act: "look", place: "cel", name: "the cask" },
  keg: { act: "task", arg: "cellar", place: "cel", name: "the keg" }, "crate-a": { act: "look", place: "cel", name: "the crates" }, "crate-c": { act: "look", place: "cel", name: "the other crate" },
  "wine-rack": { act: "look", place: "cel", name: "the wine rack" }, "bench-cellar": { act: "look", place: "cel", name: "the cellar bench" },
  "post-cellar": { act: "switch", arg: "cellar", place: "cel", name: "the cellar lantern" }, "lantern-cellar": { act: "switch", arg: "cellar", place: "cel", name: "the cellar lantern" },
};
export const YARD_USE_MAP = {
  "garden-full": { act: "water", name: "the garden bed" }, pole: { act: "flag", name: "the flagpole" }, porchSwitch: { act: "porch", name: "the porch switch" }, feeder: { act: "feeder", name: "the bird feeder" },
};
for (const id of ["fruitTree", "broadleaf", "pine", "birch", "bush", "rocks", "stump", "hedge", "flowers"]) YARD_USE_MAP[id] = { act: "look", name: id === "fruitTree" ? "the fruit tree" : id === "rocks" ? "the rocks" : id === "stump" ? "the stump" : id === "hedge" ? "the hedge" : id === "flowers" ? "the flowers" : id === "bush" ? "a bush" : "a tree" };
export const ROOM_SAY = { main: "the main room", bunk: "the bunk room", study: "the study", workshop: "the workshop", hall: "the trophy hall", deck: "the deck", cellar: "the cellar" };
