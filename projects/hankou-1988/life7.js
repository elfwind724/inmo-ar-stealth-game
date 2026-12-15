// 汉口 · 一九八八 | 巷口踢毽子、街坊活动簿
// Nine local games, one small album. Storage does not change the chapter or RPG rewards.
export const lifeSpot = {id:'jianzi',name:'跟阿燕踢毽子',x:-70.5,z:17,place:'台北一村西院'};
export const LIFE_KEY='hankou1988-life-v1';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const nat=(v,max=9999999)=>Number.isFinite(v)?clamp(Math.floor(v),0,max):0;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const nop=()=>{};
const PLACES={
 race:['街坊单车赛','汉正街西口','跟铁头、梅伢比一圈，再试双圈。','骑完全程，名次不限。'],
 ride:['约伴溜街','台北一村门口','叫上伙伴，骑到约好的三处地方。','和伙伴骑完一条约定路线。'],
 cards:['拍洋画','台北路巷口','找阿莹，手掌一落，看谁翻得多。','一局里至少翻过一张洋画。'],
 repair:['学徒修理','老街修理铺','接张工单，听听声音毛病出在哪。','修好一台机器，验机交单。'],
 jianzi:['踢毽子',lifeSpot.place,'跟阿燕练脚法，接住布包铜钱的鸡毛毽。','一局里接住三次毽子，脚法不限。'],
 noodles:['拌热干面','早点摊','芝麻酱搅开，莫忘了客人的忌口。','一轮做对至少两碗热干面。'],
 snow:['打雪仗','汉正街空场','开局临时下雪，散场就恢复原天气。','在雪地里打完一场雪仗。'],
 tape:['辨街声','民生路江边','听一段街声，认一认是谁在响。','听完一局街声。'],
 marbles:['打珠子','台北一村院门','找小顺，按住珠子后拉，松手打出去。','和小顺打完一盘，输赢不论。']
};
const IDS=Object.keys(PLACES);
const ALIASES={race7:'race',buddy:'ride',ride7:'ride',alley:'cards',repair7:'repair',life7:'jianzi',snow7:'snow',tape7:'tape',snow8:'snow',tape8:'tape'};
const keyOf=id=>own(PLACES,id)?id:own(ALIASES,id)?ALIASES[id]:'';
const MODES=['loop','double'],ROUTES=['bell','ice','film'],ORDERS=['reel','haze','pitch','dial','choir','wharf'];
const levels=[
 {name:'盘踢',feet:'LRLRLRLR',goal:5,duration:1340,window:245,pace:[1,1,.95,1],line:'莫慌。等脚边的圈亮了，再接！'},
 {name:'拐踢',feet:'LLRRLRRLLRLR',goal:9,duration:1110,window:190,pace:[1,.84,1,.92],line:'同一边也会连着来两脚，瞄准落点。'},
 {name:'花毽',feet:'LRRLLRLLRRLRRLLR',goal:13,duration:955,window:151,pace:[1.22,.84,.91,1.18,1,.86],line:'这趟有高有低，眼睛跟着毽子走。'}
];
// Wuhan-local Monday, independent of the player's system timezone.
export function lifeWeek(ms=Date.now()){
 return Math.floor((ms+(8+3*24)*3600000)/604800000);
}
const weeklyIds=w=>[['race','ride'][w%2],['jianzi','cards','marbles'][w%3],['noodles','repair'][Math.floor(w/2)%2]];
const numSet=(xs,keys)=>Array.isArray(xs)?keys.filter(k=>xs.includes(k)):[];
const minPos=(a,b)=>Number.isFinite(b)&&b>0&&(!a||b<a)?b:a;
function cleanRow(id,src={}){
 const p=src||{},plays=nat(p.plays),row={plays,wins:nat(p.wins,plays),best:nat(p.best)};
 if(id==='race'){
   row.times={};row.rank=nat(p.rank,99);
   for(const k of MODES)row.times[k]=minPos(0,p.times?.[k]);
 }
 if(id==='ride'){row.routes=numSet(p.routes,ROUTES);row.distance=nat(p.distance);}
 if(id==='repair'){row.orders=numSet(p.orders,ORDERS);row.stars=nat(p.stars,3);}
 if(id==='cards')row.cards=nat(p.cards,9);
 if(id==='jianzi'){
   row.combo=nat(p.combo,16);row.high=levels.map((_,i)=>nat(p.high?.[i]));
   row.medals=numSet(p.medals,[1,2,3]);
 }
 return row;
}
function normal(src,week){
 const entries={};
 for(const id of IDS)entries[id]=cleanRow(id,src?.entries?.[id]);
 const done=src?.week===week?numSet(src.done,weeklyIds(week)):[];
 return {v:1,week,done,finished:nat(src?.finished),entries};
}
function localStore(){try{return globalThis.localStorage||null;}catch{return null;}}
export function createLifeLedger({storage=localStore(),now=Date.now,isDemo=()=>false}={}){
 let state=null,raw,locked=false;
 function refresh(){
  const week=lifeWeek(Math.max(0,now()));
  if(storage)try{
    const text=storage.getItem(LIFE_KEY);
    if(!state||raw!==text){
      let data=null;
      try{data=JSON.parse(text);}catch{}
      locked=Number(data?.v)>1;
      state=normal(data,week);raw=text;
    }
  }catch{storage=null;}
  if(!state||state.week!==week)state=normal(state,week);
 }
 function read(){
  refresh();
  const out=normal(state,state.week);
  out.seals=IDS.filter(id=>out.entries[id].plays).length;
  out.weekly=weeklyIds(state.week).map(id=>({id,goal:PLACES[id][3],done:state.done.includes(id)}));
  out.saved=!!storage&&!locked;
  return out;
 }
 function record(alias,result={}){
  const id=keyOf(alias);
  if(!id||isDemo()||!result||typeof result!=='object')return false;
  refresh();if(locked)return false;
  const r=state.entries[id],won=!!(result.won??result.win??(result.rank===1)),score=nat(result.score);
  r.plays=nat(r.plays+1);r.wins=nat(r.wins+(won?1:0),r.plays);
  if(id!=='race')r.best=Math.max(r.best,score);
  let earns=true;
  switch(id){
   case 'race':{
    const k=MODES.includes(result.mode)?result.mode:'loop';
    r.times[k]=minPos(r.times[k],result.time??result.score);
    r.rank=minPos(r.rank,nat(result.rank,99));break;
   }
   case 'ride':
    r.routes=numSet([...r.routes,result.route],ROUTES);
    r.distance=nat(r.distance+nat(result.distance??result.score));break;
   case 'repair':
    if(won)r.orders=numSet([...r.orders,result.id],ORDERS);
    r.stars=Math.max(r.stars,nat(result.stars,3));earns=won;break;
   case 'cards':
    r.cards=Math.max(r.cards,nat(result.cards,9));earns=nat(result.flips)>0;break;
   case 'jianzi':{
    const n=clamp(nat(result.difficulty),1,3);
    r.combo=Math.max(r.combo,nat(result.combo,16));r.high[n-1]=Math.max(r.high[n-1],score);
    if(won)r.medals=numSet([...r.medals,n],[1,2,3]);
    earns=nat(result.hits??result.combo)>=3;break;
   }
   case 'noodles':earns=score>=2;break;
  }
  if(earns&&weeklyIds(state.week).includes(id)&&!state.done.includes(id)){
   state.done.push(id);if(state.done.length===3)state.finished=nat(state.finished+1);
  }
  if(storage)try{raw=JSON.stringify(state);storage.setItem(LIFE_KEY,raw);}catch{storage=null;}
  return true;
 }
 function reset(){
  refresh();if(locked||isDemo())return false;
  state=normal(null,state.week);
  if(storage)try{storage.removeItem(LIFE_KEY);raw=null;}catch{storage=null;}
  return true;
 }
 return {read,record,reset};
}

