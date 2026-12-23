/* A poem whose lines are long, set with a page for each line. The lines are written in pairs, as they
   are read; on a phone with its keyboard up there is room for a picture and one of them, and two
   would leave the picture a strip. */
export const apart = (pages) => pages.flatMap((p) => p.lines.map((l, i) => ({ lines: [l], beats: p.beats.filter((x) => x.at[0] === i).map((x) => ({ ...x, at: [0, x.at[1]] })) })));
