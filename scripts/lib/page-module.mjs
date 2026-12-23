/* The page's own copy of a module, for a gate that asks it something.

   A full build puts ?v= on every import, and a plain address then loads a
   second copy, which knows nothing the page has been told. In a page whose
   context has been through this, __mod("/assets/js/x.js") is the address the
   page itself uses, in either build. */
export const pageModules = (ctx) => ctx.addInitScript(() => {
  window.__mod = (path) => { const s = [...document.scripts].find((x) => /\/assets\/js\/.*\?v=/.test(x.src)); return path + (s ? new URL(s.src).search : ""); };
});
