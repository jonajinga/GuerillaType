/* Somebody's keyboard, on your own workbench (plans/keyboards-free.md, release
   9). Their public page lends the build (lend), the workbench takes it once
   (borrow), and nothing of it is kept until Keep it is pressed. It crosses in
   this tab's own storage, and is checked again when it is taken.

   Keeping it makes a build of yours with their choices, the board they set out
   key by key, and those of their parts that you own (kept). */
import { cleanPublicBuild, buildOfPublic } from "./public-build.js";
import { pieceOf } from "./parts.js";
import { cleanKeyboard, withNewBuild } from "./build.js";
import { isFreeId } from "../viz/free-board.js";

const KEY = "gt:try-keyboard", HANDLE = /^[A-Za-z0-9 _-]{1,40}$/;
export function lend(pub, by) { try { sessionStorage.setItem(KEY, JSON.stringify({ pub, by })); return true; } catch { return false; } }
/* { kind: "guest", id: "", by, pub, build } for the workbench's trial, or null. */
export function borrow() {
  let raw = null; try { raw = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch { /* none */ }
  const pub = raw && cleanPublicBuild(raw.pub, pieceOf); if (!pub) return null;
  return { kind: "guest", id: "", by: typeof raw.by === "string" && HANDLE.test(raw.by) ? raw.by : "", pub, build: buildOfPublic(pub) };
}
/* The parts of a lent build that a person does not own. */
export const notYours = (guest, owned) => guest.pub.parts.filter((id) => !owned.has(id));
/* The builds with a new one made from it: { kb, id }, or null when six are kept. */
export function kept(kb, guest, owned) {
  const made = withNewBuild(kb, kb.active); if (!made) return null;
  const parts = guest.build.parts.filter((id) => !isFreeId(id) && owned.has(id)), settings = JSON.parse(JSON.stringify(guest.pub.settings));
  return { kb: cleanKeyboard({ active: made.kb.active, builds: made.kb.builds.map((b) => (b.id === made.id ? { ...b, parts, settings } : b)) }), id: made.id };
}
