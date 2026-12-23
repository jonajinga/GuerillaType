/* The private page of the boards. It is written beside the pictures, which
   are not kept in the repository: shoot.mjs and places.mjs take them again.

     node notes/boards/plain-to-seen/page.mjs <folder>/index.html <pictures> [<more pictures>] */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { html as places } from "./page-places.mjs";
const HERE = dirname(fileURLToPath(import.meta.url)), out = process.argv[2];
const sizesAt = process.argv.slice(3).map((d) => join(d, "sizes.json")).find((f) => existsSync(f));
const pieces = sizesAt ? places(JSON.parse(readFileSync(sizesAt, "utf8"))) : "";
const css = readFileSync(join(HERE, "pieces.css"), "utf8");
/* The pictures, packed as data in one script for each folder of them. */
const packs = process.argv.slice(3).map((dir, n) => {
  const name = `pictures-${n + 1}.js`, all = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith(".jpg")).map((f) => [f.slice(0, -4), `data:image/jpeg;base64,${readFileSync(join(dir, f)).toString("base64")}`]));
  writeFileSync(join(dirname(out), name), `window.PICS=Object.assign(window.PICS||{},${JSON.stringify(all)});`);
  return name;
});
const pick = (id, name, opts) => `<fieldset id="${id}"><legend>${name}</legend>${opts.map(([v, t], i) => `<label><input type="radio" name="${id}" id="${id}-${v}" value="${v}"${i ? "" : " checked"}><span>${t}</span></label>`).join("")}</fieldset>`;
writeFileSync(out, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Plain to seen</title>
<meta name="claude:search" content="Design boards for the Coach page and others where plain rows of label and figure bring good content down. Before and after pictures on a phone and a computer, in light and dark, with two directions, a family of small drawings, and decisions to make.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#111);--ink:light-dark(#111,#eee);--soft:light-dark(#444,#bbb);--tint:light-dark(#f1f1ef,#1d1d1d);--line:light-dark(#777,#888)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:20px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}
main{max-width:1240px;margin:auto;padding:32px max(16px,4vw) 80px}
h1{margin:0 0 12px;font-size:clamp(32px,5vw,50px);line-height:1.05;letter-spacing:-.03em}
h2{margin:72px 0 10px;font-size:30px;line-height:1.15;letter-spacing:-.02em}
h3{margin:36px 0 8px;font-size:20px;line-height:1.25}
p,li{max-width:68ch}p{margin:0 0 14px}
nav{display:flex;flex-wrap:wrap;gap:4px 22px;margin:18px 0 26px}
nav a{display:inline-flex;align-items:center;min-height:44px;color:inherit;font-weight:600}
form{display:flex;flex-wrap:wrap;gap:12px 24px;margin:0 0 20px;padding:16px;border-radius:14px;background:var(--tint)}
fieldset{display:flex;flex-wrap:wrap;margin:0;padding:0;border:0}
legend{padding:0;margin-bottom:4px;font-size:14px;color:var(--soft)}
label{position:relative;display:flex}
label input{position:absolute;inset:0;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}
label span{display:flex;align-items:center;min-height:44px;padding:0 14px;border-radius:9px;font-size:15px}
label input:checked+span{background:var(--ink);color:var(--bg);font-weight:600}
label input:focus-visible+span{outline:3px solid var(--line);outline-offset:2px}
.trio{display:grid;gap:22px;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start}
.trio.wide{grid-template-columns:minmax(0,1fr)}
.pair{display:grid;gap:22px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
@media(max-width:700px){.trio{grid-template-columns:minmax(0,1fr)}}
figure{margin:0}figcaption{margin:0 0 8px;font-weight:600}
figcaption span{display:block;font-weight:400;font-size:14px;color:var(--soft)}
img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:12px}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px}
th,td{padding:10px 12px 10px 0;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
@media(max-width:600px){table{font-size:13px}}
${css}
.ps,.ps *{--fg-0:var(--ink);--fg-1:var(--ink);--fg-2:var(--soft);--bg-0:var(--bg);--bg-3:light-dark(#dededb,#383838);--rule:var(--line);--font-mono:ui-monospace,monospace;--fs-150:13px;--fs-200:15px;--fs-300:16px;--fs-500:20px}
.visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.fam{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))}
.fam article{display:grid;gap:12px;align-content:start;padding:20px;border-radius:16px;background:var(--tint)}.fam h3,.fam p{margin:0}
.ps{display:grid;align-content:center;min-height:96px}.s{font-size:14px;color:var(--soft)}
.demo{display:flex;flex-wrap:wrap;gap:8px}.demo>*{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:9px;font-weight:600;background:light-dark(#dededb,#383838)}.demo b{background:var(--ink);color:var(--bg)}
.form{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:4px;padding:8px;border-radius:12px;background:var(--tint)}.form i{width:16px}
.place{margin-top:44px}.place h3{margin-bottom:4px;font-size:22px}.place .pair.phone{grid-template-columns:repeat(2,minmax(0,390px))}
ul{padding-left:20px}ul li{margin-bottom:8px}
ol.ask{padding-left:22px}ol.ask li{margin-bottom:12px}
</style></head><body><main>
<h1>Figures you see, not read</h1>
<p>Recommended: <b>direction A, the week first.</b> The page has one black button, Start today&rsquo;s practice. Each finding is a drawing you take in without opening it, and its own practice is a quiet button inside. With three findings open, the words fall from 181 to 121, and the black buttons from four to one.</p>
<p>These are drawings. Nothing is built. The history in them is made up, but every figure was worked out by the coach&rsquo;s own code.</p>
<nav><a href="#coach">Coach</a><a href="#kinds">Every finding</a>${pieces ? '<a href="#family">The family</a><a href="#places">Ten places</a><a href="#leave">Left alone</a>' : ""}<a href="#ask">To decide</a></nav>
<section id="coach">
<form onsubmit="return false">${pick("state", "The person", [["owner", "As in your picture"], ["new", "New, 4 runs"], ["none", "No findings"], ["long", "Long history"], ["done", "Practice done"]])}${pick("open", "Findings", [["-open", "Open"], ["", "Closed"]]).replace('id="open-"', 'id="open-closed"').replace('id="open--open"', 'id="open-yes"')}${pick("size", "Screen", [["390", "Phone"], ["1440", "Computer"]])}${pick("theme", "Theme", [["light", "Light"], ["dark", "Dark"]])}</form>
<div class="trio" id="trio"></div>
<h2>Why A and not B</h2>
<table><thead><tr><th></th><th class="n">Today</th><th class="n">A</th><th class="n">B</th></tr></thead><tbody>
<tr><td>Words, three findings open</td><td class="n">181</td><td class="n">121</td><td class="n">115</td></tr>
<tr><td>Words, closed</td><td class="n">107</td><td class="n">100</td><td class="n">105</td></tr>
<tr><td>Controls, open</td><td class="n">18</td><td class="n">17</td><td class="n">15</td></tr>
<tr><td>Black buttons, open</td><td class="n">4</td><td class="n">1</td><td class="n">1</td></tr>
<tr><td>Height on a phone, open</td><td class="n">1,486 px</td><td class="n">1,750 px</td><td class="n">1,821 px</td></tr>
<tr><td>Height on a phone, closed</td><td class="n">896 px</td><td class="n">1,271 px</td><td class="n">1,470 px</td></tr></tbody></table>
<p style="margin-top:16px"><b>A</b> gives everyone the same first press, and the plan behind it already answers the strongest finding that can be drilled. On a computer the plan stays beside the findings. <b>B</b> makes one finding large and strong, but its button competes with the plan, and the plan falls below the first screen.</p>
<p><b>What A costs:</b> it is taller, because a drawing takes the room a sentence did. On a phone the closed page grows by 375 px. That needs your word, since a page&rsquo;s height has a ceiling.</p>
</section>
<section id="kinds"><h2>All 21 things the coach can find</h2>
<p>Seven shapes cover them. Each keeps the coach&rsquo;s sentence for a screen reader, and none rests on color: a gap is hatched, a key pressed by mistake has a dashed edge, and every bar has its figure.</p>
<div class="pair"><img data-pic="kinds-1440-light" alt="The 21 findings of the coach, each with its drawing, in the light theme"><img data-pic="kinds-1440-dark" alt="The same 21 findings in the dark theme"></div></section>
${pieces || `<section id="ask"><h2>To decide about Coach</h2><ol class="ask">
<li><b>Direction A or B?</b> Recommended: A.</li>
<li><b>May Coach grow taller on a phone, as it loses words and black buttons?</b> Recommended: yes, once, to what A measures.</li>
<li><b>With no findings, should the week&rsquo;s plan still show?</b> Today the page is empty then. Recommended: yes.</li></ol><p>The other pages of the site follow on this same page.</p></section>`}
</main>${packs.map((f) => `<script src="${f}"></script>`).join("")}<script>{
for(const i of document.querySelectorAll("img[data-pic]"))i.src=PICS[i.dataset.pic]||"";
const t=document.getElementById("trio"),v=n=>document.querySelector("[name="+n+"]:checked").value;
const names={before:["Today",""],a:["Direction A","The week first. Recommended."],b:["Direction B","The strongest finding first."]};
const draw=()=>{const s=v("state"),z=v("size"),h=v("theme"),o=s==="owner"?v("open"):"";document.getElementById("open").hidden=s!=="owner";
t.className="trio"+(z==="1440"?" wide":"");
t.innerHTML=Object.entries(names).map(([k,[n,d]])=>'<figure><figcaption>'+n+'<span>'+(d||"The page as it is.")+'</span></figcaption><img alt="Coach, '+n+', on a '+(z==="390"?"phone":"computer")+', '+h+' theme" src="'+(PICS[s+"-"+k+o+"-"+z+"-"+h]||"")+'"></figure>').join("")};
document.querySelector("form").addEventListener("change",draw);draw();
const places=()=>{const z=document.querySelector('[name=psize]:checked');if(!z)return;const h=document.querySelector('[name=ptheme]:checked').value;for(const p of document.querySelectorAll('.place .pair'))p.classList.toggle('phone',z.value==='390');for(const i of document.querySelectorAll('[data-place]'))i.src=PICS[i.dataset.place+'-'+z.value+'-'+h]||''};
document.addEventListener('change',places);places()}</script></body></html>`);
