const m = require("fs").readFileSync(__dirname + "/avatars.cjs", "utf8");
eval(m.slice(0, m.indexOf("(async () => {")) + `
const st = (d, w, c) => '<path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
const eyeErase = '<ellipse cx="512" cy="459" rx="27" ry="18" fill="' + INK + '"/>';   // covers only the original eye
const eyeShut = (up) => eyeErase + st(up ? "M492,466 C502,451 524,451 534,464" : "M492,456 C502,469 524,469 534,456", 9, PAPER);
const lid = (h) => '<rect x="484" y="438" width="58" height="' + h + '" fill="' + INK + '"/>';   // a heavy lid over the original eye
const NEW = {
  laughing: eyeShut(true) + eraseMouth + '<path d="M352,606 C420,622 540,622 590,604 C578,690 520,722 470,720 C410,716 362,676 352,606 Z" fill="' + INK + '"/><path d="M372,618 C430,632 530,632 578,616 L574,630 C526,644 430,644 376,630 Z" fill="' + PAPER + '"/>',
  sleepy: lid(14) + eraseMouth + '<ellipse cx="490" cy="648" rx="30" ry="36" fill="' + INK + '"/>',
  focused: lid(19) + eraseMouth + st("M440,646 C480,640 530,636 568,628", 18, INK),
  skeptical: eraseMouth + st("M380,652 C440,646 510,636 572,618", 18, INK),
  proud: eyeShut(false) + eraseMouth + st("M360,612 C410,668 530,672 584,610", 20, INK),
  shocked: eraseMouth + '<ellipse cx="482" cy="650" rx="46" ry="58" fill="' + INK + '"/>',
  whistling: lid(9) + eraseMouth + '<circle cx="536" cy="640" r="30" fill="' + INK + '"/><circle cx="536" cy="640" r="13" fill="' + PAPER + '"/>',
  "tongue out": eyeShut(true) + eraseMouth + '<path d="M370,616 C430,640 530,642 584,612 C572,676 420,684 370,616 Z" fill="' + INK + '"/><path d="M478,650 C470,716 560,724 562,648 C540,664 500,664 478,650 Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="9" stroke-linejoin="round"/>',
  worried: eraseMouth + st("M372,654 C396,634 420,634 444,652 C468,670 492,670 516,652 C540,634 556,636 574,648", 16, INK),
  tired: lid(15) + eraseMouth + st("M382,668 C430,632 520,630 570,664", 18, INK),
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
  const big = [];
  for (const name of ["tongue out", "sleepy", "focused", "tired"]) {
    const L = labels(await withExpression(grey, name), { chinFill: true });
    big.push(await render(L, HEAD, 440, ["#f3ead8", "#1f2f4f"]));
  }
  await sharp({ create: { width: 4 * 450 + 10, height: 460, channels: 4, background: "#ffffff" } })
    .composite(big.map((b, i) => ({ input: b, left: 10 + i * 450, top: 10 }))).png().toFile(D + "/v3-closeup.png");
  console.log("ok");
})();`);
