/* The one fetch behind a partner keyboard on the desk (release K9;
   keyboards/desk-build.js). It lives in its own file because the account
   service bundles desk-build.js through keyboards/parts.js, and a bundler
   follows even an import made on demand into the browser's network code. */

import { getActive } from "../profiles.js";
import { itemById } from "../engine/depot.js";
import { isPartnerKeyboard } from "../engine/partner-keyboards.js";

/* A page that has not read the partners' list (the typing page, the
   workbench) asks once when the desk holds a keyboard it does not know, in a
   build with accounts. Resolves to true when that made the desk keyboard
   known, so the page draws again. Nothing is fetched with no accounts or
   when the desk holds none of a partner's. */
export async function knowDeskPartner(p = getActive()) {
  if (typeof document === "undefined" || !document.querySelector('meta[name="gt-api"]')) return false;
  const raw = p && p.preferences && p.preferences.quarters && p.preferences.quarters.places && p.preferences.quarters.places.keyboard;
  if (typeof raw !== "string" || !raw || isPartnerKeyboard(raw) || itemById(raw)) return false;
  try { await (await import("../net/partner-keyboards.js")).loadPartnerKeyboards(); } catch { return false; }
  return isPartnerKeyboard(raw);
}
