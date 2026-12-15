// A street race in the same city, with the player's usual camera, bike and collisions.
// Distances are in the game's compressed map, not a measured 1988 cycling route.
import {buildHuman,buildBicycle,poseRider,attachWinterCoat} from './figures.js';

export const RACE_SPOT=Object.freeze({id:'race7',name:'街坊自行车赛',x:-52.3,z:40.1});
const {sin,cos,PI,abs,hypot,min,max,atan2}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),delta=a=>atan2(sin(a),cos(a));
const mod=(x,l)=>((x%l)+l)%l;
const modes={loop:{label:'街坊杯',laps:1,limit:100},double:{label:'双圈拉力赛',laps:2,limit:175}};
const riders=[
 {name:'铁头',color:'#b23623',look:{shirt:0xb23623,pants:0x394445,skin:0xbd835f,variant:6}},
 {name:'梅伢',color:'#286296',look:{shirt:0x286296,pants:0x343746,skin:0xd59972,variant:1}}
];
const recordKey='hankou1988-street-race-v1';

// The east lane skirts the corner stool. The south lane passes between the ice cart
// and two chatting neighbours. The west lane keeps clear of the covered noodle stall.
function buildCourse(){
 const east=39.15,west=-46.95,north=-43.6,south=43.2,start=-29.4,R=5.8;
 const parts=[],gates=[];
 let d=0,x=start,z=south,h=PI/2;
 function point(s,u,lane=0){
   const yaw=s.h-(s.turn?u/R:0);
   return {x:s.x+(s.turn?R*(cos(yaw)-cos(s.h)):sin(s.h)*u)+lane*cos(yaw),
     z:s.z+(s.turn?R*(sin(yaw)-sin(s.h)):-cos(s.h)*u)+lane*sin(yaw),yaw,turn:s.turn};
 }
 function add(length,turn=false){
   const s={x,z,h,d,length,turn};parts.push(s);
   const p=point(s,length);x=p.x;z=p.z;h=p.yaw;d+=length;
 }
 const gate=(name,left=false)=>gates.push({name,left,x,z,yaw:h,d});
 function bend(name){gate(name,true);add(PI*R/2,true);}
 add(-13-start);gate('汉正街');add(east-R-x);bend('民生路口');
 add(z+11);gate('民生路');add(z-(north+R));bend('北街口');
 add(x+6);gate('修理铺');add(x-(west+R));bend('台北路口');
 add(16-z);gate('台北一村');add(south-R-z);bend('汉正街口');
 add(start-x);gate('终点');
 const length=d;
 function at(distance,lane=0){
   const v=mod(distance,length);
   let s=parts[0];for(const a of parts){if(a.d>v)break;s=a;}
   return point(s,v-s.d,lane);
 }
 // Project only onto the current, ordered leg. A shortcut through a later street
 // cannot advance the ranking or trigger a missed intermediate checkpoint.
 function nearest(p,lo,hi){
   let best={distance:lo,error:Infinity};
   for(const s of parts){
     if(s.d+s.length<lo||s.d>hi)continue;
     const dx=p.x-s.x,dz=p.z-s.z,a=cos(s.h),b=sin(s.h);
     const u=s.turn?R*delta(s.h-atan2(dz+R*b,dx+R*a)):dx*b-dz*a;
     const t=clamp(u,max(0,lo-s.d),min(s.length,hi-s.d)),q=point(s,t);
     const error=hypot(q.x-p.x,q.z-p.z);
     if(error<best.error)best={distance:s.d+t,error};
   }
   return best;
 }
 function lane(distance,side){
   const q=at(distance);
   let width=1.19;
   if(q.z>39)width=min(width,.46+.73*clamp((abs(q.x+6)-4)/8));
   width=min(width,.74+.45*clamp((q.x+43)/8));
   if(q.x< -44)width=min(width,.47+.72*clamp((abs(q.z-10)-2)/7));
   return side*width;
 }
 return {length,at,nearest,gates,lane};
}
export const STREET_COURSE=buildCourse();
const {gates,length:lapLength,at,nearest,lane}=STREET_COURSE;
const stamp=seconds=>{
 const n=Math.round(seconds*100),pad=a=>String(a).padStart(2,'0');
 return Math.floor(n/6000)+':'+pad(Math.floor(n/100)%60)+'.'+pad(n%100);
};

