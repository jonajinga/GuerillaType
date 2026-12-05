/* The few placements the checks move: where each is chosen so that no doorway is hidden in any view and every walk has room.
   house.mjs reads this object when it builds, so a search can change it and build again. */
export const LAYOUT = {
  bed: { x: -2.95, y: 2.81, r: 0 },
  locker: { x: -0.56, y: 3.4, face: "W" },
  bookcaseB: { x: -4.35, y: 2.4, r: 2 },
  lampStudy: { x: -7.1, y: 0.8 },
  caseA: { x: 4.5, y: 4.4 },
  lampMain: { x: 0.4, y: 3.5 },
  stove: { x: 4.25, y: 0.37 },
  sideTable: { x: -5.55, y: 0.98 },
  chalk: { x: 2.5, y: 2.7, face: "E" },
  bowls: { x: 3.62, y: 3.25 },
  armchair: { x: -6.45, y: 1.35 },
};
