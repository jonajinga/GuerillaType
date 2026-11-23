/* Post my runs to the boards (24 November 2026; lb/posting.js): the
   switch on Account (src/you-account.njk) and in the leaderboards'
   More (src/leaderboards.njk). On unless the person turns it off. It
   reads GET /lb/posting and sets PUT /lb/posting, and keeps this
   browser's copy in step, so the next card knows at once. Built only
   with accounts, as both places are. */

const inputs = [...document.querySelectorAll("input[data-post-runs]")];

function say(input, text) {
  const id = input.dataset.postRunsStatus;
  const el = id && document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.hidden = !text;
}

async function boot() {
  if (!inputs.length || !document.querySelector('meta[name="gt-api"]')) return;
  let account, posting;
  try {
    [account, posting] = await Promise.all([import("../account.js"), import("../lb/posting.js")]);
    await account.bootAccount();
  } catch {
    return;
  }
  const me = () => { const a = account.getAccount(); return (a && a.user) || null; };
  const show = (on) => { for (const i of inputs) i.checked = on; };

  async function read() {
    for (const i of inputs) i.disabled = true;
    const u = me();
    if (!u) return;
    try {
      const d = await posting.getPosting();
      posting.rememberPosting(u.id, d.on !== false);
      show(d.on !== false);
      for (const i of inputs) { i.disabled = false; say(i, ""); }
    } catch {
      for (const i of inputs) say(i, "The switch could not be loaded. Try again later.");
    }
  }

  for (const input of inputs) {
    input.addEventListener("change", async () => {
      const want = input.checked;
      const u = me();
      for (const i of inputs) i.disabled = true;
      try {
        const d = await posting.setPosting(want);
        const on = d.on !== false;
        if (u) posting.rememberPosting(u.id, on);
        show(on);
        say(input, on ? "Your runs post to the boards." : "Your runs stay off the boards.");
      } catch {
        show(!want);
        say(input, "That did not save. Try again.");
      }
      for (const i of inputs) i.disabled = false;
    });
  }
  account.onAccountChange(read);
  read();
}

boot();
