/* Join, /join/ (src/join.njk): any code, typed or in the link a teacher
   copies (/join/?code=), which is looked up at once and leaves the
   address (social/code-box.js). */
import { wireOpens } from "../util/opens.js";
import { wireCodeBox } from "../social/code-box.js";

export function mountJoin() {
  wireOpens();
  const box = wireCodeBox();
  if (!box) return;
  const asked = new URLSearchParams(location.search).get("code");
  if (asked === null) return;
  history.replaceState(history.state, "", location.pathname);
  box.input.value = asked.slice(0, 12);
  box.find();
}
