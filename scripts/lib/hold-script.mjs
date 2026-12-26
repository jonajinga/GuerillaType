/* A page's script held back, not failed, for a check that reads the page
   as it stands before that script has run.

   Such checks used to make the script fail (route.abort). Since release
   915 a script of ours that does not come is fetched again and the page
   is loaded once more (src/_includes/partials/head/boot-recovery.njk).
   That second load can land under whatever the check reads next, and it
   did: check-ribbons failed on its first try, run after run, with its
   page gone from under a read.

   Held, nothing fails. The page has asked for the script and waits for
   it, which is the state these checks mean to read, and nothing sets the
   recovery off.

     const hold = await holdScript(page, /pages\/you-head\.js/);
     await page.reload({ waitUntil: "commit" });
     await hold.asked;          // the page has asked for the script
     ...read the page...
     await hold.release();      // let it through, if the check goes on

   `asked` is the moment the page asks for the script, so a check can wait
   for the thing it reads and for no length of time. A page or a context
   closed with the script still held needs no release. */
export async function holdScript(target, pattern) {
  const held = [];
  let came;
  const asked = new Promise((yes) => { came = yes; });
  await target.route(pattern, (route) => { held.push(route); came(); });
  return {
    asked,
    release: async () => {
      await target.unroute(pattern);
      for (const route of held) await route.continue().catch(() => {});
    },
  };
}

/* The same state for a check that waits for the page's load, which a held
   module keeps from coming: the script arrives with nothing in it. Nothing
   fails, so the recovery stays quiet, the page loads, and the script has
   not run. */
export async function blankScript(target, pattern) {
  await target.route(pattern, (route) => route.fulfill({ status: 200, contentType: "text/javascript; charset=utf-8", body: "" }));
}
