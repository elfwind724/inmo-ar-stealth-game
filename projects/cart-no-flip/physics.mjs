export const LENGTH=218, SECONDS=60, BOTTLES=12, SEED=19881215;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function course(seed){
 const r=random(seed), items=[];
 for(let at=18,i=0;at<LENGTH-12;i++,at+=9+(i%3===0?6:0)+r()*4){
  const sign=r()<.5?-1:1,kind=i%5===3?'curb':i%4===0?'stone':'rut';
  items.push({at,sign,kind,power:(.47+.27*r())*(1+at/LENGTH*.45)});
 }
 return items;
}
export function start(seed=SEED){
 const normalized=(seed>>>0)||SEED;
 return {seed:normalized,items:course(normalized),index:0,t:0,d:0,speed:3.55,tilt:0,omega:0,stress:0,over:0,
  bottles:BOTTLES,lastLoss:-2,left:0,right:0,state:'running',shake:0,event:null};
}
export function step(s,dt,l,r){
 if(s.state!=='running')return s;
 dt=clamp(dt,0,1/30);l=!!l;r=!!r;
 s.event=null;s.t+=dt;s.left=l?1:0;s.right=r?1:0;
 const brake=l&&r,force=(Number(l)-Number(r));
 const goal=brake?2.45:5.1+.63*Math.sin(s.d*.067)-.3*Math.abs(force);
 s.speed+=(goal-s.speed)*dt*(brake?4:2);
 s.d=Math.min(LENGTH,s.d+s.speed*dt);
 const wave=(Math.sin(s.d*.33)+.48*Math.sin(s.d*.67+1.5))*s.d/LENGTH;
 s.omega+=(s.tilt*2.15+wave*.83+force*4.4-s.omega*(brake?4.3:2.05)-s.tilt*(brake?3.95:0))*dt;
 s.tilt+=s.omega*dt;
 while(s.index<s.items.length&&s.d>=s.items[s.index].at){
  const bump=s.items[s.index++];
  const jolt=bump.power*(s.speed/5)**1.55*(brake?.60:1);
  s.omega+=bump.sign*jolt;
  s.shake=Math.min(1,jolt*.72);
  if(jolt>.27)s.event={type:'bump'};
 }
 s.shake*=Math.exp(-7*dt);
 const danger=Math.abs(s.tilt);
 if(danger<.44)s.stress=Math.max(0,s.stress-dt*1.16);
 else s.stress+=dt*(.26+(danger-.44)*3.5)*(brake?.60:1);
 if(s.stress>=.43&&s.t-s.lastLoss>.36){
  s.bottles=Math.max(0,s.bottles-1);s.stress*=.31;s.lastLoss=s.t;s.event={type:'drop',side:Math.sign(s.tilt)||1};
 }
 s.over= danger>1.13?s.over+dt:Math.max(0,s.over-dt*3.8);
 if(s.over>.35||!s.bottles){s.state='tipped';s.bottles=0;s.event={type:'tipped'};}
 else if(s.d>=LENGTH){s.state='delivered';s.event={type:'win'};}
 else if(s.t>=SECONDS){s.t=SECONDS;s.state='closed';s.event={type:'closed'};}
 s.tilt=clamp(s.tilt,-1.57,1.57);
 return s;
}
export function score(s){return s.state==='delivered'?Math.round(s.bottles*1000+(SECONDS-s.t)*10):Math.round(s.d*4);}
export function challengeURL(origin,s){const u=new URL(origin);u.search='';u.hash='';u.searchParams.set('s',s.seed);u.searchParams.set('r',score(s));return u.toString();}
export function readChallenge(href){const p=new URL(href).searchParams;
 const a=p.get('s'),b=p.get('r');const seed=/^\d{1,10}$/.test(a||'')&&Number(a)>0&&Number(a)<=0xffffffff?Number(a):SEED;
 return {seed,target:/^\d{1,5}$/.test(b||'')&&Number(b)<=12600?Number(b):null};
}