// Pure timed state machine. An early tap can be corrected; a wrong foot inside
// the highlighted interval costs exactly one kick. A new arc is served after a drop.
export function createJianziRound(difficulty=1){
 const n=clamp(nat(difficulty),1,3),l=levels[n-1];
 return {difficulty:n,total:l.feet.length,goal:l.goal,index:0,foot:l.feet[0],next:l.feet[1],
  phase:'serve',t:0,wait:870,from:'C',window:l.window,duration:l.duration,
  combo:0,longest:0,hits:0,perfect:0,score:0,feedback:'',feedbackMs:0,lastSide:'C'};
}
export function jianziReady(r){return r.phase==='flight'&&Math.abs(r.t-r.duration)<=r.window;}
function resolveKick(r,kind){
 const hit=kind==='perfect'||kind==='good';
 r.lastSide=r.foot;r.feedback=kind;r.feedbackMs=480;
 if(hit){
  r.hits++;r.combo++;r.longest=Math.max(r.longest,r.combo);
  if(kind==='perfect')r.perfect++;
  r.score+=(kind==='perfect'?100:65)+Math.min(10,r.combo-1)*5;
 }else r.combo=0;
 r.index++;r.t=0;
 const l=levels[r.difficulty-1];
 if(r.index>=r.total){r.phase='ending';r.wait=570;r.next='';return;}
 r.from=hit?r.foot:'C';r.foot=l.feet[r.index];r.next=l.feet[r.index+1]||'';
 r.duration=Math.round(l.duration*l.pace[r.index%l.pace.length]);
 r.phase=hit?'flight':'dropped';r.wait=630;
}
export function kickJianzi(r,side){
 if(r.phase!=='flight'||(side!=='L'&&side!=='R'))return '';
 if(!jianziReady(r)){
  if(r.t>280&&r.t<r.duration-r.window){r.feedback='early';r.feedbackMs=260;return 'early';}
  return '';
 }
 const kind=side!==r.foot?'wrong':Math.abs(r.t-r.duration)<=r.window*.37?'perfect':'good';
 resolveKick(r,kind);
 return kind;
}
export function stepJianzi(r,ms){
 let remaining=Number.isFinite(ms)?Math.max(0,ms):0;
 while(remaining>0&&r.phase!=='done'){
  const deadline=r.phase==='flight'?r.duration+r.window:r.wait;
  const dt=Math.min(remaining,Math.max(0,deadline-r.t));
  r.t+=dt;remaining-=dt;r.feedbackMs=Math.max(0,r.feedbackMs-dt);
  if(r.t<deadline)break;
  if(r.phase==='flight')resolveKick(r,'miss');
  else{r.phase=r.phase==='ending'?'done':'flight';r.t=0;}
 }
 return r;
}
export function jianziResult(r){
 return {id:'jianzi',score:r.score,won:r.hits>=r.goal,combo:r.longest,difficulty:r.difficulty,
  hits:r.hits,total:r.total,perfect:r.perfect};
}


