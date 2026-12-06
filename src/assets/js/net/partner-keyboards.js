/* Keyboards made with partners, read at run time (release 307, WQ8).

   Builds with accounts only (net/api.js has an address only then; without
   one, nothing here asks for anything and nothing shows). The list comes
   from the account service, GET /keyboards/partners, once a visit, and
   goes into the engine's registry (engine/partner-keyboards.js), so the
   Depot, the cache, the Trading Post and the drawing code know each one by
   its id. A failed fetch gives an empty list: no shelf, no error, and
   every other keyboard as it was. */

import { apiFetch, apiConfigured } from "./api.js";
import { addPartnerKeyboards, partnerItems } from "../engine/partner-keyboards.js";

let loading = null;

/* Resolves to how many partner keyboards are known, 0 on any failure. */
export function loadPartnerKeyboards() {
  if (!apiConfigured()) return Promise.resolve(0);
  loading ||= apiFetch("/keyboards/partners", { quiet: true })
    .then((r) => { addPartnerKeyboards(r && r.keyboards); return partnerItems().length; })
    .catch(() => 0);
  return loading;
}

/* The views of the Trading Post carry the retired keyboards the account
   still has (workers/api/src/social/partner-keyboards.ts retiredHeldBy). */
export function noteRetiredKeyboards(view) {
  if (view && Array.isArray(view.retiredKeyboards) && view.retiredKeyboards.length) addPartnerKeyboards(view.retiredKeyboards);
  return view;
}