function raceStore11(){try{return globalThis.localStorage||null;}catch{return null;}}
function loadRecords(storage){
 const records={};
 try{
   const raw=JSON.parse(storage?.getItem(recordKey)||'{}');
   for(const [id,mode] of Object.entries(modes)){
     const r=raw?.[id];
     if(Number.isFinite(r?.time)&&r.time>0&&r.time<=mode.limit&&Array.isArray(r.splits)
       &&r.splits.length===gates.length*mode.laps&&r.splits.every((s,i)=>Number.isFinite(s)&&s>0&&s<=r.time&&(!i||s>=r.splits[i-1])))
       records[id]={time:r.time,splits:r.splits};
   }
 }catch{}
 return records;
}

// Roadside print, flags and chalk. No network assets; one instance batch for every
// direction arrow, one shared gate geometry, and one texture per printed legend.
function makeViews(T,scene){
 const cream='#ffedc3',red='#a73220',teal='#124f47',ink='#203d38';
 const root=new T.Group(),notice=new T.Group();
 root.name='街坊杯 · 赛道';notice.name='汉正街 · 报名处';root.visible=false;scene.add(root,notice);
 function printed(w,h,draw,alpha=false){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';draw(g,w,h);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
   return new T.MeshBasicMaterial({map,toneMapped:false,transparent:alpha,depthWrite:!alpha});
 }
 function check(g,x,y,a,w,h,c1=cream,c2=ink){
   for(let i=0;i<w;i++)for(let j=0;j<h;j++){
     g.fillStyle=(i+j)%2?c1:c2;g.fillRect(x+i*a,y+j*a,a,a);
   }
 }
 const cube=new T.BoxGeometry(1,1,1),pole=new T.MeshLambertMaterial({color:0x87633f});
 function box(group,x,y,z,w,h,d,m=pole){
   const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o;
 }
 const placard=printed(320,384,g=>{
   g.fillStyle=cream;g.fillRect(0,0,320,384);g.fillStyle=red;g.fillRect(10,10,300,255);
   check(g,10,10,15,20,2);
   g.fillStyle=cream;g.font='900 74px "Songti SC",serif';g.fillText('街坊杯',160,102,280);
   g.font='bold 49px serif';g.fillText('自行车赛',160,181,281);
   g.font='bold 25px sans-serif';g.fillText('汉 口   一 九 八 八',160,234);
   g.fillStyle=teal;g.font='900 56px serif';g.fillText('报名处',160,312);check(g,10,344,15,20,2);
 });
 for(const side of [-1,1]){
   const face=new T.Mesh(new T.PlaneGeometry(1.2,1.44),placard);
   face.position.set(0,1.43,.052*side);face.rotation.y=side===1?0:PI;notice.add(face);
   box(notice,side*.48,.8,0,.068,1.6,.08);
 }
 box(notice,0,1.43,0,1.24,1.49,.1);notice.position.set(RACE_SPOT.x-1.2,.04,RACE_SPOT.z);notice.rotation.y=1.84;
 let built=false,gate,board,racerViews,labels,arrowMesh;
 function build(){
   if(built)return;
   built=true;
   const arrow=new T.BufferGeometry();
   arrow.setAttribute('position',new T.Float32BufferAttribute([-1,0,.32,0,0,-.56,1,0,.32,1,0,.85,0,0,.04,-1,0,.85],3));
   arrow.setIndex([0,1,4,0,4,5,1,2,3,1,3,4]);arrow.computeVertexNormals();
   const count=54,mat=new T.MeshBasicMaterial({color:0xffd361,side:T.DoubleSide,toneMapped:false});
   arrowMesh=new T.InstancedMesh(arrow,mat,count);arrowMesh.name='赛道 · 黄色路标';root.add(arrowMesh);
   const tmp=new T.Object3D();
   for(let i=0;i<count;i++){
     const q=at((i+.5)*lapLength/count);tmp.position.set(q.x,.086,q.z);tmp.rotation.y=-q.yaw;
     tmp.scale.setScalar(q.turn?.81:1);tmp.updateMatrix();arrowMesh.setMatrixAt(i,tmp.matrix);
   }
   const start=at(0),stripe=printed(512,64,(g)=>check(g,0,0,16,32,4));
   const chalk=new T.Mesh(new T.PlaneGeometry(6.4,.8),stripe);
   chalk.position.set(start.x,.077,start.z);chalk.rotation.set(-PI/2,-start.yaw,0,'YXZ');root.add(chalk);
   gate=new T.Group();gate.name='街坊杯 · 旗门';root.add(gate);
   for(const s of [-1,1]){
     box(gate,3.2*s,1.94,0,.064,3.88,.064);
     const flag=new T.Mesh(new T.PlaneGeometry(.42,1.56),printed(64,256,(g)=>check(g,0,0,16,4,16,cream,red)));
     flag.position.set(3*s,1.97,.05);gate.add(flag);
   }
   labels=[...gates,{name:'第二圈'}].map((g,i)=>printed(1024,128,b=>{
     const bg=i===gates.length-1?red:teal;
     b.fillStyle=cream;b.fillRect(0,0,1024,128);b.fillStyle=bg;b.fillRect(6,6,1012,116);
     check(b,16,16,24,4,4,cream,bg);check(b,912,16,24,4,4,cream,bg);
     b.fillStyle=cream;b.font='900 79px "Songti SC",serif';
     const name=i===gates.length-1?'冲  线':i===gates.length?'再  骑  一  圈':('0'+(i+1)+'   '+g.name+(g.left?'  左转':'  直行'));
     b.fillText(name,512,69,770);
   }));
   board=new T.Mesh(new T.PlaneGeometry(6.42,.86),labels[0]);board.position.y=3.28;gate.add(board);
   const shade=printed(64,64,g=>{
     const fill=g.createRadialGradient(32,32,1,32,32,32);
     fill.addColorStop(0,'rgba(30,24,18,.48)');fill.addColorStop(1,'rgba(30,24,18,0)');g.fillStyle=fill;g.fillRect(0,0,64,64);
   },true);
   racerViews=riders.map((r,i)=>{
     const {body,limbs}=buildHuman(T,{...r.look,articulate:true});
     const {bike,rims,sodaCrate}=buildBicycle(T);if(sodaCrate)sodaCrate.visible=false;
     const coat=attachWinterCoat(T,body,limbs,i+1),actor=new T.Group();actor.name='街坊杯 · '+r.name;
     const shadow=new T.Mesh(new T.PlaneGeometry(1.45,2.9),shade);
     shadow.rotation.x=-PI/2;shadow.position.y=.052;
     const bib=printed(256,84,b=>{
       b.fillStyle=cream;b.fillRect(0,0,256,84);b.fillStyle=r.color;b.fillRect(4,4,248,76);b.fillStyle=cream;
       b.font='bold 53px sans-serif';b.fillText('0'+(i+2)+' '+r.name,128,45,230);
     });
     const sign=new T.Mesh(new T.PlaneGeometry(1.20,.39),bib);sign.position.set(0,2.16,.06);
     actor.add(body,bike,shadow,sign);root.add(actor);
     return (racer,weather,S)=>{
       const {p,d,done}=racer;
       actor.visible=!done&&hypot(p.x-S.x,p.z-S.z)<74;
       if(!actor.visible)return;
       actor.position.set(p.x,0,p.z);actor.rotation.y=-p.yaw;
       coat((weather?.snow||0)>.4);poseRider(body,limbs,bike,mod(d*.655,2*PI),true);
       for(const rim of rims)rim.rotation.z=-d/.355;
       const bank=p.turn?-.095:0;bike.rotation.z=bank;body.rotation.z=bank;
       sign.rotation.y=atan2(S.x-p.x,S.z-p.z)+p.yaw;
     };
   });
 }
 return {
   show(s){if(s)build();notice.visible=true;root.visible=s;},
   draw(r,weather,S){
     const g=gates[r.next];gate.position.set(g.x,0,g.z);gate.rotation.y=-g.yaw;
     board.material=labels[r.next===gates.length-1&&r.lap+1<r.laps?gates.length:r.next];
     for(let i=0;i<r.rivals.length;i++)racerViews[i](r.rivals[i],weather,S);
   }
 };
}

