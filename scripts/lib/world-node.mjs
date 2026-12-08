/* Lets node load the quarters' browser modules for the world's bake and its gates. The site serves lib/og/ at
   /assets/js/og/ (eleventy.config.js), so the art's import of it has no file in src; this resolver turns that path into
   lib/og/, as scripts/check-quarters-house.mjs does for its own check. Call registerArt() once, before importing any art. */
let done = false;
export async function registerArt() {
  if (done) return;
  done = true;
  const { register } = await import("node:module");
  register("data:text/javascript," + encodeURIComponent(`
    export async function resolve(spec, ctx, next) {
      const r = await next(spec, ctx).catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND" || !ctx.parentURL) throw e; return null; });
      if (r) return r;
      const u = new URL(spec, ctx.parentURL);
      if (!u.pathname.includes("/src/assets/js/og/")) return next(spec, ctx);
      return next(new URL("file://" + u.pathname.replace("/src/assets/js/og/", "/lib/og/")).href, ctx);
    }`));
}
