import * as THREE from './vendor/three.module.js';
import {createInput} from './input.js';
import {LEVELS,buildWorld} from './world.js';
import * as paint from './combat.js';
const {createArena}=paint;
const LOADOUTS=paint.LOADOUTS??[];
import {createUI} from './ui.js';
import {createFX} from './fx.js';
import {createBubbles} from './bubbles.js';
import {createLoot} from './loot.js';
import {createBuffs,describeBonus} from './buffs.js';
import {createNameplates} from './nameplates.js';
import {createHaptics} from './haptics.js';
import {createSoundtrack} from './soundtrack.js';

const root=document.querySelector('#app'),canvas=document.querySelector('#game'),boot=document.querySelector('#boot');
const KEY='team-arena-ten.v1';
const emptyRun=()=>({checkpoint:0, elapsed:0, hits:0, shots:0, best:0, last:0, finished:0, sensitivity:1, reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches, sound:true, music:true, loadout:'field', dropSeed:0, haptics:true, cameraPulse:true});
let storageOK=true;
function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||'{}');
    const d=emptyRun();
    if(saved && typeof saved==='object'){
      for(const k of ['elapsed','hits','shots','best','last','finished'])if(Number.isFinite(saved[k])&&saved[k]>=0)d[k]=saved[k];
      if(Number.isInteger(saved.checkpoint)&&saved.checkpoint>=0&&saved.checkpoint<=10)d.checkpoint=saved.checkpoint;
      if(Number.isFinite(saved.sensitivity))d.sensitivity=Math.max(.35,Math.min(2,saved.sensitivity));
      if(typeof saved.sound==='boolean')d.sound=saved.sound;
      d.music=typeof saved.music==='boolean'?saved.music:d.sound;
      if(LOADOUTS.some(item=>item.id===saved.loadout))d.loadout=saved.loadout;
      if(Number.isInteger(saved.dropSeed))d.dropSeed=saved.dropSeed;
      if(typeof saved.reducedMotion==='boolean')d.reducedMotion=saved.reducedMotion;
      if(typeof saved.haptics==='boolean')d.haptics=saved.haptics;
      if(typeof saved.cameraPulse==='boolean')d.cameraPulse=saved.cameraPulse;
    }
    return d;
  }catch{return emptyRun();}
}
const save=load();
const music=createSoundtrack(root,save);
function persist(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch{storageOK=false;}}
let mode='title',arena=null,world=null,fx=null,renderer=null,floor=0,lastFrame=0,runStart=0;
let hasLock=false,lastFeedback='',feedbackUntil=0,currentPulse=0,won=false,worldCleared=false,bullUntil=0;
let contextLost=false,needsFrame=true;
let arrival=null,arrivalUntil=0,impact=null,impactUntil=0,impactId=0;
let cameraBeatAt=-Infinity,cameraBeatSize=0,cameraBeatSide=1;
const opts={sensitivity:save.sensitivity,mobile:matchMedia('(pointer: coarse)').matches,aspect:1,fov:70,team:true,loadout:save.loadout};
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(72,1,.045,95);
camera.rotation.order='YXZ';
scene.add(camera);
const bubbles=createBubbles(THREE,root,camera);
const loot=createLoot(THREE,scene,LOADOUTS),buffs=createBuffs(THREE,scene);
const names=createNameplates(THREE,root,camera), hap=createHaptics(window);
const ui=createUI(root,{start,resume,retry,title,settings,equip});
const input=createInput(canvas,root,{isActive:()=>mode==='playing'});
boot?.remove();

function equip(id){
  if(!LOADOUTS.some(item=>item.id===id)||mode==='playing')return false;
  if(mode==='pause'&&arena?.equip&&arena.equip(id)===false)return false;
  opts.loadout=save.loadout=id;
  persist();
  return true;
}
function settings(changes){
  if(Number.isFinite(changes?.sensitivity))opts.sensitivity=save.sensitivity=Math.max(.35,Math.min(2,changes.sensitivity));
  if(typeof changes?.reducedMotion==='boolean')save.reducedMotion=changes.reducedMotion;
  if(typeof changes?.sound==='boolean'){save.sound=changes.sound;fx?.soundOn(save.sound);if(save.sound)fx?.unlock();}
  if(typeof changes?.haptics==='boolean'){save.haptics=changes.haptics;if(!save.haptics)hap.stop();}
  if(typeof changes?.cameraPulse==='boolean')save.cameraPulse=changes.cameraPulse;
  if(typeof changes?.music==='boolean')save.music=changes.music;
  music.settings(save);
  if(save.reducedMotion)hap.stop();
  persist();
}
function boot3D(){
  if(renderer)return true;
  try{
    renderer=new THREE.WebGLRenderer({canvas,antialias:!opts.mobile,powerPreference:'high-performance',alpha:false});
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.24;
    fx=createFX(THREE,scene,camera);
    fx.soundOn(save.sound);
    resize();
    return true;
  }catch(e){
    fx?.dispose?.();renderer?.dispose?.();fx=null;renderer=null;
    console.error(e);setMode('error','此浏览器无法开启 WebGL。请用支持硬件加速的浏览器重新打开。');
    return false;
  }
}
function resize(){
  if(!renderer)return;
  const rect=root.getBoundingClientRect();
  const w=Math.max(1,rect.width),h=Math.max(1,rect.height);
  const cap=opts.mobile?1.55:1.65;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,cap,Math.sqrt(2400000/(w*h))));
  renderer.setSize(w,h,false);needsFrame=true;
  opts.aspect=camera.aspect=w/h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize',resize,{passive:true});
