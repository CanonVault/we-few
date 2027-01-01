// How often the French win against the computer's English, by play style: node tools/french-styles.js '[["label",{"E":3,"F":6}]]'
const h=require('fs').readFileSync(__dirname+'/../index.html','utf8');
const e=h.split('/*ENGINE*/')[1].split('/*END ENGINE*/')[0];
new Function('CFG','console',e.replace('const TOUGH=','let TOUGH=')+`
const N=200,foes=(S,u)=>live(S).filter(x=>x.side!==u.side),stops=(S,u)=>[...reach(S,u).values()].filter(o=>o.stop);
const toward=(S,u,R,t)=>{const d=field(S,u,t);return{o:R.sort((a,b)=>(d.get(K(a.x,a.y))??999)-(d.get(K(b.x,b.y))??999)||a.c-b.c)[0]}};
function best(S,u,R,T,f){let b=null;for(const o of R)for(const t of T)if(inR(u,dist(o,t))){const v=f(t,o);if(!b||v>b.v)b={v,o,t}}return b}
const dmg=(S,u)=>(t,o)=>{const A=forecast(S,u,t,o,o.n).a;return A.dmg*A.n*A.hit/100-o.n*.01};
const hasty=(S,u)=>{const R=stops(S,u),T=foes(S,u);return best(S,u,R,T,dmg(S,u))||toward(S,u,R,T)};
const king=(S,u)=>{const R=stops(S,u),T=foes(S,u),H=T.filter(t=>t.id==='henry');return best(S,u,R,H,dmg(S,u))||best(S,u,R,T,dmg(S,u))||toward(S,u,R,H)};
// wait on dry ground until turn 4, then come on together
const wait=(S,u)=>{if(S.turn>=4)return think(S,u);const R=stops(S,u),T=foes(S,u),near=best(S,u,R.filter(o=>o.y<=3),T,(t,o)=>value(S,u,t,o));if(near)return near;
  return{o:R.filter(o=>o.y<=3&&S.map[o.y][o.x]!=='m').sort((a,b)=>b.y-a.y||a.n-b.n)[0]||R.find(o=>!o.n)}};
const ST={'computer':think,'hasty, hit whatever is near':hasty,'everyone after Henry':king,'wait, then attack together':wait};
for(const[l,t]of CFG){console.log('--',l);TOUGH=t;for(const k in ST){let w=0,hk=0,dusk=0,T=0,le=0;
  for(let i=0;i<N;i++){const S=newGame('F');S.phase='play';while(!S.won){for(const u of order(S,S.side)){if(!u.hp||S.won)continue;const t=(u.side==='F'?ST[k]:think)(S,u);place(u,t.o);if(t.heal)t.heal.hp=Math.min(t.heal.mhp,t.heal.hp+10);else if(t.t)fight(S,u,t.t,t.o.n)}endSide(S)}
    if(S.won.s==='F'){w++;if(S.won.why[0]==='H')hk++}else if(S.won.why[0]==='D')dusk++;T+=S.turn;le+=lost(S,'E')}
  console.log(k.padEnd(30),'French win',Math.round(100*w/N)+'%','by felling Henry',Math.round(100*hk/N)+'%','ran out of turns',Math.round(100*dusk/N)+'%','turns',(T/N).toFixed(1),'English lost',(le/N).toFixed(1))}}
`)(JSON.parse(process.argv[2]||'[["now",{"E":3,"F":6}]]'),console);
