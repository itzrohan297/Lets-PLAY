(function(g){
const P=[[0,0],[4,0],[0,4],[4,4]],q=x=>document.querySelector(x);
const steps=[
['What is FLUXLOCK?','Two players (Orange, Cyan) each have two pieces on a 5×5 board. Three glowing energy points sit in the middle row. Every turn you move a piece, then a global current pushes EVERY piece. Hold 2 of the 3 energy points at the end of a round to win.',{p:P,hl:[[1,2],[2,2],[3,2]]}],
['Moving pieces','Each turn move one of your pieces exactly one cell up, down, left or right. No diagonals, no leaving the board, no entering occupied cells.',{p:[[2,0],[4,0],[0,4],[4,4]],hl:[[1,0],[3,0],[2,1]]}],
['Energy points','Standing on an energy point controls it. Control is checked only after BOTH players have played, so your opponent can always hit back.',{p:[[1,2],[4,0],[3,2],[4,4]],hl:[[1,2],[2,2],[3,2]]}],
['The current','After your move every piece (both colours) slides one cell in the current direction. Pieces at a wall or facing an occupied cell stay put. The scheduled current turns clockwise each round: E→S→W→N.',{p:[[1,1],[3,3],[2,2],[0,0]],hl:[]}],
['Steering tokens','You have 2 tokens per match. Spend one on your turn to turn YOUR pulse 90° clockwise or counter-clockwise. It affects only your pulse; the schedule is unchanged.',{p:[[1,1],[3,3],[2,2],[0,0]],hl:[]}],
['How to win','Hold 2 energy points at the end of a round. After round 12 whoever holds more wins; a tie is a draw. Now try it for real in the practice board.',{p:[[1,2],[2,2],[0,4],[4,4]],hl:[[1,2],[2,2],[3,2]]}]];
const std=()=>FL.init(0);
const tasks=[
{t:'Move & pulse',txt:'Select an Orange piece, click a highlighted cell, and watch the current push every piece.',s:()=>FL.init(0,{cur:0}),done:(s,a)=>true},
{t:'Steering',txt:'Choose “Counter-CW” or “Clockwise” below, THEN move. Your pulse turns; the schedule does not.',s:()=>FL.init(0,{cur:0}),done:(s,a)=>a.steer!==0},
{t:'Capture a point',txt:'The current is NORTH. Let it carry your piece onto an energy point (glowing green): make a move that leaves a piece one step below one.',s:()=>FL.init(0,{p:[[1,1],[4,0],[0,4],[4,4]],cur:3}),done:s=>FL.control(s)[0]>=1},
{t:'Two points',txt:'Hold TWO energy points after your pulse. Note: Cyan’s pulse will move your pieces too — wins are checked after the full round.',s:()=>FL.init(0,{p:[[1,1],[2,1],[0,4],[4,4]],cur:3}),done:s=>FL.control(s)[0]>=2}];
let i=0,pr=null;
const tut=()=>q('#tut');
function mini(s,hl,click){let h='<div class="mini">';const L=click?FL.legal(s):[],d=pr&&pr.sel!=null?L.filter(a=>a.piece==pr.sel&&a.steer==pr.steer).map(a=>a.to):[];
 for(let y=4;y>=0;y--)for(let x=0;x<5;x++){const e=x>0&&x<4&&y==2,k=s.p.findIndex(p=>p[0]==x&&p[1]==y),isd=d.some(t=>t[0]==x&&t[1]==y);
  h+=`<div class="c${e?' e':''}${hl&&hl.some(t=>t[0]==x&&t[1]==y)?' hl':''}${isd?' l':''}" ${click?`onclick="Tut.cell(${x},${y})"`:''} style="display:flex;align-items:center;justify-content:center">${k>=0?`<div class="pc ${k<2?'o':'c'}${pr&&pr.sel==k?' sel':''}" style="position:static;width:70%;height:70%" ${click?`onclick="event.stopPropagation();Tut.pick(${k})"`:''}><i></i></div>`:''}</div>`}
 return h+'</div>'}
function render(){const s=steps[i];tut().innerHTML=`<div><h2>${i+1}/${steps.length} · ${s[0]}</h2>${mini({p:s[2].p},s[2].hl,false)}<p>${s[1]}</p><div class="row"><button ${i?'':'disabled'} onclick="Tut.go(-1)">Previous</button><button onclick="${i<steps.length-1?'Tut.go(1)':'Tut.practice(0)'}">${i<steps.length-1?'Next':'Start practice'}</button><button onclick="Tut.close()">Close</button></div></div>`}
function prender(){const k=tasks[pr.n],s=pr.s,can=s.tok[0]>0,D=FL.DN,c=j=>D[(s.cur+j+4)%4];
 tut().innerHTML=`<div><h2>Practice ${pr.n+1}/${tasks.length} · ${k.t}</h2><p>${k.txt}</p><p>Current: <b style="color:var(--c)">${D[s.cur]}</b> · Orange tokens: ${s.tok[0]}</p>${mini(s,[],true)}
 <div id="steer">${[[0,'Keep '+c(0)],[1,'Clockwise → '+c(1)],[-1,'Counter-CW → '+c(-1)]].map(([v,t])=>`<button class="${pr.steer==v?'on':''}" ${v&&!can?'disabled':''} onclick="Tut.steer(${v})">${t}</button>`).join('')}</div>
 <p id="msg">${pr.msg}</p><div class="row"><button onclick="Tut.practice(${pr.n})">Reset</button>${pr.done?`<button onclick="${pr.n<tasks.length-1?`Tut.practice(${pr.n+1})`:'Tut.close()'}">${pr.n<tasks.length-1?'Next task ✓':'Finish ✓'}</button>`:''}<button onclick="Tut.open()">Back to lessons</button></div></div>`}
const T={steps,tasks,
 open(){i=0;pr=null;tut().hidden=false;render()},go(d){i+=d;render()},close(){tut().hidden=true},
 practice(n){pr={n,s:tasks[n].s(),sel:null,steer:0,msg:'Your move, Orange.',done:false};tut().hidden=false;prender()},
 pick(k){if(pr.s.status=='play'&&k<2&&pr.s.act==0){pr.sel=k;prender()}},steer(v){pr.steer=v;prender()},
 cell(x,y){const a=pr.sel==null?null:FL.legal(pr.s).find(a=>a.piece==pr.sel&&a.steer==pr.steer&&a.to[0]==x&&a.to[1]==y);if(a)T.play(a)},
 play(a){const k=tasks[pr.n];let s=FL.apply(pr.s,a),h=s.hist[s.hist.length-1];pr.msg=`You moved; the pulse went ${FL.DN[h.dir]}${a.steer?' (steered!)':''} and every piece shifted if it could. Orange now holds ${FL.control(s)[0]} energy point(s).`;
  if(k.done(s,a))pr.done=true;
  if(s.status=='play'&&s.act==1){const r=AI.best(s,{depth:1,ms:100});s=FL.apply(s,r.action);pr.msg+=' Cyan replied and its pulse moved things again.'}
  if(s.status=='over')pr.msg+=s.winner==0?' You won the round — victory!':' Round over.';
  if(s.status=='play'&&s.round>1){s={...s,act:0,turn:0,starter:0,round:1,cur:k.s().cur}}
  pr.s=s;pr.sel=null;pr.steer=0;prender()}};
g.Tut=T;
})(typeof window!=='undefined'?window:globalThis);
