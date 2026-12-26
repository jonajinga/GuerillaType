/* A round of Typing Golf in a match (plans/golf-match.md, release G1):
   what the game page does with ?match=<code>. The game is the same round
   (games/golf.js, games/shell.js); this gives it its holes from the match,
   lays the others' balls on them, keeps a round broken off, sends the card,
   and shows how the match stands in the place of the end card's own top.

   The shell knows it as `game.match`:
     begin()          before a round: { seed, kept } or null, with `line`
                      saying why there is none
     keep(state)      a round paused, left, or gone on to its next hole
     end(what)        the round is over: { root, log, claimed, whole }
     away()           End round: the round waits, and the match's page opens
   and the game as `api.match`: others, for the balls. */
import { keptOf, keep } from "./golf-kept.js";
import { signedInHandle } from "../social/add-friend.js";
import { withMarks } from "./golf-card.js";
import { HOLES } from "./golf-rules.js";

export const pageOf = (code) => `/d/${encodeURIComponent(code)}`;
/* What went wrong, in the service's words where it has some. */
export const why = (e) => (e && !e.offline && e.message) || "The service could not be reached. Check your connection and try again.";

export function golfMatch(code) {
  const visitor = () => !signedInHandle();
  const m = {
    code, line: "", others: [],
    async begin() {
      const k = keptOf(code), box = document.querySelector("[data-comp-check]");
      m.line = "";
      /* A round played and not sent yet is not played again. */
      if (k.card) { location.assign(pageOf(code)); return null; }
      try {
        const api = await import("../net/golf-api.js");
        const ask = (check) => api.startMatch(code, { ...(k.token ? { token: k.token } : {}), ...(k.note ? { note: k.note } : {}), ...(check ? { check } : {}) });
        const t = visitor() ? await (await import("../lb/comp-guest.js")).withCheck(ask, box, box ? box.dataset.turnstile : "", (s) => { m.line = s; }) : await ask();
        m.others = withMarks(Array.isArray(t.others) ? t.others : []);
        keep(code, { seed: t.seed, ...(t.token ? { token: t.token, handle: t.handle, note: t.note } : {}) });
        return { seed: t.seed >>> 0, kept: k.round && k.seed === t.seed ? k.round : null };
      } catch (e) {
        if (e && ["played", "match_full", "match_over", "no_match"].includes(e.code)) { location.assign(pageOf(code)); return null; }
        m.line = why(e);
        return null;
      }
    },
    keep(round) { keep(code, { round }); },
    away() { location.assign(pageOf(code)); },
    async end({ root, log, claimed, card }) {
      root.dataset.match = "";
      if (card.length < HOLES) { m.away(); return; }
      keep(code, { round: undefined, card: { log, claimed, holes: card } });
      await (await import("./golf-end.js")).showEnd(root, code, m.others);
    },
  };
  return m;
}
