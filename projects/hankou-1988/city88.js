// A compressed fictional public bus line. Prices and headways are gameplay values.
// World X goes east; the bus's local +X is the front, +Z the passenger doors.
const labels=['台北一村','电影院','江汉路','民生路'],xs=[-60,-29,-3,54];
const lane=2.65,hold=6,rad=lane,clip=v=>Math.min(1,Math.max(0,v)),smooth=v=>v*v*(3-2*v);
const route=[0,1,2,3,3,2,1,0].map((j,i)=>{
 const dir=i<4?1:-1;
 return {kind:'transit',id:'citybus'+i,mode:'bus',i,x:xs[j],z:5.25*dir,dir,j,
   terminal:i===3||i===7,name:labels[j],fare:5,to:labels[dir>0?3:0]};
});
export const STOPS=route.filter(s=>!s.terminal);
const next=s=>route[(s.i+1)%8],hops=s=>s.dir>0?3-s.j:s.j;
const fare=n=>5+2*(n-1);
const turnLead=7;
let cycle=0;
for(const s of route){
 s.at=cycle;
 s.length=s.terminal?2*turnLead+Math.PI*rad:Math.abs(next(s).x-s.x);
 s.run=s.terminal?5:s.length/8.15+1.6;
 cycle+=hold+s.run;
}
const wrap=t=>((t%cycle)+cycle)%cycle;
export function busPose(t){
 const phase=wrap(t);
 let s=route[0];for(const q of route)if(q.at<=phase)s=q;
 const age=phase-s.at,door=age<hold;
 let x=s.x,z=s.dir*lane,angle=s.dir>0?0:Math.PI;
 if(!door){
   // Trapezoidal velocity profile, braking over the final 1.35 seconds.
   const a=1.35,u=age-hold,v=s.run-u;
   const p=s.length*(u<a?u*u/(2*a):v<a?s.run-a-v*v/(2*a):u-a/2)/(s.run-a);
   if(!s.terminal)x+=p*s.dir;
   else{
    const arc=clip((p-turnLead)/(Math.PI*rad))*Math.PI;
    x+=s.dir*(Math.min(p,turnLead)+Math.sin(arc)*rad-Math.max(0,p-turnLead-Math.PI*rad));
    z=s.dir*rad*Math.cos(arc);angle+=arc;
   }
 }
 return {x,z,angle,s,phase,age,door};
}
const patterns=[
 [[0,3],[1,2],[2,2],[4,0],[0,2],[1,3],[2,1],[3,0]],
 [[0,2],[1,3],[1,1],[4,0],[0,3],[2,2],[1,2],[4,0]]
];
function traffic(s,b){
 const data=patterns[b],base=s.i<4?0:4;
 let n=0;for(let i=base;i<s.i;i++)n+=data[i][1]-data[i][0];
 const [off,on]=data[s.i];return {off,on,before:n,after:n-off+on};
}
function makeUI(){
 const make=(parent,tag,cl,txt='')=>{
  const el=document.createElement(tag);el.className=cl;el.textContent=txt;parent.append(el);return el;
 };
 const pane=make(document.body,'section','city88');pane.hidden=true;pane.setAttribute('aria-label','车厢与售票');
 const top=make(pane,'div','cbTop'),name=make(top,'strong','cbName'),view=make(top,'button','cbView','看车外');
 const status=make(pane,'div','cbCard'),line=make(status,'div','cbLine'),notice=make(status,'div','cbNotice');
 notice.setAttribute('aria-live','polite');
 const ticket=make(status,'div','cbTicket'),choices=make(status,'div','cbChoices');
 const sells=[1,2,3].map((n)=>make(choices,'button','cbSell'));
 const actions=make(status,'div','cbActions'),exit=make(actions,'button','cbExit','下车'),audio=make(actions,'button','cbAudio','报站：开');
 return {pane,name,view,line,notice,ticket,choices,sells,exit,audio};
}
function models(T,scene,buildHuman,attachWinterCoat){
 const g=new T.Group();g.name='汉口 · 街区公共汽车';scene.add(g);
 const cube=new T.BoxGeometry(),wheel=new T.CylinderGeometry(.5,.5,1,16),ball=new T.SphereGeometry(.5,10,7);
 const paint=new T.MeshLambertMaterial(),dummy=new T.Object3D();
 function batch(target){
  const bins=new Map();
  function put(c,x,y,z,w,h,d,geo=cube,rx=0,rz=0){
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,0,rz);dummy.updateMatrix();
   if(!bins.has(geo))bins.set(geo,[]);
   bins.get(geo).push([dummy.matrix.clone(),new T.Color(c)]);
  }
  put.finish=()=>{
   for(const [geometry,entries] of bins){
    const m=new T.InstancedMesh(geometry,paint,entries.length);
    entries.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
    m.computeBoundingSphere();target.add(m);
   }
  };
  return put;
 }
 const cream=0xf8ebc9,metal=0x889693,rim=0x363f3b,dark=0x192929,red=0x9e3022;
 const plateGeo=new T.PlaneGeometry(1,1);
 function plate(root,x,y,z,width,height,title,sub,angle=0){
   const c=document.createElement('canvas');c.width=512;c.height=184;
   const p=c.getContext('2d');p.fillStyle='#f8edcf';p.fillRect(0,0,512,184);
   p.fillStyle='#15483f';p.fillRect(5,5,502,106);
   p.textAlign='center';p.textBaseline='middle';p.font='bold 76px "Noto Serif CJK SC",serif';
   p.fillStyle='#fff2c8';p.fillText(title,256,58,482);
   p.fillStyle='#9c3d24';p.font='bold 47px "Noto Sans CJK SC",sans-serif';p.fillText(sub,256,147,494);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(plateGeo,new T.MeshBasicMaterial({map,toneMapped:false}));
   m.scale.set(width,height,1);m.position.set(x,y,z);m.rotation.y=angle;root.add(m);
 }
 const st=batch(g);
 for(const s of route){
   const x=s.x-1.95*s.dir,z=s.z+.33*s.dir;
   st(metal,x,1.36,z,.09,2.72,.09);st(rim,x,.12,z,.34,.24,.34);
   st(cream,x,2.51,z,1.78,.68,.09);
   for(const side of [-1,1])plate(g,x,2.51,z+side*.049,1.76,.66,s.name,s.terminal?'终点 · 只下不上':'公共汽车 往'+s.to,side>0?0:Math.PI);
   st(red,x,1.12,z,.098,.27,.098);
 }
 st.finish();
 const bus=new T.Group();bus.name='公共汽车 · 一班';g.add(bus);
 const b=batch(bus),body=0x286f68;
 b(rim,0,.63,0,8.46,.24,2.32);b(0x827567,0,.775,0,8.44,.06,2.28);
 b(cream,0,2.92,0,8.62,.14,2.42);b(metal,0,3,0,8.52,.035,2.31);
 for(const sign of [-1,1]){
   b(rim,4.3*sign,.57,0,.14,.17,2.45);b(body,4.18*sign,1.07,0,.11,.86,2.3);
   b(cream,4.18*sign,2.715,0,.11,.28,2.3);b(cream,4.19*sign,2,0,.08,1.27,.058);
   b(metal,4.165*sign,1.48,0,.17,.09,2.35);
   for(const z of [-.86,.86]){
    b(sign>0?0xffdb86:red,4.26*sign,1,z,.25,.105,.25,wheel,0,Math.PI/2);
    b(rim,sign*2.63,.49,z*1.25,.99,.31,.99,wheel,Math.PI/2);
    b(metal,sign*2.63,.49,z*1.44,.59,.065,.59,wheel,Math.PI/2);
   }
   b(0xefcd68,4.256*sign,.84,0,.04,.19,.72);
   b(cream,0,2.75,sign*1.15,8.44,.26,.11);
   for(let j=0;j<=7;j++)b(cream,-4.2+j*1.2,2,sign*1.15,.081,1.44,.1);
   for(let j=0;j<7;j++){
    if(sign===1&&(j===1||j===6))continue;
    const x=-3.6+j*1.2;
    b(body,x,1.04,sign*1.15,1.205,.94,.11);b(cream,x,1.56,sign*1.15,1.205,.26,.1);
    b(cream,x,1.25,sign*1.215,1.2,.06,.02);
    b(rim,x,1.71,sign*1.15,1.17,.05,.08);b(rim,x,2.4,sign*1.15,1.17,.047,.08);
   }
   for(const x of [-3.65,-1.59,-.58,.43,1.44,2.45]){
    b(0x734b35,x,1.18,.74*sign,.49,.1,.55);b(0x7e573e,x-.24,1.48,.74*sign,.08,.56,.56);
    b(metal,x-.24,1.8,.74*sign,.085,.05,.58);
    b(metal,x,.96,.74*sign,.09,.35,.39);
   }
   b(0xae9b66,0,2.62,.44*sign,7.35,.048,.05);
   for(const x of [-2.95,-.99,.98,2.95])b(0xb3a777,x,1.69,.44*sign,.04,1.84,.04);
 }
 b(dark,3.99,1.42,-.54,.32,.17,1.02);b(dark,3.76,1.61,-.58,.41,.051,.41,wheel);
 // The conductor faces the aisle with a cross-body ticket satchel.
 b(0x4e7872,2.32,1.93,.72,.42,.67,.32,ball);
 b(0xc68d63,2.32,2.39,.695,.306,.354,.324,ball);
 b(0x302a25,2.34,2.50,.73,.34,.24,.341,ball);
 b(0x31281f,2.34,2.36,.84,.32,.30,.15,ball);
 b(0x885535,2.32,1.84,.53,.38,.24,.126);
 b(0x6b3f25,2.38,2.057,.548,.035,.43,.037,cube,0,-.52);
 b(0xc7a766,2.32,1.85,.46,.05,.052,.02);
 for(let i=-1;i<2;i++)b(i?0xe5b655:0xa8d2bf,2.32+i*.089,1.99,.49,.068,.087,.046);
 for(const dx of [-.18,.18]){
   b(0x4e7872,2.32+dx,2.05,.68,.125,.328,.156,ball);
   b(0xc9946a,2.32+dx,1.92,.58,.095,.185,.12,ball);
 }
 // Driver sits ahead of the ticket seller and the first row.
 b(0x445463,3.37,1.63,-.63,.37,.63,.44,ball);
 b(0xc2875b,3.41,2.07,-.63,.26,.34,.29,ball);
 b(0x293a43,3.41,2.2,-.63,.37,.12,.37,ball);
 b(0x293a43,3.55,2.19,-.63,.21,.022,.29);
 b.finish();
 const doors=new T.Group();doors.name='折门';bus.add(doors);
 const door=batch(doors);
 for(const x of [-2.4,3.6])for(const i of [-1,1]){
  door(cream,x+i*.29,1.62,1.15,.555,2.01,.07);door(0x4b5f5d,x+i*.29,1.98,1.2,.43,1.025,.03);
  door(body,x+i*.29,1.07,1.2,.45,.65,.036);
 }
 door.finish();
 plate(bus,4.25,2.689,0,1.61,.4,'台北一村  民生路','公共汽车',Math.PI/2);
 const seats=[];
 const look=[0x436965,0x8d5136,0xa5885e,0x425e73,0x723c35,0x9e8144];
 for(let j=0;j<6;j++){
  const person=new T.Group();person.name='乘客'+j;bus.add(person);seats.push(person);
  const p=batch(person),x=[1.44,.43,-.58,-1.59,2.45,-3.65][j],z=j%2?.74:-.74;
  p(look[j],x,1.54,z,.38,.71,.48,ball);p(0xc89468,x+.01,1.98,z,.31,.38,.303,ball);
  p(0x362f29,x-.022,2.115,z,.31,.19,.318,ball);
  p(0x362f29,x-.103,2.023,z,.121,.217,.267,ball);
  for(const side of [-1,1]){
    p(look[j],x+.02,1.59,z+side*.21,.163,.408,.155,ball);
    p(0xca9468,x+.135,1.421,z+side*.19,.24,.108,.107,ball);
  }
  p(0x413f3c,x+.244,1,z,.17,.43,.34);p(0x525149,x+.12,1.28,z,.45,.17,.32);
  p.finish();
 }
 const second=bus.clone();second.name='公共汽车 · 二班';g.add(second);
 const people=[];
 if(buildHuman)for(let i=0;i<6;i++){
  const {body,limbs}=buildHuman(T,{variant:(i+2)%7,shirt:look[i],pants:0x394347,skin:0xc38c68,bag:i%2===0});
  const root=new T.Group();root.add(body);g.add(root);root.visible=false;
  root.scale.setScalar(.91+.017*i);people.push({root,limbs,coat:attachWinterCoat?.(T,body,limbs,i%5)});
 }
 return {vehicles:[bus,second].map(root=>({root,doors:root.getObjectByName('折门'),seats:seats.map(seat=>root.getObjectByName(seat.name))})),people};
}
export function makeCity88(T,scene,{world={},buildHuman,attachWinterCoat,onBoard=()=>{},onExit=()=>{},notify=()=>{}}={}){
 const old=scene.getObjectByName('trolleybus');if(old)old.visible=false;
 const {vehicles,people}=models(T,scene,buildHuman,attachWinterCoat),ui=makeUI();
 const flock=makeSparrows88(T,scene);
 const v=new T.Vector3(),aim=new T.Vector3();
 let t=0,trip=null,waiting=null,external=false,voice=true,stamp='',prevSpeech=null;
 const poses=[busPose(0),busPose(cycle/2)];
 let audioCtx=null;
 function chime(arrival=true){
   if(!trip||!voice||trip.S.muted)return;
   const Clock=window.AudioContext||window.webkitAudioContext;
   if(!Clock)return;
   try{
    audioCtx??=new Clock();audioCtx.resume?.().catch?.(()=>{});
    const time=audioCtx.currentTime;
    (arrival?[930,697]:[640,825]).forEach((hz,j)=>{
      const t0=time+j*.145,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
      osc.type='sine';osc.frequency.setValueAtTime(hz,t0);gain.gain.setValueAtTime(.055,t0);
      gain.gain.exponentialRampToValueAtTime(.0002,t0+.38);
      osc.connect(gain);gain.connect(audioCtx.destination);osc.start(t0);osc.stop(t0+.41);
    });
   }catch{}
 }
 const stopped=s=>poses.findIndex(p=>p.door&&p.s===s);
 const wait=s=>stopped(s)>=0?0:Math.ceil(Math.min(...poses.map(p=>wrap(s.at-p.phase))));
 const hint=s=>s.name+' · 往'+s.to+' · '+(wait(s)?(waiting===s?'候车中 ':'等车 ')+wait(s)+' 秒':'点公交上车');
 function tell(text){
   if(ui.notice.textContent!==text)ui.notice.textContent=text;
   if(!trip||!voice||trip.S.muted||!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)return;
   try{
    const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=1.04;u.volume=.85;
    if(prevSpeech)speechSynthesis.cancel();prevSpeech=u;speechSynthesis.speak(u);
   }catch{}
 }
 function updateUI(){
  if(!trip)return;
  const {idx,paidTo,request,from}=trip,p=poses[idx],s=p.s,n=next(s),f=traffic(s,idx);
  const count=Math.ceil(hold-p.age),left=paidTo?paidTo.i-s.i:0;
  const atDest=paidTo===s;
  const signature=[idx,s.i,p.door,count,paidTo?.i,request,external,voice].join('/');
  if(signature===stamp)return;stamp=signature;
  ui.name.textContent=(p.door?s.name+' · 到站':'下一站 · '+n.name)+(p.door?(paidTo?'  '+count+' 秒':' · 售票中'):'');
  ui.line.textContent='街区线  ·  '+(s.dir>0?labels:labels.slice().reverse()).join('  ›  ');
  ui.ticket.textContent=paidTo?'纸票　'+from.name+' → '+paidTo.name+'　'+fare(paidTo.i-from.i)+' 分  ·  '+(atDest?'到票面站了':'余 '+left+' 站'):'售票员：到哪一站？选站付钱，拿好纸票。';
  ui.choices.hidden=!!paidTo;
  if(!paidTo)ui.sells.forEach((button,i)=>{
   button.hidden=i>=hops(from);
   if(!button.hidden)button.textContent=(i+1)+'站 '+route[from.i+i+1].name+' '+fare(i+1)+'分';
  });
  ui.exit.textContent=p.door?(paidTo?'现在下车':'先不上车'):request?'取消下站下车':'下一站下车';
  ui.audio.textContent='报站：'+(voice&&!trip.S.muted?'开':'关');ui.audio.disabled=!!trip.S.muted;
  ui.view.textContent=external?'回车厢':'看车外';
 }
 function leave(reason){
   if(!trip)return;
   const {idx,S}=trip,p=poses[idx],s=p.s;
   if(!p.door)return;
   const x=s.x-.5*s.dir,z=s.z;
   Object.assign(S,{x,z,yaw:s.dir>0?Math.PI:0,near:null});
   trip=null;stamp='';waiting=null;ui.pane.hidden=true;
   document.body.classList.remove('city88-riding');onExit();notify(s.name+' · '+reason);
 }
 function buy(n){
  if(!trip||trip.paidTo||n<1||n>hops(trip.from))return;
  const result=trip.rpg.trip(trip.from.id,fare(n));
  if(!result.ok){tell(result.message);return;}
  trip.paidTo=route[trip.from.i+n];
  tell('拿好票。下一站，'+next(trip.from).name+'。');
  updateUI();ui.exit.focus?.();
 }
 ui.sells.forEach((b,i)=>b.onclick=()=>buy(i+1));
 ui.view.onclick=()=>{external=!external;updateUI()};
 ui.audio.onclick=()=>{voice=!voice;if(!voice&&prevSpeech)globalThis.speechSynthesis?.cancel();updateUI()};
 ui.exit.onclick=()=>{
  if(!trip)return;
  if(poses[trip.idx].door)leave(trip.paidTo?'已下车':'未购票，未扣款');
  else{trip.request=!trip.request;updateUI()}
 };
 function ride(s,S,rpg){
  if(trip||S.ride||!STOPS.includes(s)||Math.hypot(S.x-s.x,S.z-s.z)>3.65)return {ok:false,message:'请下车走到站牌旁。'};
  const idx=stopped(s);
  if(idx<0){
   waiting=waiting===s?null:s;
   return {ok:false,message:waiting?'在站牌旁快进候车，车停稳后再点公交上车。':'已取消快进候车'};
  }
  waiting=null;
  trip={idx,from:s,S,rpg,request:false,paidTo:null};
  external=false;stamp='';
  onBoard();ui.pane.hidden=false;document.body.classList.add('city88-riding');
  const f=traffic(s,idx);
  chime();tell(s.name+'，往'+s.to+'方向。下'+f.off+'人，上'+f.on+'人。');updateUI();ui.sells[0].focus?.();
  return {ok:true,message:'已上车'};
 }
 function crowd(p,idx,S,w){
  const s=p.s,f=traffic(s,idx),age=p.age;
  let off=0,on=0;
  for(let i=0;i<f.off;i++)if(age>=.22+i*.71)off++;
  for(let i=0;i<f.on;i++)if(age>=2.34+i*.78)on++;
  const model=vehicles[idx];
  model.root.position.set(p.x,0,p.z);model.root.rotation.y=p.angle;
  model.doors.visible=!p.door;
  model.seats.forEach((el,i)=>el.visible=i<f.before-off+on);
  if(!p.door||Math.hypot(S.x-p.x,S.z-p.z)>36)return;
  for(let i=0;i<f.off+f.on&&i<people.length;i++){
    const {root,limbs,coat}=people[i],exit=i<f.off;
    const j=exit?i:i-f.off;
    const u=exit?(age-.22-j*.71)/2.65:(age-.12-j*.78)/2.22;
    if(exit&&(u<0||u>1)||!exit&&u>=1)continue;
    const a=exit?clip(u):1-clip(u);
    const dx=exit?-2.4-clip((a-.41)/.59)*2.7:3.6+j*.61*a;
    const dz=1.07+Math.min(a*(exit?3.3:1.94),exit?2.81:2.16)+j*.13*a;
    root.visible=true;root.position.set(p.x+dx*s.dir,.77*(1-clip(a*3.3)),p.z+dz*s.dir);
    root.rotation.y=(s.dir>0?0:Math.PI)+(exit?(a>.41?2.02:Math.PI):.08);
    coat?.((w.snow||0)>.4);
    for(const {L,A,side} of limbs){L.rotation.x=u>0?.36*side*Math.sin(9*age+i):0;A.rotation.x=-.81*L.rotation.x;}
  }
 }
 function update(time,dt,S,w={},camera){
   flock(time,dt,S,w);
   for(const person of people)person.root.visible=false;
   if(waiting&&(S.ride||Math.hypot(S.x-waiting.x,S.z-waiting.z)>3.7))waiting=null;
   const oldTrip=trip&&poses[trip.idx];
   // At boarding the conductor waits for a ticket decision. No fare is taken just for boarding.
   if(S.started!==false){
    let delta=Math.min(.2,Math.max(0,dt))*(waiting?5:1);
    if(trip&&!trip.paidTo)delta=Math.min(delta,Math.max(0,hold-1.35-oldTrip.age));
    t=wrap(t+delta);
   }
   for(let i=0;i<2;i++){
    const p=poses[i]=busPose(t+i*cycle*.5);
    crowd(p,i,S,w);
   }
   if(waiting&&stopped(waiting)>=0){waiting=null;notify('车到了。点「公交」上车。');}
   if(!trip)return;
   const p=poses[trip.idx],s=p.s;
   if(p.s!==oldTrip.s){
     const f=traffic(s,trip.idx);
     chime();tell(s.name+'到了。下'+f.off+'人，上'+f.on+'人。'+(trip.paidTo===s?'请下车。':''));
     if(trip.request){leave('已按铃下车');return;}
   }
   if(trip.paidTo===s&&p.age>hold-.75){leave(s.terminal?'终点站下车':'票面到站，已下车');return;}
   if(!p.door&&oldTrip.door){chime(false);tell('下一站，'+next(s).name+'。车上还有'+traffic(s,trip.idx).after+'位街坊。');}
   S.x=p.x;S.z=p.z;S.yaw=Math.PI*.5-p.angle;
   if(camera){
    const root=vehicles[trip.idx].root;
    const outside=external;
    v.set(outside?-8.65:-2.95,outside?4.18:2.13,outside?4.69:.02);
    aim.set(outside?.4:4.18,outside?1.35:1.94,outside?0:.07);
    root.updateMatrixWorld(true);
    camera.position.copy(v.applyMatrix4(root.matrixWorld));
    camera.lookAt(aim.applyMatrix4(root.matrixWorld));
   }
   updateUI();
 }
 return {update,ride,hint,wait,get onboard(){return !!trip}};
}

