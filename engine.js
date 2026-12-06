(function(g){
const N=5,DX=[1,0,-1,0],DY=[0,-1,0,1],DN=['EAST','SOUTH','WEST','NORTH'],E=[[1,2],[2,2],[3,2]];
const init=(st=0,o={})=>({p:(o.p||[[0,0],[4,0],[0,4],[4,4]]).map(q=>q.slice()),tok:[2,2],cur:o.cur||0,simple:!!o.simple,act:st,round:1,starter:st,turn:0,status:'play',winner:null,hist:[]});
const occ=(s,x,y)=>s.p.findIndex(q=>q[0]==x&&q[1]==y), inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
const control=s=>{const c=[0,0];E.forEach(e=>{const i=occ(s,e[0],e[1]);if(i>=0)c[i<2?0:1]++});return c};
function legal(s){if(s.status!='play')return[];const me=s.act,st=(s.tok[me]>0&&!s.simple)?[0,1,-1]:[0],mv=[],a=[];
 for(let i=me*2;i<me*2+2;i++)for(let d=0;d<4;d++){const x=s.p[i][0]+DX[d],y=s.p[i][1]+DY[d];if(!inb(x,y))continue;const j=occ(s,x,y);if(j<0)mv.push({piece:i,to:[x,y]});else if(s.simple&&(j>>1)!=me){const px=x+DX[d],py=y+DY[d];if(inb(px,py)&&occ(s,px,py)<0)mv.push({piece:i,to:[x,y],push:j,pushTo:[px,py]})}}
 if(!mv.length)mv.push({pass:true});
 for(const m of mv)for(const k of st)a.push({...m,steer:k});return a}
function pulse(p,dir){const want=p.map(a=>[a[0]+DX[dir],a[1]+DY[dir]]);
 return p.map((a,i)=>{const w=want[i];
  if(!inb(w[0],w[1])||p.some(o=>o[0]==w[0]&&o[1]==w[1]))return a.slice(); // blocked by board edge or pre-pulse occupant
  if(want.some((v,j)=>j!=i&&v[0]==w[0]&&v[1]==w[1]))return a.slice(); // same-target conflict (unreachable with one shared direction)
  return w})}
function step(s,a,rec=true){const n={...s,p:s.p.map(x=>x.slice()),tok:s.tok.slice(),hist:rec?s.hist.slice():s.hist};
 if(!a.pass)n.p[a.piece]=a.to.slice();
 let dir=0;if(s.simple){if(a.push!==undefined)n.p[a.push]=a.pushTo.slice()}else{if(a.steer)n.tok[s.act]--;dir=(s.cur+a.steer+4)%4;n.p=pulse(n.p,dir)}
 if(rec)n.hist.push({r:s.round,pl:s.act,a,dir,p:n.p.map(x=>x.slice())});
 n.turn++;if(n.turn==1){n.act=1-s.act;return n}
 const c=control(n);let w=c[0]>=2?0:c[1]>=2?1:null;
 if(w==null&&n.round==12)w=c[0]>c[1]?0:c[1]>c[0]?1:'draw';
 if(w!=null){n.status='over';n.winner=w;return n}
 n.cur=(s.cur+1)%4;n.round++;n.starter=1-s.starter;n.act=n.starter;n.turn=0;return n}
function apply(s,a){const ok=legal(s).some(l=>l.piece===a.piece&&l.steer===a.steer&&!!l.pass===!!a.pass&&(a.pass||(l.to[0]==a.to[0]&&l.to[1]==a.to[1])));
 if(!ok)throw new Error('Illegal action');return step(s,a,true)}
g.FL={N,DN,E,init,legal,apply,step,pulse,control,occ,inb,cell:(x,y)=>String.fromCharCode(65+x)+(y+1)};
})(typeof window!=='undefined'?window:globalThis);
