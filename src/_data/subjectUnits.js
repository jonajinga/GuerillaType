/* Every unit of every subject in one list, for its file of data (src/courses-data.njk). */
import subjects from "./subjects.js";

export default subjects.flatMap((s) => s.units.map((u) => ({ file: `${s.id}-${u.n}`, data: u.data })));
