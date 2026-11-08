/* Games, in Stats: for each game and each of its modes, the best score,
   the rounds kept, the wins, the best accuracy of a round and when it
   was last played, all from the profile's gameStats.byMode, where the
   games' shell (games/shell.js) keeps them. Games add no XP and no level
   (the owner's decision of 8 November 2026), so this is all Stats says
   about them.

   `games` is the games' entries (src/_data/games.js) as the page carries
   them (stats.njk, game-stats-names): id, title, url, wins (a game whose
   rounds can be won), and its modes with their keys and labels. A
   retired game's bests stay in the profile and are not shown. A round
   kept before 8 November has no accuracy recorded. Text only, through
   textContent. */

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/* One mode's numbers, or null when it has no kept round. */
export function modeRow(m) {
  if (!m || typeof m !== "object" || !(num(m.rounds) > 0)) return null;
  const at = typeof m.lastPlayedAt === "string" && !isNaN(Date.parse(m.lastPlayedAt)) ? m.lastPlayedAt : null;
  return {
    best: num(m.highScore),
    rounds: Math.round(num(m.rounds)),
    wins: Math.round(num(m.wins)),
    acc: m.bestAcc != null && Number.isFinite(Number(m.bestAcc)) ? Number(m.bestAcc) : null,
    at,
  };
}

/* Every game with a kept round: [{ game, rows: [{ mode, row }] }], in
   the games' own order, each game's modes in theirs. */
export function gameRows(profile, games) {
  const by = ((profile && profile.gameStats) || {}).byMode || {};
  return (Array.isArray(games) ? games : []).map((game) => ({
    game,
    rows: (game.modes || []).map((mode) => ({ mode, row: modeRow(by[mode.key]) })).filter((r) => r.row),
  })).filter((g) => g.rows.length);
}

export function renderGames(host, profile, { games, speedText, unit, dateText }) {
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
  if (!list.length) {
    host.classList.add("stats-empty");
    host.append("No games yet. Play one from the ");
    const a = make("a", null, "games page");
    a.href = "/games/";
    host.append(a, ", and its best score, rounds and wins appear here.");
    return;
  }
  host.classList.remove("stats-empty");
  for (const { game, rows } of list) {
    const box = make("div", "game-stats__game");
    box.dataset.game = game.id;
    const head = make("h4", "game-stats__title");
    const link = make("a", null, game.title);
    link.href = game.url;
    head.append(link);
    box.append(head);
    /* A phone scrolls the table sideways: the box can be reached and
       scrolled from the keyboard, and is named by its game. */
    head.id = `game-stats-${game.id}`;
    const wrap = make("div", "game-stats__scroll");
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-labelledby", head.id);
    const table = make("table", "chart-table game-stats__table");
    const cols = ["Mode", "Best score", "Rounds", ...(game.wins ? ["Wins"] : []), "Best accuracy", "Last played"];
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
      const name = make("th", "game-stats__mode", mode.ghost ? `Ghost at ${speedText(mode.ghost, unit)}` : mode.label);
      name.scope = "row";
      const score = !row.best ? "None yet" : game.id === "race" ? speedText(row.best, unit) : Math.round(row.best).toLocaleString();
      const cells = [
        score,
        row.rounds.toLocaleString(),
        ...(game.wins ? [row.wins.toLocaleString()] : []),
        row.acc == null ? "Not recorded" : `${Math.round(row.acc)}%`,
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