// Two small feeding grounds: courtyard crumbs and wharf grain sacks.
// One instanced draw, no raycasts or per-frame geometry allocation.
function makeSparrows88(T,scene){
 const per=8,n=10,mesh=new T.InstancedMesh(new T.SphereGeometry(.5,8,5),new T.MeshLambertMaterial(),n*per);
 mesh.frustumCulled=false;mesh.name='麻雀 · 受惊散飞';scene.add(mesh);
 const a=new T.Object3D(),birds=[],{sin,cos}=Math;
 const colors=[0x785536,0xd5b48a,0x6e5039,0x31261e,0x503829,0x564333,0x4c3926,0xc78e45];
 for(let i=0;i<n;i++){
  const lane=i<5,phase=i*1.72;
  birds.push({x:(lane?-65:65.2)+cos(phase)*1.48,z:(lane?18.5:15)+sin(phase)*.94,
   phase,h:0,hold:0,dx:0,dz:0});
  colors.forEach((c,j)=>mesh.setColorAt(per*i+j,new T.Color(c)));
 }
 function oval(k,x,y,z,w,h,d,yaw,bank=0){
  a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(0,yaw,bank,'YXZ');a.updateMatrix();mesh.setMatrixAt(k,a.matrix);
 }
 return (time,dt,S,w)=>{
  let visible=false;
  birds.forEach((b,i)=>{
    const dx=b.x-S.x,dz=b.z-S.z,dist=Math.hypot(dx,dz),p=b.phase;
    if(dist<37)visible=true;
    if(dist<(S.ride?5.3:2.86)||w.rain>.45||w.snow>.45){
     if(!b.hold){
      const away=Math.atan2(dz,dx)+.48*sin(p);
      b.dx=cos(away)*2.5;b.dz=sin(away)*2.3;
     }
     b.hold=3+.45*cos(p);
    }
    b.hold=Math.max(0,b.hold-dt);
    b.h=clip(b.h+dt*(b.hold?1.5:-.69));
    const h=smooth(b.h),x=b.x+h*(b.dx+sin(p+time*2.03)),z=b.z+h*(b.dz+cos(p+time*2.03));
    const y=.145+h*(3.1+sin(p)*.44+sin(time*3+p)*.31)+.044*Math.max(0,sin(time*7+p))**6;
    const yaw=h>.1?time*2.03+p:p+.26*sin(time*2.1+p);
    const c=cos(yaw),s=sin(yaw),k=i*per;
    const peck=h>.1?0:Math.max(0,cos(5*time+p))**4*.075,beat=h*sin(time*26+p);
    oval(k,x,y,z,.218,.137,.15,yaw);
    oval(k+1,x+c*.017,y-.026,z-s*.017,.18,.117,.14,yaw);
    oval(k+2,x+c*.086,y+.063-peck,z-s*.086,.115,.106,.111,yaw);
    oval(k+3,x+c*.094,y+.086-peck,z-s*.094,.111,.077,.114,yaw);
    oval(k+4,x-c*.123,y+.031,z+s*.123,.163,.038,.077,yaw,.01);
    for(let j=0;j<2;j++){
      const side=j?1:-1,q=side*(.066+.068*h);
      oval(k+5+j,x+s*q,y+.022+.088*beat,z+c*q,.16,.06,.05+h*.17,yaw+side*Math.PI/2,-beat*.92);
    }
    oval(k+7,x+.151*c,y+.05-peck,z-.151*s,.065,.026,.033,yaw);
  });
  mesh.visible=visible;mesh.instanceMatrix.needsUpdate=true;
 };
}
