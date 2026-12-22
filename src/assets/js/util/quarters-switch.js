/* The switch itself, for the build (src/_data/site.js) and for the
   account service (workers/api/src/social/trading-post.ts), which sells
   and lists no room thing while it is off (release 612b). Turn it here,
   and deploy both. */
export const ROOM_SHOWN = false;

/* Your room's switch, read in the browser (src/_data/site.js,
   quarters.shown; put away on December 20, 2026). The build writes
   <meta name="gt-quarters" content="on"> in every page's head while Your
   room is shown (layouts/base.njk). With it off, nothing leads to Your
   room, and the Shop, Your items, Trades and a public profile leave out
   the room, its things and pets. Nothing is deleted: what people own
   stays in the profile and syncs as before.

   Outside a browser (a gate importing a module in node) there is no
   page, and the room counts as shown, so engine code keeps working
   unchanged there. */
export const quartersShown = () => {
  if (typeof document === "undefined" || !document.querySelector) return true;
  return !!document.querySelector('meta[name="gt-quarters"][content="on"]');
};

/* A Shop or trade id for the room: a thing, kind, style, frame or pet
   (all of them begin "q:", engine/quarters.js PREFIX). */
export const isQuartersId = (id) => typeof id === "string" && id.startsWith("q:");
