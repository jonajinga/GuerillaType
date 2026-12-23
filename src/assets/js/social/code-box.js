/* One box for any code (partials/you/code-box.njk), on Join and on
   Together. The service says whether a code is a class's or a family's
   (POST /join/find), and the page of that kind opens with the code in it:
   it says what is seen before anyone joins. */
import { $ } from "../util/dom.js";
import { miswritten, normalizeCode } from "./classes.js";

export const joinHref = (kind, code) => `${kind === "family" ? "/families/join/" : "/classes/join/"}?code=${encodeURIComponent(code)}`;

export function wireCodeBox() {
  const form = $("#code-form"), input = $("#code-any"), go = $("#code-go"), status = $("#code-status");
  if (!form) return null;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const find = async () => {
    const code = normalizeCode(input.value);
    if (!code) {
      say(miswritten(input.value) ? "A code has no 0, 1, I, L, or O. Look again at the letter or number that seems like one." : "A code is three letters and four numbers, such as QTR-4827.");
      input.focus();
      return;
    }
    go.disabled = true;
    say("");
    const m = await import("../net/join-api.js");
    try {
      const r = await m.findCode(code);
      location.assign(joinHref(r.kind, code));
    } catch (e) {
      say(m.joinErrorText(e));
    } finally { go.disabled = false; }
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); find(); });
  input.addEventListener("input", () => say(""));
  return { input, find };
}
