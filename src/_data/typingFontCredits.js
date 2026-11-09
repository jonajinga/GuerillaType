/* The typing fonts' licenses, for the license page (src/license.md):
   which families are served from this site, and the families under each
   license, read from the registry (assets/js/engine/typing-fonts.js). */
import { TYPING_FONTS } from "../assets/js/engine/typing-fonts.js";

const NAMES = { "OFL-1.1": "SIL Open Font License 1.1", "Apache-2.0": "Apache License 2.0", "UFL-1.0": "Ubuntu Font Licence 1.0" };
const fonts = TYPING_FONTS.filter((f) => f.family);
const list = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")}${names.length > 2 ? "," : ""} and ${names[names.length - 1]}`);

export default {
  count: fonts.length,
  selfHosted: list(fonts.filter((f) => f.self || f.id === "iosevka").map((f) => f.family)),
  byLicence: Object.keys(NAMES).map((id) => ({ id, name: NAMES[id], families: list(fonts.filter((f) => f.licence === id).map((f) => f.family)) })).filter((l) => l.families),
};
