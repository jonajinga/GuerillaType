const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const bgs={light:"#FFFFFF",lightInset:"#EBEBE9",dark:"#111111",darkInset:"#242424",inkDark:"#EDEDED",black:"#000000"};
for(const g of process.argv.slice(2)){console.log(g,Object.entries(bgs).map(([k,v])=>k+":"+cr(g,v).toFixed(2)).join(" "))}
