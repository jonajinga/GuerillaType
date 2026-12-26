/* Your body: the build a person chose for their own character
   (plans/gorilla-body.md; the owner, December 25, 2026).

   It is one short value in the open profile's preferences, beside the
   picture: "b1:oak:kkkkk:ink:-:-:ready" (og/body-record.js). A profile
   that never chose one has none, and is drawn as its own kind of ape in
   Oak. The picture's own id never changes with it.

   Free, for everyone, with or without an account. Nothing here is shown
   to anyone else yet. */

import { getActive, updateActive } from "../profiles.js";
import { parseBody, bodyId, DEFAULT_BODY } from "../og/body-record.js";
import { modeNow } from "../util/theme-pair.js";

import { BODY_EVENT } from "./my-picture.js";
export { BODY_EVENT };

/* The open profile's body as its value, or "" when none was chosen. */
export function myBodyId(profile) {
  const p = profile || getActive(), id = p && p.preferences && p.preferences.body;
  return typeof id === "string" && parseBody(id) ? id : "";
}
/* The same, read: the parts of the body to draw. */
export const myBody = (profile) => parseBody(myBodyId(profile)) || DEFAULT_BODY;

/* Change parts of the body and save it. Returns whether it was saved. */
export function setMyBody(parts) {
  const next = bodyId({ ...myBody(), ...(parts || {}) });
  if (next === myBodyId()) return true;
  const saved = updateActive((p) => { p.preferences = { ...(p.preferences || {}), body: next }; return p; });
  if (saved) { try { window.dispatchEvent(new CustomEvent(BODY_EVENT, { detail: { id: next } })); } catch { /* no window */ } }
  return !!saved;
}

/* Call `fn` now and whenever the body may have changed. */
export function onMyBody(fn) {
  const run = () => fn(myBody());
  run();
  for (const e of [BODY_EVENT, "gt:profiles-saved", "gt:synced", "storage"]) window.addEventListener(e, run);
}

/* Whether the page's ground is a dark one now: a coat is a fur for a
   light ground and one for a dark (og/body-figure.js). */
export const darkNow = () => { try { return modeNow() === "dark"; } catch { return false; } };
/* Call `fn` when the theme changes sides, so a coat is drawn again. */
export function onMode(fn) {
  if (typeof MutationObserver !== "function") return;
  let last = darkNow();
  new MutationObserver(() => { const d = darkNow(); if (d !== last) { last = d; fn(d); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-theme-mode", "class", "style"] });
}