// Yield to the actual buses, not to an unrelated timer. Once a bike enters the
// intersection, never stop it in the middle. A stopped bus is back at its sign.
function trafficHold(p,buses,speed){
 if(!buses?.length||abs(p.z)<5.9||abs(p.z)>8.8||p.z*cos(p.yaw)<4.5)return false;
 if(min(abs(p.x-39.15),abs(p.x+46.95))>3.4)return false;
 for(const b of buses){
   if(b.door||abs(b.z)>4.3)continue;
   const dx=p.x-b.x,t=(p.z-b.z)/(cos(p.yaw)*max(7.5,speed)),dir=cos(b.angle);
   if(t>0&&abs(dx-dir*8.6*t)<7.55)return true;
 }
 return false;
}
function advanceOpponent(a,r,dt,traffic,blocked){
 if(a.done)return;
 const progress=a.d/lapLength,u=progress%1,first=a.index===0;
 // 铁头 attacks from the gun; 梅伢 is stronger after the repair shop. Both slow into corners.
 const burst=first?(u<.19||u>.94):(u>.52&&u<.82);
 const pace=(r.mode==='loop'?10.7:12.35)+(burst?1.86:0)+(first?-.18:0)+.34*sin(progress*35+a.index);
 const brake=a.p.turn||at(a.d+4).turn;
 const desired=brake?pace*.79:pace;
 a.v+=clamp(desired-a.v,-dt*7,dt*11);
 if(trafficHold(a.p,traffic,a.v))return;
 const d=min(r.distance,a.d+dt*a.v),offset=lane(d,a.side);
 let q=at(d,offset);
 if(blocked?.(q.x,q.z,.58)){
   q=at(d);
   if(blocked(q.x,q.z,.58))return;
 }
 if(d>=r.distance){
   a.done=true;a.time=r.elapsed-max(0,a.d+a.v*dt-r.distance)/max(.1,a.v);
 }
 a.d=d;a.p=q;
}

