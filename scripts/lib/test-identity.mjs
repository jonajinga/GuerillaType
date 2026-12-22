/* The made-up identity the gates build the site with.

   A plain build of this repository reports to no one and claims to be
   no one (src/_data/site.js): no analytics id, no owner handle, no
   account service. The gates check pages that need all three, so
   release-check builds with these values and hands the same ones to the
   gates that read them. Nothing here belongs to a real site, person or
   service: the id is not a real Umami website, the handle is made up in
   the style of a generated one, and the origins are the ones a gate can
   answer for itself.

   TEST_API_ORIGIN_OFF is the origin the build without accounts gets, so
   the contact form and the reviews page have a service to name (the gates
   answer its requests themselves). The build with accounts names the
   local Worker, on the port release-check starts it on. */
export const TEST_UMAMI_ID = "00000000-0000-4000-8000-000000000000";
export const TEST_OWNER_HANDLE = "AmberHeron101";
export const TEST_API_ORIGIN_OFF = "https://api.guerillatype.com";
export const testApiOriginOn = (port) => `http://localhost:${port}`;

/* The three, as the build's environment variables. */
export const testBuildEnv = (apiOrigin) => ({ GT_UMAMI_ID: TEST_UMAMI_ID, GT_OWNER_HANDLE: TEST_OWNER_HANDLE, GT_API_ORIGIN: apiOrigin });
