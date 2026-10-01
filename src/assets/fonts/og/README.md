
## EB Garamond (added 2026-10-01)

`eb-garamond-400.ttf`, `eb-garamond-600.ttf` and
`eb-garamond-500-italic.ttf` replace the three Lora faces after the site
adopted The Great Agnostic's type. They are the latin-subset WOFF files
Bunny Fonts serves for `family=eb-garamond:400,600,500i`
(`https://fonts.bunny.net/eb-garamond/files/eb-garamond-latin-<w>-<style>.woff`),
unpacked from WOFF 1.0 to a plain sfnt with a 40-line Python script
(zlib-inflate each table, rebuild the table directory) because satori
reads TrueType, not WOFF. OFL-1.1, Georg Duffner / Octavio Pardo.
