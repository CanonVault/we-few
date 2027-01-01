const h=require('fs').readFileSync(__dirname+'/../index.html','utf8');
let e=h.split('/*ENGINE*/')[1].split('/*END ENGINE*/')[0].replace("hold=u.side==='E'","hold=u.side==='E'&&!ADV");
new Function('CFG','console',`let ADV=false;`+e.replace('const MAP0=','let MAP0=').replace('const TOUGH=','let TOUGH=')+`
const N=300,foeOf=(S,u)=>live(S).filter(x=>x.side!==u.side);
function greedy(S,u,adv){const R=[...reach(S,u).values()].filter(o=>o.stop);if(u.cls==='heal')return think(S,u);let b=null;
  for(const o of R)for(const t of foeOf(S,u))if(inR(u,dist(o,t))){const A=forecast(S,u,t,o,o.n).a,v=A.dmg*A.n*A.hit/100-o.n*.01;if(!b||v>b.v)b={v,o,t}}
  if(b)return b;if(!adv)return{o:R.find(o=>!o.n)};const d=field(S,u,foeOf(S,u));return{o:R.sort((a,b)=>(d.get(K(a.x,a.y))??999)-(d.get(K(b.x,b.y))??999))[0]}}
function back(S,u){if(u.id!=='henry')return think(S,u);const R=[...reach(S,u).values()].filter(o=>o.stop),f=foeOf(S,u),risk=o=>f.filter(x=>dist(x,o)<=(x.cls==='horse'?6:x.r[1]>1?5:4)).length*2+f.filter(x=>dist(x,o)===1).length*3-o.y*.4;
  const t=f.map(x=>({x,o:R.filter(o=>dist(o,x)===1).sort((a,b)=>risk(a)-risk(b))[0]})).filter(z=>z.o&&z.x.hp<=forecast(S,u,z.x,z.o).a.dmg).sort((a,b)=>risk(a.o)-risk(b.o))[0];
  if(t&&risk(t.o)<4)return{o:t.o,t:t.x};return{o:R.sort((a,b)=>risk(a)-risk(b)||a.n-b.n)[0]}}
const ST={computer:think,'careful, Henry kept back':back,'hold line, hit whatever is near':(S,u)=>greedy(S,u,false),'march out and attack':(S,u)=>greedy(S,u,true)};
const swap=S=>{const a=S.units.find(u=>u.id==='henry'),b=S.units.find(u=>u.id==='glos');[a.x,a.y,b.x,b.y]=[b.x,b.y,a.x,a.y]};
function run(name,f){let w=0,hk=0,T=0,first=0,bog=0,tot=0;for(let i=0;i<N;i++){const S=newGame('E');S.phase='play';if(f===back)swap(S);let hit=0;
  while(!S.won){for(const u of order(S,S.side)){if(!u.hp||S.won)continue;const t=(u.side==='E'?f:think)(S,u);place(u,t.o);if(u.side==='F'&&u.cls==='foot'&&S.turn<=4){tot++;if(bogged(S,u,u))bog++}
     if(t.heal)t.heal.hp=Math.min(t.heal.mhp,t.heal.hp+10);else if(t.t){if(u.side==='F'&&!hit)hit=S.turn;fight(S,u,t.t,t.o.n)}}endSide(S)}
  if(S.won.s==='E')w++;else if(S.won.why[0]==='H')hk++;T+=S.turn;first+=hit}
  console.log(name.padEnd(34),'E win',Math.round(100*w/N)+'%','lost by Henry',Math.round(100*hk/N)+'%','turns',(T/N).toFixed(1),'first French blow turn',(first/N).toFixed(1),'foot in mud',Math.round(100*bog/tot)+'%')}
const M0=MAP0,T0=TOUGH;
const WIDE=["............","w..........w","w..........w","w..mmmmmm..w","wwmmmmmmmmww","wwmmmmmmmmww","wwwmmmmmmwww","wwwmmmmmmwww","wwss.mm.ssww","ww........ww","w..........w","w..........w","....cccc...."];
for(const[l,m,t]of CFG.map(c=>[c[0],c[1]?WIDE:M0,c[2]])){console.log('--',l);MAP0=m;TOUGH=t;for(const k in ST)run(k,ST[k])}
`)(JSON.parse(process.argv[2]||'[["now",0,{"E":3,"F":6}]]'),console);
