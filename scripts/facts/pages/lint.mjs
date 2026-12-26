/* The check of a hundred facts, or of their mends, against the pages p00.txt to p19.txt beside the file it is given:
   length, voice, the word filter, numbers, words that go stale, and words copied. Run: node scripts/facts/pages/lint.mjs <folder>/facts.json */
import fs from "node:fs"; import crypto from "node:crypto";
const R=new URL("../../../",import.meta.url).pathname;
const {problems}=await import(R+"scripts/lib/voice-rules.mjs"); const {STALE}=await import(R+"scripts/lib/stale-words.mjs");
const {blockedIn}=await import(R+"src/assets/js/engine/wordfilter.js");
const {numberSpans,numberFound,numbers}=await import(R+"scripts/lib/long-facts-rules.mjs");
const {typesetProse,typedOk}=await import(R+"scripts/lib/typeset.mjs"); const {plainKey,baseLetter}=await import(R+"src/assets/js/engine/plain-keys.js");
const DIR=(process.argv[2].match(/^(.*)\//)||[0,"."])[1]+"/"; const sent=(t)=>t.replace(/\b(?:[A-Z]\.){1,3}|\b(?:Mr|Mrs|Dr|St|Mt|vs)\./g,"x").split(/(?<=[.!?])["”’)]*\s+(?=[A-Z"“])/).length;
let bad=0; const list=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
/* Six words in a row that the page also has. A run of which half or more is names and numbers is let stand. */
const raw=(s)=>s.normalize("NFC").match(/[\p{L}\p{N}]+/gu)||[];
const copied=(a,b)=>{const A=raw(a),low=raw(b.toLowerCase()),s=new Set(low.map((_,i)=>low.slice(i,i+6).join(" "))),out=[];
 for(let i=0;i+6<=A.length;i++){const r=A.slice(i,i+6);if(s.has(r.join(" ").toLowerCase())&&r.filter(w=>/^[\p{Lu}\p{N}]/u.test(w)).length<3)out.push(r.join(" "));}return out;};
for(const f of list){ if(!f.text)continue; const t=f.text,o=[],d=1;
 const n=(t.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu)||[]).length; if(t.length<200||t.length>550)o.push(`${t.length} characters`); if(n<40||n>100)o.push(`${n} words`);
 const s=sent(t); if(s<2||s>4)o.push(`${s} sentences`); if(!/[.!?]["”’)]*$/.test(t))o.push("no final stop");
 const p=problems(t); if(p.length)o.push("voice: "+p.join("; ")); const b=blockedIn(t); if(b.length)o.push("filter: "+b); 
 const ts=typesetProse(t); if(!typedOk(ts)||[...ts].some(c=>!/^[\x20-\x7E]$/.test(baseLetter(plainKey(c)))))o.push("a character no key types");
 if(STALE.test(t)&&!(Number.isInteger(f.year)&&t.includes(String(f.year))))o.push("stale word: "+t.match(STALE)[0]);
 const page=fs.readFileSync(DIR+"p"+String(f.page).padStart(2,"0")+".txt","utf8"),have=numbers(page,{keepOne:true}); const miss=numberSpans(t).filter(x=>!numberFound(x,have)).map(x=>x.text); if(miss.length)o.push("numbers not on the page: "+miss);
 for(const r of copied(t,page))o.push(`six words in a row from the page: ${r}`);
  if(o.length){bad++;console.log(f.id,"|",o.join(" | "));}}
console.log(bad?`${bad} to mend`:"clean");
