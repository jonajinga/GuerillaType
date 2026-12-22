/* A visit stores no profile until the first save (profiles.js,
   getProfiles): the Default a visitor types into is held by the page.
   A gate that edits the stored profile straight after a visit, without a
   run or a setting first, calls this before it does: it saves the page's
   Default the way any first save does, with its active id, the schema
   marker and the device id. Nothing happens when a profile is stored. */
export const storeDefault = (page) => page.evaluate(async () => {
  const m = await import("/assets/js/profiles.js");
  if (!m.hasStoredProfiles()) m.saveProfiles(m.getProfiles());
});
