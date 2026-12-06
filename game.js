let smp=false,pv=null,ser=null,dly=null,S,mode,steer=0,sel=null,last=null,paused=false,busy=false,hp=null,st=Store.load(),au;
const $=q=>document.querySelector(q),NM=['Orange','Cyan'],AR=['→','↓','←','↑'];
const show=id=>document.querySelectorAll('.scr').forEach(e=>e.hidden=e.id!=id);
const cn=p=>FL.cell(p[0],p[1]),human=()=>S.status=='play'&&!paused&&!busy&&(mode=='local'||S.act==0);
function beep(f){if(!st.sound)return;try{au=au||new AudioContext();const o=au.createOscillator(),g=au.createGain();o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(au.destination);o.start();o.stop(au.currentTime+.08)}catch(e){}}
function start(m,o={}){pv=null;mode=m;smp=!!o.simple;ser=o.series?(o.keep||Meta.seriesNew()):null;dly=o.daily?Meta.daily(Meta.today()):null;S=FL.init(ser?Meta.seriesStarter(ser.g):0,{...(dly||{}),simple:smp});last=null;sel=null;steer=0;hp=null;paused=busy=false;$('#ov').hidden=true;show('game');$('#diff').value=st.diff;$('#diff').hidden=m=='local'||!!dly;
 const b=$('#board');b.innerHTML='';for(let y=4;y>=0;y--)for(let x=0;x<5;x++){const c=document.createElement('div');c.className='c'+(x>0&&x<4&&y==2?' e':'');c.dataset.x=x;c.dataset.y=y;c.textContent=FL.cell(x,y);c.onclick=()=>cell(x,y);b.appendChild(c)}
 for(let i=0;i<4;i++){const p=document.createElement('div');p.className='pc '+(i<2?'o':'c');p.id='p'+i;p.innerHTML='<i></i>';p.onclick=()=>pick(i);b.appendChild(p)}
 $('#msg').textContent=(ser?`Best of three — game ${ser.g+1}/3 (Orange ${ser.w[0]}–${ser.w[1]} Cyan). `:'')+(dly?`Daily challenge ${dly.date}: win to complete it. `:'')+(smp?'SIMPLE MODE (no current). ':'')+'Step 1: tap one of your orange pieces. Step 2: tap a highlighted cell to PREVIEW. Step 3: tap it again to confirm. (Arrows on the board show where the current pushes.)';draw();maybeAI()}
function draw(){const sm=S.simple;$('#steer').hidden=sm;$('#tok').hidden=sm;$('#cur').hidden=sm;$('#goal').innerHTML=sm?'🎯 <b>Goal:</b> end a round standing on 2 of the 3 green glowing cells. Walk into an enemy piece to <b>push</b> it one cell away (if the cell behind it is free).':'🎯 <b>Goal:</b> end a round standing on 2 of the 3 green glowing cells. After every move the arrows’ current pushes ALL pieces one cell.';
document.querySelectorAll('.gh').forEach(e=>e.remove());document.querySelectorAll('.c').forEach(e=>e.dataset.a=S.simple?'':AR[S.cur]);
 if(pv){const ch=FL.step(S,pv,false);ch.p.forEach((q,i)=>{const e=document.createElement('div');e.className='gh '+(i<2?'o':'c');e.style.left=(q[0]*20+3)+'%';e.style.top=((4-q[1])*20+3)+'%';$('#board').appendChild(e)})}
const L=FL.legal(S),dests=sel==null?[]:L.filter(a=>a.piece==sel).map(a=>a.to);
 $('#rd').textContent=`Round ${S.round}/12`;$('#cur').innerHTML=`Current <span class="arrow">${AR[S.cur]}</span> ${FL.DN[S.cur]}`;
 $('#who').innerHTML=S.status=='play'?`<b style="color:var(--${S.act?'c':'o'})">${NM[S.act]}</b>'s turn`:'Game over';
 $('#tok').textContent=`Steering tokens — Orange: ${S.tok[0]}  Cyan: ${S.tok[1]}`;const c=FL.control(S);$('#own').textContent=`Energy points — Orange ${c[0]} · Cyan ${c[1]} (need 2 at end of round)`;
 document.querySelectorAll('.c').forEach(e=>{const x=+e.dataset.x,y=+e.dataset.y;e.classList.toggle('l',dests.some(d=>d[0]==x&&d[1]==y)&&human());e.classList.toggle('h',!!hp&&hp.to&&hp.to[0]==x&&hp.to[1]==y)});
 S.p.forEach((q,i)=>{const e=$('#p'+i);e.style.left=q[0]*20+'%';e.style.top=(4-q[1])*20+'%';e.classList.toggle('sel',sel==i);e.classList.toggle('hp',!!hp&&hp.piece==i)});
 const can=S.tok[S.act]>0,d=k=>FL.DN[(S.cur+k+4)%4];
 $('#steer').innerHTML=[[0,'Keep '+d(0)],[1,'Clockwise → '+d(1)],[-1,'Counter-CW → '+d(-1)]].map(([k,t])=>`<button class="${steer==k?'on':''}" ${k&&!can?'disabled':''} onclick="setSteer(${k})">${t}</button>`).join('');
 $('#pass').hidden=!(human()&&L[0]&&L[0].pass)}
