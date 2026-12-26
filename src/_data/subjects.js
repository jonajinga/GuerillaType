/* Subjects (art/subjects/): for their page (src/courses.njk), the page that
   plays a unit (src/course-unit.njk), and each unit's file of data
   (src/courses-data.njk). */
import { SUBJECTS } from "../../art/subjects/index.mjs";
import { countWords, draw, linesOf } from "../../art/stories/shape.mjs";

/* A cover is small, so it carries no words: the names and their numbers would be under 12 px. */
const cover = (u, uid) => draw(u.scene, u.story.cover, { box: "cover", uid }).replace(/<text[^>]*>.*?<\/text>/gs, "");

/* The sources a unit names, each once, in the order they are first used. */
const usedBy = (u) => [...new Set([...u.lines.flat(), ...u.terms.flatMap((t) => t.from), ...u.check.flatMap((q) => q.from)])];

export default SUBJECTS.map((s) => ({
  id: s.id,
  title: s.title,
  about: s.about,
  /* The subject's own picture, its first unit's, which never changes. */
  cover: cover(s.units[0], s.id),
  css: [...new Set(s.units.map((u) => u.scene.css))].join(""),
  /* The groups as the page shows them: each unit by its number, and a name where it has two or more, or where
     its subject has other groups, so that it is not read as part of the one above it. */
  groups: s.groups.map((g) => ({ title: g.units.length > 1 || s.groups.length > 1 ? g.title : "", at: g.units.map((u) => s.units.indexOf(u)) })),
  units: s.units.map((u, i) => {
    const sources = usedBy(u).map((id) => ({ id, ...u.sources[id] }));
    return {
      id: u.id,
      n: i + 1,
      title: u.story.title,
      cover: cover(u, u.id),
      about: u.story.about,
      words: countWords(u.story) + u.terms.reduce((n, t) => n + t.term.split(" ").length, 0),
      chars: linesOf(u.story).join(" ").length + u.terms.reduce((n, t) => n + t.term.length + 1, 0),
      href: `/courses/unit/?c=${s.id}&u=${i + 1}`,
      sources,
      day: u.read.day,
      data: JSON.stringify({
        story: u.story,
        scene: u.scene,
        unit: {
          id: u.id, subject: s.title, n: i + 1,
          terms: u.terms.map(({ term, means, line }) => ({ term, means, line })),
          check: u.check.map(({ from, ...q }) => q),
          sources, day: u.read.day,
          /* A line that every unit of the subject ends with, such as whom to ask about one's health. */
          ...(s.close ? { close: s.close } : {}),
          next: s.units[i + 1] ? { title: s.units[i + 1].story.title, href: `/courses/unit/?c=${s.id}&u=${i + 2}` } : null,
        },
      }),
    };
  }),
}));
