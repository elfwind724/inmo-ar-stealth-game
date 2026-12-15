// 约伴溜街 · No camera/keyboard hijack, no warp or timetable. All routes are
// optional hand-authored side stories on the existing walkable 1988 montage.
import {buildBicycle,buildHuman,attachWinterCoat,poseRider,poseStride} from './figures.js';

export const BUDDY_SPOT=Object.freeze({id:'buddy',name:'台北一村门口 · 约伴溜街',x:-57.8,z:15.5});
const FOLKS=[
 {name:'铁头',shirt:0xb23623,pants:0x394445,skin:0xbd835f,variant:6,coat:1},
 {name:'梅伢',shirt:0x286296,pants:0x343746,skin:0xd59972,variant:1,coat:2}
];
const cinema={name:'解放电影院',x:-26.6,z:-4.7};
const gate={name:'台北一村',x:BUDDY_SPOT.x,z:BUDDY_SPOT.z};
// Answers change later dialogue and the handwritten line on the souvenir.
// The bike group may take any detour, including after the last stop.
export const BUDDY_RIDES=[
 {id:'bell',people:[0,1],title:'三声车铃',prize:'车铃谱',call:'梅伢：小满，带路！今天不比快。',pitch:'一个按铃，两个应声。这条街替你作证。',
  notes:['两个车把上，一高一低，拴的是同一截红头绳。','纸上画着三个圆圈。第三个旁边，留着我的指印。'],
  stops:[
   {...cinema,who:'梅伢',line:()=> '散场的时候，黑压压一排自行车。你小时候，隔几条巷子就晓得是哪辆车回来了。',
    say:[['我爸那辆有个哑铃。','铁头：哪里是哑的？你一喊爸，它就响了。'],['你们两个吵得巷子都晓得。','梅伢：那是我！他从来只按半下，生怕按坏了。']]},
   {name:'江汉照相馆',x:6.3,z:-4.7,who:'铁头',line:a=>(a[0]?'半下也是响。':'你爸的铃铛我修过。')+' 拍合影，师傅喊“一、二、三”。小满，录声音前头喊么事？',
    say:[['不喊。按一下铃，你们接。','梅伢：我接两下。免得你认错人。'],['就喊你俩的名字。','梅伢：那我就答一声“到”！上学那阵子都冒答这么齐过。']]},
   {name:'民生路码头',x:62.9,z:.4,who:'梅伢',line:a=>a[1]?'小满，你一喊名字，连江对岸都像有人答。要是以后我们走散了咧？':'船笛把两下铃都盖过去了。要是以后我们走散了咧？',
    say:[['哪天回来，就到院门口按三下。','铁头从把手上解下红头绳，分成了三截。'],['等一哈。最后一下换我来按。','梅伢在电影票背后画了三个圈，把铅笔递到你手里。']]}
  ]},
 {id:'ice',people:[0],title:'藏在棉被里',prize:'冰棒纸',call:'铁头：松哈脚，骑慢点。我后座上捆着件宝贝。',pitch:'铁头借了条棉被，偏要往冰棒车那边骑。',
  notes:['一张洗净晾干的绿豆冰棒纸，背面印着半朵油墨的花。','一根木签上刻了三道杠。下回谁请，讲得清清白白。'],
  stops:[
   {name:'绿豆冰棒车',x:-6.7,z:44,who:'铁头',line:()=> '师傅，把冰棒搁这儿，棉被一裹，好送到印刷厂。小满，你笑么事？',
    say:[['你给冰棒盖被子，怕它受凉？','铁头：笑，笑。等会儿咬不动，你莫找我。'],['莫捆歪了，来，我帮你。','铁头：你捆得蛮好。我的冰棒倒拴得比我上班还牢靠。']]},
   {name:'武汉印刷厂',x:-27.5,z:-38.7,who:'铁头',line:a=>(a[0]?'冒化吧？':'好家伙，还冒松。')+' 我姐头一天上夜班。小时候她卖冰棒，卖剩的一根总是给我。',
    say:[['她那时候蛮会做亏本买卖。','铁头：我后来才晓得，她收摊之前，总把一根压在最底下。'],['把你那根也留给她？','铁头：她只肯拿一根。我一转身，她又往被子底下塞了一根。']]},
   {...gate,who:'铁头',line:a=>a[1]?'你摸摸，被子底下是不是还有一根？跟小时候一模一样。':'这回不晓得是哪个藏的。被子里头，又多了一根。',
    say:[['一人一半。纸留给我。','铁头从中间一掰。你挑了小的，他又把手上的换给你了。'],['今天算你请。签子给我记账。','铁头刻了三道，指着最后一道说：“这道是我姐的。”']]}
  ]},
 {id:'film',people:[1],title:'两张后排票',prize:'手写电影票',call:'梅伢：先拐个弯。周姨说，留了两张好票。',pitch:'一场没赶上的电影，一张写错的日期。',
  notes:['半张旧票，日期被铅笔轻轻圈住。背面补写着：今天。','票上写着“露天场”。座位一栏，画了两辆自行车。'],
  stops:[
   {name:'街口汽水铺',x:-40,z:4.35,who:'梅伢',line:()=> '周姨压在汽水箱底下的两张票，最后一排。完了，是昨天晚上的。',
    say:[['昨天不是你说没空？','梅伢：我说的是“车子没空”。车链子掉了，你递把扳手就好。'],['周姨留的？还是你留的？','梅伢：你管哪个留的。走，去你们铺子，拿样东西。']]},
   {name:'老街修理铺',x:-5.6,z:-38.6,who:'梅伢',line:a=>(a[0]?'那根链子，我自己修好了。':'票是我买的。')+' 你那台收音机，能不能把昨天的电影放出来？',
    say:[['我只看过小半截。','梅伢：有半截就够。后半截我来编。'],['放不出来。不过我学得蛮像。','梅伢：那你学。莫一会儿只剩火车开、汽车叫。']]},
   {...cinema,who:'梅伢',line:a=>a[1]?'火车开走，站台上就剩两个人。后来咧？':'我编的后半截：他们忙着赶火车，结果错过了电影。你来收尾。',
    say:[['他们又排了一回队，买今天的票。','梅伢把票对折，一人一半：“今天可莫再迟了。”'],['他们把自行车停成一排，自己演。','梅伢转了转车铃：“那我来放开场音乐。”']]}
  ]}
];
const KEY='hankou1988-buddy-v1',TAU=Math.PI*2;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=p=>({x:p.x,z:p.z});
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const delta=n=>Math.atan2(Math.sin(n),Math.cos(n));
const heading=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
const offset=(p,angle,side,forward)=>({x:p.x+Math.sin(angle)*forward+Math.cos(angle)*side,z:p.z-Math.cos(angle)*forward+Math.sin(angle)*side});
const team=r=>r.people.map(i=>FOLKS[i].name);

