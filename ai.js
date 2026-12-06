(function(g){
const E=FL.E,man=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
function ev(s,me,d){if(s.status=='over')return s.winner==me?1e4+d:s.winner=='draw'?0:-1e4-d;
 const o=1-me,c=FL.control(s);let v=120*(c[me]-c[o]);if(c[me]>=2)v+=200;if(c[o]>=2)v-=200;
 for(const e of E){if(FL.occ(s,e[0],e[1])>=0)continue;
  const dm=Math.min(man(s.p[me*2],e),man(s.p[me*2+1],e)),dp=Math.min(man(s.p[o*2],e),man(s.p[o*2+1],e));v+=(dp-dm)*6}
 return v+(s.tok[me]-s.tok[o])*8}
const key=s=>s.p.join(';')+'|'+s.tok+'|'+s.cur+s.act+s.turn+s.round;
function sr(s,d,a,b,me,cx){if(s.status=='over'||d==0)return ev(s,me,d);
 if((++cx.n&1023)==0&&Date.now()>cx.dl)cx.stop=true;if(cx.stop)return 0;
 const a0=a,b0=b;let k;if(cx.tt){k=key(s)+'#'+d;const e=cx.tt.get(k);if(e){if(e.f==0||(e.f==1&&e.v>=b)||(e.f==2&&e.v<=a)){cx.h++;return e.v}}}
 const mx=s.act==me,kids=FL.legal(s).map(x=>{const c=FL.step(s,x,false);return{c,k:ev(c,me,d)}});
 kids.sort((x,y)=>mx?y.k-x.k:x.k-y.k);let best=mx?-Infinity:Infinity;
 for(const k of kids){const v=sr(k.c,d-1,a,b,me,cx);
  if(mx){if(v>best)best=v;if(best>a)a=best}else{if(v<best)best=v;if(best<b)b=best}
  if(a>=b)break}
 if(cx.tt&&!cx.stop)cx.tt.set(k,{v:best,f:best<=a0?2:best>=b0?1:0});
 return best}
function best(s,o){const me=s.act,cx={n:0,h:0,tt:o.noTT?null:new Map(),dl:Date.now()+(o.ms||800),stop:false},R=o.rng||Math.random;let res=null;
 for(let d=1;d<=o.depth;d++){const r=[];
  for(const x of FL.legal(s)){const v=sr(FL.step(s,x,false),d-1,-Infinity,Infinity,me,cx);if(cx.stop)break;r.push({a:x,score:v})}
  if(cx.stop)break;r.sort((x,y)=>y.score-x.score);res={ranked:r,depth:d};if(Math.abs(r[0].score)>=1e4)break}
 const r=res.ranked;let pool=r.filter(x=>x.score==r[0].score);
 if(o.det)pool=[r[0]];
 let pick=pool[R()*pool.length|0];
 if(o.rand&&R()<o.rand)pick=r[R()*Math.min(3,r.length)|0];
 const out={action:pick.a,score:pick.score,depth:res.depth,nodes:cx.n,hits:cx.h,ranked:r,mover:me,reply:null};
 const c=FL.step(s,pick.a,false);
 if(!o.noReply&&c.status=='play'&&res.depth>1)out.reply=best(c,{depth:res.depth-1,ms:200,det:true,noReply:true}).action;
 return out}
g.AI={best,ev,LEVELS:{beginner:{depth:1,rand:.75,ms:100},easy:{depth:1,rand:.3,ms:200},medium:{depth:3,ms:500},hard:{depth:7,ms:900}}};
})(typeof window!=='undefined'?window:globalThis);
