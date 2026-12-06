/* Keyboards made with partners (release 307, WQ8; plans/wave-quarters.md,
   plans/keyboards.md): the ones the account service holds, each one
   definition by art/keyboards/schema.json, added by the owner from the
   desk. None is in this repository or the built site; a page that draws
   or sells them reads the list from the service when it loads
   (net/partner-keyboards.js), and the service reads its own table into
   the same registry before it answers a Trading Post route.

   Pure: no DOM, no storage, no network. A partner keyboard is a Depot
   item of the Keyboard slot (engine/depot.js asks here from itemById), so
   it is priced by its grade, 50, 150 or 400, sold back at half, listed
   and traded as any keyboard is. A retired one stays here with
   `retired`: it is no longer sold, and everyone who has it keeps it. */

const DEFS = new Map();
const ITEMS = new Map();

const clean = (d) => (d && typeof d === "object" && !Array.isArray(d) ? d : null);

/* What a definition says about itself, shaped as a Depot item. */
function itemOf(d, retired) {
  const maker = d.maker && typeof d.maker.name === "string" ? d.maker.name : "";
  const sale = d.sale && typeof d.sale === "object" ? d.sale : {};
  return Object.freeze({ id: d.id, name: d.name, slot: "keyboard", group: "partners", grade: d.grade, season: null, partner: true, maker, retired: !!retired, saleFrom: typeof sale.from === "string" ? sale.from : "", saleTo: typeof sale.to === "string" ? sale.to : "" });
}
/* The drawing code takes the maker's plate as `plate` (art/keyboards/build.mjs normalize). */
const defOf = (d) => Object.freeze({ ...d, plate: d.plate || (d.maker && d.maker.plate) || null });

/* Replaces the whole list: [{ ...definition, retired? }]. */
export function setPartnerKeyboards(list) {
  DEFS.clear(); ITEMS.clear();
  addPartnerKeyboards(list);
}
/* Adds to the list (a retired keyboard a person still holds comes with
   their own view, apart from the public list of those on sale). */
export function addPartnerKeyboards(list) {
  for (const raw of Array.isArray(list) ? list : []) {
    const d = clean(raw);
    if (!d || typeof d.id !== "string" || typeof d.name !== "string" || typeof d.grade !== "string") continue;
    DEFS.set(d.id, defOf(d));
    ITEMS.set(d.id, itemOf(d, d.retired));
  }
}
export const partnerItem = (id) => ITEMS.get(id) || null;
export const partnerDef = (id) => DEFS.get(id) || null;
export const partnerItems = () => [...ITEMS.values()];
export const isPartnerKeyboard = (id) => ITEMS.has(id);

/* Is it sold on `date`? Not once retired, and only inside the sale's own
   dates (UTC days, the same in the service and the page). */
export function partnerOnSale(it, date = new Date()) {
  if (!it || it.retired) return false;
  const day = date.toISOString().slice(0, 10);
  return (!it.saleFrom || day >= it.saleFrom) && (!it.saleTo || day <= it.saleTo);
}
