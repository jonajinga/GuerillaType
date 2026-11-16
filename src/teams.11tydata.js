/* /teams/ exists only in builds with accounts, like the rating and
   Most improved: a team is kept by the account service, and a build
   without accounts talks to none. It is kept out of the sitemap, as the
   other account pages are; the guide links it.

   teamList: the four teams (social/teams.js), each with its emblem, the
   mark's head in the team's bandana (release 38, lib/og/picture.js).
   Ink and paper follow the viewer's theme; only the bandana keeps its
   color. Each emblem is drawn once for each place that shows it (the
   list to choose from, your team, the week's scores), so no id repeats
   in the page. */
import site from "./_data/site.js";
import { bandanaById, markSvg } from "../lib/og/picture.js";
import { TEAMS } from "./assets/js/social/teams.js";

const on = !!site.accounts.enabled;
const mark = (id, seed) => markSvg({ cut: "head", face: "original", band: id, size: 28, idSeed: `team-${seed}-${id}-` });

export default {
  permalink: on ? "/teams/" : false,
  eleventyExcludeFromCollections: true,
  teamList: TEAMS.map((t) => ({
    id: t.id,
    name: t.name,
    color: bandanaById(t.id).color,
    pick: mark(t.id, "pick"),
    mine: mark(t.id, "mine"),
    week: mark(t.id, "week"),
  })),
};
