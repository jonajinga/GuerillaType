/* Show my season honors, on Your public page (src/you-page.njk; release
   270, plans/coins.md, C2). On unless the person turns it off, as every
   switch is (the owner, November 23, 2026). It reads the switch from
   GET /honors/me and sets it with PUT /honors/public; the account
   service reads it itself before it puts honors on a public page. An
   account service from before release 270 answers 404: the switch is
   then taken off the page, which stays as it was. Built only with
   accounts, as the page is. */

const group = document.getElementById("account-honors");
const input = document.getElementById("account-honors-toggle");
const status = document.getElementById("account-honors-status");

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
      const d = await lb.getMyHonors();
      input.checked = !!d.on;
      input.disabled = false;
      if (group) group.hidden = false;
      say("");
    } catch (e) {
      if (e && e.status === 404) { if (group) group.hidden = true; return; }
      say("The switch could not be loaded. Try again later.");
    }
  }
  input.addEventListener("change", async () => {
    const want = input.checked;
    input.disabled = true;
    try {
      const d = await lb.setHonorsPublic(want);
      input.checked = !!d.on;
      say(d.on ? "Your season honors are shown." : "Your season honors are hidden.");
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
