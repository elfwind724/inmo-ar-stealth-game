import * as T from './vendor/three.module.js';
import {createViewpoint} from './viewpoint.js';
import {createStreetAudio12} from './street-audio12.js';
import {makeWorld} from './world.js';
import {makeStreetArt13,addArtCollision13} from './street-art13.js';
import {makeStreetLight13} from './street-light13.js';
import {makeWeather,weatherAt} from './weather.js';
import {createMarbles,createMarbleCorner,marbleSpot} from './marbles.js';
import {HERO,CHAPTER,CHAPTER_TITLE,chapterLines} from './chapter88.js';
import {createRPG88} from './rpg88.js';
import {createJournal88} from './journal88.js';
import {makeCity88,STOPS} from './city88.js';
import {createFerry88} from './ferry88.js';
import {SIDE_SPOTS,makeSide88} from './side88.js';
import {createRace7,RACE_SPOT} from './race7.js';
import {createRide7,BUDDY_SPOT} from './ride7.js';
import {createAlley7,alleySpot} from './alley7.js';
import {createRepair7,REPAIR_SPOT} from './repair7.js';
import {createLife7,createJianziCorner,lifeSpot} from './life7.js';
import {installUI8} from './ui8.js';
import {createSaveSlots11} from './saves11.js';
import {installStreetZoom} from './zoom11.js';
import {createBikeSpeed11} from './bikespeed11.js';
import {updateStoryArt9} from './storyart9.js';
import {createStreetDialog9} from './streetdialog9.js';
import {installGroundCollision9,installStreetSigns9,unstickGround9} from './groundcollision9.js';
import {createStreetGuide8,makeActivitySigns8} from './streetguide8.js';
import {createTape8,tapeSpot8} from './tape8.js';
import {createSnowfight8,snowSpot8} from './snowfight8.js';
import {makeSnowTracks} from './winter.js';
import {addStreetDetails} from './street-life.js';
import {makeStreetPeople} from './street-people.js';
import {buildHuman, buildBicycle, poseRider,poseStride,attachWinterCoat} from './figures.js';
const $=id=>document.getElementById(id), clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const spots=[
 {id:'intro',name:'台北一村',char:'妈妈',x:-70,z:24,line:'伢，过早了冒？先到街口去，你周姨等你咧。',next:'到街口找周姨，接一网兜汽水'},
 {id:'market',name:'街口汽水铺',char:'周姨',x:-40,z:4,line:'二厂汽水装好了。骑慢点，莫把瓶子颠破了！',next:'把冰汽水送到修理铺'},
 {id:'delivery',name:'老街修理铺',char:'修车师傅',x:-4,z:-38,line:'哎呀，来得正好！给你留了一瓶，拿到码头上去喝。',next:'去民生路客运码头看轮渡'},
 {id:'dock',name:'民生路客运码头',char:'码头拐子',x:64,z:0,line:'船要拢岸了，往后头站一哈。听，拉汽笛了！',next:'在岸边喝汽水，等江灯亮起来'},
 {id:'finish',name:'汉口江边',char:'我',x:67,z:9,line:'一口汽水还冒喝完，江那边的灯就亮了。',next:'汽水送到了。继续骑车逛汉口，找三处街声。'}
];
const extras=[
 {id:'vendor1',name:'过早摊',char:'过早摊主',x:-48,z:9,line:'擦油！擦油！热汤粉来了啊！'},
 {id:'vendor2',name:'冰棒车',char:'冰棒小贩',x:-6,z:44,line:'绿豆冰棒，冰棒啊！'},
 {id:'vendor3',name:'磨剪子',char:'磨刀师傅',x:40,z:43,line:'磨剪子咧，戗菜刀！'}
];
const slots11=createSaveSlots11(),gameStore11=slots11.storage;
const rpg=createRPG88({storage:gameStore11}), demoRpg=createRPG88({storage:null});
const storyKey='hankou1988-chapter-v1',sideKey='hankou1988-bottles-v1';
let sideStage=0;
try{sideStage=clamp(Number(gameStore11?.getItem(sideKey))||0,0,3)|0;}catch{}
const carried88=rpg.view().bottle;
if(carried88==='held')sideStage=2;
if(carried88==='done')sideStage=3;
if(carried88==='none'&&sideStage>=2){rpg.pickupBottle?.();if(sideStage===3)rpg.returnBottle?.();}
const setSide=n=>{sideStage=n;try{gameStore11?.setItem(sideKey,String(n));}catch{}};
const start={x:-72,z:24,yaw:Math.PI*.24}, KEY='hankou1988-world-v7';
const LEGACY_KEY='hankou1988-save-v1';
let saved={};try{saved=JSON.parse(gameStore11?.getItem(KEY)||gameStore11?.getItem(LEGACY_KEY)||'{}')||{}}catch{}
const WEATHER_MODES=['auto','rain','dusk','clear','snow'];
const S={weatherMode:WEATHER_MODES.includes(saved.weatherMode)?saved.weatherMode:'auto',outside:0,x:Number.isFinite(saved.x)?clamp(saved.x,-94,70):start.x,z:Number.isFinite(saved.z)?clamp(saved.z,-84,84):start.z,yaw:Number.isFinite(saved.yaw)?saved.yaw:start.yaw,step:clamp(Number(saved.step)||0,0,5)|0,seen:new Set(Array.isArray(saved.seen)?saved.seen.filter(id=>extras.some(o=>o.id===id)):[]),ride:false,started:false,muted:saved.muted===true,musicOff:saved.musicOff===true,t:0,sunset:0,dialogue:null,clip:null,near:null};
let storyStep=0;
try{storyStep=clamp(Number(gameStore11?.getItem(storyKey))||0,0,CHAPTER.length)|0;}catch{}
S.step=storyStep;
const people88=[
 {id:'mum',name:'跟妈妈说说话',x:-69.1,z:23.75,after:1,lines:['妈妈｜修录音机的事，你从小就比我有耐心。你跟你爸啊，要是也能这样慢慢修就好了。','小满｜那总要有个人先递扳手。']},
 {id:'repairman',name:'看看师傅在做什么',x:-2.38,z:-38.9,after:3,lines:['师傅｜手艺不是把机器拧紧，是晓得哪颗螺丝不能硬拧。','小满｜你又在讲我爸？','师傅｜我讲眼镜腿。你倒蛮会对号。']},
 {id:'agent',name:'托码头拐子捎回信',x:65.14,z:.6,after:5,lines:['码头拐子｜这盘带子轻得很，我看你倒攥了一手汗。放心，这一趟我亲手给他。','小满｜好。你叫他莫把 B 面盖住了。']}
];
const shop={id:'shop',name:'周姨的汽水铺 · 买东西',x:-42.5,z:5};
const scene=new T.Scene();
scene.background=new T.Color('#edc19a');
scene.fog=new T.FogExp2('#dfba9e',.0068);
const skyColor={top:{value:new T.Color('#7599a8')},horizon:{value:new T.Color('#efc7a1')},sunward:{value:new T.Color('#ffe4ad')},direction:{value:new T.Vector3(.48,.15,-.84).normalize()},cloud:{value:0},clock:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(190,40,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:skyColor,toneMapped:false,
 vertexShader:`varying vec3 vDir; void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 vDir; uniform vec3 top,horizon,sunward,direction;uniform float cloud,clock;
 float hv(vec2 p){return fract(sin(dot(p,vec2(17.12,151.79)))*43758.5453);}
 float n2(vec2 p){
   vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hv(i),hv(i+vec2(1.,0.)),f.x),mix(hv(i+vec2(0.,1.)),hv(i+vec2(1.,1.)),f.x),f.y);
 }
 void main(){
   vec3 d=normalize(vDir);
   float h=pow(clamp(d.y+.015,0.,1.),.58);
   float g=max(0.,dot(d,direction));
   vec3 c=mix(horizon,top,h);
   c=mix(c,sunward,pow(g,10.)*(.69-.44*cloud));c+=vec3(.135,.071,.018)*pow(g,128.)*(1.-cloud);
   if(d.y>.008){
     vec2 p=d.xz/(d.y+.19)*2.45+vec2(clock*.018,clock*.008);
     float f=n2(p)*.61+n2(p*2.28)*.26+n2(p*5.04)*.13;
     float rim=mix(.60,.29,cloud),mass=smoothstep(rim,rim+.23,f)*smoothstep(.012,.13,d.y);
     vec3 cloudWhite=mix(horizon,sunward,.22+pow(g,6.)*.42);
     vec3 fogCloud=mix(horizon,top,.42+cloud*.34);
     c=mix(c,mix(cloudWhite,fogCloud,cloud*.82+smoothstep(.61,.89,f)*.13),mass*(.52+cloud*.37));
   }
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`
}));
sky.renderOrder=-100;
scene.add(sky);
const camera=new T.PerspectiveCamera(64,1,.1,225);
let render,frameAvg=.018,qualityTime=0;
const baseRatio=Math.min(devicePixelRatio||1,1.45);
try{
 render=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 render.setPixelRatio(baseRatio);render.outputColorSpace=T.SRGBColorSpace;
 render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.13;
 $('view').append(render.domElement);
}catch(err){$('start').disabled=true;$('start').textContent='当前浏览器无法启动 3D';$('start').insertAdjacentHTML('afterend','<p>请试试用支持 WebGL 的 Safari 或 Chrome 打开。</p>');throw err;}
const hemi=new T.HemisphereLight(0xe1edf6,0xb48566,2.0);scene.add(hemi);
const riverBounce=new T.DirectionalLight(0xadd8ec,.36);riverBounce.position.set(84,7,6);scene.add(riverBounce);
const sun=new T.DirectionalLight(0xffd19a,2.25);sun.position.set(67,37,-94);scene.add(sun);
const orb=new T.Mesh(new T.SphereGeometry(2.15,32,16),new T.MeshBasicMaterial({color:0xffe1a2,fog:false,toneMapped:false}));orb.position.set(87,23,-137);scene.add(orb);
const legacyArt13=new URL(location.href).searchParams.get('art')==='legacy';
const W=makeWorld(T,scene,{art:!legacyArt13})||{}; const solids=W.solids||[];
const streetLight13=legacyArt13?null:makeStreetLight13(T,scene,{sun,hemi,bounce:riverBounce});
const streetArt13=legacyArt13?null:makeStreetArt13(T,scene,{season:W.snowSurface,legacyFront:W.heroFront13,legacySide:W.sideFront13,onReady(name){addArtCollision13(solids,name);unstickGround9(solids,S,S.ride?.58:.36);}});
let winterTour=false,riverView=false,demoBus=false,demoSnow=false,artTour13=false,courtyardArt13=false;
let race8,buddy8,alley8,repair8,life8,jianziCorner8,tape8,snow8,guide8,guideTarget8=null;
const activity8=[
 {key:'race',spot:RACE_SPOT,label:'街坊单车赛',place:'汉正街西口',kind:'ride'},
 {key:'ride',spot:BUDDY_SPOT,label:'约伴溜街',place:'台北一村门口',sign:'伴',kind:'ride'},
 {key:'cards',spot:alleySpot,label:'拍洋画',place:'台北路巷口',sign:'画',kind:'play'},
 {key:'repair',spot:REPAIR_SPOT,label:'学徒修理',place:'老街修理铺',sign:'修',kind:'work'},
 {key:'jianzi',spot:lifeSpot,label:'踢毽子',place:lifeSpot.place||'台北一村',sign:'踢',kind:'play'},
 {key:'noodles',spot:SIDE_SPOTS[0],label:'拌热干面',place:'早点摊',kind:'work'},
 {key:'snow',spot:snowSpot8,label:'打雪仗',place:'汉正街空场',sign:'雪',kind:'play',signOffset:{x:-.2,z:2.45}},
 {key:'tape',spot:tapeSpot8,label:'辨街声',place:'民生路江边',sign:'录',kind:'work'},
 {key:'marbles',spot:marbleSpot,label:'打珠子',place:'台北一村院门',kind:'play'},
];
const activityById=id=>activity8.find(x=>x.key===id||x.spot.id===id);
const inActivity8=()=>!!(life8?.isOpen()||alley8?.isOpen()||repair8?.isOpen()||buddy8?.isOpen||tape8?.isOpen());
const streetMode8=()=>S.started&&!winterTour&&!demoBus&&!artTour13&&!demoSnow;
const actualSave8=()=>streetMode8()&&!race8?.active&&!snow8?.active;
// An old save can predate the station. Move only a player whose saved feet are now inside its walls.
if(S.x>67.04&&Math.abs(S.z+17)<6.5)S.x=66.45;
installGroundCollision9(solids,S);
const weather=makeWeather(T,scene,{renderer:render,key:sun,hemi,bounce:riverBounce,orb,skyColor,mobile:window.matchMedia?.('(pointer: coarse)').matches||innerWidth<800});
const tracks=makeSnowTracks(T,scene);
const actor=new T.Group();scene.add(actor);
const {body,limbs}=buildHuman(T,{shirt:0x385e50,pants:0x44484b,skin:0xb67f5e,variant:0,bag:true});
actor.add(body);
const playerCoat=attachWinterCoat(T,body,limbs,0);
const {bike,rims,sodaCrate}=buildBicycle(T);
actor.add(bike);
const parked=bike.clone(true);parked.position.set(-73,.03,22);parked.rotation.y=-Math.PI/6;scene.add(parked);
const marker=new T.Group();scene.add(marker);
function flat(c){return new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false});}
const ring=new T.Mesh(new T.TorusGeometry(1.4,.052,8,36),flat(0xffc258));ring.rotation.x=-Math.PI/2;ring.position.y=.06;marker.add(ring);
const jewel=new T.Mesh(new T.OctahedronGeometry(.35),flat(0xffd28a));marker.add(jewel);
const details=addStreetDetails(T,scene);
const marbleCorner=createMarbleCorner(T,scene,buildHuman,attachWinterCoat);
const neighborhood=makeStreetPeople(T,scene,{buildHuman,attachWinterCoat,solids,spots,extras});
const streetDialog9=createStreetDialog9({T,camera,actors:neighborhood.actors,solids});
const city=makeCity88(T,scene,{world:W,buildHuman,attachWinterCoat,
 onBoard(){clear();stopSpeech();$('hud').hidden=true;},
 onExit(){heading=S.yaw;first=true;clear();$('hud').hidden=false;save();},notify:toast88});
