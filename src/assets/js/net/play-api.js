/* The routes of games played together (workers/api/src/play/routes.ts;
   plans/games.md, section 7), as functions, with the socket's address.
   Every request goes through apiFetch in net/api.js. */
import { apiFetch } from "./api.js";

const enc = encodeURIComponent;
const post = (path, body, more = {}) => apiFetch(path, { method: "POST", body: JSON.stringify(body), ...more });

/* -> { code } */
export const makeRoom = (game, size, camp) => post("/play/room", camp ? { game, size, camp } : { game, size });
/* -> { name, room: { code, game, size, free } | null }: a camp you are in. */
export const getCampRoom = (id) => apiFetch(`/play/camp/${enc(id)}`, { quiet: true });
/* -> { open, game, size, free }; 404 when the room is not open. */
export const getRoom = (code) => apiFetch(`/play/room/${enc(code)}`, { quiet: true });
/* -> { token, handle }: a codename for a signed-out visit. */
export const joinAsGuest = (code) => post("/play/guest", { code }, { quiet: true, anonymous: true });
export const askFriendToPlay = (code, to) => post(`/play/room/${enc(code)}/ask`, { to });
/* A seat's keys for the round just over (together/keylog.js), by the seat's own token: { mark }. */
export const proveRound = (code, seat, round, keys) => post(`/play/room/${enc(code)}/proof`, { seat, round, keys }, { quiet: true, anonymous: true });

export function roomSocketUrl(code, guestToken) {
  const meta = document.querySelector('meta[name="gt-api"]');
  const base = ((meta && meta.getAttribute("content")) || "").replace(/\/$/, "").replace(/^http/, "ws");
  return `${base}/play/room/${enc(code)}${guestToken ? `?g=${enc(guestToken)}` : ""}`;
}