// Small screen-printed courtyard. Ground, apartment and laundry are drawn only
// when a game is opened. All coordinates here are in a 768 × 446 scorecard.
const W=768,H=446,TAU=Math.PI*2;
const shoeX=side=>side==='L'?258:side==='R'?510:384;
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
function ellipse(g,x,y,rx,ry,c,rot=0){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill();
}
function path(g,points,c,width=0){
 g.beginPath();g.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
 if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke();}
 else{g.closePath();g.fillStyle=c;g.fill();}
}
function ink(g,text,x,y,color,size=18){
 g.font='900 '+size+'px "Songti SC","Noto Serif CJK SC","SimSun",serif';
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(text,x,y);
}
function courtyard(scale,sky){
 const base=document.createElement('canvas');base.width=W*scale;base.height=H*scale;
 const g=base.getContext('2d');g.scale(scale,scale);g.lineJoin=g.lineCap='round';
 let seed=1988;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const snow=sky==='snow',rain=sky==='rain',dusk=sky==='dusk';
 const plaster='#cd8059',brick='#8c4e37',shade='#25443f',trim='#fadea1',steel='#235755',twig='#484033';
 rect(g,0,0,W,H,dusk?'#e7954f':snow?'#bcd3d8':'#92b4a6');
 ellipse(g,476,29,25,25,dusk?'#ffdb80':'#f6dbae');
 // A block beyond the gate, with a bamboo scaffold on the roof.
 rect(g,248,65,282,104,'#b0926a');rect(g,243,60,292,5,'#715d4f');
 for(let i=0;i<10;i++)for(let j=0;j<2;j++){
  const x=259+i*27,y=75+j*29;
  rect(g,x,y,14,17,'#6f7461');rect(g,x+6,y,2,17,'#ceac78');
  rect(g,x-1,y+16,17,2,'#debb81');
 }
 for(let i=0;i<3;i++)path(g,[268+i*99,59,268+i*99,35,295+i*99,35],'#695b45',2);
 path(g,[0,0,278,0,310,162,0,194],plaster);
 path(g,[486,0,768,0,768,192,461,162],'#ab6040');
 for(const right of [false,true]){
  g.save();if(right){g.translate(W,0);g.scale(-1,1);}
  g.transform(1,.085,0,1,0,-18);
  for(let y=-4;y<173;y+=10){
   for(let x=(y%20)*2-10;x<279;x+=37){
    if(r()>.41)rect(g,x,y,35,8,r()>.55?'#602b1b26':'#ffbd7a39');
   }
  }
  for(let floor=0;floor<2;floor++){
   const y=18+floor*78;
   for(let i=0;i<4;i++){
    const x=10+i*73;
    rect(g,x-5,y-4,57,52,brick);rect(g,x-2,y-2,54,50,trim);
    rect(g,x,y,48,46,steel);
    for(let a=0;a<3;a++)for(let b=0;b<2;b++){
     const lit=dusk||r()<.13;
     rect(g,x+a*16+2,y+b*23+2,13,19,lit?'#f6bc6c':r()>.5?'#73887a':'#465e56');
    }
    rect(g,x-6,y+46,60,4,'#ebbb81');
    if(!floor&&i>0){
     rect(g,x-8,y+32,66,16,'#674b37');
     for(let k=0;k<9;k++)rect(g,x-7+8*k,y+32,3,16,shade);
     rect(g,x-9,y+31,67,3,shade);rect(g,x-9,y+47,67,4,'#dda474');
     if(i===2)rect(g,x+6,y+32,29,22,right?'#d89549':'#a83e2a');
    }
   }
   rect(g,0,y+53,291,6,'#683c2a70');rect(g,0,y+51,296,4,snow?'#eeeeec':'#e8ae74');
  }
  rect(g,0,148,295,32,'#676653');
  for(let i=0;i<2;i++)rect(g,209+i*5,0,4,165,i?'#816852':'#46392e');
  g.restore();
 }
 // Road, entry wall, and painted lane plaque.
 rect(g,303,143,163,23,'#958065');
 for(const x of [295,455]){
  rect(g,x,89,18,80,plaster);rect(g,x+13,89,5,80,brick);
  rect(g,x,147,18,22,'#706858');
 }
 rect(g,286,83,196,23,'#a64d35');rect(g,281,77,205,6,'#594f40');
 rect(g,285,82,197,2,snow?'#ecf3ea':'#edbc7f');ink(g,'台 北 一 村',384,95,'#f8e3b0',16);
 rect(g,340,138,72,28,'#947c60');
 path(g,[0,188,310,162,457,162,768,188,768,446,0,446],snow?'#becfca':rain?'#85847a':'#cca36a');
 const ground=g.createLinearGradient(0,159,0,446);
 ground.addColorStop(0,snow?'#fffdf5':'#ffe0a448');
 ground.addColorStop(1,snow?'#809ba9':'#492e2179');
 rect(g,0,190,W,256,ground);
 for(let i=0;i<1400;i++){
  const x=r()*W,y=172+r()*275;
  rect(g,x,y,r()*7+.5,r()*1.4+.5,i%2?'#ffeab840':'#49352423');
 }
 for(let x=-5;x<6;x++)path(g,[383+x*52,170,383+x*179,447],snow?'#80959b26':'#533b2d35',1.6);
 for(let y of [188,214,255,317,410])path(g,[0,y,288,y+3,768,y-2],'#664d3536',1.2);
 // Leaning tree and dappled shade.
 path(g,[69,223,72,151,43,60,9,4,50,0,101,105,146,18,169,12,117,125,106,224],twig);
 path(g,[80,207,84,139,68,95,94,130,94,216],'#916241');
 for(let i=0;i<320;i++){
  const x=r()*W,y=r()*106-25;
  if(Math.abs(x-394)<150+y*1.16)continue;
  ellipse(g,x,y,8+r()*24,5+r()*12,snow?(i%3?'#60756c':'#cedcd9'):
    ['#384c35','#63743d','#8c853a','#425e36','#758546'][i%5],r());
 }
 for(let i=0;i<125;i++){
  const x=r()*W,y=205+r()*236;
  if(Math.abs(x-384)>146+r()*120)ellipse(g,x,y,7+r()*36,2+r()*9,'#343d2a24',-.24);
 }
 // Clothesline, shirts and a pair of navy trousers, behind the shuttle.
 for(let s of [-1,1]){
  g.save();g.translate(384,0);g.scale(s,1);
  path(g,[97,117,186,113,345,71],twig,2.5);
  for(let [x,y,c] of [[140,116,'#ebcc88'],[194,108,'#c25c3a'],[247,96,'#315459']]){
   g.save();g.translate(x,y);g.rotate(-.18);
   if(x===247)path(g,[0,0,33,0,35,58,21,58,15,21,11,57,-4,57],c);
   else path(g,[-7,7,4,0,12,4,23,0,35,7,32,18,26,16,27,39,1,39,2,16,-4,19],c);
   rect(g,1,-3,3,8,'#745538');rect(g,22,-4,3,8,'#745538');g.restore();
  }
  g.restore();
 }
 // A bamboo daybed, folding fan, and an enamel bowl with a chipped blue rim.
 ellipse(g,170,235,100,8,'#4f402746');
 for(let x of [90,108,212,230])path(g,[x,208,x-3,235],twig,5);
 path(g,[80,209,99,193,244,193,222,211], '#815932');
 for(let i=0;i<5;i++)path(g,[98-i*4,194+i*3,243-i*4,194+i*3],'#dda257',2.4);
 rect(g,79,209,146,6,'#89502c');ellipse(g,182,197,20,12,'#e3dec0');
 ellipse(g,182,193,22,6,steel);ellipse(g,182,193,19,4,'#aebeb0');
 ellipse(g,131,195,20,8,'#f0cc7e',-.19);path(g,[135,196,157,204],'#936536',3);
 // Roadster propped against the wall, with a rear carrier.
 for(let x of [560,654]){
  ellipse(g,x,200,34,34,'#302f28');ellipse(g,x,200,30,30,'#b69362');
  for(let n=0;n<15;n++){
   const a=n*TAU/15;
   path(g,[x,200,x+30*Math.cos(a),200+30*Math.sin(a)],'#fcdeb0aa',1);
  }
 }
 path(g,[560,200,576,149,587,140,564,140],shade,4);
 path(g,[574,158,630,157,654,200,608,202,574,158,608,202,637,148],shade,5);
 path(g,[625,146,646,146],twig,8);path(g,[644,163,694,161,655,199],shade,3);
 ellipse(g,608,202,9,9,twig);path(g,[608,202,599,213,593,213],trim,3);
 if(snow){
  for(let x of [32,109,221,526,697,756])ellipse(g,x,242,58,12,'#e1e8e1');
  path(g,[646,161,694,159],'#f5f3e6',5);
 }
 if(rain)for(let i=0;i<45;i++)ellipse(g,r()*W,193+r()*245,6+r()*27,.7+r()*1.6,'#dbecda61');
 if(dusk)rect(g,0,0,W,H,'#ae461525');
 if(rain||snow)rect(g,0,0,W,H,snow?'#7292ad44':'#324e6461');
 for(let i=0;i<5400;i++)rect(g,r()*W,r()*H,r()*2+.3,r()*1.3+.3,i%2?'#ffedc323':'#43291c1f');
 return base;
}
function feather(g,x,y,scale,angle){
 g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(angle);
 const colors=['#175750','#f6a522','#ae331e','#2f7560','#ed4c27','#ffde6e','#dd4323'];
 for(let i=0;i<7;i++){
  g.save();g.rotate([-.56,.55,-.34,.32,-.09,.21,.04][i]);const h=[64,63,83,85,93,70,62][i];
  path(g,[0,-6,-10,-h*.52,-9,-h*.7,-5,-h*.89,0,-h,8,-h*.88,11,-h*.62,6,-h*.35], '#492e27');
  path(g,[0,-8,-8,-h*.52,-7,-h*.72,-3,-h*.91,0,-h+3,6,-h*.82,8,-h*.61,4,-h*.35],colors[i]);
  path(g,[0,-6,0,-h+6],'#ffe8aaaf',1.3);
  for(let j=0;j<4;j++)path(g,[0,-h*(.38+j*.102),7,-h*(.45+j*.092)],'#fff3cc91',1);
  g.restore();
 }
 rect(g,-5,-31,10,23,'#eda32e');rect(g,-6,-28,12,8,'#a63625');
 ellipse(g,0,-6,24,11,'#382a22');ellipse(g,0,-8,22,9,'#f8d382');ellipse(g,0,-12,21,7,'#dd4a25');
 path(g,[-18,-7,-6,-4,8,-4,19,-8],'#fff0c6',2.2);g.restore();
}
function shoe(g,x,side,power,raised,kind){
 g.save();g.translate(x,381-power*34-raised*7);
 g.scale(side==='L'?1:-1,1);
 g.rotate(.19+power*(kind===2?-.6:.48));
 const shadow='#302e25',cloth=side==='L'?'#ad4129':'#1d6156';
 path(g,[-38,42,16,42,10,137,-79,137], '#253d42');
 path(g,[-5,47,13,47,-8,132,-26,133], '#466163');
 path(g,[-33,26,21,25,10,60,-38,61], '#ead5a7');
 rect(g,-39,58,50,6,cloth);
 path(g,[-41,21,-32,-24,-21,-38,0,-48,22,-47,43,-33,48,-21,47,-8,33,5,15,31,-9,50,-29,48,-39,39],shadow);
 path(g,[-37,23,-29,-19,-10,-40,17,-43,37,-32,45,-21,43,-9,25,5,4,36,-13,45,-35,38], '#e0c693');
 path(g,[-37,18,-27,-22,-9,-41,13,-43,34,-34,42,-21,23,-4,1,28,-15,38,-32,33], '#fff2cb');
 path(g,[-27,-13,-3,-35,13,-34,25,-26,20,-16,3,12,-12,23,-27,11],cloth);
 path(g,[-27,1,-6,13,6,-2,-15,-13,1,-25,16,-16], '#faeac0',3.4);
 path(g,[-37,21,-23,30,-12,31,2,19],cloth,3);
 for(let i=0;i<4;i++)ellipse(g,3+i*6,-37+i*2,1.4,1.4,shadow);
 g.restore();
}