const sideBadge=new T.Mesh(new T.OctahedronGeometry(.22),new T.MeshBasicMaterial({color:0xacdf9c}));sideBadge.position.set(-46.9,1.6,10.8);scene.add(sideBadge);
const shadowSurface=document.createElement('canvas');shadowSurface.width=64;shadowSurface.height=64;
const shade=shadowSurface.getContext('2d'),grad=shade.createRadialGradient(32,32,4,32,32,31);
grad.addColorStop(0,'rgba(40,31,24,.5)');grad.addColorStop(.42,'rgba(40,31,24,.28)');grad.addColorStop(1,'rgba(40,31,24,0)');
shade.fillStyle=grad;shade.fillRect(0,0,64,64);
const shadow=new T.Mesh(new T.PlaneGeometry(1.7,1.46),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowSurface),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
shadow.rotation.x=-Math.PI/2;scene.add(shadow);
const ferry=createFerry88({W,S,camera,rpg,horn,actor,shadow,
 canBoard:()=>streetMode8()&&!menuOpen()&&!race8?.active&&!buddy8?.active,
 onBoard(){clear();stopSpeech();$('hud').hidden=true;},
 onExit(){heading=S.yaw;first=true;clear();$('hud').hidden=false;save();},notify:toast88});

const touchInput=window.matchMedia?.('(pointer: coarse)');
let zoom11=null,bikeSpeed11=null,zoomBoom11=1;
const controls={keys:new Set(),joyX:0,joyY:0,joyID:null,lookID:null,lastLook:0,lastLookY:0};
const map=$('map'),mapCtx=map.getContext('2d'); let camPitch=3.2, heading=S.yaw, footPhase=0,riderPhase=0, oldTime=0,mapClock=0,saveClock=0,captionClock=0, first=true, soundMsg='';
const cameraMode=createViewpoint({camera,actor,body,button:$('viewpoint')});
function toggleView(){if(!S.started||menuOpen())return;zoom11?.cancel();cameraMode.toggle();first=true;}
$('viewpoint').onclick=toggleView;
const weatherButton=$('weather');
function weatherLabel(w){
 if(!weatherButton)return;
 const text=(S.weatherMode==='auto'?'自动·':'天气：')+w.label;
 if(weatherButton.textContent!==text)weatherButton.textContent=text;
 weatherButton.title=S.weatherMode==='auto'?'自动换天，轻触可切换到阵雨、雨后黄昏、晴和江雪':'轻触切换天气（含江雪）';
}
function cycleWeather(){
 S.weatherMode=WEATHER_MODES[(WEATHER_MODES.indexOf(S.weatherMode)+1)%WEATHER_MODES.length];
 weatherLabel(weatherAt(S.outside,S.weatherMode,S.sunset));save();
 if(S.started){safeAudio();ensureAtmo();}
}
weatherLabel(weatherAt(0,S.weatherMode,0));
if(weatherButton)weatherButton.onclick=cycleWeather;
const audioFiles=new Set();try{const j=await (await fetch('./audio/index.json')).json();for(const id of j)audioFiles.add(id)}catch{}
const hasSpoken='speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let voice=null,nativeVoice=null,sound=null,duckUntil=0,footSoundClock12=0;
const atmosphere={rain:null,wharf:null};
function ambience(url){
 const a=new Audio(url);a.loop=true;a.preload='auto';a.volume=0;
 let gain=null;
 if(sound){try{const source=sound.createMediaElementSource(a);gain=sound.createGain();gain.gain.value=0;source.connect(gain).connect(sound.destination);a.volume=1;}catch{}}
 return {a,gain};
}
function ensureAtmo(){
 if(!S.started||S.muted||document.hidden||!sound)return;
 for(const [id,file] of [['rain','rain-hankou.mp3'],['wharf','wharf-hankou.mp3']]){
   atmosphere[id]??=ambience('./audio/'+file);
   const x=atmosphere[id];if(x.a.paused!==false)x.a.play()?.catch(()=>{});
 }
}
function atmoVolume(){
 const duck=performance.now()<duckUntil,fade=duck ? .36 : menuOpen() ? .48 : 1;
 for(const [id,x] of Object.entries(atmosphere)){
  if(!x)continue;
  const distance=Math.hypot((S.x-67)*1.15,(S.z+4)*.5);
  const v=S.muted||document.hidden?0:(id==='rain'?weather.state.rain*.31:clamp(1-distance/31,0,1)*.37)*fade;
  if(x.gain){x.gain.gain.setTargetAtTime(v,sound.currentTime,.20);}else{x.a.volume=v;}
 }
}
function pauseAtmo(){for(const x of Object.values(atmosphere))if(x)x.a.pause();}
const marblePanel=$('marblePanel');
const menuOpen=()=>$('panel').open||marblePanel.open||storyScreen.open||side88.isOpen()||journal.isOpen()||city.onboard||ferry.active||inActivity8()||snow8?.active;
const nearShop=()=>!winterTour&&!demoBus&&Math.hypot(S.x+40,S.z-5)<6;
const journal=createJournal88({canOpen:()=>streetMode8()&&!menuOpen()&&!race8?.active&&!buddy8?.active,read:()=>({...rpg.view(),hero:HERO,mission:CHAPTER[S.step]||null,nearShop:nearShop()}),
 onAction:(action,id)=> typeof rpg[action]==='function'&&['buy','sell','use','learn'].includes(action)
   ?((action==='buy'||(action==='use'&&id==='empty'))&&!nearShop()?{ok:false,message:'走到周姨的汽水铺再交易。'}:rpg[action](id)):false,
 onOpen(){clear();stopSpeech();bgmVolume();},onClose(){clear();bgmVolume();}});
