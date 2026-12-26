/* Compete's page: Make a competition, and the one field for every code
   (partials/compete/front.njk; plans/competing.md, section 5).

   Make a competition makes one in the press, copies its link, and goes
   to its page (pages/competition-view.js, makeAndGo). The field takes a
   code or a link, a race's or a competition's, and goes to the page
   behind it, /d/<code>, which knows which kind it is. */

const own = document.querySelector("[data-compete-own]");
if (own) {
  const status = own.querySelector("[role='status']");
  const say = (t) => { status.textContent = t || ""; };
  const make = own.querySelector("[data-compete-make]");
  if (make) {
    make.addEventListener("click", async () => {
      if (make.disabled) return;
      make.disabled = true;
      say("");
      const went = await (await import("./competition-view.js")).makeAndGo(say).catch(() => false);
      if (!went) make.disabled = false;
    });
  }
  const form = own.querySelector("[data-compete-code]");
  if (form) {
    const input = form.querySelector("input");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const { codeFrom, codeProblem } = await import("./race-page.js");
      const problem = codeProblem(input.value);
      if (problem) { say(problem); input.focus(); return; }
      say("");
      location.assign(`/d/${encodeURIComponent(codeFrom(input.value))}`);
    });
  }
}
