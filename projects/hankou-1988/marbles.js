import {makeMatch,takeShot,advanceMatch,chooseRival,getEvents,guideShot,BOARD,RING,START,ATTEMPTS} from './marble-physics.js';
export const marbleSpot={id:'marbles',name:'找小顺打珠子',x:-66.5,z:21.0};
const $=x=>document.getElementById(x), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const TAU=Math.PI*2;

function boardPainter(c){
 const base=document.createElement('canvas');base.width=BOARD.w;base.height=BOARD.h;
 const g=base.getContext('2d');let seed=81288;
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const sand=g.createLinearGradient(0,10,365,425);
 sand.addColorStop(0,'#bc9060');sand.addColorStop(.39,'#956947');sand.addColorStop(1,'#664837');
 g.fillStyle=sand;g.fillRect(0,0,480,429);
 for(let i=0;i<12200;i++){
  const x=r()*480,y=r()*429;
  g.fillStyle=i%4===0?'#f2ca8b44':i%4===1?'#3322194e':i%4===2?'#d2b79b38':'#63433438';
  g.fillRect(x,y,.3+r()*1.8,.3+r()*.9);
 }
 // A stone edge, chalk marks, and the irregular scuffs of a hard dirt yard.
 for(let i=0;i<110;i++){
  const x=11+r()*458,y=5+r()*409,wide=1+r()*12;
  g.strokeStyle=i%3?'#f6c3822b':'#482c1f36';g.lineWidth=.45+r()*1.4;
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+wide*.45,y-2+r()*2,x+wide,y+r()*2);g.stroke();
 }
 for(let j=0;j<6;j++){
  const x=12+j*82+(j%2)*3;
  g.save();g.translate(x,10);g.rotate((r()-.5)*.036);
  g.fillStyle=j%2?'#6f6452':'#797164';g.fillRect(-37,-18,78,34);
  g.fillStyle='#c9b49450';g.fillRect(-36,10,74,5);g.fillStyle='#281a1566';g.fillRect(-36,16,76,3);
  g.restore();
 }
 const edge=g.createRadialGradient(238,188,87,253,231,313);
 edge.addColorStop(0,'#140e0900');edge.addColorStop(.76,'#140e0924');edge.addColorStop(1,'#100b0877');
 g.fillStyle=edge;g.fillRect(0,0,480,429);
 for(let p=0;p<3;p++){
  g.strokeStyle=['#f2dfb5d6','#f2dfb53b','#47322146'][p];g.lineWidth=[2.1,5,1][p];g.beginPath();
  for(let i=0;i<=144;i++){
   const a=i*TAU/144,d=RING.r+(r()-.5)*2.6+p*.65;
   if(!i)g.moveTo(RING.x+Math.cos(a)*d,RING.y+Math.sin(a)*d);
   else g.lineTo(RING.x+Math.cos(a)*d,RING.y+Math.sin(a)*d);
  }
  g.closePath();g.stroke();
 }
 for(let i=0;i<390;i++){
  const a=r()*TAU,d=RING.r+(r()-.45)*7;
  g.fillStyle=i%2?'#f2e6c35b':'#f2e6c333';g.fillRect(RING.x+Math.cos(a)*d,RING.y+Math.sin(a)*d,1+r(),1);
 }
 g.strokeStyle='#edd5a797';g.lineWidth=2;g.beginPath();g.moveTo(115,START.y+3);g.lineTo(365,START.y+5);g.stroke();
 g.font='700 12px sans-serif';g.fillStyle='#f3d7a2';g.textAlign='center';g.fillText('出手线',383,START.y+7);
 function ball(m,side,alpha=1){
  c.save();c.globalAlpha=alpha;
  const x=m.x,y=m.y,r=m.r;
  let s=c.createRadialGradient(x+3,y+6,1,x+3,y+6,r*1.32);
  s.addColorStop(0,'#261b15ae');s.addColorStop(1,'#261b1500');
  c.fillStyle=s;c.beginPath();c.ellipse(x+3,y+7,r*1.34,r*.73,-.14,0,TAU);c.fill();
  const a=c.createRadialGradient(x-r*.33,y-r*.41,1,x,y,r);
  const col=m.id?m.color:side===0?'#e6e8bf':'#e7aa66';
  a.addColorStop(0,'#fff7da');a.addColorStop(.20,col);a.addColorStop(.68,col);a.addColorStop(.97,'#332a24');a.addColorStop(1,'#192620');
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=a;c.fill();
  c.save();c.clip();c.translate(x,y);c.rotate(.21+m.spin*.71+m.id*2.19);
  c.strokeStyle=m.id?'#f9f3cf92':'#315d4bc4';c.lineWidth=2.7;
  c.beginPath();c.moveTo(-r,-r*.6);c.bezierCurveTo(-r*.2,r*.25,r*.44,-r*.49,r,r*.62);c.stroke();
  c.strokeStyle='#fff6c878';c.lineWidth=1.2;c.beginPath();c.moveTo(-r,-r*.01);c.bezierCurveTo(-r*.03,r*.59,r*.37,-r*.29,r,r*.9);c.stroke();
  c.restore();c.fillStyle='#ffffe9e4';c.beginPath();c.ellipse(x-r*.29,y-r*.47,r*.28,r*.14,-.36,0,TAU);c.fill();
  c.restore();
 }
 return function draw(s,angle,power,drag){
  c.clearRect(0,0,BOARD.w,BOARD.h);c.drawImage(base,0,0);
  if(s.phase==='aim'){
   const a=angle,aim=guideShot(s,a,power),shootColor=s.active?'#ffd293b8':'#fff4c8';
   if(aim.hit){
    c.strokeStyle='#ffdc799c';c.lineWidth=1.8;c.beginPath();
    c.arc(aim.hit.x,aim.hit.y,aim.hit.r+4,0,TAU);c.stroke();
   }
   c.strokeStyle='#37291eac';c.lineWidth=4;c.setLineDash([5,7]);c.beginPath();
   c.moveTo(START.x,START.y);c.lineTo(aim.x,aim.y);c.stroke();
   c.strokeStyle=shootColor;c.lineWidth=2;c.stroke();c.setLineDash([]);
   c.strokeStyle=shootColor;c.lineWidth=aim.hit?1.9:1.25;
   c.beginPath();c.arc(aim.x,aim.y,aim.hit?s.shooter.r:5.5,0,TAU);c.stroke();
   if(drag?.moved){
    const l=drag.pull,x=START.x-Math.sin(a)*l,y=START.y+Math.cos(a)*l;
    const glow=c.createLinearGradient(START.x,START.y,x,y);
    glow.addColorStop(0,'#fff3ac');glow.addColorStop(.58,'#ffba58');glow.addColorStop(1,power>.83?'#f37c45':'#ffd181');
    c.lineCap='round';c.strokeStyle='#301f16b8';c.lineWidth=11;
    c.beginPath();c.moveTo(START.x,START.y);c.lineTo(x,y);c.stroke();
    c.strokeStyle=glow;c.lineWidth=5.8;c.stroke();
    c.setLineDash([1.5,10]);c.strokeStyle='#fff6d4';c.lineWidth=2.2;c.stroke();c.setLineDash([]);
    c.fillStyle='#52372c';c.fillRect(x+11,y-14,46,23);c.fillStyle='#ffe5a0';
    c.font='700 12px system-ui';c.textAlign='center';c.fillText(percent(power)+'%',x+34,y+2);
    c.lineCap='butt';
   }
  }
  for(const m of s.targets){
   if(!m.out)ball(m,s.active);
   else if(s.time-m.outAt<.37&&s.phase==='roll')ball(m,s.active,.8-(s.time-m.outAt)*2);
  }
  if(!s.shooter.out&&s.phase!=='over')ball(s.shooter,s.active);
 };
}
const percent=v=>Math.round(v*100);
export function createMarbles({readRecord,complete,onOpen,onClose,sound}={}){
 const dialog=$('marblePanel'), canvas=$('marbleCanvas'), powerInput=$('marblePower'), shot=$('marbleShot');
 let draw=null, s=null, frame=0, openClock=0, then=0, angle=0, power=.72, drag=null, rival=null, panelMessage='', focus=null;
 const over=()=>s?.phase==='over',ready=()=>s?.phase==='aim'&&s.active===0;
 const countLabel=n=>'剩 '+n+' 手';
 function sync(){
  $('marbleYou').textContent=String(s.points[0]);$('marbleRival').textContent=String(s.points[1]);
  $('marbleYourShots').textContent=countLabel(ATTEMPTS-s.shots[0]);
  $('marbleTheirShots').textContent=countLabel(ATTEMPTS-s.shots[1]);
  const text=over()?(s.winner===0?'小顺：「有两哈子！下回再来一盘。」':s.winner===1?'小顺：「这盘我赢。莫急嘛，再来一盘？」':'小顺：「打平了，不算，再来一盘！」'):
   s.phase==='roll'?'珠子还在滚……':s.active===0?(panelMessage||'轮到你。瞄好，再弹。'):'小顺在瞄，等他弹这一手。';
  if($('marbleTurn').textContent!==text)$('marbleTurn').textContent=text;
  const r=readRecord?.()||{};
  $('marbleRecord').textContent=r.played?'老对手 · '+r.played+' 盘 · 你赢了 '+r.wins+' 盘':'第一盘 · 七颗珠子';
  shot.disabled=!ready()&&!over();shot.textContent=over()?'再来一盘':'弹出去';
  powerInput.disabled=!ready();powerInput.value=String(percent(power));$('marblePowerNumber').textContent=percent(power)+'%';
  $('marbleLeft').disabled=$('marbleRight').disabled=!ready();
 }
 function render(){draw?.(s,s.active&&rival?rival.angle:angle,s.active&&rival?rival.power:power,drag);}
 function start(){
  const r=readRecord?.()||{};
  s=makeMatch(r.played||0);angle=0;power=.72;drag=null;rival=null;
  panelMessage=r.wins?'小顺：「上回输给你，今儿再来一盘！」':r.played?'小顺：「又来了啊？这回你先弹。」':'小顺：「来噻，打出圈就算你的。」';
  openClock=0;then=0;sync();render();
 }
 function play(){
  if(over()){start();return;}
  if(!ready())return;
  panelMessage='';if(takeShot(s,angle,power)){sync();render();}
 }
 function tick(t){
  if(!dialog.open)return;
  const dt=Math.min(.08,Math.max(0,(t-(then||t))/1000));then=t;openClock+=dt;
  if(s.phase==='aim'&&s.active===1){
   rival??={...chooseRival(s),at:openClock+.62};
   if(openClock>=rival.at)takeShot(s,rival.angle,rival.power);
  }
  advanceMatch(s,dt);
  for(const e of getEvents(s)){
   if(e.kind==='turn')rival=null;
   if(e.kind==='finish')complete?.(s.winner,s.points.slice());
   sound?.(e);sync();
  }
  render();frame=requestAnimationFrame(tick);
 }
 function xy(e){
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*BOARD.w/r.width,y:(e.clientY-r.top)*BOARD.h/r.height};
 }
 function knownPoint(e){
  const {x,y}=xy(e);
  return Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!ready()||drag||e.button>0)return;
  const p=knownPoint(e);if(!p)return;
  if(Math.hypot(p.x-START.x,p.y-START.y)>38){
   if(p.y<START.y-24){angle=clamp(Math.atan2(p.x-START.x,START.y-p.y),-.74,.74);render();}
   return;
  }
  drag={id:e.pointerId,x:p.x,y:p.y,angle,power,moved:false,pull:0};canvas.setPointerCapture?.(e.pointerId);e.preventDefault();
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const p=knownPoint(e);if(!p)return;const dx=drag.x-p.x,dy=p.y-drag.y;
  if(dy<6||Math.hypot(dx,dy)<9){
   if(drag.moved){drag.moved=false;drag.pull=0;angle=drag.angle;power=drag.power;sync();render();}
   return;
  }
  drag.moved=true;drag.pull=Math.min(88,Math.hypot(dx,dy));
  angle=clamp(Math.atan2(dx,dy),-.74,.74);
  power=clamp(drag.pull/88,.12,1);sync();render();e.preventDefault();
 });
 canvas.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const send=drag.moved;drag=null;if(send)play();
 });
 for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(drag?.id===e.pointerId){angle=drag.angle;power=drag.power;drag=null;sync();render();}});
 powerInput.oninput=()=>{power=clamp(Number(powerInput.value)/100,.12,1);sync();render();};
 function adjust(n){if(ready()){angle=clamp(angle+n,-.74,.74);panelMessage='';sync();render();}}
 $('marbleLeft').onclick=()=>adjust(-.083);$('marbleRight').onclick=()=>adjust(.083);
 shot.onclick=play;
 $('marbleExit').onclick=()=>dialog.close();
 dialog.addEventListener('keydown',e=>{
  if(e.code==='Space'&&e.target===canvas){e.preventDefault();play();}
  if(e.target===canvas&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){e.preventDefault();adjust(e.code==='ArrowLeft'?-.074:.074);}
 });
 dialog.addEventListener('close',()=>{
  if(frame)cancelAnimationFrame(frame);frame=0;drag=null;onClose?.();focus?.focus?.();
 });
 return {dialog,open(source){
   if(dialog.open)return;
   focus=source||document.activeElement;draw??=boardPainter(canvas.getContext('2d'));
   start();dialog.showModal();onOpen?.();$('marbleExit').focus?.();frame=requestAnimationFrame(tick);
 },get match(){return s;}};
}

