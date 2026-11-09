const m = require("fs").readFileSync(__dirname + "/avatars.cjs", "utf8");
eval(m.slice(0, m.indexOf("(async () => {")) + `
const st = (d, w, c) => '<path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
const eyeBase = eraseEye;                                   // dark eye area
const eyeOpen = (dx = 0) => eyeBase + '<circle cx="515" cy="463" r="15" fill="' + PAPER + '"/><circle cx="' + (519 + dx) + '" cy="464" r="7.5" fill="' + INK + '"/>';
const eyeShut = (up) => eyeBase + st(up ? "M480,472 C498,452 532,452 552,470" : "M480,460 C498,478 532,478 552,460", 12, PAPER);
const eyeHalf = eyeBase + '<path d="M482,462 C500,476 530,476 550,462 Z" fill="' + PAPER + '"/>' + st("M478,461 L554,461", 7, PAPER);
const eyeNarrow = eyeBase + st("M484,466 L548,462", 9, PAPER);
const NEW = {
  laughing: eyeShut(true) + eraseMouth + '<path d="M352,606 C420,622 540,622 590,604 C578,690 520,722 470,720 C410,716 362,676 352,606 Z" fill="' + INK + '"/><path d="M372,618 C430,632 530,632 578,616 L574,630 C526,644 430,644 376,630 Z" fill="' + PAPER + '"/>',
  sleepy: eyeHalf + eraseMouth + '<ellipse cx="500" cy="650" rx="20" ry="26" fill="' + INK + '"/>',
  focused: eyeNarrow + eraseMouth + st("M440,646 C480,640 530,636 568,628", 18, INK),
  skeptical: eyeOpen(4) + eraseMouth + st("M380,652 C440,646 510,636 572,618", 18, INK),
  proud: eyeShut(false) + eraseMouth + st("M360,612 C410,668 530,672 584,610", 20, INK),
  shocked: eyeOpen(0) + eraseMouth + '<ellipse cx="482" cy="650" rx="44" ry="56" fill="' + INK + '"/>',
  whistling: eyeOpen(7) + eraseMouth + '<circle cx="540" cy="640" r="20" fill="' + INK + '"/><circle cx="540" cy="640" r="8" fill="' + PAPER + '"/>',
  "tongue out": eyeShut(true) + eraseMouth + st("M372,620 C430,654 520,656 578,618", 18, INK) + '<path d="M450,644 C452,690 512,694 516,646 Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="10" stroke-linejoin="round"/>' + st("M483,652 L483,672", 7, INK),
  worried: eyeOpen(0) + eraseMouth + st("M372,654 C396,634 420,634 444,652 C468,670 492,670 516,652 C540,634 556,636 574,648", 16, INK),
  tired: eyeHalf + eraseMouth + st("M382,668 C430,632 520,630 570,664", 18, INK),
};
(async () => {
  const grey = await baseMask();
  const items = [], small = [];
  for (const [name, inner] of Object.entries(NEW)) {
    EXPR[name] = inner;
    const L = labels(await withExpression(grey, name), { chinFill: true });
    items.push({ img: await render(L, HEAD, 260, ["#f3ead8", "#1f2f4f"]), caption: name });
    small.push(await render(L, HEAD, 40, ["#f3ead8", "#1f2f4f"]));
  }
  await sheet(D + "/v3-expressions.png", 2, 5, 260, items);
  await sharp({ create: { width: 10 * 50 + 10, height: 56, channels: 4, background: "#ffffff" } })
    .composite(small.map((s, i) => ({ input: s, left: 10 + i * 50, top: 8 }))).png().toFile(D + "/v3-small.png");
  console.log("ok");
})();`);
