/* Lets node load the site's browser modules as the spike page does: /src/... from the repository, and og/ from lib/og
   (the build copies it to assets/js/og). */
const ROOT = new URL("../../../../", import.meta.url).href;
export async function resolve(spec, ctx, next) {
  if (spec.startsWith("/src/")) spec = ROOT + spec.slice(1);
  else if (ctx.parentURL && (spec.startsWith("./") || spec.startsWith("../"))) spec = new URL(spec, ctx.parentURL).href;
  if (spec.includes("/src/assets/js/og/")) spec = spec.replace("/src/assets/js/og/", "/lib/og/");
  return next(spec, ctx);
}