const setSteer=k=>{steer=k;pv=null;draw()};
function pick(i){if(human()&&Math.floor(i/2)==S.act){sel=i;hp=null;pv=null;draw()}}
function cell(x,y){if(!human()||sel==null)return;const a=FL.legal(S).find(a=>a.piece==sel&&a.steer==steer&&a.to[0]==x&&a.to[1]==y);if(!a)return;
 if(pv&&JSON.stringify(pv)==JSON.stringify(a)){pv=null;return act(a)}
 pv=a;const ch=FL.step(S,a,false),c=FL.control(ch);draw();
 $('#msg').innerHTML=`<b>Preview:</b> you move to ${cn(a.to)}, then the current (${FL.DN[(S.cur+a.steer+4)%4]}) pushes pieces to the dashed circles. You would hold <b>${c[S.act]}</b> energy point(s) (need 2 at round end). <b>Click the same cell again to confirm</b>, or choose another.`;if(S.simple)$('#msg').innerHTML=`<b>Preview:</b> you move to ${cn(a.to)}${a.push!==undefined?' and <b>push</b> the enemy piece to '+cn(a.pushTo):''}. You would hold <b>${c[S.act]}</b> energy point(s) (need 2 at round end). <b>Tap the same cell again to confirm.</b>`}
const doPass=()=>act({pass:true,steer});
function act(a){pv=null;S=FL.apply(S,a);beep(400);steer=0;sel=null;hp=null;if(S.status=='over')return draw(),end();draw();maybeAI()}
function maybeAI(){if(mode!='ai'||S.act!=1||S.status!='play')return;busy=true;draw();setTimeout(()=>{const r=AI.best(S,AI.LEVELS[dly?'medium':st.diff]);last={r,s:S};busy=false;act(r.action);$('#msg').textContent='Computer moved. Press “Why this move?” for its reasoning.'},350)}
function explain(s,r,who){const a=r.action,ch=FL.step(s,a,false),c=FL.control(ch),dir=FL.DN[(s.cur+a.steer+4)%4],o=1-who;let t=[];
 t.push(a.pass?`${NM[who]} had no legal move and passed.`:`${NM[who]} moves piece ${(a.piece%2)+1} from ${cn(s.p[a.piece])} to ${cn(a.to)}.`);
 if(a.push!==undefined)t.push('It also pushes the enemy piece to '+cn(a.pushTo)+'.');
 if(!s.simple)t.push(a.steer?`Steering ${a.steer>0?'clockwise':'counter-clockwise'} (1 token) makes the pulse go ${dir}, instead of the scheduled ${FL.DN[s.cur]}.`:`No token spent: the pulse goes ${dir} as scheduled.`);
 t.push(`After the ${s.simple?'move':'pulse'} ${NM[who]} holds ${c[who]} energy point(s) and ${NM[o]} holds ${c[o]}.`);
 if(r.reply)t.push(`Expected reply from ${NM[o]}: ${r.reply.pass?'pass':cn(ch.p[r.reply.piece])+'→'+cn(r.reply.to)} (steer ${r.reply.steer||'none'}).`);
 const alt=r.ranked.filter(x=>x.a!==a).slice(0,3);if(alt.length)t.push('Alternatives considered: '+alt.map(x=>`${x.a.pass?'pass':cn(s.p[x.a.piece])+'→'+cn(x.a.to)}${x.a.steer?(x.a.steer>0?' CW':' CCW'):''} (score ${x.score})`).join('; ')+`. Chosen move scored ${r.score}, the best found.`);
 t.push(`Search: depth ${r.depth} turns, ${r.nodes} positions. Score ${Math.abs(r.score)>=1e4?'shows a forced '+(r.score>0?'win':'loss'):'is a positional estimate (higher = better for the mover)'}.`);return t.join('<br>')}
