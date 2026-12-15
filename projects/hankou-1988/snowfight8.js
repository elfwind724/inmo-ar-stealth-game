export const snowSpot8={id:'snow8',name:'汉正街空场 · 打雪仗',x:24,z:43.7};
const G=7.2, EYE=1.50, C=Math.PI/2;
export const SNOW_COVER8=Object.freeze([
 {x:25.7,z:43.7,w:1.30,d:2.15,h:1.02,kind:'crate'},
 {x:28.4,z:39.0,w:1.1,d:2.9,h:.91,kind:'wall'},
 {x:28.1,z:48.2,w:1.35,d:2.55,h:.94,kind:'crate'},
 {x:32.0,z:43.6,w:1.20,d:2.35,h:1.03,kind:'wall'},
 {x:35.1,z:48.0,w:2.0,d:1.2,h:.87,kind:'crate'}
]);
export function snowCoverHit8(p,pad=0){
 return SNOW_COVER8.find(c=>Math.abs(p.x-c.x)<=c.w/2+pad&&Math.abs(p.z-c.z)<=c.d/2+pad&&p.y>=0&&p.y<=c.h+pad);
}
export function snowShelter8(player,opponent){
 const dx=opponent.x-player.x,dz=opponent.z-player.z,d=Math.hypot(dx,dz);
 if(d<.25)return false;
 for(const f of [.36,.64,.90,1.18,1.45]){
  if(f>=d)break;
  if(snowCoverHit8({x:player.x+dx/d*f,z:player.z+dz/d*f,y:.56},.08))return true;
 }
 return false;
}
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export function snowArc8(aim,power,t){
 const speed=5.1+10*clamp(power,0,1), v=Math.cos(aim.pitch)*speed;
 return {x:aim.x+Math.sin(aim.yaw)*v*t,y:EYE+Math.sin(aim.pitch)*speed*t-G*t*t/2,z:aim.z-Math.cos(aim.yaw)*v*t};
}
export function snowFlight8(aim,power){const v=Math.sin(aim.pitch)*(5.1+10*clamp(power,0,1));return (v+Math.sqrt(v*v+2*G*EYE))/G;}
export const heavySnow8=p=>p>=.80;
export function snowPreview8(aim,power){
 const dur=snowFlight8(aim,power);
 for(let n=1;n<=Math.ceil(dur*120);n++){
  const time=Math.min(dur,n/120),p=snowArc8(aim,power,time);
  if(snowCoverHit8(p,.10))return {time,p,cover:true};
 }
 return {time:dur,p:snowArc8(aim,power,dur),cover:false};
}
export function createSnowfight8({T,scene,S,camera,canvas,avatar,avatarBody,isBlocked=()=>false,buildHuman,attachWinterCoat,onOpen=()=>{},onClose=()=>{},onComplete=()=>{},tone=()=>{}}){
 const make=(tag,cls,label)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e;};
 const btn=(cls,label)=>{const b=make('button',cls,label);b.type='button';return b;};
 const hud=make('section','snowHud8');hud.hidden=true;hud.setAttribute('aria-label','汉正街雪仗');
 const head=make('div','snowHead8'),title=make('strong','','汉正街 · 雪仗'),score=make('span','snowScore8'),end=btn('snowExit8','结束雪仗');head.append(title,score,end);
 const cross=make('div','snowCross8'),readout=make('div','snowReadout8'),notice=make('p','snowNote8'),power=make('progress','snowPower8');power.max=1;
 const tools=make('div','snowTools8'),crouch=btn('snowCrouch8','蹲下'),center=btn('snowCenter8','回正'),tilt=btn('snowTilt8','晃手机瞄准'),hold=btn('snowHold8','按住蓄力');
 const retry=btn('snowRetry8','再打一次');retry.hidden=true;notice.setAttribute('role','status');
 readout.append(notice,power);tools.append(crouch,center,tilt,hold,retry);hud.append(head,cross,readout,tools);document.body.append(hud);
 const root=new T.Group();root.visible=false;scene.add(root);
 const white=new T.MeshLambertMaterial({color:0xf5f2e0}),red=new T.MeshLambertMaterial({color:0xf9ddcc});
 const ballGeo=new T.SphereGeometry(.14,10,7),balls=[new T.Mesh(ballGeo,white),new T.Mesh(ballGeo,white)];root.add(...balls);
 const positions=new Float32Array(52*3),geometry=new T.BufferGeometry(),attr=new T.BufferAttribute(positions,3);
 const distances=new T.BufferAttribute(new Float32Array(52),1);
 geometry.setAttribute('position',attr);geometry.setAttribute('lineDistance',distances);geometry.setDrawRange(0,0);
 const lineMat=new T.LineDashedMaterial({color:0xfff8dc,transparent:true,opacity:.93,dashSize:.29,gapSize:.18,depthTest:false});
 const line=new T.Line(geometry,lineMat);line.renderOrder=210;line.frustumCulled=false;root.add(line);
 const landing=new T.Mesh(new T.RingGeometry(.31,.40,28),new T.MeshBasicMaterial({color:0xfff8dc,depthTest:false,side:T.DoubleSide}));
 landing.rotation.x=-Math.PI/2;landing.renderOrder=205;root.add(landing);
 const playerAim={x:snowSpot8.x,z:snowSpot8.z,yaw:C,pitch:.18};
 const coverBase=new T.BoxGeometry(1,1,1),wood=new T.MeshLambertMaterial({color:0x805338}),masonry=new T.MeshLambertMaterial({color:0x8a5946}),brace=new T.MeshLambertMaterial({color:0x513c2c});
 function coverBox(mat,x,y,z,w,h,d){const m=new T.Mesh(coverBase,mat);m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);return m;}
 for(const a of SNOW_COVER8){
  coverBox(a.kind==='wall'?masonry:wood,a.x,a.h/2,a.z,a.w,a.h,a.d);
  coverBox(white,a.x,a.h+.036,a.z,a.w+.07,.082,a.d+.09);
  if(a.kind==='wall')for(const [i,hi] of [.24,.47,.69].entries()){
   coverBox(brace,a.x-a.w*.5-.004,hi,a.z,.025,.023,a.d);
   for(let j=-2;j<=2;j++)coverBox(brace,a.x-a.w*.5-.006,hi+.098,a.z+(j+(i%2?.25:0))*.47,.023,.182,.022);
  }else{
   for(const x of [-1,1])for(const z of [-.43,.43])coverBox(brace,a.x+x*(a.w*.51),a.h*.5,a.z+a.d*z,.043,a.h,.105);
   coverBox(brace,a.x-a.w*.51,a.h*.81,a.z,.041,.075,a.d);
  }
 }
 const wash=new T.LineBasicMaterial({color:0xb9d1ca,transparent:true,opacity:.68});
 const limits=[[21,37],[38,37],[38,51],[21,51],[21,37]];
 const boundary=new T.BufferGeometry().setFromPoints(limits.map(([x,z])=>new T.Vector3(x,.043,z)));
 root.add(new T.Line(boundary,wash));
 const {body,limbs}=buildHuman(T,{shirt:0x912f25,pants:0x283b41,skin:0xc18564,variant:7});
 const coat=attachWinterCoat?.(T,body,limbs,2);coat?.(true);root.add(body);
 const pile=new T.Group();const snowGeo=new T.SphereGeometry(.5,12,9);
 for(let i=0;i<7;i++){const m=new T.Mesh(snowGeo,white);m.position.set(29.8+(i%3)*.46,.24+Math.floor(i/3)*.28,44.84+(i%2)*.3);m.scale.set(1,.78,1);pile.add(m);}
 root.add(pile);
 const popM=new T.MeshBasicMaterial({color:0xfbf5e2,transparent:true,opacity:.9});
 const burst=new T.InstancedMesh(new T.SphereGeometry(.038,6,5),popM,16);burst.frustumCulled=false;root.add(burst);burst.visible=false;
 const dummy=new T.Object3D(),look=new T.Vector3();
 let active=false,old=null,round=0,time=0,roundLeft=44,own=0,opponent=0,held=false,charge=0,shot=null,rival=null,reply=4.8,ending=false,blip=0,dust=null;
 let pointers=new Map(),tilting=false,baseline=null,gotMotion=false,duckWanted=true,peek=0,shownCover='',enemyAim=null,enemyPeek=0;
 function coverage(){return snowShelter8(playerAim,body.position);}
 function exposed(){return !duckWanted||held||peek>0||!coverage();}
 function blocks(x,z,r=.38){
   if(!active)return false;
   return x<21+r||x>38-r||z<37+r||z>51-r||!!snowCoverHit8({x,y:.45,z},r);
 }
 function clampAim(){playerAim.yaw=Math.atan2(Math.sin(playerAim.yaw),Math.cos(playerAim.yaw));playerAim.pitch=clamp(playerAim.pitch,-.16,.64);}
 function showPower(){
  power.value=charge;power.dataset.heavy=String(heavySnow8(charge));
  hold.textContent=held?'蓄力 '+Math.round(charge*100)+'%':'按住蓄力';
  const coverText=held||peek>0?'探身中':duckWanted&&coverage()?'掩护中':duckWanted?'蹲姿 · 未被遮住':'站姿';
  if(shownCover!==coverText){shownCover=coverText;hud.dataset.cover=coverText;}
  crouch.textContent=duckWanted?'站起来':'蹲下';
  crouch.setAttribute('aria-pressed',String(duckWanted));
  const s='你 '+own+' : '+opponent+' 阿燕 · '+Math.ceil(roundLeft)+' 秒 · '+coverText;
  if(score.textContent!==s)score.textContent=s;
 }
 function begin(){if(!active||ending||held||shot)return;held=true;charge=.10;notice.textContent='拖动修方向，松手投；红色虚线是重投。';showPower();}
 function cancel(){held=false;charge=0;showPower();}
 function release(){
  if(!held)return;held=false;
  if(ending){charge=0;return;}
  const aim={...playerAim},p=charge;peek=.65;
  const impact=snowPreview8(aim,p);
  shot={aim,p,age:0,duration:impact.time,impact,heavy:heavySnow8(p)};
  tone(360,.16,.021,140,'triangle');charge=0;showPower();
 }
 function aimDrag(dx,dy){playerAim.yaw+=dx*.005;playerAim.pitch-=dy*.0044;clampAim();}
 function resetAim(){playerAim.yaw=Math.atan2(body.position.x-S.x,S.z-body.position.z);if(!Number.isFinite(playerAim.yaw))playerAim.yaw=C;playerAim.pitch=.18;baseline=null;}
 function safeFeet(){
   if(!blocks(S.x,S.z,.40)&&!isBlocked(S.x,S.z,.40))return;
   const from={x:S.x,z:S.z};
   for(let r=.25;r<=4;r+=.25)for(let i=0;i<16;i++){
     const a=i*Math.PI/8,x=from.x+Math.cos(a)*r,z=from.z+Math.sin(a)*r;
     if(!blocks(x,z,.40)&&!isBlocked(x,z,.40)){S.x=x;S.z=z;return;}
   }
   S.x=snowSpot8.x;S.z=snowSpot8.z;
 }
 function resetRound(){
  safeFeet();
  playerAim.x=S.x;playerAim.z=S.z;
  round++;time=own=opponent=0;roundLeft=44;reply=3.7;shot=rival=dust=null;held=false;charge=peek=0;ending=false;duckWanted=true;enemyAim=null;enemyPeek=0;
  balls.forEach(x=>{x.visible=false;});burst.visible=false;blip=0;retry.hidden=true;hold.hidden=false;body.position.set(33.3,-.42,43.6);resetAim();
  notice.textContent='找木箱、矮墙遮身。蹲下时有掩体才安全，蓄力会探身；红线重投得 2 分，先到 5 分赢。';showPower();
 }
 function open(){
  if(active)return;
  active=true;old={weatherMode:S.weatherMode};S.weatherMode='snow';hud.hidden=false;root.visible=true;document.body.classList.add('snowfight8-active');
  resetRound();onOpen();hold.focus();
 }
 function close(){
  if(!active)return;active=false;held=false;charge=0;tilting=false;baseline=null;pointers.clear();window.removeEventListener('deviceorientation',motion);
  S.weatherMode=old.weatherMode;hud.hidden=true;root.visible=false;document.body.classList.remove('snowfight8-active');tilt.textContent='晃手机瞄准';onClose();
 }
 function finish(){
  ending=true;held=false;charge=0;hold.hidden=true;retry.hidden=false;
  notice.textContent=own>opponent?'赢了！阿燕抖了抖帽子，说再来一局。':own===opponent?'平手。阿燕说，先喝口热的再来。':'这盘阿燕占上风。记住红线的落点，下一盘再来。';
  onComplete({score:own,won:own>opponent,against:opponent});
 }
 function puff(p){dust={x:p.x,y:Math.max(.09,p.y),z:p.z};blip=.34;tone(120,.09,.028,70,'triangle');}
 function update(dt){
  if(!active)return;
  time+=dt;if(!ending)roundLeft=Math.max(0,roundLeft-dt);
  playerAim.x=S.x;playerAim.z=S.z;S.yaw=playerAim.yaw;
  peek=Math.max(0,peek-dt);enemyPeek=Math.max(0,enemyPeek-dt);
  if(held)charge=clamp(charge+dt*.76,0,1);
  const showEnemy=!!enemyAim||enemyPeek>0;
  const lane=showEnemy?(enemyAim?.lane??body.position.z):43.67+Math.sin(time*1.17+round*.63)*.60;
  body.position.set(33.0+(showEnemy?-.66:.08),showEnemy?-.02:-.45,lane);
  body.rotation.y=-Math.atan2(playerAim.x-body.position.x,body.position.z-playerAim.z);
  for(const {L,A,side} of limbs){A.rotation.x=-.3+(rival?.age<.15?-1:0)*side;L.rotation.x=.21*Math.cos(time*3)*side;}
  if(!ending&&time>=reply-.74&&!rival&&!enemyAim){
    enemyAim={at:reply,lane:43.67+(Math.round(reply)%2?.94:-.94),x:playerAim.x,z:playerAim.z};
    notice.textContent='阿燕从墙后探出来了。缩回掩体，或趁她露身先丢。';
  }
  if(!ending&&enemyAim&&time>=enemyAim.at){
    const {x,z}=body.position,dx=enemyAim.x-x,dz=enemyAim.z-z,d=Math.hypot(dx,dz);
    const pitch=.23,t=.83,p=clamp((d/(t*Math.cos(pitch))-5.1)/10,.20,.96);
    const aim={x,z,yaw:Math.atan2(dx,-dz),pitch},impact=snowPreview8(aim,p);
    rival={aim,p,age:0,duration:impact.time,impact,heavy:false};
    enemyPeek=1.20;enemyAim=null;reply=time+3.5+.8*Math.sin(time*.65);
  }
  for(let i=0;i<2;i++){
   const b=balls[i],o=i?rival:shot;if(!o){b.visible=false;continue;}
   const until=Math.min(o.age+dt,o.duration),sub=Math.max(1,Math.ceil((until-o.age)*120));
   let p=null,hitCover=false,hits=false,shielded=false;
   const ownCovered=!exposed(),enemyCovered=!showEnemy&&snowShelter8(body.position,playerAim);
   for(let k=1;k<=sub;k++){
    const now=o.age+(until-o.age)*k/sub;{
     const atEnd=now>=o.duration-1e-8;
     p=atEnd?o.impact.p:snowArc8(o.aim,o.p,now);
     hitCover=atEnd&&o.impact.cover;
     const inReach=i?(p.y>.32&&p.y<(duckWanted&&!held&&peek===0?.95:1.75)&&Math.hypot(p.x-playerAim.x,p.z-playerAim.z)<.77):
       (p.y>.27&&p.y<1.66+body.position.y&&Math.hypot(p.x-body.position.x,p.z-body.position.z)<.78);
     shielded=(i?ownCovered:enemyCovered)&&inReach;hits=!hitCover&&!shielded&&inReach;
    }
    if(hitCover||shielded||hits)break;
   }
   o.age=until;b.position.set(p.x,p.y,p.z);b.material=o.heavy?red:white;b.visible=true;
   if(hitCover||shielded||hits||o.age>=o.duration){
     if((hitCover||shielded)&&!ending)notice.textContent=i?'掩体挡住了雪球。可以等她缩回去，再换位置。':'雪球被掩体挡住了，换个角度或等阿燕探身。';
     if(hits&&!ending){if(i){opponent++;notice.textContent='雪花飞到帽檐上了！阿燕 +1。';}
       else{own+=o.heavy?2:1;notice.textContent=o.heavy?'重投命中！小满 +2。':'打中袖口！小满 +1。';}}
     puff(p);b.visible=false;if(i)rival=null;else shot=null;
   }
  }
  if(blip>0&&dust){
   blip=Math.max(0,blip-dt);const f=1-blip/.34;
   burst.visible=blip>0;popM.opacity=1-f;
   for(let i=0;i<burst.count;i++){const a=i*2.39996;
    dummy.position.set(dust.x+Math.cos(a)*f*(.25+(i%3)*.15),dust.y+Math.sin(f*Math.PI)*(.12+(i%4)*.1),dust.z+Math.sin(a)*f*.53);
    dummy.updateMatrix();burst.setMatrixAt(i,dummy.matrix);}
   burst.instanceMatrix.needsUpdate=true;
  }
  if(!ending&&(own>=5||opponent>=5||roundLeft<=0))finish();
  const preview=held?charge:.36,shown=!ending&&!shot&&(held||!duckWanted);
  line.visible=landing.visible=shown;
  if(shown){
   const impact=snowPreview8(playerAim,preview),dur=impact.time;let distance=0,previous=null;for(let j=0;j<52;j++){const p=snowArc8(playerAim,preview,dur*j/51);if(previous)distance+=Math.hypot(p.x-previous.x,p.y-previous.y,p.z-previous.z);distances.setX(j,distance);attr.setXYZ(j,p.x,p.y,p.z);previous=p;}
   attr.needsUpdate=true;distances.needsUpdate=true;geometry.setDrawRange(0,52);
   const p=impact.p;landing.position.set(p.x,impact.cover?Math.max(.08,p.y):.035,p.z);
   const tint=heavySnow8(preview)?0xff5b41:0xffffe5;lineMat.color.setHex(tint);landing.material.color.setHex(tint);
  }
  const height=(duckWanted&&!held&&peek===0)?1.43:2.20;
  if(avatar){avatar.rotation.y=-playerAim.yaw;if(avatarBody&&duckWanted&&!held&&peek===0)avatarBody.position.y-=.48;}
  const eyeX=playerAim.x-Math.sin(playerAim.yaw)*2.15+Math.cos(playerAim.yaw)*.39;
  const eyeZ=playerAim.z+Math.cos(playerAim.yaw)*2.15+Math.sin(playerAim.yaw)*.39;
  camera.position.set(eyeX,height,eyeZ);
  look.set(playerAim.x+Math.sin(playerAim.yaw)*Math.cos(playerAim.pitch)*13,1.54+Math.sin(playerAim.pitch)*13,playerAim.z-Math.cos(playerAim.yaw)*Math.cos(playerAim.pitch)*13);
  camera.lookAt(look);showPower();
 }
 function motion(e){
  if(!active||!tilting||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
  gotMotion=true;if(!baseline){baseline=[e.gamma,e.beta,playerAim.yaw,playerAim.pitch];return;}
  playerAim.yaw=baseline[2]+(e.gamma-baseline[0])*.026;
  playerAim.pitch=baseline[3]-(e.beta-baseline[1])*.012;clampAim();
 }
 tilt.onclick=async()=>{
  if(tilting){tilting=false;baseline=null;window.removeEventListener('deviceorientation',motion);tilt.textContent='晃手机瞄准';return;}
  const D=window.DeviceOrientationEvent;
  if(!D){notice.textContent='这台设备不能感应倾斜，拖动画面也能瞄准。';return;}
  try{if(typeof D.requestPermission==='function'&&await D.requestPermission()!=='granted')throw Error();}catch{notice.textContent='没有开启倾斜权限，仍可以拖动瞄准。';return;}
  if(!active)return;
  tilting=true;gotMotion=false;baseline=null;tilt.textContent='关闭倾斜';
  window.addEventListener('deviceorientation',motion);
  setTimeout(()=>{if(active&&tilting&&!gotMotion)notice.textContent='设备没有送来倾斜数据，仍可拖动瞄准。';},2200);
 };
 end.onclick=close;center.onclick=resetAim;retry.onclick=resetRound;crouch.onclick=()=>{duckWanted=!duckWanted;showPower();};
 hold.onclick=e=>{if(e.detail===0&&!held){begin();charge=.55;release();}};
 function pointerStart(e,fire){
  if(!active||e.button>0)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,fire});e.currentTarget?.setPointerCapture?.(e.pointerId);
  if(fire)begin();e.preventDefault();
 }
 function pointerMove(e){
  const p=pointers.get(e.pointerId);if(!active||!p)return;aimDrag(e.clientX-p.x,e.clientY-p.y);
  p.x=e.clientX;p.y=e.clientY;
 }
 function pointerEnd(e,shoot){const p=pointers.get(e.pointerId);if(!p)return;pointers.delete(e.pointerId);if(p.fire){if(shoot)release();else cancel();}}
 for(const [surface,fire] of [[canvas,false],[hold,true]]){
   surface.addEventListener('pointerdown',e=>pointerStart(e,fire));
   surface.addEventListener('pointermove',pointerMove);
   surface.addEventListener('pointerup',e=>pointerEnd(e,true));
   for(const n of ['pointercancel','lostpointercapture'])surface.addEventListener(n,e=>pointerEnd(e,false));
 }
 addEventListener('keydown',e=>{
   if(!active||e.defaultPrevented)return;
   if(e.code==='Escape'){close();e.preventDefault();return;}
   if(e.code==='KeyC'&&!e.repeat){duckWanted=!duckWanted;showPower();e.preventDefault();return;}
   if(e.code==='Space'&&(!/BUTTON/.test(e.target?.tagName||'')||e.target===hold)){if(!e.repeat)begin();e.preventDefault();return;}
   const delta={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.code];
   if(delta){e.preventDefault();aimDrag(...delta);}
 });
 addEventListener('keyup',e=>{if(active&&e.code==='Space'){e.preventDefault();release();}});
 addEventListener('blur',()=>{if(active){pointers.clear();cancel();}});
 return {open,close,update,blocks,get speed(){return duckWanted&&!held&&peek===0?3.15:4.45;},get active(){return active;}};
}
