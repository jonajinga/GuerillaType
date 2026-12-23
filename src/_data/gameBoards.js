/* The game boards (plans/boards.md, "Game boards"), for the
   leaderboards hub's Games group, the game boards page and the games
   page: each game of src/_data/games.js that has boards, in its order,
   with each mode's board from assets/js/games/game-boards.js, the one
   list the account service shares; then Word chain, a mode on /modes/
   with a board of its own (release quizzes), and Word ladder, whose
   daily ladder has one (release 263).

   [{ id, title, url, icon, boards: [{ board, mode, label, ghost?, daily?, only?, closed? }] }]

   `closed` marks the board of a mode no longer played.
   `only` marks a board that is its game's one, named by the game alone.

   A race's mode is named by its ghost's speed, which the page writes in
   the reader's unit (`ghost`); every other mode by its label. */
import { withPlaceIcons } from "../../lib/icon-family.js";
import games from "./games.js";
import { boardOfMode, gameBoard, GAME_BOARDS } from "../assets/js/games/game-boards.js";

/* Each link takes the icon of its own address (lib/icon-family.js). */
export default withPlaceIcons(games
  .map((g) => ({
    id: g.id, title: g.title, url: g.url, icon: g.icon,
    boards: g.modes
      .map((m) => ({ m, board: boardOfMode(g.id, m.id) }))
      .filter((x) => x.board)
      .map(({ m, board }) => ({ board, mode: m.id, label: m.label, ...(m.length ? { length: m.length } : {}), ...(m.ghost ? { ghost: m.ghost } : {}), ...(gameBoard(board).daily ? { daily: true } : {}) }))
      /* A closed board last: the mode is no longer played, its scores can be read. */
      .concat(Object.keys(GAME_BOARDS).filter((id) => GAME_BOARDS[id].closed && GAME_BOARDS[id].game === g.id)
        .map((id) => ({ board: id, mode: GAME_BOARDS[id].mode, label: GAME_BOARDS[id].mode[0].toUpperCase() + GAME_BOARDS[id].mode.slice(1), closed: true }))),
  }))
  .filter((g) => g.boards.length)
  .concat([{ id: "chain", title: "Word chain", url: "/modes/word-chain/", icon: "puzzle", boards: [{ board: "chain", mode: "chain", label: "Longest chain", only: true }] }])
  .concat([{ id: "ladder", title: "Word ladder", url: "/practice/?mode=ladder", icon: "git-commit-vertical", boards: [{ board: "ladder", mode: "daily", label: "Today’s ladder", only: true, daily: true }] }]));