export function createMarbleCorner(T,scene,buildHuman,attachWinterCoat){
 const root=new T.Group();root.name='台北一村 · 粉笔圈';root.position.set(marbleSpot.x,0,marbleSpot.z);scene.add(root);
 const mat=(color,roughness=.88)=>new T.MeshStandardMaterial({color,roughness});
 const chalk=mat(0xe0cfab),soil=mat(0x8d694d);
 const plot=new T.Mesh(new T.CircleGeometry(.86,33),soil);plot.rotation.x=-Math.PI/2;plot.position.y=.033;root.add(plot);
 const ring=new T.Mesh(new T.RingGeometry(.61,.624,44),chalk);ring.rotation.x=-Math.PI/2;ring.position.y=.038;root.add(ring);
 const line=new T.Mesh(new T.BoxGeometry(.70,.007,.015),chalk);line.position.set(0,.041,.76);root.add(line);
 const ball=new T.SphereGeometry(.044,11,8);
 for(const [x,z,col] of [[.23,-.15,0x477b7a],[-.22,.11,0xbb7751],[.2,.23,0xc9a046],[.03,-.22,0xb5a1b4],[-.22,-.26,0x55737a]]){
  const m=new T.Mesh(ball,mat(col,.18));m.position.set(x,.075,z);root.add(m);
 }
 const {body,limbs,head}=buildHuman(T,{shirt:0x546c77,pants:0x534c40,skin:0xc5895d,variant:0,articulate:true});
 body.scale.setScalar(.77);body.position.set(1.0,.005,-.43);body.rotation.y=1.79;root.add(body);
 const coat=attachWinterCoat?.(T,body,limbs,2);
 for(const l of limbs){l.A.rotation.x=.14;l.E.rotation.x=.34;}
 const tag=document.createElement('canvas');tag.width=512;tag.height=164;
 const c=tag.getContext('2d');c.fillStyle='#203c33';c.fillRect(0,0,512,164);c.strokeStyle='#d5b586';c.lineWidth=8;c.strokeRect(6,6,500,152);
 c.font='800 98px "Noto Serif CJK SC",serif';c.fillStyle='#ffe6b1';c.textAlign='center';c.textBaseline='middle';c.fillText('打珠子',256,83,460);
 const tex=new T.CanvasTexture(tag);tex.colorSpace=T.SRGBColorSpace;
 const plate=new T.Mesh(new T.PlaneGeometry(1.23,.39),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide}));plate.position.set(.59,1.49,-.28);root.add(plate);
 const halo=new T.Mesh(new T.RingGeometry(.92,.963,48),new T.MeshBasicMaterial({color:0xffd67f,transparent:true,opacity:.65,side:T.DoubleSide,depthWrite:false}));
 halo.rotation.x=-Math.PI/2;halo.position.y=.051;root.add(halo);
 return {update(t,S,snow){
  const dist=Math.hypot(S.x-marbleSpot.x,S.z-marbleSpot.z);
  root.visible=dist<56;plate.visible=dist<16;halo.visible=dist<6;
  if(!root.visible)return;
  plate.rotation.y=Math.atan2(S.x-marbleSpot.x,S.z-marbleSpot.z);
  halo.material.opacity=.30+.19*(1+Math.sin(t*2.2));
  if(head)head.rotation.x=.14+.05*Math.sin(t*1.8);
  coat?.(snow>.40);
 }};
}
