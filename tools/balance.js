const h=require('fs').readFileSync(__dirname+'/../index.html','utf8');
const e=h.split('/*ENGINE*/')[1].split('/*END ENGINE*/')[0];
new Function(e+`
let r={},N=400,T=0,le=0,lf=0,dead={};for(let i=0;i<N;i++){const S=simulate();const k=S.won.s+' '+S.won.why.slice(0,28);r[k]=(r[k]||0)+1;T+=S.turn;le+=lost(S,'E');lf+=lost(S,'F');S.dead.forEach(d=>dead[d.id]=(dead[d.id]||0)+1)}
console.log(r,'turns',T/N,'lostE',le/N,'lostF',lf/N);console.log(dead)`)();