const side88=makeSide88({open(){clear();stopSpeech();},close(){clear();},complete(points){
 if(streetMode8()){report8('noodles',{score:points,won:points===3});if(points===3)rpg.event('side','noodles');}
}});
const storyScreen=$('story88');
let activeStory=null;
function toast88(msg){
 if(!msg)return;
 captionClock=5.5;$('caption').hidden=false;$('caption').textContent=msg;
}
function showStory88(){
 const {lines,index}=activeStory,raw=lines[index],cut=raw.indexOf('｜');
 const char=cut<0?'小满':raw.slice(0,cut),line=cut<0?raw:raw.slice(cut+1);
 $('story88Speaker').textContent=char;$('story88Text').textContent=line;
 $('story88Num').textContent=(index+1)+' / '+lines.length;
 updateStoryArt9({speaker:char,line,title:$('story88Title').textContent,lines,index});
 $('story88Next').textContent=index===lines.length-1?'继续':'下一句';
 S.dialogue={id:'chapter88-caption',char,line};
 if(!S.muted&&voice)speak(S.dialogue);
}
function story88({title,lines,done,trigger,main=false}){
 if(storyScreen.open)return;
 clear();safeAudio();stopSpeech();activeStory={lines,index:0,done,trigger,main};
 $('story88Kicker').textContent=main?'第一章 · '+CHAPTER_TITLE:'街坊故事';
 $('story88Title').textContent=title;
 storyScreen.showModal();bgmVolume();showStory88();$('story88Next').focus();
}
$('story88Next').onclick=()=>{
 if(!activeStory)return;
 if(activeStory.index+1<activeStory.lines.length){activeStory.index++;showStory88();return;}
 const done=activeStory.done;storyScreen.close();done?.();
};
storyScreen.addEventListener('close',()=>{const trigger=activeStory?.trigger;activeStory=null;clear();stopSpeech();bgmVolume();if(trigger?.isConnected&&!trigger.hidden&&!trigger.disabled)trigger.focus();});
function playChapter88(trigger){
 const i=S.step,o=CHAPTER[i];if(!o||winterTour)return;
 story88({title:o.title,lines:chapterLines(i,S.seen.size,marbleRecord.played>0),main:true,trigger,done(){
   S.step=i+1;storyStep=S.step;
   try{gameStore11?.setItem(storyKey,String(S.step));}catch{}
   rpg.event('chapter',o.id);
   if(i===3)horn();if(i===4)bell();
   toast88(S.step===CHAPTER.length?'第一章完 · 你仍可以在街上逛、见街坊。':'手记已更新');save();hud();
 }});
}
function talk88(o){
 let already=false;try{already=o.id==='agent'&&gameStore11?.getItem('hankou88-letter')==='1';}catch{}
 story88({title:o.name,lines:already?['码头拐子｜带子在路上了。江走他的，我走我的，迟早送到。']:o.lines,trigger:$('interact'),done(){
  rpg.event('talk',o.id);
  if(o.id==='agent'&&!already){try{gameStore11?.setItem('hankou88-letter','1');}catch{}rpg.event('side','letter');toast88('支线完成 · B 面回信');}
 }});
}
function useSide88(o){
 if(o.id==='noodles'){side88.open($('interact'));return;}
 if(o.id==='emptyBottle'){
   if(sideStage===1){if(rpg.pickupBottle&&!rpg.pickupBottle().ok)return;setSide(2);toast88('找到两只空汽水瓶，去找周姨。');}
   else toast88('墙边有个木箱，里头剩两只空瓶。');
   return;
 }
 const first=sideStage===0,ready=sideStage===2,finished=sideStage===3;
 const line=first?'修理铺把空瓶留下了。你顺路把两只捎回来，免得旁人当破烂收走。':ready?'瓶身冒磕着，瓶口也在。给你留了一张老票样，拿去耍。':finished?'你还真记得把瓶子送回来。喝汽水的人蛮多，记得还瓶子的没几个。':'空瓶在修理铺外头的木箱，蓝板凳旁边。';
 story88({title:'空瓶还要回家',lines:['周姨｜'+line],trigger:$('interact'),done(){
   if(first){setSide(1);toast88('支线已接 · 找修理铺旁的空瓶');}
   if(ready){if(rpg.returnBottle&&!rpg.returnBottle().ok)return;setSide(3);if(!rpg.returnBottle)rpg.event('side','bottles');toast88('支线完成 · 空瓶还要回家');}
 }});
}
const musicButton=$('music');
function showMusicState(){
 if(!musicButton)return;
 musicButton.textContent=S.musicOff?'音乐：关':'音乐：开';
 musicButton.setAttribute('aria-pressed',String(!S.musicOff));
}
const streetAudio12=createStreetAudio12({
 win:window,doc:document,state:()=>S,volume:()=>{
  if(S.musicOff||document.hidden)return 0;
  return performance.now()<duckUntil?.17:menuOpen()?.25:.48;
 },
 update(status){
   for(const id of ['audioRetry12','storyAudioRetry12']){
     const button=$(id);
     if(button&&button.hidden===status.waiting)button.hidden=!status.waiting;
   }
 },
 onEffectsReady(ctx){sound=ctx;ensureAtmo();}
});
function bgmVolume(){streetAudio12.applyVolume();}
function safeAudio(){sound=streetAudio12.makeEffects()||sound;}
function unlockStreet({entry=false,quiet=false}={}){
 streetAudio12.tryGesture({entry});
 if(!quiet)ensureAtmo();
}
function toggleMusic(){
 S.musicOff=!S.musicOff;showMusicState();save();streetAudio12.musicSetting();
}