// Exact swept segment against the same expanded rectangles as the player's bike.
// This is also used for detecting a stop behind a building. We don't jump an
// NPC to its target on a corner, or pull it towards an inaccessible wall.
function streets(solids){
 const rects=solids.map(o=>[o.x-o.w/2,o.z-o.d/2,o.x+o.w/2,o.z+o.d/2]);
 function clear(a,b=a,pad=.58){
  const dx=b.x-a.x,dz=b.z-a.z,x0=Math.min(a.x,b.x)-pad,x1=Math.max(a.x,b.x)+pad,
        z0=Math.min(a.z,b.z)-pad,z1=Math.max(a.z,b.z)+pad;
  if(x0< -95||x1>71||z0< -86||z1>86)return false;
  for(let i=0;i<rects.length;i++){
   const r=rects[i];
   if(x1<=r[0]||z1<=r[1]||x0>=r[2]||z0>=r[3])continue;
   if(!dx||!dz)return false;
   const tx0=(r[0]-pad-a.x)/dx,tx1=(r[2]+pad-a.x)/dx;
   const tz0=(r[1]-pad-a.z)/dz,tz1=(r[3]+pad-a.z)/dz;
   if(Math.max(Math.min(tx0,tx1),Math.min(tz0,tz1))<Math.min(Math.max(tx0,tx1),Math.max(tz0,tz1)))return false;
  }
  return true;
 }
 // A local corner graph is a last resort for a compound turn that hides
 // every recent breadcrumb. It only returns the first visible steering point.
 function around(a,b){
  const nodes=[point(a),point(b)],range=dist(a,b)+17;
  for(const r of rects){
   for(const x of [r[0]-.63,r[2]+.63])for(const z of [r[1]-.63,r[3]+.63]){
    const p={x,z};if(dist(p,a)+dist(p,b)<range&&clear(p))nodes.push(p);
   }
  }
  nodes[0].g=0;
  for(let n=0;n<nodes.length;n++){
   let at,best=Infinity;
   for(const p of nodes)if(!p.done&&p.g!==undefined&&p.g+dist(p,b)<best){at=p;best=p.g+dist(p,b);}
   if(!at)return null;
   if(at===nodes[1])return at.via;
   at.done=true;
   for(const p of nodes)if(!p.done){
    const g=at.g+dist(at,p);
    if((p.g===undefined||g<p.g)&&clear(at,p)){p.g=g;p.via=at.via||p;}
   }
  }
  return null;
 }
 return {clear,around};
}
const waiting=[{x:-56.22,z:14.12,yaw:-1.98},{x:-56.64,z:17.04,yaw:-1.05}];
function parkedSpace(st,p,a){
 return st.clear(p)&&st.clear(offset(p,a,0,-.8),offset(p,a,0,.8),.24);
}
function gather(st,p,people){
 const count=people.length;
 if(!st.clear(p))return null;
 const result=[];
 for(let i=0;i<count;i++){
  const side=i?-1:1,spawn=[];
  if(dist(p,BUDDY_SPOT)<5.4)spawn.push(waiting[people[i]]);
  for(const back of [-3.6,-2.2,2.6,0])for(const width of [1.55,-1.55,2.7,-2.7,0]){
   spawn.push(offset(p,p.yaw,side*width,back));
  }
  for(let k=0;k<14;k++)spawn.push(offset(p,p.yaw+k*TAU/14,0,1.84));
  const q=spawn.find(q=>dist(q,p)>1.26&&result.every(o=>dist(q,o)>1.42)&&st.clear(q,p)&&parkedSpace(st,q,p.yaw));
  if(!q)return null;
  result.push({...point(q),yaw:q.yaw??p.yaw,phase:i*2.5,speed:0,lean:0,wheels:0,detour:0});
 }
 return result;
}

