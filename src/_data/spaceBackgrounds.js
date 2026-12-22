/* Nunjucks view of the Space pictures (assets/js/engine/space-backgrounds.js):
   Settings draws their options and credits from it, and the guide and
   the license page their counts and lists, so no template spells a
   picture out by hand or counts anything itself. Each row carries its
   source page as `page`, its source's name as `sourceName`, its license
   and the license's address (empty for NASA's, which are not under
   copyright in the United States) and, for the picker's option, `by`. */
import { SPACE_BACKGROUNDS, SPACE_SOURCES, SPACE_GROUP, spacePage, spaceSource, spaceBy } from "../assets/js/engine/space-backgrounds.js";
const out = SPACE_BACKGROUNDS.map((b) => {
  const s = spaceSource(b);
  /* The credit as given, with a full stop after it when it has none. */
  const creditLine = /[.]$/.test(b.credit) ? b.credit : b.credit + ".";
  return { ...b, page: spacePage(b), sourceName: s.name, license: s.license, licenseUrl: s.licenseUrl, by: spaceBy(b), creditLine };
});
out.group = SPACE_GROUP;
out.sources = Object.entries(SPACE_SOURCES).map(([id, s]) => {
  const items = out.filter((b) => b.source === id);
  return { id, ...s, count: items.length, items };
});
export default out;
