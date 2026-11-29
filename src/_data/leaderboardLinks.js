/* The leaderboards page's Games and Endless kinds (release 202): each
   game and each group of endless runs has boards on a page of its own,
   and the page's second choice leads there. [{ id, title, href }] for
   each, from the same lists as the pages themselves. */
import games from "./gameBoards.js";
import endless from "./endless.js";

export default {
  games: games.map((g) => ({ id: g.id, title: g.title, href: `/leaderboards/games/?board=${g.boards[0].board}` })),
  endless: endless.groups.filter((g) => g.list.length).map((g) => ({ id: g.id, title: g.title, href: `/leaderboards/endless/?board=${g.list[0].id}` })),
};
