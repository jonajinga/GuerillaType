/* The game boards (plans/boards.md, "Game boards"): one leaderboard for
   each game and mode, kept by the account service
   (workers/api/src/lb/games.ts). This is the one list, shared by the
   service, the game shell (games/shell.js), the leaderboards hub and
   the game board page, so they never disagree on which boards exist.

   A game's board's id is its mode's key in src/_data/games.js (its
   place in a profile's gameStats.byMode); Word chain's is "chain", and
   Word ladder's "ladder".
   Typing Race's Your best has no board: each person's ghost there is
   their own.

   How each is checked (game-check.js):
     replay  Ciphers, Typing Golf, and Star by Star. The round is drawn
             from the ticket's seed, or its day, and its keys are played again on the game's
             own rules: the board shows the service's score.
     race    Typing Race. The speed is worked out again from the keys'
             times, and only a win over the mode's ghost counts.
     bounds  The action games, whose rounds turn on where things fall
             and when: the score must be one the keys could earn, at a
             speed a person types, in the time the mode allows.
     chain   Word chain, a mode on /modes/ (puzzles/chain.js), not a
             game of src/_data/games.js: its first letter is drawn from
             the ticket's seed and its keys are played again into words,
             each judged against the same dictionary. The board shows
             the service's count of words.
     ladder  Word ladder's daily ladder (release 263; puzzles/ladder.js),
             a mode of the typing test like Word chain: the day's ladder
             is drawn again from the ticket's day and the keys played
             again into steps, each judged against the same words. The
             board's score is LADDER_TOP less the steps over the shortest
             (`over`), shown as "the shortest" or "2 steps over"; of two
             as short, the quicker is higher.

   `windows` are the board's periods: this week and all time, and for
   the daily boards (Ciphers' Daily, Typing Golf's daily course, Word
   ladder) today and all time. `timed` is a mode's length in ms.
   `perKey` is the most a right key can earn, `bonus` what a round can
   add on top (Boss Battle's win), `max` the most a round can score.
   `unit` is what a score counts when it is not points ("word").
   `over` marks a board whose score is LADDER_TOP less the steps over
   the shortest, shown as steps over (lb/game-post.js scoreText).

   `ties` marks a board whose equal rounds share a place, and whose
   scores are shown with their time. `thing` is what a daily round is of,
   when it is no dispatch and no course.

   `closed` marks the board of a mode that is no longer played: the
   service gives no ticket for it, the hub leaves it out, and its own
   page still shows it.

   `par` marks Typing Golf's daily course, whose score is DAILY_TOP less
   the strokes over par (golf-rules.js), shown as "Even" or "+2".

   Pure: no imports, nothing that touches a page. */

const WEEK = ["week", "all"];
const DAY = ["day", "all"];

