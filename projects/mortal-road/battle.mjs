import {chapters} from './chapters.mjs';
export const W=680,H=940;
export const stages=[
 {seconds:58,label:'村口赶狼',boss:'灰狼头领',foes:['wolf','wolf','hound'],opening:'三叔已在村口。先用木棍赶走狼群。',unlock:'木棍 · 石子'},
 {seconds:68,label:'青牛镇 · 护车',boss:'堵路匪首',foes:['bandit','hound','thrower'],opening:'拦路人盯上了七玄门的马车。守住车前的路。',unlock:'竹枪'},
 {seconds:76,label:'炼骨崖 · 竹林考核',boss:'守关师兄',foes:['disciple','disciple','thrower'],opening:'躲开考核弟子的木械，等守关师兄现身。',unlock:'翻身闪避'},
 {seconds:82,label:'神手谷 · 护药',boss:'山猪头领',foes:['boar','wolf','hound'],opening:'已随墨大夫入谷，身份仍是记名弟子。守住刚采的药。',unlock:'短刃'},
 {seconds:88,label:'无名口诀 · 复试',boss:'复试教习',foes:['disciple','thrower','disciple'],opening:'口诀初有进展，但不会放法术。用凡俗武艺通过复试。',unlock:'调息恢复'},
 {seconds:94,label:'赤水峰 · 山道',boss:'山道黑狼',foes:['wolf','boar','hound'],opening:'去看张铁之前，先脱离山道上的围困。',unlock:'捡到小瓶（不加战力）'}
];
export const gear={
 staff:{label:'木棍',glyph:'棍',class:'武器',hint:'自动横扫近身敌人，能同时打到数个目标。',cap:5},
 stone:{label:'石子',glyph:'石',class:'武器',hint:'自动投向远处敌人，升级会增加投掷数量。',cap:5},
 spear:{label:'竹枪',glyph:'枪',class:'武器',hint:'朝敌群直刺，沿一条线贯穿多个目标。',cap:5,min:1},
 blade:{label:'短刃',glyph:'刃',class:'武器',hint:'贴身快斩；没有贯穿，但出手更快。',cap:5,min:3},
 stride:{label:'稳步',glyph:'步',class:'身法',hint:'走得更快，拉开距离或绕路捡历练。',cap:4},
 brace:{label:'布衣',glyph:'护',class:'体魄',hint:'减少每次受击掉的体力。',cap:4},
 reach:{label:'拾遗',glyph:'拾',class:'身法',hint:'扩大拾取历练的范围，不必走到敌群中央。',cap:4},
 rhythm:{label:'熟手',glyph:'息',class:'武艺',hint:'缩短所有武器的自动出手间隔。',cap:4},
 breath:{label:'调息',glyph:'调',class:'体魄',hint:'一段时间未受伤就缓慢恢复体力，不是法术。',cap:4,min:4},
 heal:{label:'干粮',glyph:'粮',class:'补给',hint:'立即恢复 23 点体力。',cap:99},
 polish:{label:'打磨兵刃',glyph:'磨',class:'武艺',hint:'所有凡人武器伤害提高 6%。',cap:99},
 vigor:{label:'强健',glyph:'健',class:'体魄',hint:'体力上限加 8，并恢复 8 点。',cap:99}
};
const available=(id,index)=>gear[id]&&index>=(gear[id].min??0);
const stat={
 wolf:[15,61,8,10,2],hound:[10,88,8,8,2],bandit:[26,43,11,12,3],
 thrower:[19,42,10,8,3],disciple:[28,54,10,12,3],boar:[41,37,15,15,4]
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const h=(x,y)=>Math.hypot(x,y);
const wrap=(v)=>Math.atan2(Math.sin(v),Math.cos(v));
function r(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function event(s,kind,text){s.events.push({kind,text});}
export function createBattle(index,seed){
 const ch=chapters[index], p=ch.start;
 return {index,ch,stage:stages[index],x:Math.max(145,p[0]),y:Math.min(731,p[1]),angle:-.8,lastFacing:1,
  t:0,hp:100,age:0,next:1.25,kills:0,xp:0,level:1,need:5,
  arsenal:{staff:1},cd:{staff:.1},mobs:[],bits:[],shots:[],fx:[],numbers:[],events:[],offers:[],seed:seed>>>0||12889+index*17,
  state:'fight',maxhp:100,inv:0,afterHit:0,dash:0,dashLock:0,queued:0,
  elite:false,eliteDown:false,stepClock:0,serial:0};
}
const weaponIDs=['staff','stone','spear','blade'];
export function pick(s,id){
 if(s.state!=='pick'||!s.offers.includes(id)||!available(id,s.index))return false;
 if(id==='heal')s.hp=Math.min(s.maxhp,s.hp+23);
 else{s.arsenal[id]=(s.arsenal[id]??0)+1;if(id==='vigor'){s.maxhp+=8;s.hp+=8;}if(weaponIDs.includes(id))s.cd[id]=Math.min(s.cd[id]??.06,.13);}
 s.offers=[];s.state='fight';event(s,'loot',gear[id].label);
 return true;
}
function offer(s){
 const pool=Object.keys(gear).filter(id=>!['heal','polish','vigor'].includes(id)&&available(id,s.index)&&(s.arsenal[id]??0)<gear[id].cap);
 const newWeapon=pool.filter(id=>weaponIDs.includes(id)&&!s.arsenal[id]);
 const curWeapon=pool.filter(id=>weaponIDs.includes(id)&&s.arsenal[id]);
 const passives=pool.filter(id=>!weaponIDs.includes(id));
 const grab=a=>a[Math.floor(r(s)*a.length)];
 let a=[];
 if(s.level<=4&&newWeapon.length)a.push(grab(newWeapon));
 if(curWeapon.length)a.push(grab(curWeapon));
 if(passives.length)a.push(grab(passives));
 while(a.length<3){
  const rest=[...pool,'heal','polish','vigor'].filter(x=>!a.includes(x));
  if(!rest.length)break;
  a.push(grab(rest));
 }
 if(s.hp<=49&&passives.length&&a.length===3&&!a.includes('heal'))a[2]='heal';
 return a.slice(0,3);
}
export function upgradeIfReady(s){
 if(s.state!=='fight'||s.xp<s.need)return false;
 s.xp-=s.need;s.level++;
 s.need=Math.round(4+s.level*1.9);
 s.offers=offer(s);s.state='pick';event(s,'level','武艺精进');
 return true;
}
function spawn(s,kind,elite=false){
 const a=r(s)*6.283,range=(elite?145:108)+r(s)*51;
 const x=clamp(s.x+Math.cos(a)*range,35,W-35),y=clamp(s.y+Math.sin(a)*range,125,H-42);
 let [hp,v,rad,dmg,xp]=stat[kind], type=kind;
 if(elite){hp=119+s.index*39;v=37+s.index*2;rad=22;dmg=19+s.index;xp=7;type='elite';}
 else {hp+=s.index*1.5;v+=s.index*1.2;}
 s.mobs.push({id:++s.serial,x,y,hp,max:hp,v,rad,dmg,xp,kind:type,face:1,hit:0,wait:.38,wind:0,impact:0,cool:1+r(s),stun:0,phase:r(s)*3.2, elite});
}
function hit(s,m,dmg,angle,kb=0){
 if(m.hp<=0)return;
 dmg*=1+(s.arsenal.polish??0)*.06;
 m.hp-=dmg;m.hit=.15;m.stun=Math.max(m.stun,m.elite?.06:.13);
 m.x=clamp(m.x+Math.cos(angle)*kb,18,W-18);m.y=clamp(m.y+Math.sin(angle)*kb,113,H-22);
 if(s.numbers.length<64)s.numbers.push({x:m.x,y:m.y-9,value:Math.ceil(dmg),t:.48,color:'#fff0bd'});
 if(m.hp<=0){
  s.kills++;s.bits.push({x:m.x,y:m.y,v:m.xp,heal:s.kills%15===0,t:0});
  if(m.elite){s.eliteDown=true;event(s,'boss','已击败关主');}
 }
}
function attacks(s,dt){
 const mod=1-.09*(s.arsenal.rhythm??0);
 for(const key of weaponIDs){
  const l=s.arsenal[key];if(!l)continue;
  s.cd[key]-=dt;if(s.cd[key]>0)continue;
  const reach={staff:79+l*9,spear:125+l*9,blade:53+l*7,stone:250}[key];
  const sorted=s.mobs.filter(m=>m.hp>0&&m.wait<.15).map(m=>({m,dx:m.x-s.x,dy:m.y-s.y})).map(a=>({...a,d:a.dx*a.dx+a.dy*a.dy})).filter(a=>a.d<reach*reach).sort((a,b)=>a.d-b.d);
  if(!sorted.length)continue;
  const a=Math.atan2(sorted[0].dy,sorted[0].dx);
  if(key==='staff'){
   for(const e of sorted)if(l>=4||Math.abs(wrap(Math.atan2(e.dy,e.dx)-a))<1.29)hit(s,e.m,11+l*6,a,7+l*2);
   s.fx.push({kind:key,x:s.x,y:s.y,a,r:reach,t:.22,span:l>=4?3.15:1.29});s.cd[key]=(1.22-.073*l)*mod;
  } else if(key==='spear'){
   for(const e of sorted)if(Math.abs(-Math.sin(a)*e.dx+Math.cos(a)*e.dy)<15+l*3&&Math.cos(a)*e.dx+Math.sin(a)*e.dy>0)hit(s,e.m,15+l*7,a,9);
   s.fx.push({kind:key,x:s.x,y:s.y,a,r:reach,t:.19});s.cd[key]=(1.45-.09*l)*mod;
  } else if(key==='blade'){
   for(const e of sorted.slice(0,l>=4?3:1))hit(s,e.m,13+l*8,Math.atan2(e.dy,e.dx),4);
   s.fx.push({kind:key,x:s.x,y:s.y,a,r:reach,t:.16,span:.69});s.cd[key]=(.69-.043*l)*mod;
  }else{
   const n=l>=4?3:l>=2?2:1;
   for(let i=0;i<n;i++){const b=sorted[i%sorted.length].m,dx=b.x-s.x,dy=b.y-s.y,ang=Math.atan2(dy,dx)+(i>=sorted.length?.04*i:0);
    s.shots.push({x:s.x,y:s.y,vx:Math.cos(ang)*297,vy:Math.sin(ang)*297,ttl:.9,dmg:11+l*5,enemy:false});}
   s.cd[key]=(1.26-.085*l)*mod;
  }
  if(s.t-s.stepClock>.16){s.stepClock=s.t;event(s,'swing',key);}
 }
}
function damage(s,value,x,y){
 if(s.inv>0)return;
 const loss=Math.max(2,value-(s.arsenal.brace??0)*2.25);
 s.hp=Math.max(0,s.hp-loss);s.inv=.64;s.afterHit=s.t;
 let a=Math.atan2(s.y-y,s.x-x);s.x=clamp(s.x+Math.cos(a)*10,24,W-24);s.y=clamp(s.y+Math.sin(a)*10,115,H-26);
 s.numbers.push({x:s.x,y:s.y-13,value:Math.round(loss),t:.48,color:'#ff8a72'});event(s,'hurt','受伤');
}
function enemies(s,dt){
 for(let i=0;i<s.mobs.length;i++){
  const m=s.mobs[i];if(m.hp<=0)continue;
  m.hit=Math.max(0,m.hit-dt);m.wait-=dt;m.cool-=dt;m.stun-=dt;m.walking=false;if(m.wait>0)continue;
  const dx=s.x-m.x,dy=s.y-m.y,dis=h(dx,dy),a=Math.atan2(dy,dx);m.face=dx>0?1:-1;
  if(m.wind>0){
   m.wind-=dt;
   if(m.wind<=0){
    if(m.elite){const v=dis<91?m.dmg+5:0;if(v)damage(s,v,m.x,m.y);s.fx.push({kind:'ring',x:m.x,y:m.y,r:91,t:.35});}
    else if(m.kind==='thrower')s.shots.push({x:m.x,y:m.y,vx:Math.cos(m.aim)*152,vy:Math.sin(m.aim)*152,ttl:1.85,dmg:m.dmg,enemy:true});
   }
   continue;
  }
  if(m.elite&&dis<104&&m.cool<=0){m.wind=.72;m.cool=3.6;continue;}
  if(m.kind==='thrower'&&dis<181&&m.cool<=0){m.wind=.42;m.aim=a;m.cool=2.6;continue;}
  if(m.stun<=0&&!(m.kind==='thrower'&&dis<104)){
   const t=dis===0?0:(m.v+(m.elite?Math.min(31,Math.max(0,(s.t-s.stage.seconds-8)*1.1)):0))*dt;
   let xx=Math.cos(a)*t,yy=Math.sin(a)*t;
   for(let j=Math.max(0,i-7);j<i;j++){
    const n=s.mobs[j],u=m.x-n.x,v=m.y-n.y,d=u*u+v*v,k=(m.rad+n.rad)*.81;
    if(d>1&&d<k*k){xx+=u*.045;yy+=v*.045;}
   }
   const vx=clamp(m.x+xx,19,W-19),vy=clamp(m.y+yy,112,H-22),travel=h(vx-m.x,vy-m.y);
   m.walking=travel>.01;m.gait=(m.gait??0)+travel;m.x=vx;m.y=vy;
  }
  if(dis<m.rad+12)damage(s,m.dmg,m.x,m.y);
 }
}
function loot(s,dt){
 const range=51+(s.arsenal.reach??0)*26;
 for(const b of s.bits){
  if(b.used)continue;
  b.t+=dt;
  const dx=s.x-b.x,dy=s.y-b.y,d=h(dx,dy);
  if(d<range){const v=dt*(175+(range-d)*2.1)/Math.max(d,1);b.x+=dx*v;b.y+=dy*v;}
  if(d<18){b.used=true;s.xp+=b.v;if(b.heal)s.hp=Math.min(s.maxhp,s.hp+13);}
 }
 s.bits=s.bits.filter(b=>!b.used);
 if(s.bits.length>165)s.bits.splice(0,s.bits.length-165);
}
export function tickBattle(s,dt,x,y,dash=false){
 if(s.state!=='fight')return s;
 dt=clamp(dt,0,1/28);s.events=[];s.t+=dt;s.inv=Math.max(0,s.inv-dt);s.dashLock=Math.max(0,s.dashLock-dt);
 s.dash=Math.max(0,s.dash-dt);
 const m=h(x,y);if(m>.07){s.angle=Math.atan2(y,x);if(Math.abs(x)>.08)s.lastFacing=Math.sign(x);}
 if(dash&&s.index>=2&&s.dashLock<=0){s.dash=.22;s.dashLock=3;s.inv=Math.max(s.inv,.25);event(s,'dash','翻身闪避');}
 const speed=110+(s.arsenal.stride??0)*14;
 if(s.dash>0){x=Math.cos(s.angle)*2.5;y=Math.sin(s.angle)*2.5;}
 else if(m>1){x/=m;y/=m;}
 const vx=clamp(s.x+x*speed*dt,25,W-25),vy=clamp(s.y+y*speed*dt,117,H-24),travel=h(vx-s.x,vy-s.y);
 s.walking=travel>.01;s.gait=(s.gait??0)+travel;s.x=vx;s.y=vy;
 if((s.arsenal.breath??0)>0&&s.t-s.afterHit>4)s.hp=Math.min(s.maxhp,s.hp+(s.arsenal.breath*.7)*dt);
 if(!s.elite&&s.t>=s.stage.seconds){s.elite=true;spawn(s,s.stage.foes[0],true);event(s,'wave',s.stage.boss+' 出场');}
 if(s.t>=s.next&&s.mobs.length<(s.elite?56:48)){
  const phase=s.t/s.stage.seconds,n=s.elite?1:phase<.29?2:phase<.61?3:4;
  for(let i=0;i<n;i++){
   const f=s.stage.foes[Math.floor(r(s)*s.stage.foes.length)];spawn(s,f);
  }
  s.next=s.t+(s.elite?1.9:Math.max(.74,1.64-phase*.64-s.index*.042));
 }
 attacks(s,dt);enemies(s,dt);
 for(const b of s.shots){
  if(b.ttl<=0)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;b.ttl-=dt;
  if(b.enemy){if(h(s.x-b.x,s.y-b.y)<13){damage(s,b.dmg,b.x,b.y);b.ttl=0;}}
  else{const m=s.mobs.find(o=>o.hp>0&&o.wait<.15&&h(o.x-b.x,o.y-b.y)<o.rad+5);if(m){hit(s,m,b.dmg,Math.atan2(b.vy,b.vx),7);b.ttl=0;}}
 }
 s.shots=s.shots.filter(b=>b.ttl>0);s.mobs=s.mobs.filter(m=>m.hp>0);
 loot(s,dt);s.fx=s.fx.filter(f=>(f.t-=dt)>0);s.numbers=s.numbers.filter(f=>(f.t-=dt)>0);
 if(s.hp<=0||(s.elite&&!s.eliteDown&&s.t>=s.stage.seconds+60)){s.state='fail';s.timeout=s.hp>0;event(s,'fail','重试本章');}
 else if(s.eliteDown){s.state='clear';event(s,'win','本章过关');}
 else upgradeIfReady(s);
 return s;
}
export const BATTLE_SAVE='mortal-road-battle-v1';
export function saveClear(raw,index,cleared,total=stages.length){
 let current=0;try{const n=JSON.parse(raw??'{}').unlocked;if(Number.isInteger(n))current=clamp(n,0,total);}catch{}
 return Math.max(current,cleared&&current>=index?index+1:current);
}
