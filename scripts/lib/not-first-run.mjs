/* The very first run of a profile holds its rewards back to one line
   until the second run's card (pages/practice-boot.js,
   holdFirstRewards; check-results-card, Q). A gate that reads what any
   later run earned starts from a profile that has typed once, and so holds the achievement
   for it. Call it on
   a page of the site, before the run. */
export const typedOnce = (p) => p.evaluate(async () => {
  const m = await import("/assets/js/profiles.js?v=" + (window.__cssVersion || ""));
  m.updateActive((x) => { x.lifetime = x.lifetime || {}; x.lifetime.sessions = Math.max(1, Number(x.lifetime.sessions) || 0); x.achievements = [...new Set([...(x.achievements || []), "first-session"])]; return x; });
});
