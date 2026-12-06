(function(g){
if(typeof require!=='undefined'&&typeof FL==='undefined'){require('./engine.js');require('./ai.js');require('./storage.js');require('./tutorial.js')}
const R=[];const t=(n,f)=>{try{const v=f();R.push([n,v!==false,''])}catch(e){R.push([n,false,e.message])}};
const eq=(a,b)=>JSON.stringify(a)==JSON.stringify(b);
function run(){R.length=0;const s0=FL.init();
t('initial positions',()=>eq(s0.p,[[0,0],[4,0],[0,4],[4,4]])&&eq(s0.tok,[2,2])&&s0.cur==0);
t('180° symmetry',()=>s0.p.slice(0,2).every((q,i)=>eq([4-q[0],4-q[1]],s0.p[3-i])));
t('diagonal & occupied rejected',()=>{let e=0;try{FL.apply(s0,{piece:0,to:[1,1],steer:0})}catch(x){e++}
 const s={...s0,p:[[0,0],[1,0],[4,4],[4,3]]};try{FL.apply(s,{piece:0,to:[1,0],steer:0})}catch(x){e++}return e==2});
t('boundary: pulse blocked at wall',()=>eq(FL.pulse([[4,0],[0,4],[2,2],[2,3]],0)[0],[4,0]));
t('simultaneous: piece cannot enter cell vacated this pulse',()=>{const q=FL.pulse([[0,0],[1,0],[0,4],[4,4]],0);return eq(q[0],[0,0])&&eq(q[1],[2,0])});
t('pulse never overlaps',()=>{const q=FL.pulse([[0,0],[1,0],[2,0],[3,0]],0);return eq(q,[[0,0],[1,0],[2,0],[4,0]])});
t('steer consumes token, only that pulse',()=>{const n=FL.apply(s0,{piece:0,to:[0,1],steer:1});return n.tok[0]==1&&n.cur==0&&n.act==1});
t('max 2 tokens then none offered',()=>{const s={...s0,tok:[0,2]};return FL.legal(s).every(a=>a.steer==0)});
t('rotation E→S→W→N→E',()=>{let s=s0,seq=[];for(let i=0;i<4;i++){seq.push(s.cur);for(let j=0;j<2;j++)s=FL.apply(s,FL.legal(s).find(a=>!a.steer));if(s.status!='play')break}return seq.join()=='0,1,2,3'||s.status=='over'});
t('starter alternates',()=>{let s=s0;for(let j=0;j<2;j++)s=FL.apply(s,FL.legal(s)[0]);return s.round==2&&s.act==1&&s.starter==1});
t('no win mid-round',()=>FL.apply(s0,FL.legal(s0)[0]).status=='play');
t('win only after complete round',()=>{const s={...s0,p:[[2,2],[3,2],[0,4],[4,2]],cur:0,turn:1,act:1};
 const x=FL.apply(s,{piece:2,to:[0,3],steer:0});return x.status=='over'&&x.winner==0});
t('draw at round 12',()=>{let s={...s0,round:12,p:[[0,0],[4,0],[0,4],[4,4]],cur:0};for(let j=0;j<2;j++)s=FL.apply(s,FL.legal(s).find(a=>!a.steer&&a.piece!==undefined&&FL.step(s,a,false)));return s.status=='over'&&s.winner=='draw'});
t('random playouts keep invariants',()=>{for(let i=0;i<200;i++){let s=FL.init(),n=0;while(s.status=='play'&&n++<60){const l=FL.legal(s);s=FL.apply(s,l[Math.random()*l.length|0]);
 const k=new Set(s.p.map(String));if(k.size!=4||s.p.some(q=>!FL.inb(q[0],q[1])))return false}if(s.status=='play')return false}return true});
for(const lv of['easy','medium','hard'])t('AI '+lv+' legal & <1.5s',()=>{let s=FL.init(),w=0;for(let i=0;i<6&&s.status=='play';i++){const t0=Date.now(),r=AI.best(s,AI.LEVELS[lv]);w=Math.max(w,Date.now()-t0);
 if(!FL.legal(s).some(a=>JSON.stringify(a)==JSON.stringify(r.action)))return false;s=FL.apply(s,r.action)}return w<1500});
t('hint uses engine & is legal',()=>{const r=AI.best(s0,{depth:3,ms:300,det:true});return FL.legal(s0).some(a=>JSON.stringify(a)==JSON.stringify(r.action))&&r.ranked.length>1});

t('TT gives identical root scores to no-TT search',()=>{for(let k=1;k<=6;k++){const r=Meta.rng(k);let s=FL.init();for(let j=0;j<k+1&&s.status=='play';j++){const l=FL.legal(s);s=FL.step(s,l[r()*l.length|0],false)}if(s.status!='play')continue;
 const a=AI.best(s,{depth:3,ms:1e5,det:true,noReply:true}),b=AI.best(s,{depth:3,ms:1e5,det:true,noReply:true,noTT:true});
 const m=x=>x.ranked.map(e=>JSON.stringify(e.a)+e.score).sort().join();if(m(a)!=m(b))return false}return true});
t('TT is used (hits>0 at depth 4)',()=>AI.best(FL.init(),{depth:4,ms:1e5,det:true,noReply:true}).hits>0);
t('best-of-three: first to 2, alternation, 3-game cap',()=>{let s=Meta.seriesAdd(Meta.seriesNew(),0);if(s.over)return false;s=Meta.seriesAdd(s,0);if(!(s.over&&s.champ==0))return false;
 let d=Meta.seriesNew();[0,1,'draw'].forEach(w=>d=Meta.seriesAdd(d,w));return d.over&&d.champ=='draw'&&Meta.seriesStarter(0)==0&&Meta.seriesStarter(1)==1&&FL.init(1).act==1});
t('achievements unlock once',()=>{const st={ach:{}};const c={won:true,diff:'hard',streak:3,spent:false,behind:true};const u=Meta.unlock(st,Meta.check(c));
 return u.length==5&&Meta.unlock(st,Meta.check(c)).length==0&&Meta.check({...c,won:false}).length==0&&!Meta.check({...c,spent:true}).includes('notok')});
t('behind detection',()=>Meta.behind([{p:[[0,0],[4,0],[1,2],[2,2]]}])&&!Meta.behind([{p:[[1,2],[2,2],[1,2].map(x=>x),[4,4]].slice(0,3).concat([[4,4]]).map((q,i)=>i==2?[0,4]:q)}]));
t('daily challenge: deterministic, symmetric, fair, legal',()=>{const a=Meta.daily('2026-12-06'),b=Meta.daily('2026-12-06');if(JSON.stringify(a)!=JSON.stringify(b))return false;
 let diff=false;for(let d=1;d<=30;d++){const x=Meta.daily('2026-12-'+String(d).padStart(2,'0'));if(JSON.stringify(x)!=JSON.stringify(a))diff=true;
  const p=x.p;if(!(p[2][0]==4-p[1][0]&&p[2][1]==4-p[1][1]&&p[3][0]==4-p[0][0]&&p[3][1]==4-p[0][1]))return false;if(new Set(p.map(String)).size!=4||p.some(q=>FL.E.some(e=>e[0]==q[0]&&e[1]==q[1])))return false;
  if(!FL.legal(FL.init(0,x)).length)return false}return diff});
t('tutorial practice tasks solvable with real engine',()=>Tut.tasks.every(k=>{const s=k.s();return FL.legal(s).some(a=>{const n=FL.step(s,a,false);return k.done(n,a)})}));
t('statistics persist (localStorage)',()=>{const m={};g.localStorage={getItem:k=>m[k]||null,setItem:(k,v)=>m[k]=v};const s=Store.load();s.w=3;s.ach.first=1;Store.save(s);const r=Store.load();const ok=r.w==3&&r.ach.first==1;m[Store.k]='{bad';const d=Store.load();return ok&&d.w==0});
t('restart/rematch reproduce initial state',()=>JSON.stringify(FL.init())==JSON.stringify(FL.init(0,{})));
if(typeof require!=='undefined'){t('offline: no external URLs in code',()=>{const fs=require('fs'),d=__dirname;return['index.html','style.css','engine.js','ai.js','game.js','tutorial.js','storage.js'].every(f=>!/https?:\/\//.test(fs.readFileSync(d+'/'+f,'utf8')))});
 t('responsive (static check only)',()=>{const fs=require('fs'),d=__dirname;return/viewport/.test(fs.readFileSync(d+'/index.html','utf8'))&&/aspect-ratio:1/.test(fs.readFileSync(d+'/style.css','utf8'))&&/max-width:520px/.test(fs.readFileSync(d+'/style.css','utf8'))})}

t('simple mode: push legal, no pulse, no steering',()=>{const s=FL.init(0,{simple:1,p:[[1,2],[4,0],[2,2],[4,4]]});const l=FL.legal(s);const pu=l.find(a=>a.push===2);
 if(!pu||!l.every(a=>a.steer==0))return false;const n=FL.apply(s,pu);return JSON.stringify(n.p[2])=='[3,2]'&&JSON.stringify(n.p[0])=='[2,2]'});
t('simple mode: push blocked by wall/piece',()=>{const s=FL.init(0,{simple:1,p:[[3,2],[4,0],[4,2],[0,4]]});return!FL.legal(s).some(a=>a.push!==undefined)});
t('simple mode: invariants over random playouts',()=>{for(let i=0;i<200;i++){let s=FL.init(0,{simple:1}),n=0;while(s.status=='play'&&n++<60){const l=FL.legal(s);s=FL.apply(s,l[Math.random()*l.length|0]);if(new Set(s.p.map(String)).size!=4)return false}if(s.status=='play')return false}return true});
t('simple mode: AI legal',()=>{const s=FL.init(0,{simple:1});const r=AI.best(s,AI.LEVELS.medium);return FL.legal(s).some(a=>JSON.stringify(a)==JSON.stringify(r.action))});
return R}
function sim(n){const w=[0,0,0];for(let i=0;i<n;i++){let s=FL.init();while(s.status=='play'){const l=FL.legal(s);s=FL.step(s,l[Math.random()*l.length|0],false)}w[s.winner=='draw'?2:s.winner]++}return w}
g.FLTests={run,sim};
if(typeof require!=='undefined'&&require.main===module){const r=run();r.forEach(x=>console.log(x[1]?'PASS':'FAIL',x[0],x[2]));console.log('random sim Orange/Cyan/Draw (3000):',sim(3000).join('/'))}
})(typeof window!=='undefined'?window:globalThis);