function gamePainter(canvas,sky,reduced){
 const scale=Math.min(2,Math.max(1,Math.round(globalThis.devicePixelRatio||1)));
 canvas.width=W*scale;canvas.height=H*scale;
 const g=canvas.getContext('2d');if(!g)return nop;
 const base=courtyard(scale,sky);
 g.scale(scale,scale);g.lineJoin=g.lineCap='round';
 function travel(r,t){
  const u=clamp(t/(r.duration-r.window),0,1),s=u*u*(3-2*u),first=r.from==='C';
  const from=shoeX(r.from),to=shoeX(r.foot);
  const y0=first?183:301,y1=285,arc=first?113:clamp(193*r.duration/1300,119,189);
  const drift=r.difficulty===2?63:r.difficulty===3?45:17;
  const x=from+(to-from)*s+Math.sin(u*Math.PI)*drift*(r.foot==='L'?-1:1);
  const y=y0+(y1-y0)*u-arc*4*u*(1-u)+Math.max(0,t-r.duration+r.window)/r.window*22;
  return [x,y];
 }
 return (r,time,mode)=>{
  g.drawImage(base,0,0,W,H);
  if(sky==='rain'||sky==='snow'){
   const snow=sky==='snow',speed=snow?.039:.39;
   for(let i=0;i<(snow?80:100);i++){
    const t=reduced?0:time,x=(i*731+Math.sin(t*.0015+i)*10+900)%W,y=(i*53+t*speed*(1+i%4*.11))%H;
    if(snow)ellipse(g,x,y,1.4+i%3*.47,1.4+i%3*.47,'#fff8ebcf');
    else path(g,[x,y,x-4,y+14],'#dfeeea8c',1.55);
   }
  }
  const ready=jianziReady(r),inAir=r.phase==='flight',ended=r.phase==='ending'||r.phase==='done';
  const miss=['wrong','miss'].includes(r.feedback),u=1-r.feedbackMs/480;
  // A chalk line down the court and two colored catching circles.
  g.save();g.setLineDash([12,9]);path(g,[384,253,384,447],'#fdf6ddaa',2.3);g.setLineDash([]);
  if(inAir){
   for(let i=1;i<16;i++){
    const t=(r.duration-r.window)*i/16;
    if(t<r.t)continue;
    const [x,y]=travel(r,t);ellipse(g,x,y,3.9,3.9,'#1f39378c');ellipse(g,x,y,2.55,2.55,'#fff1c6');
   }
  }
  for(const side of ['L','R']){
   const x=shoeX(side),current=r.foot===side&&!ended,good=ready&&current,c=side==='L'?'#9e3721':'#12554c';
   const lift=r.lastSide===side&&r.feedbackMs>0&&!miss&&r.feedback!=='early'?Math.sin(Math.PI*Math.sqrt(u)):0;
   ellipse(g,x+24,382,70,21,'#432f2052');
   ellipse(g,x,309,71,33,good?'#ffc831':current?'#f8e6b8c9':'#e4cfac7a');
   g.strokeStyle=good?'#fff8d2':current?c:'#efe1bfbd';g.lineWidth=good?7:4;
   g.beginPath();g.ellipse(x,309,71,33,0,0,TAU);g.stroke();
   if(current&&inAir){
    const wait=Math.max(0,(r.duration-r.window-r.t)/r.duration);
    g.strokeStyle=good?'#ac371e':'#fff1b9';g.lineWidth=3;
    g.beginPath();g.ellipse(x,309,80+wait*28,40+wait*25,0,0,TAU);g.stroke();
   }
   if(current&&!good){
    path(g,[x-19,283,x+19,283,x,299],c);
    path(g,[x-11,285,x,294,x+11,285],'#fff1c4',3.7);
   }
   if(good){
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4;
     path(g,[x+86*Math.cos(a),310+47*Math.sin(a),x+97*Math.cos(a),310+56*Math.sin(a)],'#fff3bd',4);
    }
   }
   shoe(g,x,side,lift,good?1:0,r.difficulty);
  }
  if(inAir){
   const [x,y]=travel(r,r.t);
   if(!reduced)for(let n=3;n>=1;n--){
    const [a,b]=travel(r,Math.max(0,r.t-31*n));
    ellipse(g,a,b,8-n,7-n,'#ffefbb96');
   }
   ellipse(g,x,325,14+y*.065,6,'#3e2d2244');
   if(ready)ellipse(g,x,y-24,52,55,'#fff49b55');
   feather(g,x,y,.88,Math.sin(r.t*.006)*.15);
  }else if(r.phase==='dropped'||ended&&miss){
   const x=shoeX(r.lastSide)+(r.lastSide==='L'?-1:1)*Math.min(93,28+r.t*.19);
   feather(g,x,347+Math.min(46,r.t*.18),.84,(r.lastSide==='L'?-1:1)*Math.min(1.35,r.t*.006));
  }else{
   const intro=mode==='intro';
   const lift=intro?0:r.phase==='serve'?Math.sin(Math.PI*r.t/r.wait)*27:0;
   ellipse(g,384,300,44,10,'#2c2d203b');
   if(intro||ended){
    g.save();g.strokeStyle='#ffedbd97';g.lineWidth=2;
    for(let i=0;i<14;i++){
     const a=i*TAU/14;path(g,[384+76*Math.cos(a),175+75*Math.sin(a),384+94*Math.cos(a),175+93*Math.sin(a)],'#fff1caab',2.4);
    }
    g.restore();
   }
   feather(g,384,(intro||ended?236:189)-lift,intro||ended?1.34:.92,-.16);
  }
  if(!reduced&&!miss&&r.feedbackMs&&r.feedback!=='early'&&r.lastSide!=='C'){
   const x=shoeX(r.lastSide);
   for(let i=0;i<12;i++){
    const a=i*TAU/12,d=32+u*99;
    ellipse(g,x+Math.cos(a)*d,307+Math.sin(a)*d*.65-22*u,5*(1-u)+.1,2*(1-u)+.1,'#fff5b2',a);
   }
  }
  g.restore();
 };
}


