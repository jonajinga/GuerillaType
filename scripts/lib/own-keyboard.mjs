/* A phone or a tablet starts with the site's own keyboard (plans/touch-keyboard.md).
   A check of the device's own keyboard, of the tap that raises it, or of a letter it
   puts in the field, chooses it first, as Close does. Given a context, or a page of
   one that can open no other. */
export async function ownKeyboard(where, base) {
  const p = where.goto ? where : await where.newPage();
  await p.goto(`${base}/privacy/`, { waitUntil: "load" });
  await p.evaluate(async () => { const m = await import("/assets/js/keyboards/touch-choice.js"); m.usePhones(); });
  if (p !== where) await p.close();
}
