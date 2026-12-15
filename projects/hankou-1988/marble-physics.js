// Chalk-ring rules are tuned for this game, not a claim that all Wuhan children played the same way.
export const RING={x:240,y:169,r:108},START={x:240,y:337},BOARD={w:480,h:429};
export const ATTEMPTS=4;
const radius=15.4,sub=1/120,grip=1.32,limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const layouts=[
 [[-.35,-.15],[.06,-.28],[.45,-.10],[-.14,.22],[.42,.31],[-.52,.34],[.06,.58]],
 [[-.54,-.32],[-.15,-.41],[.24,-.32],[.52,.02],[-.25,.01],[.04,.33],[-.45,.34]],
 [[-.41,-.48],[-.03,-.35],[.34,-.44],[-.53,.08],[.08,.03],[.52,.24],[-.14,.48]],
];
const colors=['#c36e54','#eac661','#68a3a4','#72905f','#a66f90','#6085ac','#d5a15f'];
export function makeMatch(pattern=0){
 const points=layouts[((pattern%layouts.length)+layouts.length)%layouts.length];
 let serial=1;
 const targets=points.map(([x,y],i)=>({id:serial++,x:RING.x+x*RING.r,y:RING.y+y*RING.r,
  vx:0,vy:0,r:radius,color:colors[i],out:false,spin:0}));
 return {targets,shooter:makeShooter(),active:0,shots:[0,0],points:[0,0],phase:'aim',elapsed:0,settled:0,time:0,carry:0,events:[],winner:null,_contacts:new Set()};
}
function makeShooter(){return {id:0,...START,vx:0,vy:0,r:17.6,color:'#ece1bf',spin:0,out:false};}
export function takeShot(s,angle,power) {
 if(s.phase!=='aim'||!Number.isFinite(angle)||!Number.isFinite(power))return false;
 angle=limit(angle,-.74,.74);power=limit(power,.12,1);
 const speed=222+514*power;
 Object.assign(s.shooter,{vx:Math.sin(angle)*speed,vy:-Math.cos(angle)*speed});
 s.shots[s.active]++;s.phase='roll';s.elapsed=s.settled=s.carry=0;s._contacts.clear();
 s.events.push({kind:'launch',side:s.active});
 return true;
}
const stop=m=>{m.vx=0;m.vy=0};
function resolve(a,b,s){
 const dx=b.x-a.x,dy=b.y-a.y,min=a.r+b.r,d2=dx*dx+dy*dy;
 if(d2>=min*min)return;
 const d=Math.sqrt(d2),nx=d>1e-6?dx/d:1,ny=d>1e-6?dy/d:0;
 const push=(min-d+.01)*.50;
 a.x-=nx*push;b.x+=nx*push;a.y-=ny*push;b.y+=ny*push;
 const approach=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
 if(approach<=0)return;
 const impulse=approach*.91;
 a.vx-=nx*impulse;a.vy-=ny*impulse;b.vx+=nx*impulse;b.vy+=ny*impulse;
 const k=a.id*11+b.id;
 if(approach>36&&!s._contacts.has(k)){s._contacts.add(k);s.events.push({kind:'clack',speed:approach});}
}
function ready(s){
 for(const m of s.targets)stop(m);
 s.shooter=makeShooter();s.carry=0;
 const remain=s.targets.some(m=>!m.out);
 if(!remain||s.shots.every(n=>n>=ATTEMPTS)){
  s.phase='over';s.winner=s.points[0]===s.points[1]?-1:(s.points[0]>s.points[1]?0:1);
  s.events.push({kind:'finish',winner:s.winner});return;
 }
 s.active=1-s.active;if(s.shots[s.active]>=ATTEMPTS)s.active=1-s.active;
 s.phase='aim';s.events.push({kind:'turn',side:s.active});
}
export function advanceMatch(s,dt){
 if(s.phase!=='roll'||!Number.isFinite(dt)||dt<=0)return;
 s.carry=Math.min(.16,s.carry+dt);
 while(s.phase==='roll'&&s.carry+1e-9>=sub){
  s.carry-=sub;s.elapsed+=sub;s.time+=sub;
  const live=[s.shooter,...s.targets].filter(m=>!m.out);
  const damp=Math.exp(-grip*sub);
  for(const m of live){
   m.x+=m.vx*sub;m.y+=m.vy*sub;
   m.spin+=sub*Math.hypot(m.vx,m.vy)/m.r;
   m.vx*=damp;m.vy*=damp;
   const speed=Math.hypot(m.vx,m.vy),drag=Math.max(0,speed-45*sub)/Math.max(speed,.001);
   m.vx*=drag;m.vy*=drag;
  }
  for(let j=0;j<live.length;j++)for(let k=j+1;k<live.length;k++)resolve(live[j],live[k],s);
  for(const m of live){
   if(m.id&&Math.hypot(m.x-RING.x,m.y-RING.y)>RING.r+m.r*.52){
    m.out=true;m.outAt=s.time;stop(m);s.points[s.active]++;s.events.push({kind:'point',side:s.active,id:m.id});
   }else if(!m.id&&(m.x<-24||m.x>BOARD.w+24||m.y<-24||m.y>BOARD.h+25)){
    m.out=true;stop(m);
   }
  }
  if(live.every(m=>m.out||Math.hypot(m.vx,m.vy)<10))s.settled+=sub;else s.settled=0;
  if(s.settled>.19||s.elapsed>3.65)ready(s);
 }
}
export function chooseRival(s,rng=Math.random){
 const left=s.targets.filter(m=>!m.out);
 const near=left.map(m=>{
  const len=Math.hypot(m.x-START.x,m.y-START.y);
  const angle=Math.atan2(m.x-START.x,START.y-m.y);
  const carry=(m.y-RING.y)*.35-Math.abs(angle)*24;
  return {angle,quality:270-len-carry+(rng()-.5)*55};
 }).sort((a,b)=>b.quality-a.quality);
 const skill=s.shots[1];
 return {angle:limit((near[0]?.angle||0)+(rng()-.5)*(.25-skill*.035),-.64,.64),power:.54+rng()*.40};
}
export function getEvents(s){const e=s.events;s.events=[];return e;}


// The guide draws the cue centre at first physical contact, not an arbitrary ray
// through the centre of the target. Unpowered shots stop short of distant beads.
export function guideShot(s,angle,power) {
 const dx=Math.sin(angle),dy=-Math.cos(angle),sh=s.shooter;
 const v=222+514*limit(power,.12,1);
 const maxDist=v/grip-45/(grip*grip)*Math.log1p(grip*v/45);
 let distance=Math.min(maxDist,(sh.y-30)/Math.max(.001,-dy)),hit=null;
 if(dx>0)distance=Math.min(distance,(BOARD.w-23-sh.x)/dx);
 if(dx<0)distance=Math.min(distance,(23-sh.x)/dx);
 for(const m of s.targets){
  if(m.out)continue;
  const a=m.x-sh.x,b=m.y-sh.y,along=a*dx+b*dy,side=a*dy-b*dx;
  const diam=sh.r+m.r;
  if(along<0||Math.abs(side)>=diam)continue;
  const contact=along-Math.sqrt(diam*diam-side*side);
  if(contact>=0&&contact<distance){hit=m;distance=contact;}
 }
 return {x:sh.x+dx*distance,y:sh.y+dy*distance,distance,hit};
}