// These tiny original phrases are synthesized through the game's own mute-aware
// tone function. They are neither sampled songs nor historical field recordings.
const TRACKS={
 race:['车铃先过线','铁头不认输，说是我车铃先过了线，人还差半尺。',[1120,1660,0,119,0,119,0,1120,1660,0,0,119,0,0,1320]],
 ride:['等我一脚','过了路口，前面一声铃，后头两声铃。都晓得是叫骑慢点。',[980,0,0,0,1470,0,1225,0,0,0,980,0,1470,0,1225]],
 cards:['落掌之前','阿莹一掌拍下去，翻过来两张。她说第三张被影子压住了。',[125,0,0,0,125,148,0,0,0,0,190,0,0,380]],
 repair:['小螺丝','师傅摘下眼镜，把桌上的螺丝一颗一颗数给我听。',[1318,0,0,1568,0,0,1318,0,0,987,0,0,784]],
 jianzi:['楼上数的','踢到第七下，窗台上有人跟着喊八。阿燕没回头，光笑。',[262,0,330,0,392,0,330,0,392,0,523,0,659,0,784]],
 noodles:['碗沿一磕','筷子在搪瓷碗上敲两下，排在我前头的爹爹就站起来了。',[1260,0,1120,0,0,0,0,186,0,0,1260,0,1120]],
 marbles:['蓝芯子','一颗蓝珠子滚进竹床底下。小顺趴下去，摸出来两颗。',[1060,0,0,1230,0,0,1060,0,1230,0,1060,978,848,725,615]],
 snow:['白脚印','一排脚印绕了个大弯，又回到原处。有人把我的雪人挪到身后了。',[131,0,0,164,0,0,146,0,0,196,0,0,0,392]],
 tape:['空白那一截','江边的录音摊收了。听到最后一截，原来是小贩往水里淘杯子。',[196,0,293,0,0,330,0,0,0,247,0,0,196,0,147]],
 week:['一星期的响动','跑了三处，把几段声音接在一块儿。听着倒像同一条巷子。',[392,0,523,659,0,0,784,0,659,0,440,0,0,523,0,392,0,0,262]],
 all:['一面汉口','一面磁带录满了。我在标签上写了两个字：汉口。',[330,0,392,0,440,523,0,0,659,0,0,784,0,659,0,0,523,0,392,0,330,0,294,0,262]]
};
function recordText(id,r){
 if(!r.plays)return PLACES[id][2];
 const count=r.plays+' 回 · ';
 switch(id){
 case 'race':return [r.rank?'最好第 '+r.rank+' 名':count.trim(),...MODES.map((k,i)=>r.times[k]?(i?'双圈 ':'单圈 ')+r.times[k].toFixed(2)+' 秒':'')].filter(Boolean).join(' · ');
 case 'ride':return count+'约定 '+r.routes.length+' / 3 · 共骑 '+r.distance+' 米';
 case 'cards':return count+'洋画 '+r.cards+' / 9 · 最高 '+r.best+' 分';
 case 'repair':return '已交 '+r.orders.length+' / 6 种工单 · 最高 '+r.best+' 分';
 case 'jianzi':return '连踢 '+r.combo+' 下 · 最高 '+r.best+' 分 · 过关 '+r.medals.length+' / 3';
 case 'noodles':return count+'最好做对 '+r.best+' / 3 碗';
 case 'tape':return count+'最好听对 '+r.best+' / 4 段';
 case 'marbles':return count+'赢了 '+r.wins+' 盘';
 case 'snow':return count+'赢了 '+r.wins+' 场 · 最多击中 '+r.best+' 次';
 default:return count+'最好 '+r.best+' 分';
 }
}
function el(tag,cls='',label=''){
 const n=document.createElement(tag);
 if(cls)n.className='l7-'+cls;
 if(label)n.textContent=label;
 return n;
}
function button(cls,label,action){
 const b=el('button',cls,label);b.type='button';b.onclick=action;return b;
}
function updateText(n,s){if(n.textContent!==s)n.textContent=s;}
// Carved stamps, not emoji: browser fonts and mobile OSes differ.
function stamp(id,done){
 const n=el('canvas','stamp');n.width=112;n.height=112;n.setAttribute('aria-hidden','true');
 const g=n.getContext('2d');if(!g)return n;
 g.scale(2,2);g.translate(28,28);g.rotate(done?-.105:.04);
 const c=done?'#ab3c26':'#276055';
 g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';
 const circle=(x,y,r,w=1.8)=>{g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();};
 const line=(...ps)=>path(g,ps,c,2);
 circle(0,0,24,1);circle(0,0,21,1.8);
 switch(id){
 case 'race':
  circle(-10,5,6.5);circle(10,5,6.5);
  line(-10,5,-6,-8,-12,-8);line(-7,-5,6,-5,10,5,0,5,-7,-5);line(0,5,7,-10,2,-10,10,-10);break;
 case 'ride':
  for(const s of [-1,1]){
   circle(s*7,-6,4.2);line(s*14,9,s*13,4,s*9,1,s*5,1,s*2,5,s*2,9);
  }break;
 case 'cards':
  line(-12,-9,-7,-11,-4,12,-11,12,-12,-9);line(-5,-11,10,-13,13,10,-2,13,-5,-11);
  line(3,-6,8,-2,5,5,0,0,3,-6);break;
 case 'repair':
  line(-14,-10,14,-10,14,10,-14,10,-14,-10);
  circle(-7,-2,3.4);circle(7,-2,3.4);line(-9,10,-7,5,7,5,9,10);break;
 case 'jianzi':
  for(const i of [-1,0,1])line(0,7,i*11-3,-9,i*11,-13+Math.abs(i)*3,i*11+3,-7,0,7);
  line(-7,8,7,8);line(-5,11,5,11);break;
 case 'noodles':
  line(-14,-1,14,-1,10,7,5,10,-5,10,-10,7,-14,-1);line(-2,-9,13,-14);line(-1,-7,14,-10);
  for(const i of [-4,0,4])line(i,-8,i,-2);break;
 case 'marbles':
  for(const [x,y] of [[-7,5],[7,5],[0,-7]]){circle(x,y,6);line(x-2,y+2,x+2,y-2);}break;
 case 'snow':
  for(let i=0;i<6;i++){line(0,0,0,14);line(-4,7,0,11,4,7);g.rotate(TAU/6);}break;
 case 'tape':
  for(let i=-3;i<=3;i++){const h=[3,7,12,5,11,6,3][i+3];line(i*4,-h,i*4,h);}break;
 default:line(-10,0,-3,8,12,-10);
 }
 return n;
}

