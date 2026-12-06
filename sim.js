// Reproducible balance simulations. Usage: node sim.js
require('./engine.js');require('./ai.js');require('./storage.js');
const play=(mk,seed,st,cur)=>{const r=Meta.rng(seed);let s=FL.init(st,{cur});const pol=mk(r);while(s.status=='play')s=FL.step(s,pol(s),false);return s.winner};
const rand=r=>s=>{const l=FL.legal(s);return l[r()*l.length|0]};
const ai=(o)=>r=>s=>AI.best(s,{...o,rng:r,noReply:true}).action;
const tally=(n,mk,st,cur)=>{const w=[0,0,0];for(let i=0;i<n;i++){const x=play(mk,1000+i,st,cur);w[x=='draw'?2:x]++}return w.map(v=>(100*v/n).toFixed(1)+'%').join(' / ')+` (n=${n}, Orange/Cyan/Draw)`};
const out=[];const L=x=>{out.push(x);console.log(x)};
L('Random vs random, Orange starts, cur E: '+tally(3000,rand,0,0));
L('Random vs random, Cyan starts (round 1), cur E: '+tally(3000,rand,1,0));
for(let c=0;c<4;c++)L('Random vs random, starting current '+FL.DN[c]+': '+tally(2000,rand,0,c));
L('Easy self-play (d1,30% top-3): '+tally(300,ai({depth:1,rand:.3,ms:1e4}),0,0));
L('Medium self-play (d3): '+tally(100,ai({depth:3,ms:1e4}),0,0));
L('Hard self-play (d5 capped, no time cap, n small): '+tally(+process.argv[2]||8,ai({depth:5,ms:1e5}),0,0));
require('fs').writeFileSync('balance-results.txt',out.join('\n')+'\n');
