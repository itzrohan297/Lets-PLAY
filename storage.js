(function(g){
const Store={k:'fluxlock.v1',def:{w:0,l:0,d:0,streak:0,hist:[],sound:true,diff:'beginner',ach:{},daily:{}},
load(){try{return{...JSON.parse(JSON.stringify(this.def)),...JSON.parse(g.localStorage.getItem(this.k)||'{}')}}catch(e){return JSON.parse(JSON.stringify(this.def))}},
save(s){try{g.localStorage.setItem(this.k,JSON.stringify(s))}catch(e){}}};
const ACH=[['first','First victory'],['streak3','Three wins in a row'],['medium','Beat Medium AI'],['hard','Beat Hard AI'],['notok','Win without steering'],['comeback','Win after being behind']];
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const Meta={ACH,rng,hash,
 seriesNew:()=>({w:[0,0],g:0,over:false,champ:null}),
 seriesAdd(s,win){const w=s.w.slice();if(win!=='draw')w[win]++;const n={w,g:s.g+1,over:false,champ:null};
  if(w[0]==2||w[1]==2||n.g==3){n.over=true;n.champ=w[0]>w[1]?0:w[1]>w[0]?1:'draw'}return n},
 seriesStarter:g=>g%2,
 behind(hist){return hist.some(h=>{let c=[0,0];g.FL.E.forEach(e=>{const i=h.p.findIndex(q=>q[0]==e[0]&&q[1]==e[1]);if(i>=0)c[i<2?0:1]++});return c[1]>c[0]})},
 check(c){const a=[];if(!c.won)return a;a.push('first');if(c.streak>=3)a.push('streak3');if(c.diff=='medium')a.push('medium');if(c.diff=='hard')a.push('hard');if(!c.spent)a.push('notok');if(c.behind)a.push('comeback');return a},
 unlock(st,ids){const n=ids.filter(i=>!st.ach[i]);n.forEach(i=>st.ach[i]=1);return n},
 today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},
 daily(date){const r=rng(hash('fluxlock'+date)),cells=[];for(let y=0;y<2;y++)for(let x=0;x<5;x++)cells.push([x,y]);
  const a=cells.splice(r()*10|0,1)[0],b=cells.splice(r()*9|0,1)[0],m=q=>[4-q[0],4-q[1]];
  return{date,cur:r()*4|0,p:[a,b,m(b),m(a)]}}};
g.Store=Store;g.Meta=Meta;
})(typeof window!=='undefined'?window:globalThis);