function bookUI(container,{ledger,spots,navigate,tone,muted}){
 const tabs=el('nav','tabs'),sheet=el('div','sheet'),foot=el('p','foot'),nav=[];
 tabs.setAttribute('aria-label','活动簿目录');sheet.tabIndex=0;
 foot.setAttribute('role','status');
 container.append(tabs,sheet,foot);
 let page=0,timer=0,active=null;
 const list=Array.isArray(spots)?Object.fromEntries(spots.map(p=>[keyOf(p.key||p.id),p])):spots;
 function stop(){
  clearTimeout(timer);timer=0;
  if(active){active.textContent='听一听';active.setAttribute('aria-pressed','false');active=null;}
 }
 function listen(id,b){
  const playing=active===b;stop();
  if(playing){foot.textContent='已停止。';return;}
  if(muted()){foot.textContent='游戏声音已关，回街上打开声音就能听。';return;}
  if(!tone){foot.textContent='这个浏览器无法播放合成音。';return;}
  const [name,,notes]=TRACKS[id];let i=0;
  active=b;b.textContent='停一下';b.setAttribute('aria-pressed','true');
  function play(){
   if(active!==b)return;
   if(i>=notes.length){stop();foot.textContent='「'+name+'」放完了。';return;}
   const h=notes[i++],percussion=h<200;
   if(h)tone(h,percussion?.12:.255,.038,percussion?h*.5:h*.995,h>800?'sine':'triangle');
   foot.textContent='合成短曲 · '+name+'　'+Math.ceil(i*100/notes.length)+'%';
   timer=setTimeout(play,149);
  }
  play();
 }
 function lead(title,small){
  const n=el('div','lead');n.append(el('h3','',title),el('span','',small));sheet.append(n);
 }
 function visit(id,data,goal){
  const s=list?.[id]||{},r=data.entries[id],won=goal?goal.done:r.plays>0;
  const row=el('article','row'),info=el('div','info'),heading=el('h4','');
  row.dataset.done=String(won);row.dataset.record=id;
  heading.append(el('b','',s.name||PLACES[id][0]));
  if(won)heading.append(el('span','seal',goal?'已盖章':'已入册'));
  info.append(heading,el('small','place',s.place||PLACES[id][1]),
   el('p','blurb',goal?goal.goal:recordText(id,r)));
  row.append(stamp(id,won),info);
  if(navigate&&list?.[id]){
   const b=button('route','引路 ›',()=>navigate(id,s));
   b.dataset.spot=id;b.setAttribute('aria-label','标记路线：'+(s.name||PLACES[id][0]));row.append(b);
  }
  sheet.append(row);
 }
 function memory(id,enabled,hint){
  const row=el('article','row'),info=el('div','info'),[name,line]=TRACKS[id];
  row.dataset.done=String(enabled);
  info.append(el('h4','',name),el('p','blurb',enabled?line:hint));row.append(stamp(id,enabled),info);
  if(enabled){
   const b=button('route','听一听',()=>listen(id,b));
   b.dataset.track=id;b.setAttribute('aria-pressed','false');
   b.setAttribute('aria-label','播放或停止：'+name);row.append(b);
  }
  sheet.append(row);
 }
 function show(n=0){
  page=n;stop();const data=ledger.read();
  sheet.textContent='';sheet.scrollTop=0;
  nav.forEach((b,i)=>b.setAttribute('aria-pressed',String(page===i)));
  const counts=data.done.length;
  nav[1].textContent='本周约定 '+counts+'/3';
  if(page===0){
   lead('街坊九处',data.seals+' / '+IDS.length+' 已入册');
   for(const id of IDS)visit(id,data);
   foot.textContent='点「引路」，沿小地图的绿线走。';
  }else if(page===1){
   lead('这星期，去三处','累计集齐 '+data.finished+' 周');
   sheet.append(el('p','note','武汉时间周一换题。集齐三枚印，解锁留声短曲《一星期的响动》。'));
   for(const item of data.weekly)visit(item.id,data,item);
   if(counts===3)sheet.append(button('reward','听听本周的短曲 ›',()=>show(2)));
   foot.textContent=counts===3?'三处都到齐了，本周盖印完毕。':'本周已盖 '+counts+' 枚 · 完成一条就留下一枚。';
  }else{
   lead('小满的留声页','合成短曲');
   if(data.finished)memory('week',true);
   if(data.seals===IDS.length)memory('all',true);
   for(const done of [true,false])for(const id of IDS)if(!!data.entries[id].plays===done)
    memory(id,done,'完成一次「'+(list?.[id]?.name||PLACES[id][0])+'」后收录。');
   if(!data.finished)memory('week',false,'任意一周，集齐本周三枚印。');
   if(data.seals!==IDS.length)memory('all',false,'把街坊九处都走一遍，各完成一次。');
   foot.textContent='按街坊记忆编的合成短曲，跟随游戏声音开关。';
  }
  if(!data.saved)foot.textContent='本机暂时无法保存，仅本页保留。';
 }
 ['街坊活动','本周约定','巷口留声'].forEach((label,i)=>{
  const b=button('tab',label,()=>show(i));b.dataset.tab=String(i);nav.push(b);tabs.append(b);
 });
 return {show,stop,focus:()=>nav[page].focus()};
}