function el(tag,cls,label){
 const a=document.createElement(tag);a.className=cls;
 if(label!=null)a.textContent=label;
 return a;
}
function button(cls,label,fn){
 const b=el('button',cls,label);b.type='button';b.onclick=fn;return b;
}
function say(node,text){if(node.textContent!==text)node.textContent=text;}

export function createRace7({T,scene,S,rpg,city,isBlocked,clear,notify,bell,onTeleport,onComplete,storage=raceStore11()}){
 const views=makeViews(T,scene),records=loadRecords(storage);
 const modal=el('dialog','r7-sheet'),hud=el('section','r7-hud');
 modal.setAttribute('aria-labelledby','r7-heading');hud.setAttribute('aria-label','自行车赛况');
 hud.hidden=true;document.body.append(hud,modal);
 const score=el('div','r7-score'),rank=el('strong','r7-rank'),clock=el('time','r7-time');
 const sector=el('div','r7-sector'),route=el('div','r7-route'),arrow=el('span','r7-arrow','↑');
 const aim=el('span','r7-aim'),panel=el('div','r7-panel'),notice=el('div','r7-note'),count=el('div','r7-count');
 const hold=button('r7-hold','暂停',pause),rescue=button('r7-rescue','回赛道 +2秒',recover);
 const boost=button('r7-boost','冲刺',dash),actions=el('div','r7-actions');
 hold.setAttribute('aria-keyshortcuts','Escape');boost.setAttribute('aria-keyshortcuts','Shift');
 count.setAttribute('role','status');notice.setAttribute('role','status');
 route.append(arrow,aim);sector.append(rank,clock);score.append(sector,route);panel.append(score,notice);
 actions.append(hold,rescue,boost);hud.append(panel,count,actions);
 let state='idle',prior=null,home=null,r=null,stored=true;
 const running=()=>state==='live'||state==='count';
 function dialog(title,blurb){
   const main=el('div','r7-main'),head=el('header','r7-head'),heading=el('h2','r7-heading',title);
   heading.id='r7-heading';
   head.append(el('div','r7-kicker','汉口   ·   台北一村   /   1988'),heading);
   if(blurb)main.append(el('p','r7-blurb',blurb));
   modal.innerHTML='';modal.append(head,main);
   if(!modal.open)modal.showModal();
   return main;
 }
 function footer(main,...btns){
   const row=el('div','r7-buttons');row.append(...btns);main.append(row);
   (btns.find(b=>b.className==='r7-primary')||btns[0])?.focus?.({preventScroll:true});
 }
 function briefing(){
   state='brief';hud.hidden=true;views.show(false);clear?.();
   const main=dialog('街坊自行车赛','梅伢把车铃一按：“小满，莫跟铁头比起步。留口气，过了修理铺再追他！”');
   const choices=el('div','r7-choices');
   for(const [id,m] of Object.entries(modes)){
     const btn=button('r7-mode',null,()=>start(id));
     const pb=records[id]?.time;
     btn.append(el('b','',m.label+'　'+Math.round(m.laps*lapLength)+' 米'),
       el('span','',id==='loop'?'一圈 · 辅助转弯':'两圈 · 自由操舵'),
       el('small','',pb?'个人最好 '+stamp(pb):'限时 '+m.limit+' 秒'));
     choices.append(btn);
   }
   main.append(choices,el('p','r7-help','按顺序穿过旗门。按住 W 或推摇杆向前，拖动画面转向。直路按 Shift 或点「冲刺」。'+
     '街坊杯向前骑会自动带弯，双圈赛要自己把方向。公汽经过时路口会稍等。'));
   footer(main,button('r7-secondary','返回街头',cancel));
   choices.children[0]?.focus?.({preventScroll:true});
 }
 function open(){
   if(state!=='idle')return false;
   home={x:S.x,z:S.z,yaw:S.yaw,ride:S.ride,near:S.near};
   document.body.classList.add('r7-playing');briefing();return true;
 }
 function place(p){
   Object.assign(S,{x:p.x,z:p.z,yaw:p.yaw,ride:true,near:null});
   clear?.();onTeleport?.();r.prev={x:p.x,z:p.z};r.hold=false;
 }
 function start(id){
   if(!modes[id]||state==='idle')return;
   const laps=modes[id].laps;
   r={mode:id,laps,distance:lapLength*laps,lap:0,next:0,elapsed:0,splits:[],progress:0,
     countdown:3,dash:0,cool:0,off:false,hold:false,flash:'',until:0,place:1,error:0,
     rivals:riders.map((a,i)=>({name:a.name,index:i,side:i?1:-1,d:0,v:0,p:at(0,lane(0,i?1:-1)),done:false}))};
   state='count';modal.close();place(at(0));hud.hidden=false;views.show(true);views.draw(r,null,S);
   bell?.();paint();
 }
 function cancel(){
   if(state==='idle')return false;
   const moved=!!r;
   state='idle';prior=null;hud.hidden=true;views.show(false);
   if(modal.open)modal.close();
   document.body.classList.remove('r7-playing');clear?.();
   if(moved&&home){Object.assign(S,home);onTeleport?.();}
   r=null;home=null;return true;
 }
 function pause(){
   if(!running())return;
   prior=state;state='pause';clear?.();hud.hidden=true;
   const main=dialog('歇口气',modes[r.mode].label+' · 第 '+(r.lap+1)+' 圈 · '+stamp(r.elapsed)+'　计时已暂停');
   if(prior==='live')main.append(el('p','r7-help','骑过头了？回到上一道旗门继续，计时加 2 秒。'));
   footer(main,button('r7-primary','继续骑',resume),
     ...(prior==='live'?[button('r7-secondary','回赛道',recover)]:[]),
     button('r7-secondary','重来',()=>start(r.mode)),button('r7-secondary','退赛',cancel));
 }
 function resume(){
   if(state!=='pause')return;
   modal.close();state=prior;clear?.();hud.hidden=false;paint();
 }
 function dash(){
   if(state!=='live'||r.cool>0||r.hold)return;
   r.dash=1.8;r.cool=7.5;bell?.();flash('冲刺！',.8);paint();
 }
 function recover(){
   if(state==='pause')resume();
   if(state!=='live')return;
   const d=r.next?gates[r.next-1].d:0;
   place(at(d));r.progress=r.lap*lapLength+d;r.elapsed+=2;r.dash=0;r.off=false;r.error=0;
   flash('回到旗门 · 加 2 秒',1.2);paint();
 }
 function flash(text,seconds){r.flash=text;r.until=r.elapsed+seconds;}
 function finish(complete){
   if(state!=='live')return;
   state='result';hud.hidden=true;clear?.();
   let text;
   const best=records[r.mode]?.time,newBest=complete&&(!best||best>r.elapsed);
   if(newBest){
     records[r.mode]={time:r.elapsed,splits:r.splits.slice()};
     try{storage.setItem(recordKey,JSON.stringify(records));stored=true;}catch{stored=false;}
   }
   let gains='';
   if(complete){
     const p=rpg?.event('play','race7'),w=r.place===1?rpg?.event('win','race7'):null;
     gains=[p,w].filter(e=>e?.ok&&e.message).map(e=>e.message).join(' · ');
     onComplete?.('race7',{rank:r.place,time:r.elapsed,best:records[r.mode].time,mode:r.mode,win:r.place===1});
     text=['','铁头把报纸垫在后架上：“小满，讲好了的，头名坐着歇。我去买冰棒。”',
       '梅伢停下来扶住你的车把：“就差一口气咧，下一盘带你过弯。”',
       '两个伢都没走，在终点等你。铁头把车头一扳：“走，换我给你领一圈！”'][r.place];
   }else text='铁头：“你怕是拐去买汽水了吧？按黄箭头走，错过旗门就点回赛道。”';
   const main=dialog(complete?['','头名！','第二名','第三名'][r.place]:'时间到了',text);
   const slip=el('div','r7-slip');
   slip.append(el('div','r7-lap',modes[r.mode].label+' · '+r.splits.length+' / '+gates.length*r.laps+' 道旗门'),
     el('strong','r7-final',stamp(r.elapsed)),
     el('span','r7-record',newBest?(best?'快了 '+(best-r.elapsed).toFixed(2)+' 秒 · 新纪录':'记下第一场成绩'):
       records[r.mode]?'个人最好 '+stamp(records[r.mode].time):'尚无完赛记录'));
   if(r.laps===2&&complete)slip.append(el('div','r7-lap','首圈 '+stamp(r.splits[gates.length-1])+'　次圈 '+stamp(r.elapsed-r.splits[gates.length-1])));
   main.append(slip);
   if(gains||!stored)main.append(el('p','r7-help',gains+(!stored?' 本次纪录仅在当前页面保留。':'')));
   footer(main,button('r7-primary','再赛一盘',()=>start(r.mode)),button('r7-secondary','换赛程',briefing),button('r7-secondary','返回街头',cancel));
 }
 function paint(){
   const g=gates[r.next],toG=hypot(S.x-g.x,S.z-g.z);
   const last=r.next===gates.length-1,round=r.lap+1,remaining=modes[r.mode].limit-r.elapsed;
   count.hidden=state!=='count'&&r.elapsed>.64;
   if(!count.hidden)say(count,state==='count'?String(max(1,Math.ceil(r.countdown))):'走！');
   say(rank,r.place+'/3 名');
   say(clock,stamp(r.elapsed));clock.classList.toggle('r7-low',remaining<12);
   const bearing=atan2(g.x-S.x,S.z-g.z);
   arrow.style.transform='rotate('+delta(bearing-S.yaw)+'rad)';
   say(aim,(r.laps>1?round+'圈 ':'')+(r.next+1)+'/'+gates.length+' '+(last&&round<r.laps?'下一圈':g.name)+' '+Math.ceil(toG)+'米');
   const alert=r.off?'错过旗门？点「回赛道」':r.hold?'等公汽先过':r.elapsed<r.until?r.flash:
     remaining<12?'剩 '+Math.ceil(remaining)+' 秒':g.left&&toG<22?'过旗门向左拐':
     r.elapsed<4?(r.mode==='loop'?'向前骑 · 弯道有引导':'靠左拐 · 自己把方向'):'';
   say(notice,alert);notice.hidden=!alert;rescue.hidden=!r.off;
   boost.disabled=state!=='live'||r.cool>.001||r.hold;
   boost.classList.toggle('r7-burst',r.dash>0);
   say(boost,r.dash>0?'冲！':r.cool>0?Math.ceil(r.cool)+' 秒':'冲刺');
   boost.style.setProperty('--r7-fill',(100*(1-r.cool/7.5)).toFixed(1)+'%');
 }
 function steer(dt,x,y){
   if(state!=='live')return;
   const goal=at(r.progress+4.45),want=atan2(goal.x-S.x,S.z-goal.z),bias=delta(want-S.yaw);
   if(r.mode==='loop'&&r.error<3.6&&abs(x)<.55&&y>.25&&abs(bias)<1.6)
     S.yaw+=bias*(1-Math.exp(-dt*10))*(1-abs(x)/.55);
   const angle=S.yaw+atan2(x,y);
   r.hold=trafficHold({x:S.x,z:S.z,yaw:angle},city?.traffic,12*(rpg?.motion?.().bikeSpeed||1)*(r.dash>0?1.3:1));
 }
 function update(dt,paused=false,weather){
   if(!running()||paused||document.hidden||!(dt>0))return;
   if(state==='count'){
     const was=Math.ceil(r.countdown);
     r.countdown=max(0,r.countdown-dt);
     if(was!==Math.ceil(r.countdown))bell?.();
     if(r.countdown<=.00001)state='live';
     paint();views.draw(r,weather,S);return;
   }
   r.elapsed+=dt;r.cool=max(0,r.cool-dt);r.dash=max(0,r.dash-dt);
   for(const a of r.rivals)advanceOpponent(a,r,dt,city?.traffic,isBlocked);
   const g=gates[r.next],lower=r.next?gates[r.next-1].d:0;
   const q=nearest(S,lower,g.d);r.progress=r.lap*lapLength+q.distance;r.error=q.error;
   r.place=1+r.rivals.filter(a=>a.d>r.progress+.06||a.done).length;
   const along=p=>(p.x-g.x)*sin(g.yaw)-(p.z-g.z)*cos(g.yaw);
   const dy=along(S),before=along(r.prev),across=(S.x-g.x)*cos(g.yaw)+(S.z-g.z)*sin(g.yaw);
   r.off=q.error>5||dy>2.3&&abs(across)>3.5;
   if(dy>=-.0001&&before<0&&dy>before&&abs(across)<3.55&&hypot(S.x-r.prev.x,S.z-r.prev.z)<=dt*21+.2){
     const t=r.elapsed-dt*clamp(dy/(dy-before)),idx=r.splits.length,prev=records[r.mode]?.splits[idx];
     if(t<=modes[r.mode].limit){
       r.splits.push(t);bell?.();r.off=false;
       if(idx+1===gates.length*r.laps){
         r.elapsed=t;r.place=1+r.rivals.filter(a=>a.done&&a.time<t).length;
         finish(true);return;
       }
       if(++r.next===gates.length){r.lap++;r.next=0;flash('最后一圈！',1.6);}
       else if(g.left)flash('左转！',.86);
       else if(prev)flash((t<=prev?'快了 ':'慢了 ')+abs(t-prev).toFixed(1)+' 秒',1.65);
       else flash('过门 · '+stamp(t),1.2);
     }
   }
   if(r.elapsed>=modes[r.mode].limit){r.elapsed=modes[r.mode].limit;finish(false);return;}
   r.prev.x=S.x;r.prev.z=S.z;
   views.draw(r,weather,S);paint();
 }
 function drawMap(c,mx,mz){
   if(!running())return;
   c.save();c.beginPath();
   for(let i=0;i<=80;i++){
     const p=at(lapLength*i/80);
     if(i===0)c.moveTo(mx(p.x),mz(p.z));else c.lineTo(mx(p.x),mz(p.z));
   }
   c.lineWidth=2;c.strokeStyle='#f1ca6d';c.stroke();
   function dot(p,radius,color){
     c.beginPath();c.arc(mx(p.x),mz(p.z),radius,0,PI*2);c.fillStyle=color;c.fill();c.lineWidth=1;c.strokeStyle='#fff4cd';c.stroke();
   }
   for(const a of r.rivals)if(!a.done)dot(a.p,2.8,riders[a.index].color);
   dot(gates[r.next],4.2,'#229b6d');c.restore();
 }
 modal.addEventListener('cancel',e=>{e.preventDefault();if(state==='pause')resume();else cancel();});
 window.addEventListener('keydown',e=>{
   if(state==='idle'||e.altKey||e.ctrlKey||e.metaKey)return;
   const key=e.code;
   const fn=key==='Escape'?running()?pause:state==='pause'?resume:cancel:
     running()&&(key==='ShiftLeft'||key==='ShiftRight')?dash:
     state==='live'&&key==='KeyC'&&r.off?recover:null;
   if(!fn)return;
   e.preventDefault();e.stopImmediatePropagation?.();if(!e.repeat)fn();
 },true);
 window.addEventListener('blur',()=>{if(running())pause();});
 return {open,cancel,steer,update,drawMap,
   get active(){return state!=='idle';},
   get locked(){return state!=='idle'&&state!=='live';},
   get target(){return running()?gates[r.next]:null;},
   get speed(){return state!=='live'?1:r.hold?0:r.dash>0?1.3:1;}
 };
}