export const GAME_BOARDS = Object.freeze({
  "ciphers-classic": { game: "ciphers", mode: "classic", check: "replay", windows: WEEK },
  "ciphers-sprint": { game: "ciphers", mode: "sprint", check: "replay", windows: WEEK, timed: 60000 },
  "ciphers-daily": { game: "ciphers", mode: "daily", check: "replay", windows: DAY, daily: true },
  "golf-short": { game: "golf", mode: "short", check: "replay", windows: WEEK },
  "golf-long": { game: "golf", mode: "long", check: "replay", windows: WEEK },
  /* The daily course: one round a day an account, all nine holes, by
     strokes over par (golf-rules.js, dailyScore). */
  "golf-daily": { game: "golf", mode: "daily", check: "replay", windows: DAY, daily: true, par: true },
  /* Star by Star's day: one round a day an account, the whole
     constellation, by the stars clear and then by the time to the last star.
     Rounds equal in both share a place (`ties`). Kept for the day alone:
     one day's figure has five stars and another's seventeen. */
  "starbystar-daily": { game: "starbystar", mode: "daily", check: "replay", windows: ["day"], daily: true, unit: "star", ties: true, thing: "constellation" },
  "race-easy": { game: "race", mode: "easy", check: "race", windows: WEEK, ghost: 40, speed: true },
  "race-medium": { game: "race", mode: "medium", check: "race", windows: WEEK, ghost: 60, speed: true },
  "race-hard": { game: "race", mode: "hard", check: "race", windows: WEEK, ghost: 80, speed: true },
  "race-pro": { game: "race", mode: "pro", check: "race", windows: WEEK, ghost: 100, speed: true },
  "catch-classic-90": { game: "catch", mode: "classic", check: "bounds", windows: WEEK, perKey: 60, paced: true, timed: 90000 },
  "catch-sprint": { game: "catch", mode: "sprint", check: "bounds", windows: WEEK, perKey: 60, timed: 60000 },
  "catch-defuse-90": { game: "catch", mode: "defuse", check: "bounds", windows: WEEK, perKey: 45, paced: true, timed: 90000 },
  "catch-classic": { game: "catch", mode: "classic-endless", check: "bounds", windows: WEEK, perKey: 60 },
  "catch-defuse": { game: "catch", mode: "defuse-endless", check: "bounds", windows: WEEK, perKey: 45 },
  "stars-classic": { game: "stars", mode: "classic", check: "bounds", windows: WEEK, perKey: 31 },
  "stars-sprint": { game: "stars", mode: "sprint", check: "bounds", windows: WEEK, perKey: 31, timed: 60000 },
  /* Closed: Survival gave way to Keep the Fire. No round starts on this
     board now; the scores on it stay, and can be read, of all time. */
  "stars-survival": { game: "stars", mode: "survival", check: "bounds", windows: ["all"], perKey: 31, closed: true },
  /* Keep the Fire's Tonight and its watch. Tonight is one night a day for
     each account, as the other daily rounds are. Before the pace's weight
     a right key has never earned more than 61 points in a scripted night
     (10 a letter, a combo of 3, a dare's double, and what a flare or a
     card scatters), so 90 bounds it; an Elder is worth up to 1,000 more.
     Tonight has two at most. The watch has one in every fourth wave, and
     four waves take 160 seconds or longer (`bonusEvery`). */
  "fire-tonight": { game: "fire", mode: "tonight", check: "bounds", windows: DAY, daily: true, perKey: 90, bonus: 2000, paced: true },
  "fire-watch": { game: "fire", mode: "watch", check: "bounds", windows: WEEK, perKey: 90, bonus: 1000, bonusEvery: 160000, paced: true },
  "skyline-classic": { game: "skyline", mode: "classic", check: "bounds", windows: WEEK, perKey: 31 },
  "skyline-sprint": { game: "skyline", mode: "sprint", check: "bounds", windows: WEEK, perKey: 31, timed: 120000 },
  /* Boss Battle, rebuilt: its score is weighed by the pace, so it has a
     board of its own and shares none with the modes before it. Before the
     weight a right key earns at most 90 and its share of a counter, and a
     win adds 5,100 for the hearts and the time. One at a time keeps a
     person's own best and has no board. */
  "boss-battle": { game: "boss", mode: "battle", check: "bounds", windows: WEEK, perKey: 100, bonus: 5100, max: 18400, paced: true },
  /* The endless storms keep the boards they always had; the storms of 90
     seconds have their own. `paced`: a point is worth more at a higher
     pace (games/pace.js), so the round claims its pace, the bound is
     taken times its weight, and it can last no longer than the storm. */
  "storm": { game: "storm", mode: "mixed-endless", check: "bounds", windows: WEEK, storm: true },
  "storm-prose": { game: "storm", mode: "prose-endless", check: "bounds", windows: WEEK, storm: true },
  "storm-code": { game: "storm", mode: "code-endless", check: "bounds", windows: WEEK, storm: true },
  "storm-mixed-90": { game: "storm", mode: "mixed", check: "bounds", windows: WEEK, storm: true, paced: true, timed: 90000 },
  "storm-prose-90": { game: "storm", mode: "prose", check: "bounds", windows: WEEK, storm: true, paced: true, timed: 90000 },
  "storm-code-90": { game: "storm", mode: "code", check: "bounds", windows: WEEK, storm: true, paced: true, timed: 90000 },
  "storm-numbers": { game: "storm", mode: "numbers", check: "bounds", windows: WEEK, storm: true, paced: true, timed: 90000 },
  /* Word chain (release quizzes): the longest chain, in words. */
  "chain": { game: "chain", mode: "chain", check: "chain", windows: WEEK, unit: "word" },
  /* Word ladder (release 263): today's ladder, once a day an account, as
     Ciphers' Daily is; the fewest steps over the shortest, then the
     quicker. */
  "ladder": { game: "ladder", mode: "daily", check: "ladder", windows: DAY, daily: true, over: true },
});

export const GAME_BOARD_IDS = Object.freeze(Object.keys(GAME_BOARDS));
export const gameBoard = (id) => (typeof id === "string" && Object.prototype.hasOwnProperty.call(GAME_BOARDS, id) ? GAME_BOARDS[id] : null);
/* A board that was replaced, by the one its address leads to now. Its
   entries stay in the database, and no round posts to it. */
export const REPLACED_BOARDS = Object.freeze({ "boss-normal": "boss-battle", "boss-hard": "boss-battle" });
export const currentBoard = (id) => (Object.prototype.hasOwnProperty.call(REPLACED_BOARDS, id) ? REPLACED_BOARDS[id] : id);
/* The board of a game's mode, or null. */
export const boardOfMode = (game, mode) => GAME_BOARD_IDS.find((id) => GAME_BOARDS[id].game === game && GAME_BOARDS[id].mode === mode) || null;
/* The window a board opens on: today for Daily, of all time for a closed
   board, else this week. */
export const openWindow = (id) => { const b = gameBoard(id) || {}; return b.daily ? "day" : b.closed ? "all" : "week"; };
/* The boards still played. */
export const OPEN_BOARD_IDS = Object.freeze(GAME_BOARD_IDS.filter((id) => !GAME_BOARDS[id].closed));

/* A ticket lasts three hours: a round's own time leaves out pauses,
   and a long Classic round with a break or two still fits. */
export const GAME_TICKET_MS = 3 * 60 * 60 * 1000;
/* A round with fewer right keys than this is not kept (games/shell.js, MIN_KEYS). */
export const GAME_MIN_KEYS = 10;

export default { GAME_BOARDS, GAME_BOARD_IDS, OPEN_BOARD_IDS, gameBoard, boardOfMode, openWindow, GAME_TICKET_MS, GAME_MIN_KEYS };