showMusicState();
if(musicButton)musicButton.onclick=toggleMusic; 
function voices(){
 if(!hasSpoken)return; const all=speechSynthesis.getVoices();
 nativeVoice=all.find(v=>/wuhan|武汉/.test(v.name.toLowerCase())); 
 voice=nativeVoice||all.find(v=>/^zh[-_]CN$/i.test(v.lang))||all.find(v=>/^zh/i.test(v.lang)); 
 setAudioLabel();
}
function setAudioLabel(){
 if(S.muted){$('audio').textContent='声音：关';return}
 if(nativeVoice||audioFiles.size===8){$('audio').textContent='声音：开';return}
 $('audio').textContent=audioFiles.size ? '语音：部分方言' : (hasSpoken?'声音：试读':'声音：开');
}
function tone(hz,length,gain=.04,hz2=hz,type='sine'){streetAudio12.tone(hz,length,gain,hz2,type);}
function bell(){tone(1100,.22,.039,690,'triangle');tone(1785,.20,.018,1420,'sine');}
let marbleRecord={played:0,wins:0};
const marbleKey='hankou1988-marbles-v1';
try{
 const raw=JSON.parse(gameStore11?.getItem(marbleKey)||'null');
 if(raw&&Number.isInteger(raw.played)&&raw.played>=0&&Number.isInteger(raw.wins)&&raw.wins>=0&&raw.wins<=raw.played)marbleRecord={played:raw.played,wins:raw.wins};
}catch{}
const marbles=createMarbles({readRecord:()=>marbleRecord,complete(winner){
 marbleRecord={played:marbleRecord.played+1,wins:marbleRecord.wins+(winner===0?1:0)};
 try{gameStore11?.setItem(marbleKey,JSON.stringify(marbleRecord));}catch{}
 if(streetMode8())report8('marbles',{won:winner===0});
},onOpen(){clear();safeAudio();stopSpeech();duckUntil=0;bgmVolume();atmoVolume();},
 onClose(){clear();bgmVolume();atmoVolume();},
 sound(e){
  if(e.kind==='launch')tone(335,.10,.025,119,'triangle');
  if(e.kind==='clack')tone(1170+Math.min(e.speed,520),.096,.016+Math.min(e.speed,520)*.000044,760,'sine');
  if(e.kind==='point')tone(e.side?500:795,.19,.036,e.side?457:1045,'triangle');
  if(e.kind==='finish'&&e.winner===0)bell();
 }});