// Follow the leader's *travelled* arc, not a fixed camera-space offset. On a
// wide street one rider can pull forward into a first-person view. In an
// alley the same rider tucks in behind; a bell asks both to ride single file.
function formTeam(st,p,members,firstPerson){
 let lead=point(p),yaw=p.yaw,path=[{...lead,s:0}],s=0,file=false;
 function behind(d){
  const t=s-d;
  let a=lead,b=lead;
  for(let i=path.length-1;i>=0;i--){
   a=path[i];b=path[i+1]||{...lead,s};
   if(a.s<=t)break;
  }
  if(a.s>t)return offset(a,yaw,0,t-a.s);
  const f=clamp((t-a.s)/Math.max(.0001,b.s-a.s),0,1);
  return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f};
 }
 function pick(m,i,dt){
  const side=i?-1:1;
  const row=behind(2.65+i*2.57);
  const options=[];
  if(!file){
   // In portrait first-person the horizontal FOV is narrow. Let one
   // companion roll a little further ahead so they are visible in front.
   const wide=firstPerson()?[1.2,5.88]:[1.58,2.65];
   for(const [width,ahead] of [i?[1.58,-.75]:wide,[1.32,i?-1.35:.35],[1.05,-1.55]]){
    const t=offset(lead,yaw,side*width,ahead);
    if(st.clear(lead,t)&&parkedSpace(st,t,yaw))options.push(t);
   }
  }
  if(dist(lead,row)>1.38)options.push(row);
  // At a hairpin the arc sample can fold back onto the leader. Prefer a
  // clear shoulder over sitting directly on top of the player's rear wheel.
  if(dist(row,lead)<1.42||!st.clear(row)){
   for(const k of [side,-side]){
    const t=offset(lead,yaw,1.46*k,-.89-i*1.28);
    if(st.clear(lead,t))options.push(t);
   }
  }
  for(const q of options)if(st.clear(m,q))return q;
  // A visible breadcrumb always wins over a straight cut through a wall.
  for(let j=path.length-1;j>=0;j-=2){
   const q=path[j];if(dist(q,m)>.18&&st.clear(m,q))return q;
  }
  if(st.clear(m,lead))return lead;
  m.detour-=dt;
  if(m.detour<=0||m.corner&&dist(m,m.corner)<.07){
   m.detour=.29;m.corner=st.around(m,lead);
  }
  return m.corner&&st.clear(m,m.corner)?m.corner:m;
 }
 function advance(m,i,dt){
  const q=pick(m,i,dt),d=dist(m,q),side=i?-1:1;
  const v=Math.min(13.2,Math.max(0,(d-.028)*8));
  m.speed+=clamp(v-m.speed,-38*dt,25*dt);
  const step=Math.min(m.speed*dt,d);
  let a=heading(m,q);
  let next=offset(m,a,0,step);
  // Two local avoidance probes let riders pass on a U-turn. Never bypass
  // solid clearance for separation. In a narrow passage, yield instead.
  for(const who of [lead,...members]){
   if(who===m)continue;
   const limit=who===lead?1.12:1.02,old=dist(m,who);
   if(dist(next,who)>=limit||dist(next,who)>old)continue;
   const out=heading(who,m),sign=Math.sign(delta(a-out))||side;
   let best=-Infinity;
   for(const turn of [sign*1.32,-sign*1.32,0]){
    const dir=out+turn,t=offset(m,dir,0,step);
    if(!st.clear(m,t))continue;
    const score=Math.cos(dir-a)+.12*(turn*side>0);
    if(score>best){next=t;best=score;}
   }
  }
  // When the leader abruptly backpedals into a stationary rider, sidestep
  // instead of letting the two bicycle frames occupy the same spot.
  if(dist(lead,next)<1.06&&dist(lead,m)<1.11){
   const away=heading(lead,m),len=Math.min(13.2*dt,Math.max(step,1.11-dist(m,lead)));
   let best=dist(lead,next);
   for(const turn of [0,side*.58,-side*.58,side*1.22,-side*1.22]){
    const t=offset(m,away+turn,0,len),gap=dist(lead,t);
    if(gap<=best||!st.clear(m,t)||members.some(o=>o!==m&&dist(o,t)<.96))continue;
    next=t;best=gap;
   }
  }
  if(!st.clear(m,next))next=m;
  const moved=dist(m,next);
  const face=moved>.001?heading(m,next):yaw;
  const rot=delta(face-m.yaw),tilt=clamp(-rot*.16,-.14,.14)*Math.min(1,m.speed*.26);
  m.lean+=(tilt-m.lean)*Math.min(1,dt*9);
  m.yaw+=rot*Math.min(1,dt*(moved>.001?15:3));
  // At a right-angle bend the wheels extend beyond a circular foot pad.
  // Turn the frame parallel to the wall before the front tyre clips it.
  const clearWheel=a=>st.clear(offset(next,a,0,-.995),offset(next,a,0,1.015),.064);
  if(!clearWheel(m.yaw)){
   for(let j=1;j<=14;j++){
    const v=m.yaw+.117*j*side,u=m.yaw-.117*j*side;
    if(clearWheel(v)){m.yaw=v;break;}
    if(clearWheel(u)){m.yaw=u;break;}
   }
  }
  if(moved>.00001){
   m.x=next.x;m.z=next.z;
   m.phase=(m.phase+moved*.85)%TAU;
   m.wheels=(m.wheels+moved/.355)%TAU;
  }
 }
 function update(dt,p){
  dt=clamp(dt,0,.1);
  if(!dt)return;
  const from=lead,parts=Math.ceil(dt/.028);
  // Integrate the leader too: a slow frame must not advance them a whole
  // bicycle length before a following rider can steer out of their way.
  for(let k=1;k<=parts;k++){
   const q={x:from.x+(p.x-from.x)*k/parts,z:from.z+(p.z-from.z)*k/parts};
   const len=dist(lead,q);
   if(len>0.0001){
    yaw+=delta(heading(lead,q)-yaw)*Math.min(1,len/.87);
    s+=len;lead=q;
    if(s-path[path.length-1].s>=.16)path.push({...lead,s});
    while(path.length>2&&path[1].s<s-30)path.shift();
   }
   for(let i=0;i<members.length;i++)advance(members[i],i,dt/parts);
  }
 }
 return {update,members,get meters(){return s;},get file(){return file;},toggle(){file=!file;}};
}

