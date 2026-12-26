/* Games, in Stats: for each game and each of its modes, the best score,
   the rounds kept, the wins and when it
   was last played, all from the profile's gameStats.byMode, where the
   games' shell (games/shell.js) keeps them. Games add no XP and no level
   (the owner's decision of 8 November 2026), so this is all Stats says
   about them.

   `games` is the games' entries (src/_data/games.js) as the page carries
   them (stats.njk, game-stats-names): id, title, url, wins (a game whose
   rounds can be won), scores (false for one that keeps no score, as the
   games played together), and its modes with their keys and labels. A
   retired game's bests stay in the profile and are listed last, under
   Retired, so the rounds in the table add up to the Games row's
   (release 242). A round
   kept before 8 November has no accuracy recorded. Text only, through
   textContent. */
import { inUnit } from "../util/speed-unit.js";
import { lastedText } from "../games/lasted.js";
import { keptOf, keysOf } from "../games/kept.js";

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/* One mode's numbers, or null when it has no kept round. */
export function modeRow(m) {
  if (!m || typeof m !== "object" || !(num(m.rounds) > 0)) return null;
  const at = typeof m.lastPlayedAt === "string" && !isNaN(Date.parse(m.lastPlayedAt)) ? m.lastPlayedAt : null;
  return {
    best: num(m.highScore),
    longest: num(m.bestSeconds),
    rounds: Math.round(num(m.rounds)),
    wins: Math.round(num(m.wins)),
    at,
  };
}

/* Every game with a kept round: [{ game, rows: [{ mode, row }] }], in
   the games' own order, each game's modes in theirs. */
export function gameRows(profile, games) {
  return (Array.isArray(games) ? games : []).map((game) => ({
    game,
    rows: (game.modes || []).map((mode) => ({ mode, row: modeRow(keptOf(profile, mode)) })).filter((r) => r.row),
  })).filter((g) => g.rows.length);
}

/* The names of games retired whole (notes/games-review.md), by the
   start of their modes' keys; a retired mode of a game still here is
   named by that game. */
const RETIRED_GAMES = { stack: "Word Stack", snake: "Word Snake" };
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
export function retiredName(key, games) {
  const [head, ...rest] = String(key).split("-");
  const game = RETIRED_GAMES[head] || ((Array.isArray(games) ? games : []).find((g) => g.id === head) || {}).title || cap(head);
  return rest.length ? `${game}, ${rest.join(" ")}` : game;
}
/* The modes kept in the profile that no game offers now (release 242):
   retired, their rounds still in the Games row's count, so they are
   listed too, under Retired. [{ key, label, row }] by name. */
export function retiredRows(profile, games) {
  const by = ((profile && profile.gameStats) || {}).byMode || {};
  const known = new Set((Array.isArray(games) ? games : []).flatMap((g) => (g.modes || []).flatMap((m) => keysOf(m))));
  return Object.keys(by).filter((k) => !known.has(k)).map((key) => ({ key, label: retiredName(key, games), row: modeRow(by[key]) }))
    .filter((r) => r.row).sort((a, b) => (a.label < b.label ? -1 : a.label > b.label ? 1 : 0));
}

export function renderGames(host, profile, { games, ruleText, unit, dateText }) {
  if (!host) return;
  const doc = host.ownerDocument || document;
  const make = (tag, cls, text) => {
    const e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  host.textContent = "";
  const list = gameRows(profile, games);
  const retired = retiredRows(profile, games);
  if (retired.length) {
    list.push({
      game: { id: "retired", title: "Retired", url: null, wins: false },
      rows: retired.map((r) => ({ mode: { key: r.key, label: r.label }, row: r.row })),
    });
  }
  if (!list.length) {
    /* Nothing to say: the report's row is left out until a game is
       played (stats-boot.js, preview), and no sentence stands in for it. */
    host.classList.remove("stats-empty");
    return;
  }
  host.classList.remove("stats-empty");
  for (const { game, rows } of list) {
    const box = make("div", "game-stats__game");
    box.dataset.game = game.id;
    const head = make("h4", "game-stats__title");
    if (game.url) {
      const link = make("a", null, game.title);
      link.href = game.url;
      head.append(link);
    } else head.textContent = game.title;
    box.append(head);
    /* A phone scrolls the table sideways: the box can be reached and
       scrolled from the keyboard, and is named by its game. */
    head.id = `game-stats-${game.id}`;
    const wrap = make("div", "game-stats__scroll");
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-labelledby", head.id);
    const table = make("table", "chart-table game-stats__table");
    /* A mode that keeps its longest round as well (Fireworks' Endless). */
    const timed = rows.some((r) => r.mode.times);
    const cols = ["Mode", ...(game.scores === false ? [] : ["Best score"]), ...(timed ? ["Longest"] : []), "Rounds", ...(game.wins ? ["Wins"] : []), "Last played"];
    const thead = make("thead");
    const htr = make("tr");
    cols.forEach((c, i) => {
      const th = make("th", i ? "chart-table__num" : null, c);
      th.scope = "col";
      htr.append(th);
    });
    thead.append(htr);
    const tbody = make("tbody");
    for (const { mode, row } of rows) {
      const tr = make("tr");
      tr.dataset.mode = mode.key;
      const name = make("th", "game-stats__mode", mode.ghost ? inUnit(`${mode.ghost} wpm`, unit) : mode.label);
      name.scope = "row";
      const score = !row.best ? "None yet" : ["race", "starbystar", "worldbyworld", "offtheearth", "comingtolight"].includes(game.id) && !mode.counts ? ruleText(row.best, unit) : Math.round(row.best).toLocaleString();
      const cells = [
        ...(game.scores === false ? [] : [score]),
        ...(timed ? [!mode.times ? "Not timed" : row.longest ? lastedText(row.longest) : "None yet"] : []),
        row.rounds.toLocaleString(),
        ...(game.wins ? [row.wins.toLocaleString()] : []),
        row.at ? dateText(row.at) : "Not recorded",
      ];
      tr.append(name, ...cells.map((c) => make("td", "chart-table__num", c)));
      tbody.append(tr);
    }
    table.append(thead, tbody);
    wrap.append(table);
    box.append(wrap);
    host.append(box);
  }
}