function horn(){tone(107,1.65,.052,85,'triangle');tone(164,1.7,.017,148,'sine');}
function stopSpeech(){if(hasSpoken)speechSynthesis.cancel();if(S.clip){S.clip.pause();S.clip=null;}}
function speak(o){
 stopSpeech(); if(S.muted)return;
 duckUntil=performance.now()+5000;bgmVolume();
 if(audioFiles.has(o.id)){const a=new Audio('./audio/'+o.id+'.mp3');S.clip=a;a.addEventListener('ended',()=>{if(S.clip===a){duckUntil=0;bgmVolume();}},{once:true});a.play().catch(()=>{if(S.clip===a)speakFallback(o)});}
 else speakFallback(o);
}
function speakFallback(o){
 if(!hasSpoken||S.muted||!voice)return;
 const u=new SpeechSynthesisUtterance(o.line);u.lang=voice.lang;u.voice=voice;u.rate=.94;
 u.onend=()=>{duckUntil=0;bgmVolume()};
 u.pitch=o.id==='intro'||o.id==='market'?1.09:o.id==='dock'?.84:.94;
 speechSynthesis.speak(u);
}
setAudioLabel();voices();if(hasSpoken)speechSynthesis.addEventListener?.('voiceschanged',voices);
function announce(o){
 S.dialogue=o;captionClock=7.6;
 $('caption').textContent=o.char+'：'+o.line;
 $('caption').hidden=false; $('replay').hidden=false;
 streetDialog9.say(o);speak(o);
}
function save(){if(!actualSave8()||city.onboard||ferry.active)return;try{gameStore11?.setItem(KEY,JSON.stringify({x:S.x,z:S.z,yaw:S.yaw,step:S.step,seen:[...S.seen],muted:S.muted,musicOff:S.musicOff,weatherMode:S.weatherMode}));}catch{}}
function isBlocked(x,z,r,forCamera=false){
 return x < -95+r||x>71-r||z<-86+r||z>86-r||solids.some(o=>(!forCamera||!o.ground9||o.height>=1.25)&&Math.abs(x-o.x)<o.w*.5+r&&Math.abs(z-o.z)<o.d*.5+r);
}
function interact(){
 if(!S.started||menuOpen()||race8?.active)return;
 safeAudio();
 const o=S.near;if(!o)return;
 if(guideTarget8?.spot===o)guideTarget8=null;
 if(o===RACE_SPOT){race8.open($('interact'));return;}
 if(o===BUDDY_SPOT){buddy8.open($('interact'));return;}
 if(o===alleySpot){alley8.open($('interact'));return;}
 if(o===REPAIR_SPOT){repair8.open($('interact'));return;}
 if(o===lifeSpot){life8.open($('interact'));return;}
 if(o===tapeSpot8){tape8.open($('interact'));return;}
 if(o===snowSpot8){snow8.open();return;}
 if(o===marbleSpot){marbles.open($('interact'));return;}
 if(STOPS.includes(o)){const result=city.ride(o,S,demoBus?demoRpg:rpg);if(result?.message&&!city.onboard)toast88(result.message);return;}
 if(o===shop){rpg.event('talk','zhou');journal.open('shop');return;}
 if(SIDE_SPOTS.includes(o)){useSide88(o);return;}
 if(people88.includes(o)){talk88(o);return;}
 if(o===spots[S.step]){playChapter88($('interact'));return;}
 if(extras.includes(o)){if(!winterTour&&!demoBus){rpg.event('voice',o.id);rpg.event('talk',o.id);}S.seen.add(o.id);announce(o);save();}
}
function ride(){if(!S.started||demoBus||menuOpen()||race8?.active)return;safeAudio();if(S.ride&&buddy8?.active)buddy8.stop();S.ride=!S.ride;if(S.ride){unstickGround9(solids,S,.58);parked.visible=false;bell();}else{parked.visible=true;parked.position.set(S.x-.8,.02,S.z+.7);parked.rotation.y=actor.rotation.y;}}
function move(x,z){
 const blocked=(a,b,p)=>isBlocked(a,b,p)||(!city.onboard&&city.blocks?.(a,b,p))||snow8?.blocks(a,b,p);
 const pad=S.ride?.58:.36; let n=Math.max(1,Math.ceil(Math.hypot(x,z)/.21));
 for(let j=0;j<n;j++){const a=S.x+x/n,b=S.z+z/n;if(!blocked(a,S.z,pad))S.x=a;if(!blocked(S.x,b,pad))S.z=b;}
}
const pos=new T.Vector3(), aim=new T.Vector3(), wanted=new T.Vector3();
function limitChase9(target){
 const dx=target.x-S.x,dz=target.z-S.z,d=Math.hypot(dx,dz);
 if(d<.025)return;
 const n=Math.ceil(d/.13);
 for(let j=1;j<=n;j++){
   const p=j/n,x=S.x+dx*p,z=S.z+dz*p;
   if(isBlocked(x,z,.12,true)||(!city.onboard&&!ferry.active&&city.blocks?.(x,z,.12))){
     const last=Math.max(0,(j-1)/n-.05/d);
     target.x=S.x+dx*last;target.z=S.z+dz*last;return;
   }
 }
}
function resize(){titleFrame88=false;let w=innerWidth,h=innerHeight;render.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);
const getVector=()=>[
 clamp((controls.keys.has('KeyD')||!snow8?.active&&controls.keys.has('ArrowRight')?1:0)-(controls.keys.has('KeyA')||!snow8?.active&&controls.keys.has('ArrowLeft')?1:0)+controls.joyX,-1,1),
 clamp((controls.keys.has('KeyW')||!snow8?.active&&controls.keys.has('ArrowUp')?1:0)-(controls.keys.has('KeyS')||!snow8?.active&&controls.keys.has('ArrowDown')?1:0)+controls.joyY,-1,1)
];
function findNear(){
 if(artTour13||race8?.active||snow8?.active)return null;
 if(buddy8?.near)return BUDDY_SPOT;
 const a=[spots[S.step],...extras].filter(Boolean).filter(o=>dist(o,S)<=3.5);
 if(demoBus)return STOPS.reduce((best,stop)=>dist(stop,S)<3.45&&(!best||dist(stop,S)<dist(best,S))?stop:best,null);
 if(streetMode8()){
   for(const o of [RACE_SPOT,BUDDY_SPOT])if((!buddy8?.active||o===BUDDY_SPOT)&&dist(o,S)<=3.2)a.push(o);
   if(!S.ride&&!buddy8?.active)for(const o of [alleySpot,lifeSpot,REPAIR_SPOT,snowSpot8,tapeSpot8])if(dist(o,S)<=2.6)a.push(o);
 }
 if(!winterTour&&!S.ride){
   if(dist(marbleSpot,S)<=2.75)a.push(marbleSpot);
   for(const o of [shop,...STOPS,...SIDE_SPOTS,...people88.filter(o=>S.step>=o.after)])if(dist(o,S)<(STOPS.includes(o)?3.45:2.65)&&(o.id!=='emptyBottle'||sideStage===1))a.push(o);
 }
 a.sort((a,b)=>dist(a,S)-dist(b,S));return a.includes(spots[S.step])?spots[S.step]:a[0]||null;
}
function hud(){
 const o=spots[S.step],chapter=CHAPTER[S.step],near=S.near;
 $('objective').textContent=artTour13?(courtyardArt13?'台北一村 · 看院里的旧楼':'台北路 · 看一眼早点铺'):winterTour?(riverView?'长江大桥 · 江雾远景':'民生路老码头 · 站外买票队伍'):demoBus?'到站牌等车，买纸票，坐到想下的站':chapter?(chapter.objective||chapter.title):'第一章完 · 在汉口再逛一圈';
 $('status').textContent=artTour13?'街景试逛 · 不改存档':winterTour?'江雪试玩 · 不改主线存档':demoBus?'公汽试玩 · 不改主线存档':('小满 · '+(S.ride?'骑行':'步行')+' · '+(chapter?'第一章':'自由探索'));
 $('ride').hidden=demoBus;
 const x=near===BUDDY_SPOT?(buddy8?.near?'歇脚':'约伴'):near===snowSpot8?'打雪仗':near===tapeSpot8?'辨街声':near===RACE_SPOT?'报名':near===lifeSpot?'踢毽子':near===alleySpot?'拍洋画':near===REPAIR_SPOT?'接单':near===marbleSpot?'打珠子':near===shop?'买东西':near?.id==='noodles'?'拌热干面':near?.id==='emptyBottle'?'拾取':STOPS.includes(near)?'公交':near?'交谈':'互动';
 $('activityBook8').hidden=!streetMode8()||!!race8?.active||!!buddy8?.active;
 $('book').hidden=!!race8?.active||!!buddy8?.active;
 const place8=$('guideStatus8');
 place8.hidden=!guideTarget8||!streetMode8()||!!race8?.active;
 if(!place8.hidden)place8.textContent='活动路线 · '+guideTarget8.label+' '+Math.round(dist(guideTarget8.spot,S))+' 米';
 $('hint').textContent=artTour13?'可以走动、转身，也可以切换天气':race8?.active?'':buddy8?.near?'歇脚 · '+(buddy8.target?.name||'街坊'):(buddy8?.active&&buddy8.target?'同行 · '+buddy8.target.name+' '+Math.round(dist(buddy8.target,S))+' 米':winterTour&&!near?'试玩不覆盖原存档':near?(touchInput?.matches?'':'E · ')+(STOPS.includes(near)?city.hint(near):near.name):o?o.name+' · '+Math.round(dist(o,S))+' 米':'支线、街声和收藏仍可探索');
 $('interact').disabled=!near;
 $('interact').textContent=x;$('ride').textContent=S.ride?'下车':'骑车';
}
function drawMap(){
 const c=mapCtx,w=map.width,h=map.height, mx=x=>(x+98)/198*w,mz=z=>(z+90)/180*h;
 c.clearRect(0,0,w,h);c.fillStyle='#293c32';c.fillRect(0,0,w,h);c.fillStyle='#51786e';c.fillRect(mx(72),0,w,h);
 c.fillStyle='#7d7159';
 for(const a of [-48,-6,40])c.fillRect(mx(a-4),0,w*8/198,h);
 for(const b of [-44,0,44])c.fillRect(0,mz(b-4),mx(72),h*8/180);
 c.fillStyle='#344e42'; for(const b of solids)c.fillRect(mx(b.x-b.w/2),mz(b.z-b.d/2),b.w/198*w,b.d/180*h);
 if(race8?.active)race8.drawMap?.(c,mx,mz);
 const g=(race8?.active?race8.target:buddy8?.target)||spots[S.step];if(g){c.strokeStyle='#ffd473';c.lineWidth=2;c.beginPath();c.arc(mx(g.x),mz(g.z),4+Math.sin(S.t*5),0,7);c.stroke();}
 if(streetMode8()&&!race8?.active){
   const chosen=buddy8?.target||guideTarget8?.spot;
   if(chosen&&guide8){
     const path=guide8({x:S.x,z:S.z},chosen);
     if(path.length>1){c.strokeStyle='#95f1c8';c.lineWidth=1.7;c.beginPath();c.moveTo(mx(S.x),mz(S.z));for(const p of path.slice(1))c.lineTo(mx(p.x),mz(p.z));c.stroke();}
   }
   for(const a of activity8){
     const {x,z}=a.spot;c.fillStyle=a.spot===chosen?'#9afbd1':a.kind==='ride'?'#a2dcd3':a.kind==='work'?'#e8b4ff':'#ffc481';
     c.fillRect(mx(x)-1.7,mz(z)-1.7,3.4,3.4);
   }
 }
 for(const o of extras){c.fillStyle=S.seen.has(o.id)?'#82c6b0':'#e3ad67';c.fillRect(mx(o.x)-1.5,mz(o.z)-1.5,3,3);}
 for(const o of STOPS){c.strokeStyle='#93ced8';c.strokeRect(mx(o.x)-1.5,mz(o.z)-1.5,3,3);}
 c.fillStyle='#ecb66d';c.beginPath();c.arc(mx(marbleSpot.x),mz(marbleSpot.z),2.0,0,7);c.fill();
 c.save();c.translate(mx(S.x),mz(S.z));c.rotate(cameraMode.active?S.yaw:heading);c.fillStyle='#fff3be';c.beginPath();c.moveTo(0,-5);c.lineTo(4,4);c.lineTo(0,2);c.lineTo(-4,4);c.closePath();c.fill();c.restore();
 c.fillStyle='#b9c6a2';c.font='9px sans-serif';c.fillText('北',5,12);c.fillText('江',w-13,h-6);
}
let sprint88=0,progress88=0,ledgerClock88=0,titleFrame88=false;resize();
const visitIds=['courtyard','shop','repair','dock','river'];
function open8(){clear();safeAudio();stopSpeech();duckUntil=0;bgmVolume();}
function close8(){clear();bgmVolume();}
function report8(game,result,play=game){
 if(!streetMode8())return;
 rpg.event('play',play);
 if(result.won)rpg.event('win',play);
 life8?.record(game,result);
}
function routeActivity8(id){
 const a=activityById(id);
 if(!a)return;
 guideTarget8=a;toast88('已标记：'+a.label+'。看小地图上的绿线。');
}
function initActivities8(){
 jianziCorner8=createJianziCorner(T,scene,buildHuman,attachWinterCoat);
 installStreetSigns9(solids,makeActivitySigns8(T,scene,activity8,isBlocked),S);
 guide8=createStreetGuide8(isBlocked,{solids});
 const lifeSpots=Object.fromEntries(activity8.map(a=>[a.key,{...a.spot,name:a.label,place:a.place}]));
 life8=createLife7({onOpen:open8,onClose:close8,onNavigate:routeActivity8,isDemo:()=>!streetMode8(),spots:lifeSpots,tone,storage:gameStore11,muted:()=>S.muted,weather:()=>S.weatherMode,
  onComplete:p=>report8('jianzi',p)});
 race8=createRace7({T,scene,S,rpg,city,isBlocked,clear,storage:gameStore11,notify:toast88,bell,
  onTeleport(){heading=S.yaw;first=true;parked.visible=!S.ride;},
  onComplete(id,o){if(streetMode8())life8.record('race',{...o,score:o.time,won:o.rank===1});}});
 buddy8=createRide7({T,scene,S,rpg,solids,toast:toast88,clear,tone,storage:gameStore11,firstPerson:()=>cameraMode.active,
  mount(){if(!S.ride){S.ride=true;unstickGround9(solids,S,.58);parked.visible=false;bell();}},
  canStart:()=>streetMode8()&&!race8.active&&!city.onboard&&!ferry.active,
  onComplete(o){if(streetMode8())life8.record('ride',{...o,score:o.distance,won:true});}});
 alley8=createAlley7({T,scene,storage:gameStore11,onOpen:open8,onClose:close8,sound:(...a)=>tone(...a),complete:p=>report8('cards',p,'alley')});
 repair8=createRepair7({storage:gameStore11,onOpen:open8,onClose:close8,getAudio:()=>S.muted?null:sound,
  complete:p=>{report8('repair',p);if(p.won&&p.first)rpg.event('side','repair-'+p.id);}});
 tape8=createTape8({onOpen:open8,onClose:close8,muted:()=>S.muted,onComplete:p=>report8('tape',p)});
 snow8=createSnowfight8({T,scene,S,camera,canvas:canv,avatar:actor,avatarBody:body,isBlocked,buildHuman,attachWinterCoat,tone,
  onOpen(){open8();body.visible=true;},
  onClose(){close8();body.visible=!cameraMode.active;first=true;heading=S.yaw;if(demoSnow){location.reload();return;}save();},
  onComplete:p=>report8('snow',p)});

}
function tick(ms){
 requestAnimationFrame(tick);
 const raw=(ms-(oldTime||ms))/1000,dt=Math.min(.1,raw);oldTime=ms;if(document.hidden||marblePanel.open||storyScreen.open||side88.isOpen()||journal.isOpen()||inActivity8()||render.getContext().isContextLost())return;
 if(!S.started&&titleFrame88)return;
 if(S.started&&raw>0&&raw<2.5&&render.getPixelRatio){
   qualityTime+=dt;frameAvg+=(Math.min(raw,.18)-frameAvg)*.075;
   if(qualityTime>2.6){
    const current=render.getPixelRatio();qualityTime=0;
    if(frameAvg>.049&&current>.81){render.setPixelRatio(Math.max(.8,current-.15));resize();}
    else if(frameAvg<.020&&current<baseRatio){render.setPixelRatio(Math.min(baseRatio,current+.07));resize();}
   }
 }
 const play=S.started&&(!menuOpen()||snow8?.active);
 city.advance?.(dt,S,play&&!ferry.active);
 if(play){saveClock+=dt;if(saveClock>8){saveClock=0;save();}}
 S.t+=dt;
 if(play)S.outside+=dt;
 let moving=false;
 if(play){
  const [x,y]=getVector();const size=Math.hypot(x,y);
  if(size>.05&&!race8?.locked){
   race8?.steer?.(dt,x,y);
   const sin=Math.sin(S.yaw),cos=Math.cos(S.yaw),ux=x*cos+y*sin,uz=x*sin-y*cos;
   const m=winterTour||demoBus||artTour13?{speed:1,bikeSpeed:1,energy:99}:rpg.motion();
   const sprint=!S.ride&&m.energy>0&&(controls.keys.has('ShiftLeft')||controls.keys.has('ShiftRight'));
   const speed=(snow8?.active?snow8.speed:S.ride?12*m.bikeSpeed*(buddy8?.pace||1)*(race8?.speed??1):(sprint?7:4.65)*m.speed)*Math.min(1,size)/size;
   if(sprint&&!winterTour&&!demoBus&&!artTour13&&!snow8?.active){sprint88+=dt;if(sprint88>=5){rpg.tire(1);sprint88=0;journal.refresh();}}
   const px=S.x,pz=S.z;move(ux*speed*dt,uz*speed*dt);
   moving=Math.hypot(S.x-px,S.z-pz)>.001;
   let want=Math.atan2(ux,-uz);heading+=Math.atan2(Math.sin(want-heading),Math.cos(want-heading))*Math.min(1,dt*15);
  }
  S.near=findNear();if(!winterTour&&!demoBus&&!artTour13){progress88+=dt;if(progress88>.6){progress88=0;for(let i=0;i<spots.length;i++)if(dist(spots[i],S)<4)rpg.event('visit',visitIds[i]);}}
  if(captionClock>0){captionClock-=dt;if(captionClock<=0)$('caption').hidden=true;}
 }
 if(moving&&!city.onboard&&!ferry.active&&!snow8?.active&&!S.muted){
  footSoundClock12+=dt;
  if(footSoundClock12>=(S.ride?.36:.37)){
   footSoundClock12=0;
   if(S.ride)tone(168,.074,.020,126,'triangle');
   else tone(113+Math.sin(footPhase)*14,.081,.026,64,'triangle');
  }
 }else footSoundClock12=0;
 footPhase+=dt*(moving?(S.ride?12:9):3);
 body.position.y=S.ride?.28:(moving?Math.abs(Math.sin(footPhase))*.063:0);
 body.rotation.x=S.ride?-.18:0;body.position.z=S.ride?-.1:0;
 for(const {L,A,side} of limbs){
  L.rotation.x=(S.ride?.38:0)+(moving?Math.sin(footPhase)*side*(S.ride?.32:.6):0);
  A.rotation.x=S.ride?1.05:(moving?Math.sin(footPhase)*side*-.45:0);
 }
 if(S.ride&&moving)riderPhase=(riderPhase+dt*7.4)%(Math.PI*2);
 poseRider(body,limbs,bike,riderPhase,S.ride);
 if(!S.ride)poseStride(body,limbs,footPhase,moving,controls.keys.has('ShiftLeft')||controls.keys.has('ShiftRight'));
 if(sodaCrate)sodaCrate.visible=S.step===2;
 for(const r of rims)if(S.ride&&moving)r.rotation.z-=dt*22;
 actor.visible=!city.onboard&&!ferry.active;shadow.visible=actor.visible;actor.position.set(S.x,0,S.z);actor.rotation.y=-heading;bike.visible=S.ride;
 shadow.position.set(S.x,.022,S.z);shadow.scale.set(S.ride?1.5:1,S.ride?1.45:1,1);
 if(!S.started)S.yaw=start.yaw+Math.sin(S.t*.28)*.10;
 const specialCamera11=!!(city.onboard||ferry.active||snow8?.active);
 const wantedFov11=specialCamera11?64:cameraMode.active?(zoom11?.fov??74):64;
 if(Math.abs(camera.fov-wantedFov11)>.04){
   camera.fov+= (wantedFov11-camera.fov)*(1-Math.exp(-dt*13));
   if(Math.abs(camera.fov-wantedFov11)<.10)camera.fov=wantedFov11;
   camera.updateProjectionMatrix();
 }
 zoomBoom11+=((zoom11?.scale??1)-zoomBoom11)*(1-Math.exp(-dt*11));
 if(!snow8?.active&&!cameraMode.update(S)){
 const behind=(S.ride?8.3:6.1)*zoomBoom11;
 aim.set(S.x+Math.sin(S.yaw)*2,1.45,S.z-Math.cos(S.yaw)*2);
 wanted.set(S.x-Math.sin(S.yaw)*behind,clamp(camPitch+(S.ride?.33:0)+(zoomBoom11-1)*.86,1.32,7.8),S.z+Math.cos(S.yaw)*behind);
 limitChase9(wanted);
 if(first){first=false;pos.copy(wanted);}else pos.lerp(wanted,1-Math.exp(-dt*13));
 limitChase9(pos);
 camera.position.copy(pos);camera.lookAt(aim);
 }
 const target=artTour13||race8?.active||snow8?.active?null:(buddy8?.target||guideTarget8?.spot||spots[S.step]);marker.visible=!!target&&!city.onboard&&!ferry.active;sideBadge.visible=!artTour13&&!winterTour&&!city.onboard&&!ferry.active&&!snow8?.active;
 if(target){marker.position.set(target.x,0,target.z);jewel.position.y=2.4+Math.sin(S.t*3)*.23;jewel.rotation.y=S.t*1.7;ring.scale.setScalar(1+Math.sin(S.t*3)*.09);}
 const dusk=S.step>=5?1:S.step>=4?.72:S.step>=3?.36:0;
 S.sunset+=(dusk-S.sunset)*dt*.55;
 const w=weather.update(S.outside,dt,S,S.weatherMode,S.sunset);
 streetLight13?.update(S.outside,w);
 streetArt13?.update(S,S.t,w);
 playerCoat(w.snow>.40);tracks.update(S,heading,w.snow);
 orb.position.set(S.x+92,25-w.dusk*15,S.z-110);
 sky.position.copy(camera.position);
 skyColor.direction.value.copy(orb.position).sub(camera.position).normalize();
 W.update?.(ferry.clock(S.t),dt,w);city.update(S.t,dt,S,w,camera);ferry.update(dt);sky.position.copy(camera.position);
 details.update?.(S.t,dt,w);
 neighborhood.update(S.t,dt,S,w);marbleCorner.update(S.t,S,w.snow);
 if(streetMode8()){race8?.update(dt,false,w);buddy8?.update(dt,w);}
 alley8?.update?.(S.t,w.snow,S);
 jianziCorner8?.update?.(S.t,w.snow,S);
 snow8?.update(dt);sky.position.copy(camera.position);
 if(S.started){if(play&&!winterTour&&!demoBus&&!artTour13&&(ledgerClock88+=dt)>.65){ledgerClock88=0;journal.refresh();}mapClock+=dt;if(mapClock>.12){mapClock=0;hud();drawMap();bgmVolume();atmoVolume();weatherLabel(w);}}
 streetDialog9.update(S.t,dt,S,w,streetMode8()&&!menuOpen()&&!race8?.active&&!buddy8?.active);
 bikeSpeed11?.update(dt,{heading,weather:w,active:play&&S.ride&&!race8?.locked&&!city.onboard&&!ferry.active&&!snow8?.active,firstPerson:cameraMode.active,sprint:(race8?.speed??1)>1});
 render.render(scene,camera);if(!S.started)titleFrame88=true;
}
function clear(){zoom11?.cancel();bikeSpeed11?.setVisible?.(false);controls.keys.clear();controls.joyID=null;controls.lookID=null;controls.joyX=0;controls.joyY=0;$('knob').style.transform='';}
const action=e=>{
 if(snow8?.active){if(/^Key[WASD]$/.test(e.code)){e.preventDefault();controls.keys.add(e.code);}return;}
 if(!S.started||menuOpen()||e.altKey||e.ctrlKey||e.metaKey||/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&e.code==='Space')return;
 if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){e.preventDefault();controls.keys.add(e.code);}
 if(e.repeat)return;
 if(e.code==='KeyE'||e.code==='Space'){e.preventDefault();interact();}
 if(e.code==='KeyF'&&!demoBus){e.preventDefault();ride();}
 if(e.code==='KeyM'){e.preventDefault();toggleAudio();}
 if(e.code==='KeyB'){e.preventDefault();toggleMusic();}
 if(e.code==='KeyG'){e.preventDefault();cycleWeather();}
 if(e.code==='KeyV'){e.preventDefault();toggleView();}
 if(e.code==='Digit0'){e.preventDefault();zoom11?.reset();toast88('镜头距离已恢复');}
 if(e.code==='KeyJ'&&streetMode8()&&!race8?.active&&!buddy8?.active){e.preventDefault();journal.open('player');}
 if(e.code==='KeyL'&&streetMode8()&&!race8?.active&&!buddy8?.active){e.preventDefault();life8.openBook();}
 if(e.code==='KeyR')speak(S.dialogue||spots[0]);
};
addEventListener('keydown',action);addEventListener('keyup',e=>controls.keys.delete(e.code));
addEventListener('blur',clear);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clear();save();stopSpeech();pauseAtmo();}
 streetAudio12.visibility();
});
window.addEventListener('pageshow',()=>{if(S.started)streetAudio12.visibility();});
// Real iPhone taps activate audio on the release/click. A one-shot
// pointerdown would be consumed even on a drag or before activation.
const retryStreetAudio=e=>{
 if(!S.started||document.hidden||e.isTrusted===false||!streetAudio12.status().waiting)return;
 if(e.type==='keydown'&&(e.repeat||e.altKey||e.ctrlKey||e.metaKey))return;
 if(window.navigator?.userActivation?.isActive===false&&e.type!=='click')return;
 unlockStreet({quiet:true});
};
for(const type of ['touchend','pointerup','click','keydown']){
 document.addEventListener(type,retryStreetAudio,{capture:true,passive:true});
}
for(const id of ['audioRetry12','storyAudioRetry12'])$(id).onclick=()=>unlockStreet();

