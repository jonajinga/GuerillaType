/* Show my rating, on Your public page (src/you-page.njk; release 37,
   plans/boards.md, Q10). On unless the person turns it off (since 23
   November 2026, when every feature started on). It reads the
   switch from GET /rating/me and sets it with PUT /rating/public; the
   rest of the page is pages/account-panel.js. Built only with accounts,
   as the page is. */

const input = document.getElementById("account-rating-toggle");
const status = document.getElementById("account-rating-status");

function say(text) {
  if (!status) return;
  status.textContent = text;
  status.hidden = !text;
}

async function boot() {
  if (!input || !document.querySelector('meta[name="gt-api"]')) return;
  const lb = await import("../net/lb-api.js");
  let account;
  try {
    account = await import("../account.js");
    await account.bootAccount();
  } catch {
    return;
  }
  const signedIn = () => { const a = account.getAccount(); return !!(a && a.user); };
  async function read() {
    input.disabled = true;
    if (!signedIn()) return;
    try {
      const d = await lb.getMyRating();
      input.checked = !!d.public;
      input.disabled = false;
      say("");
    } catch {
      say("The switch could not be loaded. Try again later.");
    }
  }
  input.addEventListener("change", async () => {
    const want = input.checked;
    input.disabled = true;
    try {
      const d = await lb.setRatingPublic(want);
      input.checked = !!d.public;
      say(d.public ? "Your rating is shown." : "Your rating is hidden.");
    } catch {
      input.checked = !want;
      say("That did not save. Try again.");
    }
    input.disabled = false;
  });
  account.onAccountChange(read);
  read();
}

boot();
