/* A page's own scripts that failed, handed to the script in its head that
   can do something about it (partials/head/boot-recovery.njk): when they
   are of two builds, or did not come, the page loads itself again, once,
   or says that it did not start. */
export const bootStarted = () => { if (window.gtBoot) window.gtBoot.on = true; };
export const bootFailed = (what, err) => {
  console.warn("[boot]", what, err);
  return !!(window.gtBoot && window.gtBoot.failed(err));
};
