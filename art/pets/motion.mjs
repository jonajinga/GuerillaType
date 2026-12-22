/* The pets' motion: short CSS loops on the classes the drawings carry,
   read by the board (build.mjs) and written into the site's stylesheet by
   scripts/pets-art.mjs. With less motion asked for, the drawing as drawn
   is the still. */

/* ---- motion: short CSS loops on the classes the drawings carry ------ */
export const PET_MOTION = [
  ".wag{animation:p-wag .45s ease-in-out infinite alternate}@keyframes p-wag{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}",
  ".wag-slow{animation:p-wag2 3s ease-in-out infinite alternate}@keyframes p-wag2{from{transform:rotate(-2deg)}to{transform:rotate(3deg)}}",
  ".breathe{animation:p-br 3.2s ease-in-out infinite}@keyframes p-br{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.035)}}",
  ".tilt{animation:p-tilt 7s ease-in-out infinite}@keyframes p-tilt{0%,60%,100%{transform:rotate(0)}70%,85%{transform:rotate(-7deg)}}",
  ".tilt-wide{animation:p-tw 8s ease-in-out infinite}@keyframes p-tw{0%,55%,100%{transform:rotate(0)}65%,80%{transform:rotate(-16deg)}}",
  ".blink,.blink-slow{animation:p-blink 5s infinite}.blink-slow{animation-duration:7.4s}@keyframes p-blink{0%,93%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}",
  ".flick{animation:p-flick 3.4s ease-in-out infinite}@keyframes p-flick{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(8deg)}90%{transform:rotate(-3deg)}}",
  ".swish{animation:p-swish 2.8s ease-in-out infinite alternate}@keyframes p-swish{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}",
  ".curl{animation:p-curl 3.6s ease-in-out infinite alternate}@keyframes p-curl{from{transform:rotate(-6deg)}to{transform:rotate(8deg)}}",
  ".bob{animation:p-bob 1.3s ease-in-out infinite}@keyframes p-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-.9px)}}",
  ".poke{animation:p-poke 6s ease-in-out infinite}@keyframes p-poke{0%,100%{transform:translateX(0)}40%,60%{transform:translateX(-2.4px)}}",
  ".zz{animation:p-zz 2.6s ease-in-out infinite}@keyframes p-zz{0%,100%{transform:translate(0,0)}50%{transform:translate(.8px,-1.4px)}}",
  ".spark{animation:p-spark 1.2s ease-in-out infinite}@keyframes p-spark{0%,100%{transform:scale(.8)}50%{transform:scale(1.15)}}",
  ".pop{animation:p-pop 1.6s ease-in-out infinite}@keyframes p-pop{0%,100%{transform:scale(.92)}50%{transform:scale(1.08)}}",
  ".swim{animation:p-swim 7s ease-in-out infinite}@keyframes p-swim{0%,100%{transform:translateX(0) scaleX(1)}46%{transform:translateX(12px) scaleX(1)}50%{transform:translateX(12px) scaleX(-1)}96%{transform:translateX(0) scaleX(-1)}}",
  ".swim2{animation:p-swim2 9s ease-in-out -3s infinite}@keyframes p-swim2{0%,100%{transform:translateX(0) scaleX(1)}46%{transform:translateX(-14px) scaleX(1)}50%{transform:translateX(-14px) scaleX(-1)}96%{transform:translateX(0) scaleX(-1)}}",
  ".bubbles{animation:p-bub 3s linear infinite}@keyframes p-bub{from{transform:translateY(2px)}to{transform:translateY(-3px)}}",
  ".swing{animation:p-swing 3s ease-in-out infinite alternate}@keyframes p-swing{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}",
  ".sway{animation:q-sway 2.4s ease-in-out infinite alternate}@keyframes q-sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}",
];
export const petMotionFor = (body) => PET_MOTION.filter((r) => [...r.matchAll(/\.([a-z][\w-]*)[{,]/g)].some((m) => body.includes(`class="${m[1]}"`))).join("");
/* The bat's two poses follow the theme: in a file, the viewer's; on the
   board, the panel's. */
export const BAT_FILE = ".bat-night{display:none}@media (prefers-color-scheme:dark){.bat-day{display:none}.bat-night{display:inline}}";
export const BAT_BOARD = ".ql .bat-night,.qd .bat-day{display:none}";