const sideText=s=>s==='L'?'左':s==='R'?'右':'';
const fb={early:'早了，再等一下',miss:'落地啦，重新来',wrong:'换错脚了',good:'接到了',perfect:'漂亮！'};
export function createLife7({onOpen=nop,onClose=nop,onComplete,onNavigate,spots={},tone,
 isDemo=()=>false,weather=()=>'clear',muted=()=>false,storage=localStore(),now=Date.now}={}){
 const ledger=createLifeLedger({storage,now,isDemo});
 const dialog=el('dialog','paper');dialog.id='life7';dialog.setAttribute('aria-labelledby','l7-title');
 const head=el('header','head'),tag=el('small','tag'),title=el('h2','title');title.id='l7-title';
 const header=el('div','mast'),exit=button('exit','回街上',close);header.append(tag,title);
 const pause=button('pause','暂停',togglePause);head.append(header,pause,exit);
 const game=el('section','game'),book=el('section','book');
 const stats=el('div','stats'),field=el('div','field'),canvas=el('canvas','court'),cue=el('div','cue');
 const picks=el('div','picks'),play=el('div','play'),deck=el('div','deck'),note=el('p','explain');
 const begin=button('begin','起毽',start),again=button('again','重来',start);
 const tip=el('p','tip'),message=el('div','message'),metric=[];
 for(let i=0;i<3;i++){const label=el('span','metric');stats.append(label);metric.push(label);}
 cue.setAttribute('aria-live','polite');note.setAttribute('role','status');
 canvas.id='life7-court';canvas.setAttribute('aria-label','鸡毛毽落到哪只脚，金圈亮起时就点画面那一边。');
 field.append(canvas,cue,message);
 const options=levels.map((l,i)=>{
  const b=button('mode',l.name+' '+l.feet.length+'脚',()=>choose(i+1));b.dataset.level=String(i+1);picks.append(b);return b;
 });
 const feet=['L','R'].map((s,i)=>{
  const b=button('kick',i?'右脚　D':'A　左脚',e=>{if(!e.detail)tryKick(s);});
  b.setAttribute('aria-keyshortcuts',i?'D ArrowRight':'A ArrowLeft');b.dataset.side=s;
  b.addEventListener('pointerdown',e=>{
   if(e.button>0)return;e.preventDefault();tryKick(s);
  });
  play.append(b);return b;
 });
 deck.append(stats,note,picks,begin,play,again,tip);game.append(field,deck);
 dialog.append(head,game,book);document.body.append(dialog);
 let origin,visible=false,mode='',round,frame=0,last=0,time=0,paint=nop,difficulty=1,demo=false;
 const album=bookUI(book,{ledger,spots,tone,muted,
  navigate:onNavigate?(id,s)=>{close();onNavigate(id,s);}:null});
 const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const sound=(...a)=>tone?.(...a);
 function render(){
  const r=round,l=levels[difficulty-1],playing=mode==='running',ready=playing&&jianziReady(r);
  const idle=mode==='intro'||mode==='result',paused=mode==='paused',f=r.phase;
  dialog.dataset.phase=mode;game.dataset.phase=f;
  game.dataset.target=r.foot;game.dataset.ready=String(ready);
  picks.hidden=!idle;play.hidden=!playing;begin.hidden=playing;pause.hidden=!playing;again.hidden=!paused;
  message.hidden=!paused&&mode!=='result';
  if(paused)updateText(message,'歇一哈');
  if(!playing)updateText(begin,paused?'继续踢':mode==='result'?'再来一局':'起毽');
  for(const b of feet){const active=playing&&r.foot===b.dataset.side&&f!=='ending';
   b.dataset.target=String(active);b.dataset.ready=String(active&&ready);
  }
  if(!idle){
   updateText(metric[0],'接中 '+r.hits+' / '+r.goal);
   updateText(metric[1],'连踢 '+r.combo);
   updateText(metric[2],r.score+' 分');
   const next=sideText(r.next);
   updateText(cue,paused?'已暂停':f==='ending'?'最后一脚':f==='dropped'?'捡毽子…':f==='serve'?'阿燕抛毽！':
     (ready?'踢！':'等亮圈')+'　'+sideText(r.foot)+'脚'+(next?'　接着'+next:''));
   cue.dataset.ready=String(ready);
   updateText(note,paused?'暂停中，继续后接着刚才的落点。':
    r.feedbackMs>0?fb[r.feedback]:'第 '+Math.min(r.total,r.index+1)+' / '+r.total+' 脚　'+l.name);
   updateText(tip,paused?'按 P 继续，或重来一局。':'点亮圈那边，或按 A / D、← / →　·　P 暂停');
  }
  paint(r,time,mode);
 }
 function choose(n){
  difficulty=n;mode='intro';round=createJianziRound(n);time=0;
  const l=levels[n-1],rec=ledger.read().entries.jianzi;
  options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===n)));
  metric[0].textContent=l.name;metric[1].textContent=l.feet.length+' 脚接中 '+l.goal+' 下';
  metric[2].textContent=demo?'仅试玩':'最好 '+rec.high[n-1]+' 分';
  note.textContent='阿燕：'+l.line;
  cue.textContent='铜钱作底 · 鸡毛作翎';cue.dataset.ready='false';
  tip.textContent='看落点，金圈亮时点左脚或右脚。键盘 A / D。';
  render();
 }
 function finish(){
  mode='result';frame=0;
  const r=jianziResult(round);
  if(!demo){if(onComplete)onComplete(r);else ledger.record('jianzi',r);}
  if(r.won){sound(784,.28,.032,880);sound(1175,.33,.022,1318);}
  message.textContent=r.hits===r.total?'一脚没落！':r.won?'过关了！':'再试一把';
  cue.textContent=levels[difficulty-1].name+'　接中 '+r.hits+' / '+r.total+' 脚';cue.dataset.ready='false';
  metric[0].textContent=r.score+' 分';metric[1].textContent='最长连踢 '+r.combo;metric[2].textContent='正中 '+r.perfect;
  note.textContent=r.won?(difficulty===3?'阿燕：伢，脚下有板眼！':'阿燕：楼上都有人跟着数，敢不敢换个花样？'):
   '阿燕：要接中 '+round.goal+' 下。等圈变金色，毽底到鞋面再踢。';
  tip.textContent=demo?'这一局只试玩，不写进活动簿。':
   ledger.read().saved?'成绩已记入街坊活动簿。':'暂时无法存档，本页保留成绩。';
  render();begin.focus();
 }
 function tick(ms){
  if(!visible||mode!=='running')return;
  const dt=last?clamp(ms-last,0,100):0;last=ms;time+=dt;
  const count=round.index;stepJianzi(round,dt);
  if(round.index!==count)sound(173,.14,.024,84,'triangle');
  if(round.phase==='done'){finish();return;}
  render();frame=requestAnimationFrame(tick);
 }
 function tryKick(s){
  if(mode!=='running')return;
  const k=kickJianzi(round,s);
  if(k==='perfect'||k==='good'){
   const hz=(s==='L'?350:442)+round.combo*12;
   sound(hz,.14,.035,hz*.6,'triangle');
   if(k==='perfect')sound(1340,.157,.017,1180);
  }else if(k==='wrong')sound(160,.17,.03,80,'triangle');
  if(k)render();
 }
 function start(){
  if(!visible||mode==='running'||mode==='book')return;
  round=createJianziRound(difficulty);time=last=0;mode='running';
  sound(494,.175,.023,659);render();feet[0].focus();frame=requestAnimationFrame(tick);
 }
 function togglePause(){
  if(mode==='running'){
   cancelAnimationFrame(frame);mode='paused';render();begin.focus();
  }else if(mode==='paused'){
   mode='running';last=0;render();feet[0].focus();frame=requestAnimationFrame(tick);
  }
 }
 begin.onclick=()=>mode==='paused'?togglePause():start();
 function show(trigger,asBook){
  if(visible||dialog.open)return false;
  origin=trigger||document.activeElement;demo=!!isDemo();visible=true;
  game.hidden=asBook;book.hidden=!asBook;dialog.dataset.view=asBook?'book':'game';
  tag.textContent=asBook?'汉口 · 一九八八':lifeSpot.place+(demo?' · 试玩':' · 阿燕');
  title.textContent=asBook?'街坊活动簿':'巷口踢毽子';
  exit.textContent=demo?'退出试玩':'回街上';
  if(asBook){mode='book';pause.hidden=true;album.show();}
  else{paint=gamePainter(canvas,weather(),reduced);choose(1);}
  dialog.showModal();onOpen();if(asBook)album.focus();else begin.focus();
  return true;
 }
 function cleanup(){
  if(!visible||dialog.open)return;
  visible=false;cancelAnimationFrame(frame);frame=0;last=0;mode='';paint=nop;
  album.stop();onClose();
  if(origin?.isConnected&&!origin.disabled)origin.focus?.({preventScroll:true});origin=null;
 }
 function close(){if(dialog.open)dialog.close();cleanup();}
 dialog.addEventListener('close',cleanup);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 dialog.addEventListener('keydown',e=>{
  if(!visible||e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.code==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
  if(mode==='book')return;
  const side=({ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R'})[e.code];
  if(!side&&e.code!=='KeyP')return;
  e.preventDefault();e.stopPropagation();if(e.repeat)return;
  if(e.code==='KeyP')togglePause();else tryKick(side);
 });
 canvas.addEventListener('pointerdown',e=>{
  if(mode!=='running'||e.button>0)return;
  e.preventDefault();const b=canvas.getBoundingClientRect();tryKick(e.clientX-b.left<b.width/2?'L':'R');
 });
 function blur(){if(visible&&mode==='running')togglePause();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();});
 window.addEventListener('blur',blur);
 return {open:trigger=>show(trigger,false),openBook:trigger=>show(trigger,true),
   isOpen:()=>visible,close,record:ledger.record,read:ledger.read,reset:ledger.reset};
}

export function createJianziCorner(T,scene,buildHuman,attachWinterCoat){
 const root=new T.Group();root.name='西院 · 阿燕的鸡毛毽';
 root.position.set(lifeSpot.x,0,lifeSpot.z);root.rotation.y=Math.PI;scene.add(root);
 const {body,limbs,head}=buildHuman(T,{shirt:0xb3442e,pants:0x355354,skin:0xc48a60,variant:1,articulate:true});
 body.scale.setScalar(.86);body.position.z=.4;root.add(body);
 const coat=attachWinterCoat?.(T,body,limbs,1),shuttle=new T.Group();root.add(shuttle);
 const mesh=(geo,color)=>new T.Mesh(geo,new T.MeshLambertMaterial({color}));
 const base=mesh(new T.CylinderGeometry(.048,.045,.026,12),0xe2a43f);shuttle.add(base);
 const tuft=new T.SphereGeometry(1,7,5);
 for(let i=0;i<5;i++){
  const f=mesh(tuft,[0x245c4a,0xf2bd3d,0xef5534,0xf5db7d,0xcf3923][i]);
  f.scale.set(.021,.096-Math.abs(i-2)*.012,.012);
  f.position.set(.024*(i-2),.094-Math.abs(i-2)*.01,.015*(i%2));f.rotation.z=-(i-2)*.245;
  shuttle.add(f);
 }
 const chalk=mesh(new T.RingGeometry(.71,.737,32),0xe3d7ba);chalk.rotation.x=-Math.PI/2;chalk.position.y=.054;root.add(chalk);
 return {update(t,snow,S){
  root.visible=!S||Math.hypot(S.x-lifeSpot.x,S.z-lifeSpot.z)<35;if(!root.visible)return;
  coat?.(Number(snow)>.4);
  const phase=t/.98,alt=Math.floor(phase)%2?1:-1,k=phase%1,h=4*k*(1-k);
  shuttle.position.set(alt*(1-2*k)*.115,.358+h*1.12,-.228);
  shuttle.rotation.z=.17*Math.cos(phase*Math.PI);shuttle.rotation.y=phase*3;
  body.rotation.z=.023*Math.cos(phase*Math.PI);if(head)head.rotation.x=.15-.21*h;
  for(const {side,L,K,F,A,E} of limbs){
   const lift=Math.pow(clamp(side*alt*Math.cos(k*Math.PI),0,1),6);
   L.rotation.x=.028+1.06*lift;K.rotation.x=-.06-.23*lift;F.rotation.x=-.92*lift;
   A.rotation.z=side*(.19+.23*lift);A.rotation.x=-.095+.22*lift;E.rotation.x=.28+.22*lift;
  }
 }};
}
