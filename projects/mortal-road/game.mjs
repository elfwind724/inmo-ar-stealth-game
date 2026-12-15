import {stages,gear,createBattle,tickBattle,pick,saveClear,BATTLE_SAVE,W,H} from './battle.mjs';
import {chapters} from './chapters.mjs';
import {paint,person} from './ink.mjs';
const $=id=>document.getElementById(id), c=$('canvas'), game=$('game'), C=c.getContext('2d',{alpha:false});
const left=$('stick'),thumb=$('thumb'), HIDE=['title','intro','choice','result','pause'], TWO_PI=Math.PI*2;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let mode='title',b=createBattle(0),bg=null,frame=0,w=1,h=1,dpr=1,z=1,cx=0,cy=0,prev=0,acc=0,raf=0,timer=0,audio=null,sound=true,lastGear='',pointer=null,joy=[0,0],dash=false;
const keys=new Set(), limit=(x,a,m)=>Math.max(a,Math.min(m,x));
function stored(){try{return localStorage.getItem(BATTLE_SAVE);}catch{return null;} }
function unlocked(){return saveClear(stored(),0,false);}
function save(i){try{localStorage.setItem(BATTLE_SAVE,JSON.stringify({unlocked:saveClear(stored(),i,true)}));}catch{} }
function screen(next){
 mode=next;for(const id of HIDE)$(id).hidden=id!==mode;
 const fight=next==='fight'||next==='choice'||next==='pause'||next==='result';
 for(const id of ['hud','battle-bars','arsenal'])$(id).hidden=!fight;
 $('controls').hidden=next!=='fight';$('act').hidden=b.index<2;$('boss').hidden=true;
 if(next!=='fight'){$('toast').hidden=true;reset();}
 draw();
}
function reset(){
 keys.clear();pointer=null;joy=[0,0];thumb.style.transform='';dash=false;prev=0;acc=0;
}
function beginAudio(){
 if(!sound)return;
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio??=new A();audio.resume().catch(()=>{});}catch{}
}
function ping(hz=225,d=.15,vol=.075,delay=0,type='triangle'){
 if(!sound||audio?.state!=='running')return;
 const n=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,n);o.frequency.exponentialRampToValueAtTime(hz*.78,n+d);
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.012);g.gain.exponentialRampToValueAtTime(.0001,n+d);
 o.connect(g).connect(audio.destination);o.start(n);o.stop(n+d+.012);
}
$('mute').onclick=()=>{sound=!sound;$('mute').textContent=sound?'声 · 开':'声 · 关';if(sound){beginAudio();ping(370);}};
function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,1800);}
function title(){
 const open=unlocked(),list=$('chapters');
 list.replaceChildren(...chapters.map((c,index)=>{
  const btn=document.createElement('button');btn.type='button';btn.textContent=c.title+(index>open?' · 锁':'');btn.disabled=index>open;btn.onclick=()=>select(index);return btn;
 }));
 $('start').textContent=open>0&&open<stages.length?'接着打 · '+chapters[open].title:open===stages.length?'重打第一章':'从村口开打';
 $('start').onclick=()=>select(open<stages.length?open:0);
 screen('title');
}
function select(index){
 if(index>unlocked())return;
 beginAudio();b=createBattle(index);bg=paint(b.ch,index);lastGear='';
 $('location').textContent='第 '+(index+1)+' 章 · '+b.ch.place;
 $('area').textContent=b.ch.title;
 $('introTag').textContent='第 '+(index+1)+' 章 · '+b.ch.place;
 $('introTitle').textContent=b.stage.label;
 $('introStory').textContent=(b.index===0?'三叔带韩立出村，往青牛镇投奔七玄门。':b.index===2?'韩立随黑旗马车进山，来到炼骨崖。':'')+b.stage.opening;
 $('introGoal').textContent=(index===0?'开局木棍。':'本章新增：'+b.stage.unlock+'。')+' 撑 '+b.stage.seconds+' 秒，击败关主才能过关。';
 screen('intro');$('go').focus({preventScroll:true});
}
function go(){
 beginAudio();reset();screen('fight');hud();toast(b.index?'走位躲敌，打完去捡历练':'不用按攻击。走位，木棍会自动出手。');
 ping(300);ping(452,.22,.06,.13);request();
}
$('go').onclick=go;
function choose(){
 $('pickLevel').textContent='· '+b.level+' 阶';
 const opts=$('options');
 opts.replaceChildren(...b.offers.map(id=>{
  const item=gear[id],button=document.createElement('button'),icon=document.createElement('i'),panel=document.createElement('span'),name=document.createElement('strong'),hint=document.createElement('small');
  const lv=b.arsenal[id]??0;
  button.type='button';button.className='pick'+(!lv&&item.class==='武器'?' new':'');
  icon.textContent=item.glyph;name.textContent=item.label+' · '+(id==='heal'?'即时补给':lv?lv+' → '+(lv+1)+' 阶':'新'+item.class);
  hint.textContent=item.hint;panel.append(name,hint);button.append(icon,panel);
  button.onclick=()=>{
   if(!pick(b,id))return;
   beginAudio();ping(510,.19,.07);reset();screen('fight');hud();toast('已选 · '+item.label);request();
  };return button;
 }));
 screen('choice');opts.firstElementChild?.focus({preventScroll:true});
}
function outcome(){
 const clear=b.state==='clear',last=b.index===stages.length-1,following=chapters[b.index+1]?.title;
 if(clear)save(b.index);
 $('resultTag').textContent=clear?'关主已败 · 第 '+(b.index+1)+' 章':'第 '+(b.index+1)+' 章 · 未过关';
 $('resultTitle').textContent=clear?(last?'七玄门篇 · 完':'本章过关'):'再练一回';
 $('summary').textContent=clear
  ?(last?'韩立拾起一只沾泥的小瓶。瓶盖还打不开，修仙的路才刚开始。':b.index===0?'狼群散开了。韩立跟三叔出村，下一站是青牛镇。':b.index===1?'护住了马车。韩立上车，跟七玄门的人进山。':b.index===2?'没赶上正式入门，但墨大夫带韩立和张铁进了神手谷，先作记名。':b.index===4?'口诀过关，墨大夫这才正式收下韩立。':'这段险路走过了。')
  :(b.timeout?'限时内未能击败关主，下一章没有解锁。':'倒下后不解锁下一章。重试可以先捡历练，再选一件远程武器。');
 $('nextText').textContent='本局 '+clock(b.t)+' · 击退 '+b.kills+' · 武艺 '+b.level+' 阶'+(clear&&!last?' · 解锁「'+following+'」':'');
 $('next').textContent=clear?(last?'回章节册':'下一章 · '+following):'重试本章';
 $('next').onclick=()=>clear&&last?title():select(clear?b.index+1:b.index);screen('result');$('next').focus({preventScroll:true});
}
$('home').onclick=title;
function pause(){if(mode!=='fight')return;reset();screen('pause');$('resume').focus({preventScroll:true});}
function resume(){if(mode!=='pause')return;screen('fight');hud();request();}
$('notes').onclick=pause;$('resume').onclick=resume;$('leave').onclick=title;
const mk=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'];
addEventListener('keydown',e=>{
 if(mode==='fight'&&mk.includes(e.code)){e.preventDefault();keys.add(e.code);}
 else if(mode==='fight'&&e.code==='Space'&&!e.repeat&&b.index>=2){e.preventDefault();dash=true;}
 else if(e.code==='Escape'){if(mode==='fight')pause();else if(mode==='pause')resume();}
 else if(mode==='choice'&&['Digit1','Digit2','Digit3'].includes(e.code)){const n=Number(e.code.at(-1))-1;$('options').children[n]?.click();}
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function track(e){
 const q=left.getBoundingClientRect(),rad=q.width*.36,dx=(e.clientX-q.x-q.width*.5)/rad,dy=(e.clientY-q.y-q.height*.5)/rad,m=Math.max(1,Math.hypot(dx,dy));
 joy=[dx/m,dy/m];thumb.style.transform='translate('+joy[0]*rad+'px,'+joy[1]*rad+'px)';
}
left.addEventListener('pointerdown',e=>{if(mode!=='fight'||pointer!==null||e.button>0)return;pointer=e.pointerId;left.setPointerCapture(pointer);track(e);e.preventDefault();});
left.addEventListener('pointermove',e=>{if(e.pointerId===pointer)track(e);});
for(const type of ['pointerup','pointercancel','lostpointercapture'])left.addEventListener(type,e=>{if(e.pointerId===pointer){pointer=null;joy=[0,0];thumb.style.transform='';}});
left.addEventListener('contextmenu',e=>e.preventDefault());
$('act').onclick=()=>{if(mode==='fight')dash=true;};
function move(){
  const has=(a,d)=>keys.has(a)||keys.has(d)?1:0;
  return [joy[0]+has('ArrowRight','KeyD')-has('ArrowLeft','KeyA'),joy[1]+has('ArrowDown','KeyS')-has('ArrowUp','KeyW')];
}
const clock=(t)=>{const s=Math.ceil(Math.max(0,t));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
function hud(){
 $('timer').textContent=clock((b.elite?b.stage.seconds+60:b.stage.seconds)-b.t);
 $('phase').textContent=b.elite?b.stage.boss:b.t/b.stage.seconds<.33?'第一波':b.t/b.stage.seconds<.68?'第二波':'最后一波';
 $('phase').classList.toggle('threat',b.elite);
 $('hptext').textContent=Math.ceil(b.hp);$('hp').max=b.maxhp;$('hp').value=b.hp;
 $('lvl').textContent=b.level+' 阶';$('xp').max=b.need;$('xp').value=b.xp;
 const boss=b.mobs.find(m=>m.elite);$('boss').hidden=!boss||mode!=='fight';
 if(boss){$('bossname').textContent=b.stage.boss;$('bossbar').max=boss.max;$('bossbar').value=boss.hp;}
 $('act').disabled=b.dashLock>0;if(b.index>=2)$('act').textContent=b.dashLock>0?b.dashLock.toFixed(1)+' 秒':'闪避';
 const stamp=JSON.stringify(b.arsenal);
 if(stamp!==lastGear){lastGear=stamp;$('arsenal').replaceChildren(...Object.entries(b.arsenal).filter(([x])=>['staff','stone','spear','blade'].includes(x)).map(([x,l])=>Object.assign(document.createElement('li'),{textContent:gear[x].label+' '+l})));}
}
function feedback(x){
 if(x.kind==='swing')ping(x.text==='stone'?244:155,.065,.035,0,'triangle');
 if(x.kind==='hurt')ping(107,.16,.095);
 if(x.kind==='level'){ping(392);ping(523,.18,.07,.09);ping(659,.22,.07,.16);}
 if(x.kind==='win'){ping(440);ping(554,.19,.08,.12);ping(659,.22,.08,.24);}
 if(x.kind==='fail')ping(126,.33,.085);
 if(x.kind==='wave'){toast(x.text);ping(84,.35,.12);}
 if(x.kind==='dash')ping(238,.09,.05);
}
function request(){if(!raf)raf=requestAnimationFrame(update);}
function update(now){
 raf=0;if(mode!=='fight')return;
 const dt=prev?Math.min(.054,(now-prev)*.001):0;prev=now;acc+=dt;
 const [x,y]=move();
 while(acc>=1/120&&mode==='fight'){
  tickBattle(b,1/120,x,y,dash);dash=false;acc-=1/120;
  for(const e of b.events)feedback(e);
  if(b.state==='pick'){hud();choose();return;}else if(b.state==='clear'||b.state==='fail'){outcome();return;}
 }
 draw();if(frame++%5===0)hud();request();
}
function resized(){
 const q=game.getBoundingClientRect();w=q.width;h=q.height;dpr=Math.min(devicePixelRatio||1,1.35);z=limit(w/335,.94,1.48);
 c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);draw();
}
function dot(x,y,rx,ry,fill){C.fillStyle=fill;C.beginPath();C.ellipse(x,y,rx,ry,0,0,TWO_PI);C.fill();}
function stroke(x,y,x2,y2,color,size=1){C.strokeStyle=color;C.lineWidth=size;C.beginPath();C.moveTo(x,y);C.lineTo(x2,y2);C.stroke();}
function poly(points,color,edge,width=1){C.beginPath();C.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)C.lineTo(points[i],points[i+1]);C.closePath();C.fillStyle=color;C.fill();if(edge){C.strokeStyle=edge;C.lineWidth=width;C.stroke();}}
function mob(m){
 const elite=m.elite,k=m.kind, pulse=reduced?0:Math.sin(b.t*11+m.phase),isBeast=k==='wolf'||k==='hound'||k==='boar'||(elite&&[0,3,5].includes(b.index));
 if(m.wait>0){C.save();C.globalAlpha=.42;dot(m.x,m.y,15,8,'#d9a457');C.restore();return;}
 if(m.wind>0){
  if(elite){C.fillStyle='#ae54332c';C.strokeStyle='#f58b5caa';C.lineWidth=2;C.beginPath();C.arc(m.x,m.y,91,0,TWO_PI);C.fill();C.stroke();}
  else{stroke(m.x,m.y,m.x+Math.cos(m.aim)*144,m.y+Math.sin(m.aim)*144,'#f1a97783',1.1);}
 }
 const scale=elite?1.58:k==='boar'?1.21:k==='hound'?.83:1;
 C.save();C.translate(m.x,m.y);C.scale(scale*m.face,scale);if(m.hit>0)C.translate(m.hit*8,0);
 if(isBeast){
  const gray=m.hit>0?'#eac8a5':k==='boar'?'#8a5646':elite?'#63535b':k==='hound'?'#83765f':'#686e65';
  dot(1,3,15,6,'#172a22a0');
  for(let i=0;i<4;i++){const xx=-10+i*6,p=(i%2?pulse:-pulse)*2;stroke(xx,-3,xx+p,4,'#2b3730',2);}
  stroke(-8,-9,-19,-11+pulse*2,gray,3.5);
  poly([-13,-11,-6,-17,6,-14,10,-19,14,-13,20,-9,16,-4,5,-4,-4,-1,-11,-4],gray,'#222f28',1.5);
  poly([7,-14,9,-22,13,-15],gray,'#28342c');dot(14,-10,1.6,1.4,'#f8c46d');
 }else{
  person(C,0,0,k==='disciple'?'disciple':'uncle',b.t*12+m.phase,1);
  stroke(5,-9,15,-17,m.hit>0?'#ffcd8c':'#c59b6e',2.4);
  if(k==='thrower')poly([-10,-17,-6,-30,1,-34,8,-25,10,-17],'#895e48','#3b3229');
 }
 C.restore();
 if((m.elite||m.hp<m.max)&&m.hp>0){const n=elite?40:22;C.fillStyle='#30211a';C.fillRect(m.x-n/2,m.y-29*scale,n,3);C.fillStyle=elite?'#f37f66':'#d99a6e';C.fillRect(m.x-n/2,m.y-29*scale,n*m.hp/m.max,3);}
}
function draw(){
 if(!w||!h)return;
 bg??=paint(b.ch,b.index);C.setTransform(dpr,0,0,dpr,0,0);C.fillStyle='#273b34';C.fillRect(0,0,w,h);
 cx=w/z>W?(W-w/z)*.5:limit(b.x-w/z*.5,0,W-w/z);
 cy=h/z>H?(H-h/z)*.5:limit(b.y-h/z*.55,0,H-h/z);
 C.save();C.scale(z,z);C.translate(-cx,-cy);C.drawImage(bg,0,0);
 for(const berry of b.bits){
  const x=berry.x,y=berry.y,q=berry.heal?5:4;
  if(x<cx-10||x>cx+w/z+10||y<cy-10||y>cy+h/z+10)continue;
  dot(x,y+1,6,3,'#253827a0');
  poly([x-q,y,x,y-q*1.3,x+q,y,x,y+q],berry.heal?'#ff9b77':'#c3d891','#405945');
 }
 for(const m of b.mobs)mob(m);
 for(const p of b.shots){
  stroke(p.x,p.y,p.x-p.vx*.04,p.y-p.vy*.04,p.enemy?'#ff976d':'#fff1be',p.enemy?2.2:1.45);
  dot(p.x,p.y,p.enemy?3:2.9,p.enemy?3:2.3,p.enemy?'#ffe2a5':'#dac596');
 }
 for(const f of b.fx){
  C.save();C.globalAlpha=Math.min(1,f.t*5);C.translate(f.x,f.y);
  if(f.kind==='spear'){stroke(2,0,0,0,'#fff',1);C.rotate(f.a);poly([8,-8,f.r-13,-5,f.r+3,0,f.r-13,5,8,8],'#e9d28eaa');stroke(10,0,f.r+3,0,'#fff2c2',2);}
  else if(f.kind==='ring'){C.strokeStyle='#fc9467';C.lineWidth=3;C.beginPath();C.arc(0,0,f.r,0,TWO_PI);C.stroke();}
  else {C.strokeStyle=f.kind==='staff'?'#ffe5a3ee':'#d6f1d9ee';C.lineWidth=f.kind==='staff'?3.5:2.5;C.beginPath();C.arc(0,0,f.r*.86,f.a-f.span,f.a+f.span);C.stroke();C.strokeStyle='#fff5cf55';C.lineWidth=1.3;C.beginPath();C.arc(0,0,f.r*.96,f.a-f.span,f.a+f.span);C.stroke();}
  C.restore();
 }
 if(b.inv>0)dot(b.x,b.y+1,14,6,b.dash>0?'#b7e2c393':'#fba16c80');
 const v=move();person(C,b.x,b.y,'hero',Math.hypot(...v)>.1?b.t*15:0,b.lastFacing);
 for(const n of b.numbers){C.globalAlpha=Math.min(1,n.t*3);C.font='800 13px system-ui';C.textAlign='center';C.lineWidth=2;C.strokeStyle='#26332a';const y=n.y-(.48-n.t)*29;C.strokeText(n.value,n.x,y);C.fillStyle=n.color;C.fillText(n.value,n.x,y);}
 C.globalAlpha=1;C.restore();
 if(b.inv>.46&&b.dash<=0&&!reduced){
  const grad=C.createRadialGradient(w*.5,h*.5,Math.min(w,h)*.22,w*.5,h*.5,Math.max(w,h)*.65);grad.addColorStop(0,'#9b3c2f00');grad.addColorStop(1,'#ab492c65');C.fillStyle=grad;C.fillRect(0,0,w,h);
 }
}
new ResizeObserver(resized).observe(game);resized();title();
