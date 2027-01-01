// Every computer plan against every other: node tools/plans.js [battles per pair] [override JS]
const h=require('fs').readFileSync(__dirname+'/../index.html','utf8');
const e=h.split('/*ENGINE*/')[1].split('/*END ENGINE*/')[0];
new Function('N','console',e+(process.argv[3]||'')+`
const E=['hold','guard','sally'],F=['rush','woods','mass'];console.log('French win % (by felling Henry %, turns)');console.log(''.padEnd(9)+E.map(x=>x.padEnd(18)).join(''));
for(const f of F){console.log(f.padEnd(9)+E.map(en=>{let w=0,hk=0,T=0;for(let i=0;i<N;i++){const S=newGame('E');S.plan={E:en,F:f};S.phase='play';
  while(!S.won){for(const u of order(S,S.side)){if(!u.hp||S.won)continue;const t=think(S,u);place(u,t.o);if(t.heal)t.heal.hp=Math.min(t.heal.mhp,t.heal.hp+10);else if(t.t)fight(S,u,t.t,t.o.n)}endSide(S)}
  if(S.won.s==='F'){w++;if(S.won.why[0]==='H')hk++}T+=S.turn}return(Math.round(100*w/N)+' ('+Math.round(100*hk/N)+', '+(T/N).toFixed(1)+')').padEnd(18)}).join(''))}
`)(+process.argv[2]||200,console);