// Real articulated roadsters. Both wheels, feet and hands are driven by
// metres covered, never by the frame count. Models are reused across rides.
function makeRiders(T,scene){
 const root=new T.Group();root.name='约伴溜街';root.visible=false;scene.add(root);
 const sheet=document.createElement('canvas');sheet.width=sheet.height=64;
 const ctx=sheet.getContext('2d'),fade=ctx.createRadialGradient(32,32,0,32,32,32);
 fade.addColorStop(0,'rgba(30,20,18,.52)');fade.addColorStop(.5,'rgba(30,20,18,.26)');fade.addColorStop(1,'rgba(30,20,18,0)');
 ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(sheet),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const geo=new T.PlaneGeometry(1.55,2.72);
 const rigs=FOLKS.map((f,i)=>{
  const actor=new T.Group(),rig=new T.Group(),shadow=new T.Mesh(geo,material);
  const {body,limbs,head}=buildHuman(T,{...f,articulate:true}),coat=attachWinterCoat(T,body,limbs,f.coat);
  const {bike,rims,sodaCrate}=buildBicycle(T);if(sodaCrate)sodaCrate.visible=false;
  actor.name='街坊单车 · '+f.name;shadow.name='车影';shadow.rotation.x=-Math.PI/2;shadow.position.y=.057;
  rig.add(body,bike);actor.add(shadow,rig);root.add(actor);
  return {actor,rig,body,limbs,head,coat,bike,rims};
 });
 function render(p,group,route,w,t,canWait){
  root.visible=!!group||canWait&&dist(p,BUDDY_SPOT)<46;
  if(!root.visible)return;
  for(let i=0;i<rigs.length;i++){
   const {actor,rig,body,limbs,head,coat,bike,rims}=rigs[i];
   const slot=route?.people.indexOf(i)??-1,m=group?.members[slot],u=m||waiting[i];
   actor.visible=!!m||canWait&&dist(p,BUDDY_SPOT)<46;
   if(!actor.visible)continue;
   actor.position.set(u.x,.022,u.z);actor.rotation.y=-u.yaw;
   coat((w?.snow||0)>.40);
   const toPlayer=-delta(heading(u,p)-u.yaw),near=dist(u,p);
   if(m){
    rig.rotation.z=m.lean;bike.rotation.z=0;body.position.x=0;bike.position.x=0;
    poseRider(body,limbs,bike,m.phase,true);
    for(const wheel of rims)wheel.rotation.z=-m.wheels;
    const look=m.speed<.45||m.call>0?.96:.14+.08*Math.sin(t*.8+i);
    head.rotation.x=.22+.042*Math.cos(m.phase);
    head.rotation.y=clamp(toPlayer,-.74,.74)*look;
   }else{
    // One foot on the paving with a hand on the bike, glancing at the gate.
    rig.rotation.z=0;bike.rotation.z=-.073;bike.position.x=-.21;body.position.x=.26;
    poseRider(body,limbs,bike,0,false);poseStride(body,limbs,t*1.32+i,false);
    limbs[0].A.rotation.x=.71;limbs[0].A.rotation.z=-.06;limbs[0].E.rotation.x=.56;
    head.rotation.x=.04*Math.sin(t*.72+i);head.rotation.y=near<7?clamp(toPlayer,-.7,.7):.24*Math.sin(t*.73+i);
   }
  }
 }
 return render;
}