const why=()=>{$('#msg').innerHTML=last?explain(last.s,last.r,last.r.mover):'The computer has not moved yet.'};
function hint(){if(!human())return;const r=AI.best(S,{depth:4,ms:600,det:true});hp=r.action;sel=null;draw();$('#msg').innerHTML='<b>Hint:</b><br>'+explain(S,r,S.act)}
function pause(){paused=!paused;$('#msg').textContent=paused?'Paused.':'Resumed.';draw()}
function toggleSound(){st.sound=!st.sound;Store.save(st);$('#snd').textContent='Sound: '+(st.sound?'on':'off')}
const again=()=>start(mode,{simple:smp,series:!!ser,keep:ser&&!ser.over?ser:null,daily:!!dly});
const redo=()=>start(mode,{simple:smp,series:!!ser,keep:ser,daily:!!dly});
function end(){const w=S.winner;let nu=[];
 if(mode=='ai'){const d=dly?'medium':st.diff;if(w==0){st.w++;st.streak++}else if(w==1){st.l++;st.streak=0}else st.d++;
  st.hist=[{r:w=='draw'?'Draw':w==0?'Win':'Loss',d,rd:S.round},...st.hist].slice(0,10);
  nu=Meta.unlock(st,Meta.check({won:w==0,diff:d,streak:st.streak,spent:S.tok[0]<2,behind:Meta.behind(S.hist)}));
  if(dly&&w==0)st.daily={date:dly.date,done:1};Store.save(st)}
 if(ser)ser=Meta.seriesAdd(ser,w);
 const t=w=='draw'?'DRAW':mode=='ai'?(w==0?'VICTORY':'DEFEAT'):NM[w].toUpperCase()+' WINS';beep(w==1?200:700);
 const sl=ser?`<p style="text-align:center">Series: Orange ${ser.w[0]} – ${ser.w[1]} Cyan after ${ser.g} game(s).${ser.over?' <b>Series '+(ser.champ=='draw'?'drawn':NM[ser.champ]+' wins')+'!</b>':''}</p>`:'';
 const al=nu.length?`<p style="text-align:center">🏆 Achievement unlocked: ${nu.map(i=>Meta.ACH.find(x=>x[0]==i)[1]).join(', ')}</p>`:'';
 $('#ov').innerHTML=`<div><div class="big" style="color:var(--${w==1?'c':'o'})">${t}</div><p style="text-align:center">Ended in round ${S.round}. Orange ${FL.control(S)[0]} · Cyan ${FL.control(S)[1]} energy points.</p>${sl}${al}<button onclick="again()">${ser&&!ser.over?'Next game':ser?'New series':'Rematch'}</button><button onclick="$('#ov').hidden=true;show('menu')">Main menu</button></div>`;setTimeout(()=>{if(S.status=='over')$('#ov').hidden=false},700)}
const panel=h=>{$('#ov').innerHTML=`<div>${h}<button onclick="$('#ov').hidden=true">Close</button></div>`;$('#ov').hidden=false};
const showStats=()=>panel(`<h2>Statistics (vs AI)</h2><p>Wins ${st.w} · Losses ${st.l} · Draws ${st.d} · Win streak ${st.streak}</p><table>${st.hist.map(h=>`<tr><td>${h.r}</td><td>${h.d}</td><td>round ${h.rd}</td></tr>`).join('')}</table>`);
const showSettings=()=>panel(`<h2>Settings</h2><button onclick="toggleSound();showSettings()">Sound: ${st.sound?'on':'off'}</button><label>Difficulty <select onchange="st.diff=this.value;Store.save(st)">${['beginner','easy','medium','hard'].map(d=>`<option ${st.diff==d?'selected':''}>${d}</option>`)}</select></label>`);
const runTests=()=>{const r=FLTests.run();panel(`<h2>Test suite</h2>${r.map(x=>`<div>${x[1]?'✅':'❌'} ${x[0]} ${x[2]}</div>`).join('')}<p>Random-play sim (2000): Orange/Cyan/Draw = ${FLTests.sim(2000).join(' / ')}</p>`)};
const showAch=()=>panel(`<h2>Achievements</h2>${Meta.ACH.map(a=>`<div>${st.ach[a[0]]?'🏆':'🔒'} ${a[1]}</div>`).join('')}<p>Daily challenge ${Meta.today()}: ${st.daily&&st.daily.date==Meta.today()&&st.daily.done?'completed ✅':'not completed'}</p>`);
const showRules=()=>panel(`<h2>Simple Mode rules</h2><p>1. Each turn move ONE of your pieces ONE step up, down, left or right.</p><p>2. Walk into an enemy piece to <b>push</b> it one cell further in the same direction (only if that cell is free and on the board).</p><p>3. After both players moved (one round), if you stand on <b>2 of the 3 green cells</b> you win.</p><p>4. After round 12 whoever holds more green cells wins. No current, no directions, no tokens.</p><p>Tip: push enemies OFF the green cells, and protect yours by keeping your two pieces next to each other.</p>`);
show('menu');
