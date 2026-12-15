import {BOTTLES,LENGTH,SECONDS,start,step,score,readChallenge,challengeURL} from './physics.mjs';
const $=id=>document.getElementById(id), canvas=$('scene'), ctx=canvas.getContext('2d',{alpha:false});
const params=readChallenge(location.href), left=$('left'),right=$('right');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, STEP=1/120;
let s=start(params.seed), mode='intro', width=1,height=1,scale=1,last=0,acc=0,raf=0;
let audio=null,sound=true,out=[],flashUntil=0,goalLine='';
const pointers=new Map(),keys=new Set();
const updateWidth=()=>{
 const box=canvas.getBoundingClientRect();width=Math.max(1,Math.round(box.width));height=Math.max(1,Math.round(box.height));
 scale=Math.min(devicePixelRatio||1,1.45);
 canvas.width=Math.floor(width*scale);canvas.height=Math.floor(height*scale);
 render();
};
const pointerLeft=()=>keys.has('ArrowLeft')||keys.has('KeyA')||[...pointers.values()].includes('left');
const pointerRight=()=>keys.has('ArrowRight')||keys.has('KeyD')||[...pointers.values()].includes('right');
const clearInputs=()=>{pointers.clear();keys.clear();showInputs();};
function showInputs(){left.classList.toggle('active',pointerLeft());right.classList.toggle('active',pointerRight());}
function activateAudio(){
 if(!sound)return;
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio??=new A();audio.resume().catch(()=>{});}catch{}
}
function note(hz=280,len=.11,vol=.06,offset=0,type='triangle'){
 if(!sound||!audio||audio.state!=='running')return;
 const pos=audio.currentTime+offset,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(.0001,pos);g.gain.exponentialRampToValueAtTime(vol,pos+.013);
 g.gain.exponentialRampToValueAtTime(.0001,pos+len);o.connect(g).connect(audio.destination);o.start(pos);o.stop(pos+len+.02);
}
$('sound').textContent='声音：开';
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'声音：开':'声音：关';$('sound').setAttribute('aria-pressed',String(!sound));if(sound){activateAudio();note(350);}};
function feedback(msg,danger=false){
 const el=$('status');
 if(msg!==goalLine){el.textContent=msg;goalLine=msg;}
 el.classList.toggle('danger',danger);
}
function showHUD(){
 $('bottles').textContent=s.bottles;$('dist').textContent='距茶摊 '+Math.ceil(LENGTH-s.d)+' m';
 $('track').value=s.d;$('clock').textContent=Math.ceil(SECONDS-s.t);
 if(s.t<flashUntil){feedback('哐啷！掉了一瓶',true);return;}
 if(s.left&&s.right){feedback('刹住了 · 松一边继续');return;}
 if(Math.abs(s.tilt)>.43){feedback(s.tilt<0?'车往左歪！扶左':'车往右歪！扶右',true);return;}
 const bump=s.items[s.index];
 if(bump&&bump.at-s.d<5.4){feedback(bump.kind==='curb'?'前方高低坎':bump.kind==='stone'?'前方碎砖':'前方石板缝');return;}
 feedback(s.t<4?'往哪边歪，就扶哪边':'板车稳住了');
}
function begin(){
 activateAudio();clearInputs();s=start(params.seed);out=[];flashUntil=0;acc=0;last=0;mode='run';
 $('intro').hidden=true;$('result').hidden=true;$('paused').hidden=true;$('hud').hidden=false;$('feedback').hidden=false;
 $('notice').hidden=true;$('share-link').hidden=true;
 showHUD();note(392,.13);note(523,.14,.055,.10);run();
}
function end(){
 mode='result';clearInputs();$('feedback').hidden=true;$('result').hidden=false;
 const n=score(s),win=s.state==='delivered';
 $('result-tag').textContent=win?'汽水送到了':'再稳一哈，下局来';
 $('result-title').textContent=win?(s.bottles===BOTTLES?'一瓶冇掉！':'稳稳送到！'):s.state==='closed'?'茶摊打烊了':'哐啷，翻了！';
 $('summary').textContent=(win?s.bottles+' 瓶完好 · '+s.t.toFixed(1)+' 秒':Math.floor(s.d)+' 米 · '+(s.state==='closed'?'时间到':'没稳住板车'))+' · '+n+' 分';
 $('compare').hidden=params.target===null;
 if(params.target!==null)$('compare').textContent=n>params.target?'赢了这场挑战！':n===params.target?'和朋友打平了':'朋友的成绩：'+params.target+' 分';
 $('again').focus({preventScroll:true});
}
function pause(){
 if(mode!=='run')return;
 mode='pause';clearInputs();$('paused').hidden=false;last=0;acc=0;
}
function resume(){
 if(mode!=='pause')return;activateAudio();$('paused').hidden=true;mode='run';run();
}
$('play').onclick=begin;$('again').onclick=begin;$('resume').onclick=resume;
$('share').onclick=async()=>{
 const url=challengeURL(location.href,s);
 const msg='我跑了这条坡，拿了 '+score(s)+' 分。你能不翻吗？';
 const noteCopy=$('notice');
 try{if(navigator.share){await navigator.share({title:'板车莫翻！',text:msg,url});noteCopy.textContent='挑战链接已交给系统分享。';}
 else if(navigator.clipboard){await navigator.clipboard.writeText(url);noteCopy.textContent='挑战链接已复制，发给朋友就能跑同一条坡。';}
 else throw new Error('No clipboard');
 }catch(err){if(err?.name==='AbortError')return;const field=$('share-link');field.value=url;field.hidden=false;field.select();noteCopy.textContent='长按复制这条挑战链接。';}
 noteCopy.hidden=false;
};
for(const side of ['left','right']){
 const el=$(side);
 el.addEventListener('pointerdown',e=>{if(mode!=='run'||e.button>0)return;e.preventDefault();pointers.set(e.pointerId,side);el.setPointerCapture?.(e.pointerId);showInputs();});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,e=>{pointers.delete(e.pointerId);showInputs();});
 el.addEventListener('contextmenu',e=>e.preventDefault());
}
const keyMatch=k=>['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k);
addEventListener('keydown',e=>{if(mode==='run'&&keyMatch(e.code)){e.preventDefault();keys.add(e.code);showInputs();}
 else if(e.code==='Escape'&&mode==='run')pause();else if(e.code==='Escape'&&mode==='pause')resume();});
addEventListener('keyup',e=>{if(keyMatch(e.code)){keys.delete(e.code);showInputs();}});
addEventListener('blur',clearInputs);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
if(params.target!==null){$('target').hidden=false;$('target').textContent='朋友跑了 '+params.target+' 分，来试同一条坡。';}
function fx(e){
 if(!e)return;
 if(e.type==='drop'){out.push({at:s.t,side:e.side});flashUntil=s.t+.65;note(106,.15,.085,0,'square');note(755,.11,.032,.045);}
 if(e.type==='bump')note(96,.08,.035,0,'sine');
 if(e.type==='tipped'){note(105,.25,.10);note(72,.27,.075,.10);}
 if(e.type==='closed')note(180,.35,.05);
 if(e.type==='win')for(const [i,hz] of [392,523,659,784].entries())note(hz,.22,.06,i*.09);
}
function tick(now){
 raf=0;
 if(mode!=='run'){render();return;}
 if(!last)last=now;
 acc=Math.min(.085,acc+(now-last)/1000);last=now;
 const l=pointerLeft(),r=pointerRight();
 while(acc>=STEP&&mode==='run'){
  step(s,STEP,l,r);acc-=STEP;fx(s.event);if(s.state!=='running')end();
 }
 out=out.filter(b=>s.t-b.at<.85);if(mode==='run'){showHUD();run();}render();
}
function run(){if(!raf)raf=requestAnimationFrame(tick);}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function poly(a,color,stroke,line=1){ctx.beginPath();ctx.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}}
function oval(x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();}
function segment(x,y,x2,y2,color,line=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.lineWidth=line;ctx.strokeStyle=color;ctx.stroke();}
function bottle(x,y,k,color,lean=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(lean);ctx.scale(k,k);
 poly([-6,0,6,0,7,-24,4,-34,3,-43,-3,-43,-4,-34,-7,-24],color,'#263b35',1.4);
 rect(-5,-28,10,12,'#eac875');rect(-3,-27,2,10,'#fff3c2');rect(-3,-45,6,3,'#dfbd73');rect(3,-30,1,18,'#feefbe75');ctx.restore();
}
function render(){
 if(width<2||height<2)return;
 const W=width,H=height,X=W*.5,Y=H*.29,x=v=>X+v*W,y=v=>H*v;
 ctx.setTransform(scale,0,0,scale,0,0);
 rect(0,0,W,H,'#e6aa68');oval(x(.21),y(.115),W*.105,W*.105,'#fff0ad');
 poly([0,y(.23),x(-.15),y(.17),x(-.04),y(.205),x(.05),y(.15),x(.21),y(.2),W,y(.19),W,y(.46),0,y(.49)],'#8c9381');
 poly([0,y(.28),x(.05),Y,W,y(.29),W,H,0,H],'#a39076');
 poly([x(-.018),Y,x(.025),Y,W*.89,H,W*.11,H],'#776d65');
 poly([x(-.024),Y,x(-.018),Y,W*.11,H,W*.085,H],'#ead0a0');
 poly([x(.025),Y,x(.031),Y,W*.925,H,W*.89,H],'#bda179');
 for(let j=0;j<21;j++){
  const q=((j+((s.d*.25)%1))/21)**2, yy=Y+q*(H-Y);
  const a=x(-.017-q*.37),b=x(.024+q*.37);
  segment(a,yy,b,yy,q>.5?'#645953':'#857b6e',.65+q*.88);
  for(let j2=1;j2<=4;j2++){const u=(j2+(j%2)*.45)/5;const xx=a+(b-a)*u;segment(xx,yy,xx+(xx-X)*.037,yy+q*8,'#625951',.6+q*.8);}
 }
 // Street rhythm uses perspective, shadows and palette changes rather than downloads.
 for(const side of [-1,1]){
  const shades=side<0?['#bc724a','#bd8162','#d59d6a','#9c6454']:['#b96948','#d39664','#bd835e','#b97b63'];
  for(let i=0;i<8;i++){
   const z0=((i+((s.d/32)%1))/8)**1.9,z1=Math.min(1.12,(((i+1)+((s.d/32)%1))/8)**1.9);
   const x0=x(side*(.037+z0*.41)),x1=x(side*(.037+z1*.41));
   const y0=Y+z0*H*.69,y1=Y+z1*H*.69;
   const top0=y0-(z0*H*.85+H*.02),top1=y1-(z1*H*.85+H*.02);
   const c=shades[(i+Math.floor(s.d/32)*3)%4];
   poly([x0,y0,x1,y1,x1,top1,x0,top0],c,'#755748',.78);
   poly([x0,top0,x1,top1,x1+side*3,top1-6,x0,top0-2],'#49524b');
   if(z1-z0>.035){
    for(const k of [.30,.65]){
     const xa=x0+(x1-x0)*(k-.10),xb=x0+(x1-x0)*(k+.10),base=y0+(y1-y0)*k;
     const bh=H*(z0*.17+.032), by=base-bh*(k>.4?1.62:1.87);
     poly([xa,by,xb,by+bh*.11,xb,by+bh*.63,xa,by+bh*.54],'#3f5751','#dfac7c',1);
     segment((xa+xb)*.5,by,(xa+xb)*.5,by+bh*.58,'#cfad84',.8);
    }
   }
  }
 }
 for(const b of s.items.slice(s.index,s.index+5)){
  const delta=b.at-s.d;if(delta>44)continue;
  const q=Math.pow(Math.max(0,1-delta/46),2),py=Y+(H-Y)*q*.76,lane=X+b.sign*(W*.012+q*W*.12);
  if(b.kind==='stone'){for(let j=0;j<3;j++)poly([lane+(j-1)*q*13-4*q,py,lane+(j-1)*q*13+2*q,py-6*q,lane+(j-1)*q*13+8*q,py-3*q,lane+(j-1)*q*13+6*q,py+2*q],'#ad7458','#56443b',.45+q*.52);}
  else segment(lane-(5+W*.061*q),py,lane+(5+W*.061*q),py-2*q,b.kind==='curb'?'#d0a581':'#443f38',1+q*3);
 }
 if(LENGTH-s.d<42){const q=Math.pow(1-(LENGTH-s.d)/43,1.8),py=Y+q*H*.39,ww=15+140*q;
  for(let xx of [-1,1])segment(X+xx*ww*.5,py-q*29-4,X+xx*ww*.88,py+q*118,'#645744',1+q*4);
  rect(X-ww*.54,py-q*30-4,ww*1.08,10+q*25,'#365952');ctx.fillStyle='#fbe6ae';ctx.font='800 '+(7+q*19)+'px system-ui';ctx.textAlign='center';ctx.fillText('茶摊',X,py+1-q*7);
 }
 const k=Math.min(W/330,H/480),cy=H*.79,tx=X+Math.sin(s.tilt)*W*.055;
 oval(tx,cy+48*k,83*k,13*k,'#433b2f92');
 ctx.save();ctx.translate(tx,cy+(reduced?0:Math.sin(s.t*40)*s.shake*3));ctx.rotate(s.tilt*.55);ctx.scale(k,k);
 // Wheels, frame, crate front. Cargo tilts with the board, not the whole screen.
 for(const ax of [-68,68]){
  oval(ax,22,14,27,'#2c302a');oval(ax,22,7,18,'#665d4a');oval(ax,22,3,7,'#b6a172');
 }
 poly([-74,0,74,0,63,17,-63,17],'#67432d','#2d302b',2);
 poly([-67,-17,67,-17,57,-46,-57,-46],'#9b6640','#3f382d',2.2);
 const colors=['#49795b','#63885b','#426e63','#986848'];
 for(let i=s.bottles-1;i>=0;i--){const j=Math.floor(i/6),xx=-49+(i%6)*18+j*8;
  bottle(xx,-19-j*18,j?.83:.91,colors[i%4],clamp(-s.omega*.085,-.24,.24));}
 poly([-67,-27,67,-27,63,8,-63,8],'#8f4430','#412e23',2.2);
 rect(-59,-20,118,24,'#ac613f');segment(-60,-9,59,-9,'#71422d',2);
 ctx.textAlign='center';ctx.font='900 14px system-ui';ctx.fillStyle='#f5cc83';ctx.fillText('柠 檬 汽 水',0,-4);
 for(const a of [-54,53]){rect(a,-22,3,22,'#e7a660');}
 ctx.restore();
 for(const b of out){const p=(s.t-b.at)/.85;bottle(tx+b.side*(57+120*p)*k,cy-27*k+62*p*p*k,(.9-.3*p)*k,'#6f9a65',b.side*p*4);}
}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
new ResizeObserver(updateWidth).observe(canvas);
updateWidth();