// Save only chosen replies and completed keepsakes. Never touch the main
// chapter, vehicle, player position, options or story-demo storage keys.
function notebook(storage){
 let db={v:1},saved=!!storage;
 try{
  const old=JSON.parse(storage?.getItem(KEY)||'null');
  if(old?.v>1)saved=false;
  if(old?.v===1)for(const {id} of BUDDY_RIDES){
   const x=old[id];if(!x||typeof x!=='object')continue;
   const valid=a=>Array.isArray(a)&&a.every(n=>n===0||n===1);
   const replies=valid(x.replies)&&x.replies.length<3?x.replies.slice():[];
   const end=valid(x.end)&&x.end.length===3?x.end.slice():null;
   db[id]={replies,end,meters:replies.length&&Number.isFinite(x.meters)?clamp(x.meters,0,5e6):0};
  }
 }catch{saved=false;}
 function get(id){return db[id]||(db[id]={replies:[],end:null,meters:0});}
 function write(id,replies,meters){
  const record=get(id);
  if(replies.length===3){record.end=replies.slice();record.replies=[];record.meters=0;}
  else{record.replies=replies.slice();record.meters=replies.length?meters:0;}
  if(saved)try{storage.setItem(KEY,JSON.stringify(db));}catch{saved=false;}
 }
 return {get,write,get saved(){return saved;}};
}
function localStore(){try{return globalThis.localStorage||null;}catch{return null;}}
const node=(tag,cls='',text='')=>{
 const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;
};
const button=(cls,text,handler)=>{
 const e=node('button',cls,text);e.type='button';e.onclick=handler;return e;
};

