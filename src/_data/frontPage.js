/* The Front page setting and all that goes with it (plans/home-page.md,
   sections 5 and 12, W7): the script in the head that says which front
   page a browser has, the mark that opens it, the setting itself, and the
   one line on the quiet test that names a person's next lesson or the
   book they left.

   This is the one switch. It is off: the front page stays the typing test
   for everybody, with no setting and nothing that links to /welcome/,
   until the owner says otherwise. GT_FRONT=1 builds the site with it on,
   to look at and to prove both states. Off, none of it is in the build:
   the templates leave their parts out, and eleventy.config.js takes
   assets/js/front/ out of the site.

   A build with it on says so in every page's head, <meta name="gt-front"
   content="on">, which gates read through scripts/lib/help-switch.mjs. */
export default { on: process.env.GT_FRONT === "1" };