const joy=$('joystick');
function point(e){const b=joy.getBoundingClientRect(),r=b.width*.375,x=(e.clientX-b.x-b.width/2)/r,y=(e.clientY-b.y-b.height/2)/r,d=Math.max(1,Math.hypot(x,y));controls.joyX=x/d;controls.joyY=-y/d;$('knob').style.transform='translate('+x/d*r+'px,'+y/d*r+'px)';}
joy.addEventListener('pointerdown',e=>{if(!S.started||(menuOpen()&&!snow8?.active)||controls.joyID!==null)return;joy.setPointerCapture(e.pointerId);controls.joyID=e.pointerId;point(e);e.preventDefault();});
joy.addEventListener('pointermove',e=>{if(controls.joyID===e.pointerId)point(e);});
for(const type of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(type,e=>{if(controls.joyID===e.pointerId){controls.joyID=null;controls.joyX=controls.joyY=0;$('knob').style.transform='';}});
const canv=render.domElement;
zoom11=installStreetZoom({canvas:canv,enabled:()=>S.started&&!menuOpen()&&!city.onboard&&!ferry.active&&!snow8?.active&&!race8?.locked,controls,firstPerson:()=>cameraMode.active});
bikeSpeed11=createBikeSpeed11({T,scene,S,camera});
canv.addEventListener('pointerdown',e=>{
 if(!zoom11.allowsLook(e.pointerId))return;
 if(!S.started||controls.lookID!==null||menuOpen()||e.button>0)return;
 controls.lookID=e.pointerId;controls.lastLook=e.clientX;controls.lastLookY=e.clientY;canv.setPointerCapture(e.pointerId);
});
canv.addEventListener('pointermove',e=>{
 if(!zoom11.allowsLook(e.pointerId))return;
 if(controls.lookID!==e.pointerId)return;
 // Yaw is clockwise on the ground: a rightward drag must look right.
 const dx=e.clientX-controls.lastLook,dy=e.clientY-controls.lastLookY;
 S.yaw+=dx*.0064;if(!cameraMode.drag(dy))camPitch=clamp(camPitch-dy*.017,1.65,6.8);
 controls.lastLook=e.clientX;controls.lastLookY=e.clientY;
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canv.addEventListener(type,e=>{if(controls.lookID===e.pointerId)controls.lookID=null;});
$('interact').onclick=interact;
$('ride').onclick=ride;
$('replay').onclick=()=>{if(S.dialogue){safeAudio();announce(S.dialogue);}};
function toggleAudio(){S.muted=!S.muted;setAudioLabel();if(!S.muted)unlockStreet();else streetAudio12.report();if(S.muted){stopSpeech();duckUntil=0;bgmVolume();pauseAtmo();}else{ensureAtmo();if(S.dialogue)announce(S.dialogue);}atmoVolume();save();}
$('audio').onclick=toggleAudio;
function startMain8(browse=false,fromTap=true){
 S.started=true;streetAudio12.entry();
 if(fromTap)unlockStreet({entry:true});else streetAudio12.report();
 voices();
 if(S.step===0)Object.assign(S,start);
 S.yaw=Number.isFinite(saved.yaw)&&S.step>0?saved.yaw:start.yaw;heading=S.yaw;first=true;
 $('title').hidden=true;$('hud').hidden=false;bgmVolume();
 journal.showHUD(true);
 for(const o of CHAPTER.slice(0,S.step))rpg.event('chapter',o.id);
 for(const id of S.seen)rpg.event('voice',id);
 if(S.step===0){if(!browse)playChapter88(null);save();}
 else {captionClock=4;$('caption').hidden=false;$('caption').textContent='回到汉口。上回的进度还在。';}
 hud();drawMap();render.domElement.focus();
 if(browse)life8.openBook($('activityBook8'));
}
$('start').onclick=()=>startMain8();
let changingSave11=false;
function changeSave11(action,id){
 if(changingSave11)return;
 changingSave11=true;
 const r=action==='new'?slots11.create():slots11.select(id);
 const info=$('saveNotice11'),titleInfo=$('titleNotice11');
 if(!r.ok){changingSave11=false;info.textContent=r.message;titleInfo.textContent=r.message;return;}
 const url=new URL(location.href);
 if(action==='new')url.searchParams.set('start-new','1');else url.searchParams.delete('start-new');
 if(url.href===location.href)location.reload();else location.assign(url.href);
}
function openSaves11(){
 const p=$('saveMenu11'),list=$('saveList11');list.replaceChildren();
 for(const {id,label,step,active} of slots11.list()){
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-current',String(active));
  b.textContent=label+' · '+(step>=CHAPTER.length?'第一章已完':step?'第 '+(step+1)+' 幕':'尚未开始')+(active?' · 当前':'');
  b.onclick=()=>{if(active){p.close();return;}changeSave11('select',id);};
  list.append(b);
 }
 $('saveNotice11').textContent='切换不会覆盖或删除任何一份存档。';
 if(!p.open)p.showModal();
}
$('newGame11').onclick=()=>changeSave11('new');
$('chooseSave11').onclick=openSaves11;
$('closeSave11').onclick=()=>$('saveMenu11').close();
$('activityStart8').onclick=()=>startMain8(true);
$('replayOpening9').onclick=()=>{
 const title=$('title'),trigger=$('replayOpening9'),last=S.dialogue;
 unlockStreet();voices();title.hidden=true;
 storyScreen.addEventListener('close',()=>{S.dialogue=last;title.hidden=false;trigger.focus();},{once:true});
 story88({title:CHAPTER[0].title,lines:chapterLines(0),main:true,trigger});
};
$('activityBook8').onclick=()=>{if(streetMode8()&&!menuOpen()&&!race8?.active&&!buddy8?.active)life8.openBook($('activityBook8'));};
$('guideStatus8').onclick=()=>{guideTarget8=null;hud();drawMap();};
function setTourView(water){
 riverView=water;clear();
 const view=water?{x:68.65,z:13.7,yaw:2.43}:{x:62.25,z:-19.6,yaw:1.67};
 Object.assign(S,view,{ride:false,near:null});
 heading=S.yaw;first=true;camPitch=water?4.8:3.1;
 $('tourView').textContent=water?'去老客运站':'去江边看大桥';
 hud();drawMap();render.domElement.focus();
}
function showArtTour13(courtyard){
 courtyardArt13=courtyard;clear();
 const pose=courtyard?{x:-68.7,z:23.4,yaw:0}:(innerWidth<550?{x:-70,z:5.8,yaw:0}:{x:-69,z:4.9,yaw:-.085});
 Object.assign(S,pose,{ride:false,near:null});
 unstickGround9(solids,S);
 heading=S.yaw;first=true;camPitch=3.35;
 if(!cameraMode.active){toggleView();cameraMode.drag(-28);}
 $('tourView').textContent=courtyard?'去台北路早点铺':'去台北一村看旧楼';
 hud();drawMap();render.domElement.focus();
}
$('tourView').onclick=()=>artTour13?showArtTour13(!courtyardArt13):setTourView(!riverView);
$('artTour13').onclick=()=>{
 artTour13=true;voices();
 Object.assign(S,{step:CHAPTER.length,started:true,weatherMode:'clear',outside:0,sunset:0,dialogue:null});
 $('title').hidden=true;$('hud').hidden=false;$('tourView').hidden=false;
 journal.showHUD(false);$('reset').textContent='结束试玩，回到标题';
 showArtTour13(false);unlockStreet({entry:true});
};
$('winterTour').onclick=()=>{
 winterTour=true;voices();
 Object.assign(S,{step:5,seen:new Set(),started:true,weatherMode:'snow'});
 S.sunset=0;setTourView(false);$('tourView').hidden=false;
 $('title').hidden=true;$('hud').hidden=false;journal.showHUD(false);$('reset').textContent='结束试玩，回到标题';
 weatherLabel(weatherAt(0,'snow',0));unlockStreet({entry:true});
 hud();drawMap();render.domElement.focus();
};
$('courtyardTour').onclick=()=>marbles.open($('courtyardTour'));
$('snowTour8').onclick=()=>{
 demoSnow=true;voices();const {x,z}=snowSpot8;
 Object.assign(S,{started:true,x,z,yaw:Math.PI/2,ride:false,near:null});
 heading=S.yaw;first=true;parked.visible=true;journal.showHUD(false);
 $('title').hidden=true;$('hud').hidden=false;unlockStreet({entry:true});
 snow8.open();
};
$('busTour88').onclick=()=>{
 demoBus=true;voices();
 const stop=STOPS.find(x=>x.x< -50&&x.z>0)||STOPS[0];
 Object.assign(S,{started:true,step:CHAPTER.length,x:stop.x,z:stop.z,yaw:0,ride:false,weatherMode:'clear',near:stop});
 heading=S.yaw;first=true;camPitch=3.35;
 $('title').hidden=true;$('hud').hidden=false;journal.showHUD(false);$('reset').textContent='结束试玩，回到标题';
 unlockStreet({entry:true});hud();drawMap();render.domElement.focus();
};
$('book').onclick=()=>{if(race8?.active||buddy8?.active)return;clear();$('panel').showModal();bgmVolume();};
$('close').onclick=()=>$('panel').close();
$('titleBack88').onclick=()=>{save();location.reload();};
$('panel').addEventListener('close',()=>{clear();bgmVolume();});
$('reset').onclick=()=>{
 if(winterTour||demoBus||artTour13){location.reload();return;}
 const btn=$('reset');
 if(btn.dataset.confirm!=='1'){btn.dataset.confirm='1';btn.textContent='确认重新开始';setTimeout(()=>{delete btn.dataset.confirm;btn.textContent='重开第一章';},3500);return;}
 Object.assign(S,start,{ride:false,step:0,dialogue:null,near:null,seen:new Set(),sunset:0,outside:0});storyStep=0;try{gameStore11?.setItem(storyKey,'0');}catch{}heading=S.yaw;first=true;parked.visible=true;parked.position.set(-73,.03,22);parked.rotation.y=-Math.PI/6;
 delete btn.dataset.confirm;btn.textContent='重开第一章';$('panel').close();playChapter88(null);save();
};
const notes=[
 ['台北路旧名','台北路旧称安定路。记忆中的台北一村、校墙和巷口，属于个人回忆，不是地籍图。','https://www.wuhan.gov.cn/sy/kwh/202307/t20230710_2228622.shtml'],
 ['热干面推车','武汉已有在宝庆码头推小车卖热干面的从业者。摊位和人物为游戏改编。','https://sw.wuhan.gov.cn/xwdt/mtbd/202610/t20261008_2857549.shtml'],
 ['那瓶柠檬汽水','湖北省档案馆资料记录二厂最早以滨江牌柠檬汽水出名。开汽水瓶的夏天，在游戏里有一趟跑腿。','https://zjt.hubei.gov.cn/bmdt/ztzl/hbcjda/dayd/201910/t20191028_82035.shtml'],
 ['当时的江汉路','不是今天的步行街。老照片和口述里有一楼门面、楼上住家，以及三民路的无轨电车。','https://sw.wuhan.gov.cn/xwdt/mtbd/202510/t20251003_2656148.shtml'],
 ['民生路客运码头','老客运站就在民生路与沿江大道交会处。参考八十年代长队买票的档案，站房与铺面细节为艺术复原。船形客运大楼直到 1992 年才运营，这里不是今天的江滩公园。','https://www.wuhanport.com/news/mediaNews/201911/t20191126_106553.shtml'],
 ['一桥飞架南北','武汉长江大桥 1957 年通车，上层走汽车，下层走火车。游戏里是按双层钢桁结构重做的远景，距离经过压缩。江雪是取材于实景的可选天气，不是对应故事发生的夏天。','https://www.wuhan.gov.cn/ztzl/25zt/qiao/whzjdq/index.shtml'],
 ['踢毽子','布包铜钱、鸡羽与鹅毛管是老式毽子的一种做法，参考武汉体育资料；阿燕和游戏关卡是原创。','https://tyj.wuhan.gov.cn/ggfwsx_14800/tyjs/202007/t20200706_1390223.html'],
 ['巷口的洋画','武汉文史资料记下汉口孩子打珠子、玩洋画。游戏里的江城画片和计分方式是原创玩法。','https://www.whzx.gov.cn/zxzl/wsl/whwszl/202301/P020240129733223668990.pdf#page=52'],
 ['半市斤粮票','1988 年仍在使用以市斤计的武汉地方粮票，1993 年武汉才停止使用粮票。游戏价格、路线与印样是设计值，不作史实。','https://www.whzx.gov.cn/zxzl/wsl/whwszl/202506/P020250604595331082530.pdf#page=61'],
 ['公汽通勤','老照片可见人工售票时代的拥挤街景和铰接车。游戏线路在同一街区内压缩，站点和时间不等同历史班次。','https://hb.cri.cn/20180831/42839041-5120-2a13-3d9a-47c6648f5d75.html'],
 ['一张纳凉竹床','夏夜把竹床支在屋外，摇着蒲扇乘凉。把屋外过成客厅，是老武汉人的夏天。','https://www.wuhan.gov.cn/sy/whyw/202407/t20240709_2425937.shtml']
];
function fillHistory(){
 const hist=$('history'),s=document.createElement('p');
 s.textContent='1988 年夏 · 路网经过艺术化压缩，人物、对白与跑腿任务是原创，地图不是整座武汉的复原。';
 hist.append(s);
 const v=document.createElement('p');v.textContent='原版街声保留合成武汉话。新剧情以字幕为准，可用设备中文试读；并非全程真人武汉话。';
 hist.append(v);
 for(const [title,body,url] of notes){
  const art=document.createElement('article'),h=document.createElement('h3'),p=document.createElement('p'),a=document.createElement('a');
  h.textContent=title;p.textContent=body;a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='查阅出处';art.append(h,p,a);hist.append(art);
 }
}
fillHistory();
window.addEventListener('pagehide',save);
canv.tabIndex=-1;
canv.addEventListener('webglcontextlost',e=>{e.preventDefault();clear();$('caption').hidden=false;$('caption').textContent='图形暂时中断，恢复后可以继续。';});
initActivities8();
installUI8();
$('newGame11').disabled=false;$('chooseSave11').disabled=false;
$('activityStart8').disabled=false;$('snowTour8').disabled=false;$('replayOpening9').disabled=false;
$('startLabel').textContent=S.step?'继续游戏':'第一章 · 上街';
$('start').disabled=false;$('winterTour').disabled=false;$('courtyardTour').disabled=false;$('busTour88').disabled=false;$('artTour13').disabled=false;
$('start').setAttribute('aria-busy','false');
if(typeof location!=='undefined'){
 const u=new URL(location.href);
 if(u.searchParams.get('start-new')==='1'&&slots11.current!=='original'){
  u.searchParams.delete('start-new');history.replaceState(null,'',u);
  startMain8(false,false);
 }
}
requestAnimationFrame(tick);
