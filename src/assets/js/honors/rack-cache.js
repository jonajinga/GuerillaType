/* What the You page needs to wear the ribbons without the achievement
   catalog (the board "Ribbons on You", decided December 9, 2026). The
   family ribbons hang on the catalog, which is large; their devices are
   kept here, per profile, in this browser alone, by whichever page has
   the catalog open: the Achievements page whenever it draws, and the
   You page itself when what is kept is out of date.

     tt:ribbon-rack:<profile id>  { v: 2, n, w: [[<family id>, <devices>, <medal 0 or 1>], ...] }
                                  `n` the achievements held when it was
                                  worked out; a new one makes it old
     tt:ribbon-rarity             the account service's count of public
                                  pages holding each ribbon, as last
                                  asked, so You can put the rarest first
                                  without asking again
     tt:you-rack                  the rows the You page's rack last took,
                                  0 to 4, so the first paint holds its
                                  room (partials/you/header.njk)

   A cache only: when storage fails or is empty, the page works it out
   again. No imports, so the You page loads nothing more to read it. */

const rackKey = (p) => `tt:ribbon-rack:${(p && p.id) || ""}`;
const held = (p) => ((p && Array.isArray(p.achievements)) ? p.achievements.length : 0);

/* The family ribbons held, as [[id, devices], ...], or null when there
   is nothing kept for this profile or it is older than its achievements. */
export function readRack(profile) {
  try {
    const v = JSON.parse(localStorage.getItem(rackKey(profile)) || "null");
    /* Version 2 (the medals) keeps whether each carries its medal; an
       older one is worked out again. */
    if (!v || v.v !== 2 || v.n !== held(profile) || !Array.isArray(v.w)) return null;
    return v.w.filter((x) => Array.isArray(x) && typeof x[0] === "string" && Number.isInteger(x[1]) && x[1] >= 0 && x[1] <= 4).map((x) => [x[0], x[1], x[2] === 1 ? 1 : 0]);
  } catch { return null; }
}

/* Keep `families` (engine/ribbons.js, familyRibbons) for this profile. */
export function writeRack(profile, families) {
  try {
    const w = (families || []).filter((r) => r && r.held).map((r) => [r.id, r.devices, r.medal ? 1 : 0]);
    localStorage.setItem(rackKey(profile), JSON.stringify({ v: 2, n: held(profile), w }));
  } catch {}
}

export function readRarity() {
  try { const v = JSON.parse(localStorage.getItem("tt:ribbon-rarity") || "null"); return v && v.held && typeof v.held === "object" ? v : null; } catch { return null; }
}
export function writeRarity(r) {
  try { if (r && r.held && typeof r.held === "object") localStorage.setItem("tt:ribbon-rarity", JSON.stringify({ held: r.held })); } catch {}
}

export function writeRows(n) {
  try { localStorage.setItem("tt:you-rack", String(Math.max(0, Math.min(4, n | 0)))); } catch {}
}
