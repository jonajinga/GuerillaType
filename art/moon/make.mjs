/* Paints the pictures of the Moon's walks (src/assets/js/games/moon-walk.js),
   one for each line of the six stories and the small Moon of each, from the
   ground's measured heights (moon.mjs):

     MOON_DATA=<folder> node art/moon/make.mjs            what is not there yet
     MOON_DATA=<folder> node art/moon/make.mjs seas 3     these again
     MOON_DATA=<folder> node art/moon/make.mjs all        every one again

   The folder holds ldem_16_uint.tif and ldem_64_uint.tif, from the CGI Moon
   Kit (science.nasa.gov/svs/cgi-moon-kit/), which are not kept here: 530 MB.
   A picture is about four seconds' to a minute's work. When any is changed,
   V in moon-walk.js goes up by one, since a browser keeps what it has. */
import { existsSync, mkdirSync } from "node:fs";
import sharp from "sharp";
import { view } from "./moon.mjs";
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const { pictureOf, thumbOf } = await import("../../src/assets/js/games/moon-walk.js"), SRC = new URL("../../src", import.meta.url).pathname, [only, nth] = process.argv.slice(2), again = !!only;
mkdirSync(`${SRC}/assets/img/moon`, { recursive: true });
const paint = async (file, size, v, thumb) => {
  if (existsSync(SRC + file) && !again) return; const [lat, lon, wide, from, high] = v, r = view({ lat, lon, wide, size, from, high, up: wide >= 170 ? 2.4 : wide > 50 ? 1.8 : 1, cast: wide < 50 }), pic = () => sharp(r.data, { raw: { width: size, height: size, channels: 3 } });
  await pic().avif({ quality: 46, effort: 5 }).toFile(SRC + file); if (thumb) await pic().resize(160, 160).webp({ quality: 78 }).toFile(SRC + thumb); console.log(file);
};
for (const id of ["seas", "craters", "heights", "landings", "poles", "farside"]) {
  if (only && only !== "all" && only !== id) continue; const { walk } = await import(`../../src/assets/js/games/worlds/${id}.js`);
  if (!nth) for (const [i, [lat, lon]] of walk.homes.entries()) await paint(pictureOf(id, `home${i || ""}`), 760, [lat, lon, 180, 290, 60], i ? "" : thumbOf(id));
  for (const [i, v] of walk.stills.entries()) if (!nth || Number(nth) === i + 1) await paint(pictureOf(id, i + 1), 1200, v);
}
