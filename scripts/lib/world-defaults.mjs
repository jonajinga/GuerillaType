/* Where each thing stands in a room nobody has arranged (plans/world.md, phase 2, part 2). The house of today
   (src/assets/js/quarters/iso/house.js) puts each place's thing at its anchors; this asks it where, for every thing at every
   step, and writes the answer as layout entries (src/assets/js/world/layout.js), so a person's first layout is the room they
   had and the page never runs the house's code to make it.

     defaults[step][id]   the entry of a thing a person may own: { room, at: [i, j], r } on the floor, { room, wall, k, z } on
                          a wall or a window, { desk: [i, j] } on the desk
     room[step]           the things every room has at that step, with their entries: the desk, and what the house draws
                          with it (its lamp, the bookcase, the rug under the desk, the picture on the wall)
     desk                 the desk's top as squares: { w, d, nx, ny, z }

   The house is asked once for each step and each turn of the lists, with one thing in every place at once, as a person's
   room has them: 16 times a step at most. Written fresh for the site. */

const PLACES = ["desk", "wall", "window", "floor", "light", "shelf", "library", "pet"];
const r1 = (v) => Math.round(v * 10) / 10;

export function defaultsOf({ H, Q, grids, things, SQ, footprint, deskSurface }) {
  const lists = Object.fromEntries(PLACES.map((pl) => [pl, Q.THINGS.filter((t) => t.place === pl).map((t) => t.id)]));
  const turns = Math.max(...Object.values(lists).map((l) => l.length));
  const defaults = {}, room = {};
  let desk = null;
  for (const step of [1, 2, 3, 4, 5]) {
    const grid = grids[step], rooms = new Map(grid.rooms.map((r) => [r.id, r]));
    defaults[step] = {};
    /* an entry for what the house drew at bb, a thing w by d in the plan */
    const entryOf = (t, deskBb, size) => {
      const rm = rooms.get(t.room) || grid.rooms[0], bb = t.bb;
      if (t.surface === "desk") {
        if (!deskBb) return null;
        const px = desk.w / desk.nx, py = desk.d / desk.ny, mx = (bb[0] + bb[3]) / 2 - deskBb[0], my = (bb[1] + bb[4]) / 2 - deskBb[1];
        return { desk: [Math.max(0, Math.min(desk.nx - 1, Math.floor(mx / px))), Math.max(0, Math.min(desk.ny - 1, Math.floor(my / py)))] };
      }
      if (t.surface === "wall" && t.side) {
        const ns = t.side === "N" || t.side === "S", a0 = ns ? bb[0] : bb[1];
        return { room: rm.id, wall: t.side, k: Math.max(0, Math.round((a0 - (ns ? rm.x0 : rm.y0)) / SQ)), z: r1(bb[2]) };
      }
      /* the floor, and a light hung in the open (the tent's lantern), which stands where it hangs */
      const [w, d] = size || [bb[3] - bb[0], bb[4] - bb[1]], bw = bb[3] - bb[0];
      /* a thing set back to a wall faces away from it, as the house turns it (house.js FACE_FOR_BACK); the rest by their shape */
      const r = t.side ? { N: 0, E: 1, S: 2, W: 3 }[t.side] : Math.abs(bw - d) + 0.01 < Math.abs(bw - w) ? 1 : 0;
      const [cw, cd] = footprint({ w, d }, r), [ww, dd] = r ? [d, w] : [w, d];
      const i = Math.round((bb[0] - rm.x0 - (cw * SQ - ww) / 2) / SQ), j = Math.round((bb[1] - rm.y0 - (cd * SQ - dd) / 2) / SQ);
      return { room: rm.id, at: [Math.max(0, Math.min(rm.nx - cw, i)), Math.max(0, Math.min(rm.ny - cd, j))], r };
    };
    for (let n = 0; n < turns; n++) {
      const places = Object.fromEntries(PLACES.map((pl) => [pl, lists[pl][n % lists[pl].length]]));
      const h = H.buildHouse({ step, view: 0, places, state: {} });
      const deskT = h.things.find((t) => t.place === "desk" && t.role === "fixed");
      const deskBb = deskT ? deskT.bb : null;
      if (deskBb && !desk) {
        /* the top in squares of about SQ: five across a desk 2.4 wide, so the house's five places along it each have one */
        const w = Math.round((deskBb[3] - deskBb[0]) * 100) / 100, d = Math.round((deskBb[4] - deskBb[1]) * 100) / 100;
        desk = { w, d, z: deskSurface, nx: Math.max(1, Math.round(w / SQ)), ny: Math.max(1, Math.round(d / SQ)) };
      }
      if (n === 0) {
        room[step] = [];
        for (const t of h.things) if (t.role === "fixed" && t.id !== null || (t.place === "desk" && t.role === "fixed")) {
          const id = t.place === "desk" && t.role === "fixed" ? "hero-desk" : t.id, c = things[id];
          const e = entryOf(t, t === deskT ? null : deskBb, c ? [c.w, c.d] : null);
          if (e) room[step].push({ id, ...e });
        }
      }
      for (const t of h.things) {
        /* a pet is not yet drawn by the world (its art comes with the page, phase 2 part 3), so it has no entry yet */
        if (t.role !== "thing" || !t.id || !things[t.id] || !Object.values(places).includes(t.id) || defaults[step][t.id]) continue;
        const c = things[t.id], e = entryOf(t, deskBb, c ? [c.w, c.d] : null);
        if (e) defaults[step][t.id] = e;
      }
    }
  }
  return { defaults, room, desk };
}

/* Each default made one that can stand with the room's own things, as layout.js judges it: where the house let two things
   share squares (a mat on the rug, bookends against the bookcase), the thing goes to the nearest free spot. L is layout.js.
   Returns what moved, for the bake's log. */
export function settleDefaults(cat, L) {
  const moved = [];
  for (const step of Object.keys(cat.defaults)) {
    /* the room's own things first: the house set the tent's desk against its door flap, which layout.js keeps clear */
    const room = L.arrange(cat, cat.grids[step], []);
    cat.room[step] = cat.room[step].map((e) => {
      const f = L.nearestFree(room, cat, cat.grids[step], e) || e;
      if (JSON.stringify(f) !== JSON.stringify(e)) moved.push(`${step} ${e.id} (the room's)`);
      room.put(f);
      return f;
    });
    for (const [id, d] of Object.entries(cat.defaults[step])) {
      if (cat.room[step].some((e) => e.id === id)) { delete cat.defaults[step][id]; continue; } // the room has it (the teal rug)
      const e = L.nearestFree(room, cat, cat.grids[step], { id, ...d });
      if (!e) { delete cat.defaults[step][id]; moved.push(`${step} ${id}: nowhere`); continue; }
      const { id: _, ...spot } = e;
      if (JSON.stringify(spot) !== JSON.stringify(d)) moved.push(`${step} ${id}`);
      cat.defaults[step][id] = spot;
    }
  }
  return moved;
}