function isTouch(){return root.dataset.input==='touch'||(root.dataset.input!=='mouse'&&opts.mobile);}
function snapshot(extra={}){
  const s=arena?.state,level=LEVELS[floor],now=performance.now();
  const boss=s?.bots.find(b=>b.type==='boss'&&b.hp>0);
  const angle=s?Math.atan2(level.exit[0]-s.x,s.z-level.exit[1])+s.yaw:0;
  const bearing=Math.atan2(Math.sin(angle),Math.cos(angle));
  const lastBot=s?.remaining===1?s.bots.find(b=>b.hp>0):null;
  const targetAngle=lastBot?Math.atan2(lastBot.x-s.x,s.z-lastBot.z)+s.yaw:0;
  const targetBearing=lastBot?Math.atan2(Math.sin(targetAngle),Math.cos(targetAngle)):null;
  const targetDistance=lastBot?Math.hypot(lastBot.x-s.x,lastBot.z-s.z):null;
  const threat=Boolean(s?.bots.some(b=>b.hp>0&&b.windup>.14&&b.zoneRadius>0&&Number.isFinite(b.targetX)&&Math.hypot(s.x-b.targetX,s.z-b.targetZ)<b.zoneRadius));
  const buff=mode==='playing'?s?.buff:null;
  const gearCard=s?.pickupPreview,gear=gearCard?LOADOUTS.find(k=>k.id===gearCard.kit):null;
  return {
    buffs:buff?[{id:buff.id,title:buff.name,remaining:buff.left,duration:buff.duration,color:buff.color}]:[],
    loadout:mode!=='title'&&typeof s?.loadout==='string'?s.loadout:save.loadout,loadouts:LOADOUTS,
    pickup:s?.pickup?LOADOUTS.find(k=>k.id===s.pickup.kit)?.name:null,
    pickupId:s?.pickup?.id,
    gearPreview:gear?{...gear,dropId:gearCard.id}:null,
    buffPreview:describeBonus(s?.buffPreview),
    buffPickup:describeBonus(s?.buffPickup),
    useToast:now<feedbackUntil&&/^(已拾取|已获得) · /.test(lastFeedback)?lastFeedback:'',
    bullseye:now<bullUntil, score:s?.score??0, impact:now<impactUntil?impact:null, arrival:now<arrivalUntil?arrival:null,
    floor:floor+1,name:level.name,brief:level.brief,nextName:LEVELS[floor+1]?.name,nextBrief:LEVELS[floor+1]?.brief,health:s?.health??100,energy:s?.energy??18,
    capacity:s?.capacity??18,charging:Boolean(s?.charging),chargeProgress:s?.charging?1-s.charging/(s.chargeDuration||1.05):0,
    remaining:s?.remaining??paint.rosterSize(level,floor),cleared:s?.cleared??false,aim:s?.aim??false,
    nearExit:Boolean(s?.atExit??(s&&Math.hypot(s.x-level.exit[0],s.z-level.exit[1])<2.2)),
    bossHp:boss?.hp??0,bossMaxHp:boss?.maxHp??0,bossPhase:boss?.phase??0,bearing,threat,targetBearing,targetDistance,
    mobile:isTouch(),time:mode==='victory'?runStart+(s?.time??0):(s?.time??0),elapsed:runStart+(s?.time??0),
    checkpoint:save.checkpoint,best:save.best,feedback:now<feedbackUntil?lastFeedback:'',
    sensitivity:save.sensitivity,reducedMotion:save.reducedMotion,sound:save.sound,music:save.music,haptics:save.haptics,hapticSupported:hap.supported,cameraPulse:save.cameraPulse,
    totalShots:save.shots+(s?.shots??0),totalHits:save.hits+(s?.hits??0),
    onTarget:Boolean(s?.onTarget),combo:s?.combo??0,storageOK,...extra
  };
}
function setMode(nextMode,error){
  mode=nextMode;
  music.setMode(mode,floor);
  root.dataset.gameMode=nextMode;needsFrame=true;
  if(nextMode!=='playing'){input.reset();input.unlock();names.clear();hap.stop();}
  ui.show(nextMode,snapshot(error?{error,feedback:error}:undefined));
}
function entry(f,seamless=false){
  if(contextLost){setMode('error','图形连接中断，请刷新此页面。');return;}
  const carry=seamless&&arena?.state.buff?{...arena.state.buff}:null;
  opts.fov=70;opts.loadout=save.loadout;opts.dropSeed=save.dropSeed;floor=f;arena=createArena(LEVELS[floor],floor,opts);
  buffs.reset(arena.state,LEVELS[floor],floor,save.dropSeed);
  if(carry?.left>0)arena.state.buff=carry;
  if(world)world();
  world=buildWorld(THREE,scene,LEVELS[floor],floor);
  worldCleared=false;
  bubbles.reset();loot.reset();names.reset(floor);bullUntil=0;impact=null;impactUntil=0;cameraBeatAt=-Infinity;
  if(seamless){
    input.floorBoundary?.();
    arrival={floor:floor+1,name:LEVELS[floor].name,brief:LEVELS[floor].brief};
    arrivalUntil=performance.now()+2400;
  }else{arrival=null;arrivalUntil=0;}
  fx.reset(arena.state);
  music.floor(floor);
  lastFeedback=runStart===0?'彩弹团建 · 命中队服留色，记满得分':'';feedbackUntil=performance.now()+3300;currentPulse=0;delete root.dataset.impact;
  camera.fov=70; camera.updateProjectionMatrix();
  cameraPose(arena.state,0);
  if(!seamless){
    setMode('playing');
    fx.unlock();
    if(!isTouch())input.lock();
  }
}
function start(resumeSaved=false){
  if(!boot3D())return;
  if(!resumeSaved||!save.checkpoint){
    save.checkpoint=1;save.elapsed=0;save.hits=0;save.shots=0;save.dropSeed=(Math.random()*0xffffffff)|0;persist();
  }
  runStart=save.elapsed;won=false;
  entry(save.checkpoint-1);
}
function retry(){if(renderer)entry(floor);}
function resume(){
  if(!arena||contextLost)return;
  setMode('playing');fx?.unlock();
  if(!isTouch())input.lock();
}
function title(){arrival=null;arrivalUntil=0;setMode('title');}
function transition(){
  if(mode!=='playing'||won)return;
  const s=arena.state,elapsed=runStart+s.time;
  if(floor===9){
    save.checkpoint=0;save.elapsed=0;save.last=elapsed;save.finished+=1;
    if(!save.best||elapsed<save.best)save.best=elapsed;
    won=true;persist();setMode('victory');
  }else{
    // Change checkpoint only when the player uses the unlocked elevator.
    save.checkpoint=floor+2;save.elapsed=elapsed;save.hits+=s.hits??0;save.shots+=s.shots??0;persist();
    runStart=elapsed;
    // Remain in playing: no dialog, no pointer-lock reset, no second activation.
    entry(floor+1,true);
  }
}
function cameraPose(s,dt){
  camera.position.set(s.x,1.65,s.z);
  // A small local-axis roll gives paint confirmation a tactile visual beat
  // without changing the centre ray, player heading, or simulation.
  const age=(performance.now()-cameraBeatAt)/1000;
  const roll=save.cameraPulse&&!save.reducedMotion&&age>=0&&age<.185&&!(s.aim&&opts.mobile)?
    cameraBeatSide*cameraBeatSize*Math.sin(age*30)*Math.exp(-age*21):0;
  camera.rotation.set(s.pitch,s.yaw,roll,'YXZ');
  // Aim itself is a gentle optical crop, not a camera lurch.
  const medium=70,focus=Math.max(opts.mobile?43:36,s.aimFov??52),target=s.aim?focus:medium;
  const base=camera.aspect<1?target+5:target;
  const desired=save.reducedMotion?base:THREE.MathUtils.lerp(camera.fov,base,1-Math.exp(-dt*13));
  if(Math.abs(desired-camera.fov)>.018){camera.fov=desired;camera.updateProjectionMatrix();}
  opts.fov=camera.fov;
}
function feedback(s){
  const now=performance.now();
  const badge=s.events.find(e=>e.type==='hit'&&e.bullseye);
  const out=s.events.find(e=>e.type==='down');
  const mark=s.events.find(e=>e.type==='hit');
  const kind=out?'out':badge?'bullseye':
    mark?'hit':s.events.some(e=>e.type==='hurt')?'hurt':
    s.events.some(e=>e.type==='pulse')?'miss':null;
  if(kind){
    if(kind!=='miss')hap.play(kind,{enabled:save.haptics,reducedMotion:save.reducedMotion,mobile:isTouch()});
    const rank={miss:0,hurt:1,hit:2,bullseye:3,out:4};
    // A new confirmed player tag always supersedes an older round's toast.
    if(now>=impactUntil||!impact||kind==='miss'||['hit','bullseye','out'].includes(kind)||rank[kind]>=rank[impact.kind]){
      if(kind==='miss'){bullUntil=0;delete root.dataset.impact;currentPulse=0;}
      const hit=out||badge||mark;
      impact={kind,id:++impactId,bonus:badge?.bonus??0,hp:hit?.hp,maxHp:hit?.maxHp,amount:hit?.amount,
        refillInterrupted:s.events.some(e=>e.type==='hit'&&e.refillInterrupted)};
      if(kind!=='miss'&&now-cameraBeatAt>80){
        cameraBeatAt=now;
        cameraBeatSide*=-1;
        cameraBeatSize={hit:.0044,out:.0088,bullseye:.0068,hurt:.0082}[kind]??0;
      }
      impactUntil=now+({miss:78,hurt:175,hit:impact.refillInterrupted?430:225,out:420,bullseye:630}[kind]);
    }
  }
  for(const e of s.events){
    const p=e.type;
    if(e.bullseye&&!out){bullUntil=now+760;}
    if(out)bullUntil=0;
    if(p==='pickup'&&LOADOUTS.some(k=>k.id===e.kit)){opts.loadout=save.loadout=e.kit;persist();}
    const msg=p==='buff'?('已获得 · '+e.name+' '+Math.ceil(e.duration)+' 秒'):p==='pickup'?'已拾取 · '+(LOADOUTS.find(k=>k.id===e.kit)?.name||'彩弹装备'):p==='down'&&e.bullseye?'对手出局 · 胸牌 ＋'+(e.bonus??35):e.bullseye?'胸牌正中 ＋'+(e.bonus??35):p==='clear'?'本层通过 · 前往电梯前的绿色地垫':p==='down'?'对手出局':p==='charge'?'能量补充中':p==='hurt'?'队服被染色':p==='hit'?'命中':p==='miss'?(e.reason==='screen'?'隔断挡住彩弹':e.reason==='protected'?'打到护具 · 不计分':e.reason==='range'?'距离太远 · 未命中':''):'';
    if(msg){lastFeedback=msg;feedbackUntil=performance.now()+(p==='clear'?3600:(p==='pickup'||p==='buff')?1700:680);}
    // These data flags only drive CSS game feedback and never intercept input.
    if(p==='hit'||p==='down'||p==='hurt')root.dataset.impact=p;
    if(p==='hit'||p==='down'||p==='hurt')currentPulse=performance.now()+130;
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')setMode('pause');});
window.addEventListener('blur',()=>{if(mode==='playing'&&!isTouch())setMode('pause');});
document.addEventListener('pointerlockchange',()=>{
  const now=document.pointerLockElement===canvas;
  if(hasLock&&!now&&mode==='playing')setMode('pause');
  hasLock=now;
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;setMode('error','图形连接中断，请刷新页面。当前层的检查点已保留。');});
canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;setMode('title');});
function loop(t){
  requestAnimationFrame(loop);
  const dt=Math.min(.045,Math.max(.001,(t-(lastFrame||t-16.67))/1000));lastFrame=t;
  if(!renderer||!arena||contextLost)return;
  if(mode==='playing'){
    const moves=input.read();
    if(moves.pause){setMode('pause');return;}
    opts.mobile=isTouch();
    arena.step(dt,moves);
    const s=arena.state;
    buffs.update(s,save.reducedMotion,{mobile:opts.mobile,interact:moves.interact,
      useTarget:moves.useTarget??(s.events.some(e=>e.type==='pickup')?'gear':null)});
    music.update(s);
    feedback(s);
    cameraPose(s,dt);
    if(currentPulse&&t>=currentPulse){delete root.dataset.impact;currentPulse=0;}
    if(s.cleared!==worldCleared){worldCleared=s.cleared;world?.setUnlocked?.(worldCleared);}
    world?.update?.(s.time,save.reducedMotion);
    fx.update(dt,s,moves,{reducedMotion:save.reducedMotion,mobile:opts.mobile});
    loot.update(s,save.reducedMotion);
    bubbles.update(s,{mobile:opts.mobile});
    names.update(s,{mobile:opts.mobile,reducedMotion:save.reducedMotion,level:LEVELS[floor]});
    if(s.dead){setMode('failed');}
    else if(s.events.some(e=>e.type==='exit'))transition();
    if(mode==='playing')ui.update(snapshot());
  }
  if(mode!=='title'&&(mode==='playing'||needsFrame)){renderer.render(scene,camera);needsFrame=false;}
}
setMode('title');
requestAnimationFrame(loop);