export function createRide7({T,scene,S,rpg,solids=[],toast=()=>{},clear=()=>{},tone=()=>{},
 mount=()=>{S.ride=true;},canStart=()=>true,onComplete=()=>{},firstPerson=()=>false,storage=localStore()}){
 const st=streets(solids),memory=notebook(storage),render=makeRiders(T,scene);
 const host=document.getElementById?.('goal')||document.body;
 const strip=node('div','ride7-strip');strip.hidden=true;
 const leadBtn=button('ride7-lead','去溜街',()=>open(leadBtn));
 const bellBtn=button('ride7-bell','打铃',ring);
 strip.append(leadBtn,bellBtn);host.append(strip);
 const panel=node('dialog','ride7-sheet');panel.id='ride7-sheet';panel.setAttribute('aria-labelledby','ride7-headline');
 const top=node('header','ride7-top'),mast=node('div'),kicker=node('span','ride7-kicker'),headline=node('h2');
 const exit=button('ride7-x','返回街头',close),paper=node('section','ride7-paper');
 headline.id='ride7-headline';mast.append(kicker,headline);top.append(mast,exit);panel.append(top,paper);document.body.append(panel);
 panel.addEventListener('cancel',e=>{e.preventDefault();close();});
 let source=null,group=null,route=null,replies=[],base=0,clock=0,voiceAt=0,idle=0,lastLeg=0;
 let bellQueue=[],ready=false,cooldown=0,weather='clear',usedWeather=new Set(),chats=0;
 const target=()=>route?.stops[replies.length]||null;
 const meters=()=>Math.round(base+(group?.meters||0));
 const closeBy=()=>!!target()&&dist(S,target())<=4.9&&st.clear(S,target(),.32)&&group.members.every(m=>dist(m,S)<7.5);
 function notice(text){
  voiceAt=clock+8;toast(text);
 }
 function refresh(){
  if(strip.hidden===!!group)strip.hidden=!group;
  host.classList.toggle('ride7-on',!!group);
  if(!group)return;
  const goal=target(),name=goal?(replies.length+1)+'/3 '+goal.name:'顺路溜达';
  const state=ready?'yes':'no';
  if(strip.dataset.near!==state)strip.dataset.near=state;
  const next=ready?'歇脚 · '+goal.name:name+' · '+(goal?Math.ceil(dist(S,goal)):meters())+' 米';
  const label=group.file?'铃 · 并排':'铃 · 跟车';
  if(leadBtn.textContent===next&&bellBtn.textContent===label)return;
  leadBtn.textContent=next;
  leadBtn.title=ready?'靠边歇脚，和街坊聊两句':'查看约定、换队形或告别';
  bellBtn.title=group.file?'打铃并排骑':'打铃排成一列';
  bellBtn.setAttribute('aria-label',bellBtn.title);
  if(bellBtn.textContent!==label)bellBtn.textContent=label;
 }
 function page(title,sub,view){
  panel.dataset.view=view;kicker.textContent=sub;headline.textContent=title;
  paper.textContent='';panel.scrollTop=0;
  exit.textContent=group?'接着骑':'返回街头';
 }
 function focusPrimary(){
  const primary=paper.querySelector?.('button');
  if(primary)primary.focus?.({preventScroll:true});
 }
 function close(){
  if(panel.open)panel.close();
  clear();source?.focus?.({preventScroll:true});source=null;
 }
 function open(trigger){
  if(panel.open||!canStart())return false;
  source=trigger||document.activeElement;clear();
  if(!group)invitations();else if(closeBy())stopChat();else itinerary();
  panel.showModal();focusPrimary();return true;
 }
 function invitations(){
  page('喊哪个去溜街？','台北一村  /  一九八八','choose');
  paper.append(node('p','ride7-note','你在前头带路，不计时。跟着绿线到约好的地方，再停下来聊。'));
  for(const [i,r] of BUDDY_RIDES.entries()){
   const info=memory.get(r.id),b=button('ride7-choice','',()=>start(r.id));
   b.dataset.route=r.id;
   const left=node('span','ride7-stub','0'+(i+1)),right=node('span','ride7-copy');
   const heading=node('b','',r.title);
   heading.append(node('span','ride7-folks',team(r).join('、')));
   const where=info.replies.length?'续上 · '+r.stops[info.replies.length].name:info.end?'再骑一回':'出发';
   right.append(heading,node('span','ride7-pitch',r.pitch));
   b.append(left,right,node('span','ride7-go',where+' ›'));paper.append(b);
  }
  const count=BUDDY_RIDES.filter(r=>memory.get(r.id).end).length;
  paper.append(button('ride7-link','翻看夹在车本里的纪念物  '+count+'/3',()=>album(invitations)));
 }
 function album(back){
  page('车本里夹的东西','约伴溜街  /  老物件','album');
  for(const r of BUDDY_RIDES){
   const end=memory.get(r.id).end;
   const item=node('div','ride7-keepsake');
   item.append(node('b','',end?r.prize:r.title),node('p','',end?r.notes[end[2]]:'和'+team(r).join('、')+'骑完这一趟，聊过三处后收下。'));
   if(end)item.append(node('span','ride7-stamp','已留念'));
   paper.append(item);
  }
  paper.append(button('ride7-primary','合上车本',()=>{back();focusPrimary();}));
  focusPrimary();
 }
 function itinerary(){
  const done=!target();
  page(route.title,team(route).join('、')+'  /  一起骑了 '+meters()+' 米','route');
  const line=node('ol','ride7-route');
  for(const [i,stop] of route.stops.entries()){
   const e=node('li','',stop.name);e.dataset.state=i<replies.length?'done':i===replies.length?'next':'later';
   e.append(node('small','',i<replies.length?'已到':i===replies.length?'下一站':'稍后'));line.append(e);
  }
  paper.append(line,node('p','ride7-note',done?'约好的三处都去过了，还不想散？就拣没骑过的路接着走。':
   (group.file?'现在排成一列。':'宽路并排骑，进巷子自动收拢。')+'打铃可以换队形。'+(memory.saved?'中途告别，下回从聊过的地方接上。':'本次进度只在这个页面保留。')));
  const controls=node('div','ride7-actions');
  controls.append(button('ride7-primary','接着骑',close),button('ride7-secondary','我先回屋',()=>{stop();notice('今天先骑到这里。改天在台北一村门口碰头。');}));
  paper.append(controls,button('ride7-link','翻看纪念物',()=>album(itinerary)));
 }
 function stopChat(){
  const q=target(),n=replies.length;
  page(q.name,route.title+'  /  第 '+(n+1)+' 站','chat');
  paper.append(node('b','ride7-speaker',q.who),node('p','ride7-talk',q.line(replies)));
  for(const [i,answer] of q.say.entries()){
   paper.append(button('ride7-answer',answer[0],()=>reply(n,i)));
  }
  paper.append(node('p','ride7-foot','小满，你怎么答？'));
 }
 function reply(n,i){
  if(!panel.open||!group||n!==replies.length||!target()||!closeBy())return;
  const q=target(),answer=q.say[i];
  if(!answer)return;
  replies.push(i);ready=false;lastLeg=group.meters;
  memory.write(route.id,replies,meters());
  if(n===0)for(const j of route.people)rpg?.event?.('talk','buddy-'+j);
  page(q.name,route.title+'  /  第 '+(n+1)+' 站','response');
  paper.append(node('b','ride7-speaker','小满'),node('p','ride7-said',answer[0]),node('p','ride7-talk',answer[1]));
  if(target()){
   paper.append(button('ride7-primary','继续骑 · '+target().name,close));
   paper.append(node('p','ride7-foot',memory.saved?'这次约定已经记下。':'本次进度仅在此页面保留。'));
  }else{
   const gift=node('div','ride7-keepsake');
   gift.append(node('b','','收下 · '+route.prize),node('p','',route.notes[i]),node('span','ride7-stamp','已留念'));
   const award=rpg?.event?.('side','buddy-'+route.id);
   paper.append(gift);
   const row=node('div','ride7-actions');row.append(button('ride7-primary','再溜达一会儿',close),button('ride7-secondary','在这里告别',stop));
   paper.append(row);
   if(award?.message||!memory.saved)paper.append(node('p','ride7-foot',[award?.message,!memory.saved?'纪念物仅本页有效':''].filter(Boolean).join(' · ')));
   onComplete({id:'buddy',route:route.id,stops:replies.length,distance:meters(),companions:team(route)});
  }
  refresh();focusPrimary();
 }
 function start(id){
  if(group||!canStart())return false;
  const choice=BUDDY_RIDES.find(r=>r.id===id);
  if(!choice)return false;
  const p={...point(S),yaw:Number.isFinite(S.yaw)?S.yaw:0};
  const members=gather(st,p,choice.people);
  close();
  if(!members){notice('这里太挤了。往路中间挪两步，再喊他们。');return false;}
  if(!S.ride)mount();
  if(!S.ride)return false;
  route=choice;group=formTeam(st,p,members,firstPerson);
  const record=memory.get(id);
  replies=record.replies.slice();base=record.meters;
  usedWeather=new Set();idle=lastLeg=chats=cooldown=0;
  ready=closeBy();refresh();render(S,group,route,{snow:weather==='snow'?1:0},clock,true);
  notice(replies.length?'上回约好了，接着去'+target().name+'。':route.call);
  queueReplies();return true;
 }
 function stop(){
  if(panel.open)close();
  if(!group)return;
  group=null;route=null;ready=false;bellQueue=[];clear();refresh();
  render(S,null,null,{snow:weather==='snow'?1:0},clock,canStart());
 }
 function ding(who){
  if(S.muted)return;
  const f=[1100,896,1336][who];
  tone(f,.28,.032,f*.93,'triangle');tone(f*1.61,.18,.013,f*1.5,'sine');
 }
 function queueReplies(){
  bellQueue=route.people.map((who,i)=>({who,slot:i,time:clock+.36+i*.35}));
 }
 function ring(){
  if(!group||panel.open||cooldown>0)return;
  group.toggle();cooldown=1.2;ding(0);queueReplies();
  notice(group.file?'小满：后头跟好，排成一溜！':FOLKS[route.people[0]].name+'：好，宽路上并排骑！');refresh();
 }
 function chatter(w,dt){
  if(clock<voiceAt||ready)return;
  const sample=w?.mode||'clear',lead=FOLKS[route.people[0]].name;
  const byWeather={rain:'雨点打到后座上，跟炒豆子一样。',snow:'这雪地一压，车印子就跟到屋里去了。',dusk:'你看，车轮子上的钢丝都照红了。'};
  if(byWeather[sample]&&!usedWeather.has(sample)){
   usedWeather.add(sample);notice(lead+'：'+byWeather[sample]);return;
  }
  const lines={
   bell:['铁头：一个铃声不算数，你们应两声！','梅伢：前头有空位，留一截给我。','铁头：刚才那个按铃子的，是不是你爸的老同事？'],
   ice:['铁头：我可跟你讲，棉被是洗过的啊。','铁头：我姐上的夜班。我小时候以为厂里头从来不天亮。','铁头：莫颠狠了，我还指望这被子能捂出一根来。'],
   film:['梅伢：周姨讲等你到了才肯把票拿出来。','梅伢：噫，早晓得就把你那把扳手带上了。','梅伢：电影散场的时候，骑车的比看戏的还热闹。']
  };
  if(chats<=replies.length&&target()&&group.meters-lastLeg>32&&dist(S,target())>14){
   chats=replies.length+1;notice(lines[route.id][replies.length]);return;
  }
  if(idle>10&&idle<10+dt*1.1&&target())notice(lead+'：我就在旁边。歇够了，再去'+target().name+'。');
 }
 function update(dt,w={}){
  if(panel.open)return;
  dt=clamp(dt||0,0,.1);
  clock+=dt;weather=w.mode||'clear';
  if(group&&(!S.ride||!canStart()))stop();
  if(group){
   const at=group.meters;group.update(dt,S);
   idle=group.meters>at+.001?0:idle+dt;
   cooldown=Math.max(0,cooldown-dt);
   for(const m of group.members)m.call=Math.max(0,(m.call||0)-dt);
   while(bellQueue.length&&bellQueue[0].time<=clock){
    const call=bellQueue.shift();ding(call.who+1);group.members[call.slot].call=1.24;
   }
   const near=closeBy();
   if(near&&!ready&&clock>=voiceAt-4)notice(FOLKS[route.people[0]].name+'：到了！在'+target().name+'歇哈脚。');
   ready=near;chatter(w,dt);refresh();
  }
  render(S,group,route,w,clock,canStart());
 }
 return {open,start,close,stop,update,ring,
  get isOpen(){return !!panel.open;},get active(){return !!group;},get pace(){return group ? .68 : 1;},
  get target(){return target();},get near(){return !!group&&closeBy();},
  get distance(){return group?meters():0;},get singleFile(){return !!group?.file;}
 };
}
