// 老街修理铺 • 林小满的六张修理单。All diagrams, puzzles and short test melodies are original.
// The cabinet is a game abstraction, not a service diagram. No clock or chapter dependencies.
export const REPAIR_SPOT=Object.freeze({id:'repair7',name:'老街修理铺 · 学徒接单',x:-8.5,z:-35.5});
export const REPAIR_KEY='hankou1988-repair7-v1';

export const REPAIR_JOBS=[
 {id:'reel',guest:'小顺',title:'第三遍没响',need:0,faults:['belt'],
  request:['外语老师要跟读三遍。我才念了两遍，里头嗡嗡的，两个盘子动都不动。'],
  reply:'“这回三遍都跟上了。小满哥，你莫告诉我妈，第四遍我录的是蛐蛐。”',label:'外语 · 第三课'},
 {id:'haze',guest:'周姨',title:'玻璃瓶碰个响',need:0,faults:['head'],
  request:['开瓶子该是清清脆脆的噻。你听，好像拿棉被把喇叭捂住了。'],
  reply:'周姨把一箱空瓶往地上一搁，哗啦！“再录一遍。这才是我摊子的声儿。”',label:'街声 · 瓶盖'},
 {id:'pitch',guest:'刘师傅',title:'慢板唱成了快板',need:1,faults:['speed'],
  request:['屋里那盘汉剧带子，一放出来，连胡琴都比平常高半截。'],
  reply:'“我老伴在里头唱的。你看，原来她还没开腔，就笑了一下。”',label:'汉剧 · 试唱'},
 {id:'dial',guest:'售票员阿英',title:'收班后的电台',need:1,faults:['switch'],
  request:['磁带响得蛮好，一拨到收音那边就哑了。今晚点的歌，等了一礼拜咧。'],
  reply:'电台念出点歌人的名字。阿英愣了：“我写的明明是，给末班车上没座位的师傅。”',label:'收班 · 点歌'},
 {id:'choir',guest:'韩老师',title:'谁先笑场',need:3,faults:['head','speed'],
  request:['合唱队录的歌，前头后头都像隔层布。换了两盘也是一样。','清楚是清楚了，怎么一个个都像刚睡醒，拖着长腔？'],
  reply:'领唱还没开口，后排已经笑倒一片。韩老师把铅笔收回来：“这截留着，不抹了。”',label:'合唱 · 排练'},
 {id:'wharf',guest:'码头的拐子',title:'一台机，两班船',need:5,faults:['belt','switch','speed'],
  request:['白班拿来教新伢学报船名。马达还哼哼，带子在里头歇了工。','再试下收音。夜班就等这个解闷。咦，拨过去怎么没声？','拿你铺子的标准带对一对。我的声音哪有这尖？'],
  reply:'拐子临走往门里一探头：“小满，装好了？好，按录音。”他清清嗓子：“老林，你伢可以出师了！”',label:'汉口 · 船名簿'}
];
const FAULTS={
 belt:{symptom:'带盘不转',diagnosis:'传动皮带打滑',name:'套皮带',clue:'马达有转声，飞轮却停着。旧胶圈垂在轴下面。',hint:'小轮带大轮，中间那根黑胶圈松了。',good:'带盘转起来了，胶圈贴着轮槽。'},
 head:{symptom:'声音发闷',diagnosis:'磁头沾了粉',name:'擦磁头',clue:'收音清楚，放带发闷。磁带贴着的银色小块上有褐色粉痕。',hint:'把贴着磁带读声音的那块小铁片擦亮。',good:'高音回来了，缝隙里也没留粉。'},
 speed:{symptom:'音调走样',diagnosis:'走带速度偏了',name:'校带速',clue:'试音带的指针没停在 100。越快调子越高，越慢越低。',hint:'比基准音尖就放慢，比它低就加快。',good:'两段试音合上了，指针回到绿区。'},
 switch:{symptom:'收音无声',diagnosis:'波段开关断路',name:'接通收音',clue:'放带能响，喇叭是好的。拨到收音挡，开关两头的灯只有一头亮。',hint:'从收音头到喇叭之间，有接片没对准。',good:'两端的灯都亮了，电台信号通了。'}
};
const types=Object.keys(FAULTS),clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const jobOf=g=>REPAIR_JOBS.find(j=>j.id===g.id);
const faultOf=g=>jobOf(g).faults[g.index],info=g=>FAULTS[faultOf(g)];
const scoreOf=g=>Math.max(10,100-g.cost),starsOf=n=>n>=90?3:n>=65?2:1;
const jobNo=job=>String(REPAIR_JOBS.indexOf(job)+1).padStart(2,'0');
const medal=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const shift=(a,n)=>a.slice(n%a.length).concat(a.slice(0,n%a.length));

// Directions N,E,S,W. A tile has exactly two contacts. Follow the actual connected
// path from the left jack to the right; alternative correct routes are also valid.
const dirs=[-3,1,3,-1];
function contacts(t){return [t.rot,(t.rot+(t.elbow?1:2))%4];}
function board(round){
 const row=round%2?2:0,mirror=i=>row?6-(i/3|0)*3+i%3:i;
 const path=round%3===2?[0,3,6,7,4,1,2,5,8]:[0,3,4,1,2,5,8];
 const route=path.map(mirror);
 const tiles=Array.from({length:9},(_,i)=>{
   const k=route.indexOf(i);
   if(k<0)return {elbow:true,rot:(i+round)%4};
   let a=k?dirs.indexOf(route[k-1]-i):3,b=k===route.length-1?1:dirs.indexOf(route[k+1]-i);
   const elbow=Math.abs(a-b)!==2;
   if((b-a+4)%4===3)[a,b]=[b,a];
   const rot=(a+(k%3===1?0:1+(round+k)%(elbow?3:1)))%(elbow?4:2);
   return {elbow,rot};
 });
 return {row,tiles};
}
export function repairCircuit({row,tiles}){
 let at=row*3,incoming=3;
 const lit=[];
 while(at>=0&&at<9&&!lit.includes(at)){
   const port=contacts(tiles[at]);
   if(!port.includes(incoming))break;
   lit.push(at);
   const out=port[0]===incoming?port[1]:port[0];
   if(out===1&&at%3===2)return {lit,ok:at===(2-row)*3+2};
   if(out===3&&at%3===0)break;
   at+=dirs[out];incoming=(out+2)%4;
 }
 return {lit,ok:false};
}

function phase(g){
 const job=jobOf(g),index=REPAIR_JOBS.indexOf(job),variant=g.round+index+g.index;
 const advanced=job.faults.length>1;
 const paths=[[0,1,4,3,0],[0,2,4,3,0],[0,1,2,4,3,0],[3,0,1,2,4,3]];
 const order=paths[(g.round+(advanced?2:0))%paths.length];
 const patches=shift([0,5,2,3,1,4],variant).slice(0,advanced?6:4);
 Object.assign(g,{stage:'symptom',notice:'',usedHint:false,attempted:[],order,rope:[],patches,
   adjust:0,offset:(g.id==='choir'?-1:1)*(13+(variant*5)%15),
   tolerance:g.id==='wharf'?1:advanced?2:3,board:board(g.round+(advanced?2:0)),
   choices:shift(types,(variant+2)%4)});
 return g;
}
export function newRepairOrder(id,round=0){
 if(!REPAIR_JOBS.some(j=>j.id===id))throw new RangeError('Unknown repair job');
 return phase({id,round:Number.isSafeInteger(round)?clamp(round,0,999999):0,index:0,cost:0});
}
export function repairReady(g){
 switch(faultOf(g)){
   case 'belt':return g.rope.length===g.order.length;
   case 'head':return !g.patches.length;
   case 'speed':return Math.abs(g.adjust+g.offset)<=g.tolerance;
   case 'switch':return repairCircuit(g.board).ok;
 }
}
const guide=g=>({
 belt:'看纸上的绕法，从第一个轮子起，按顺序连回起点。',
 head:'用棉签把褐色粉痕都擦掉。漏了哪块，就再擦一下。',
 speed:'把指针调进绿色刻度。先拖动，再用两边的小键细调。',
 switch:'转动铜片，让左边的亮线通到右边。只认接上的那条路。'
})[faultOf(g)];
const nudge=g=>({
 belt:'下一轮是 '+(g.order[g.rope.length]+1)+' 号。',
 head:'还要擦 '+g.patches.length+' 处褐斑。',
 speed:'向'+(g.adjust+g.offset>0?'慢':'快')+'调，直到显示 100。',
 switch:'从左边的亮灯往右追。第一格先把左端和中间一行接通。'
})[faultOf(g)];
// Only the final explicit hand-back dispatches an award. Wrong answers never
// lock the player out, and a re-test does not grant another prize.
export function repairAction(g,action,value){
 const f=faultOf(g),part=Number(value),step=g.stage;
 if(step==='done')return false;
 const cost=(n,msg)=>{g.cost+=n;g.notice=msg;return true;};
 if(action==='hint'&&step!=='verified'){
   if(!g.usedHint){g.cost+=4;g.usedHint=true;}
   g.notice='师傅：'+(step==='work'?(repairReady(g)?'好了，按一下试机。':nudge(g)):info(g).hint);
   return true;
 }
 if(step==='symptom'||step==='diagnosis'){
   if(action!=='pick'||!types.includes(value)||g.attempted.includes(value))return false;
   if(value!==f){
     g.attempted.push(value);
     return cost(9,step==='symptom'?'“不是这个毛病咧。” 再听听报修的话。':'师傅摇摇头：“看清检查记录，莫急着拆。”');
   }
   g.stage=step==='symptom'?'diagnosis':'work';g.notice='';g.attempted=[];g.usedHint=false;
   g.choices=shift(g.choices,1);return true;
 }
 if(step==='work'){
   if(action==='test'){
     if(!repairReady(g))return cost(5,'没过。'+nudge(g));
     g.stage='verified';g.notice='';return true;
   }
   if(action==='undo'&&f==='belt'&&g.rope.length){g.rope.pop();g.notice='';return true;}
   if(action==='tune'&&f==='speed'&&Number.isFinite(part)){
     g.adjust=clamp(Math.round(part),-32,32);g.notice='';return true;
   }
   if(action!=='part'||!Number.isInteger(part)||part<0)return false;
   if(f==='belt'&&part<5&&!repairReady(g)){
     if(g.rope.at(-1)===part)return false;
     if(part!==g.order[g.rope.length])return cost(3,'打了个拧。'+nudge(g));
     g.rope.push(part);
   }else if(f==='head'&&g.patches.includes(part)){
     g.patches=g.patches.filter(n=>n!==part);
   }else if(f==='switch'&&part<9){
     const tile=g.board.tiles[part];tile.rot=(tile.rot+1)%(tile.elbow?4:2);
   }else return false;
   g.notice='';return true;
 }
 if(step==='verified'&&action==='hand'){
   if(g.index+1<jobOf(g).faults.length){g.index++;phase(g);return true;}
   g.stage='done';return true;
 }
 return false;
}

function readBook(storage){
 let raw=null;
 try{raw=JSON.parse(storage?.getItem(REPAIR_KEY)??'null');}catch{}
 const book={};
 for(const {id} of REPAIR_JOBS){
   const r=raw?.[id];
   if(Number.isInteger(r?.best)&&r.best>=10&&r.best<=100&&Number.isSafeInteger(r.count)&&r.count>0)
     book[id]={best:r.best,count:Math.min(r.count,999999)};
 }
 return book;
}
function saveBook(storage,book){
 if(!storage)return false;
 try{storage.setItem(REPAIR_KEY,JSON.stringify(book));return true;}catch{return false;}
}
function browserStore(){try{return globalThis.localStorage;}catch{return null;}}


// Artwork lives entirely in the local page. All controls above it are real focusable buttons.
const W=420,H=268;
const wrap=(art,caption,buttons='')=>`<div class="r7-face"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${caption}" focusable="false">
 <defs>
  <linearGradient id="r7-steel" x2=".25" y2="1"><stop stop-color="#f4e9cf"/><stop offset=".35" stop-color="#a8ac98"/><stop offset=".58" stop-color="#d6d8bd"/><stop offset="1" stop-color="#7b8478"/></linearGradient>
  <linearGradient id="r7-deck" x2="0" y2="1"><stop stop-color="#485357"/><stop offset=".45" stop-color="#263737"/><stop offset="1" stop-color="#132529"/></linearGradient>
  <radialGradient id="r7-dial"><stop stop-color="#536668"/><stop offset=".85" stop-color="#233033"/><stop offset="1" stop-color="#0e181b"/></radialGradient>
  <pattern id="r7-grid" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#0b171a"/><path d="M1 3h2" stroke="#fff9c32c" stroke-width=".8"/></pattern>
 </defs>${art}</svg>${buttons}</div>`;
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rect=(x,y,w,h,r,fill,edge='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="${sw}"/>`;
const circle=(x,y,r,fill,edge='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="${sw}"/>`;
const line=(d,color,w=1)=>`<path d="${d}" stroke="${color}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const label=(x,y,t,size=13,color='#fff1c7',anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="700">${t}</text>`;
const screw=(x,y)=>circle(x,y,5,'#152b2d')+circle(x,y-1,4,'url(#r7-steel)')+line(`M${x-2} ${y+1}l4 -4`,'#384140',1.4);
const faceBase=(open=false)=>rect(3,5,414,261,13,'#0e191c','#121716',2)+rect(3,2,414,258,13,'url(#r7-steel)','#4d5045',2)+
 rect(11,10,398,242,9,open?'#283f3c':'url(#r7-deck)','#1c2523',2)+
 [[20,20],[400,20],[20,242],[400,242]].map(([x,y])=>screw(x,y)).join('');
const reel=(x,y,n)=>`<g transform="translate(${x} ${y})">${circle(0,0,n,'#392c28','#0d1b1b',2)}
 ${circle(0,0,n-4,'none','#6c4c35',1)}${circle(0,0,15,'#fcdfac','#7c694e',1.5)}
 <g class="r7-rotate">${each(6,i=>`<g transform="rotate(${i*60})">${rect(-2,-14,4,7,1,'#473c2d')}</g>`)}${circle(0,0,6,'#191f20')}</g></g>`;
function cassette(job){
 return wrap(faceBase()+
   rect(29,19,360,48,3,'#0b1618','#556665',1.5)+
   label(41,40,'江 城',15,'#ffcc73','start')+label(41,55,'JC   880',10,'#f4e5c3','start')+
   label(102,40,'AM',10,'#c6cfb2')+label(102,55,'FM',10,'#c6cfb2')+
   each(52,i=>line(`M${121+i*5} 46v${i%5===0?-8:-4}`,'#f9c88a',1.35))+
   each(6,i=>label(138+43*i,35,[53,65,80,100,130,160][i],9))+
   each(6,i=>label(138+43*i,58,[88,92,96,100,104,108][i],9,'#acd6bc'))+
   line('M278 24v37','#ec5632',2.6)+
   rect(26,78,131,130,5,'#293534','#0b1719',2)+circle(91.5,143,57,'url(#r7-dial)','#596362',1.5)+
   circle(91.5,143,47,'none','#0c1b1b',3)+circle(91.5,143,24,'#223436','#0e1818',3)+
   rect(26,78,131,130,5,'url(#r7-grid)')+
   rect(167,78,224,130,5,'#0c1d21','#91937d',1.5)+rect(175,85,208,112,3,'#14282a')+
   rect(184,91,190,99,6,'#d3b579','#735f41',2)+
   rect(189,95,180,23,2,'#fff0c6')+rect(190,120,178,4,0,'#c2532e')+
   label(199,111,'A',12,'#843617')+label(279,112,job?.label||'林小满 · 试音带',14,'#253b38')+
   rect(191,127,175,54,4,'#171f22')+reel(231,154,26)+reel(326,154,21)+
   line('M257 145h45 M257 165h45','#ad9676',1.6)+label(279,159,'60',12)+
   circle(377,201,3.4,'#e06639')+
   each(5,i=>rect(30+i*25,219,21,17,2,i===0?'#e75432':'url(#r7-steel)','#171e20'))+
   label(40,232,'●',9,'#ffecc6')+label(65,232,'▶',9,'#263b37')+label(90,232,'◀◀',7,'#263b37')+
   label(116,232,'▶▶',7,'#263b37')+label(141,232,'■',9,'#263b37')+
   label(176,233,'放音',12,'#dbdcc6','start')+
   each(13,i=>rect(216+i*8,228-(i%4)*1.8,5,5+(i%4)*1.8,1,i>10?'#e26b42':'#a0c799'))+
   circle(349,227,14,'#131f21','#768880',2)+circle(349,227,11,'url(#r7-steel)')+
   line('M349 227l5 -8','#163633',2)+circle(379,227,8,'#162323','#6e8176',2),
   '江城牌收录机，正在用'+(job?.label||'林小满的试音带')+'试音');
}
function pin(i,x,y,dim,text,disabled=false){
 return `<button type="button" data-act="part" data-v="${i}" aria-label="${text}" class="r7-pin" style="left:${x/W*100}%;top:${y/H*100}%;width:${dim/W*100}%;height:${dim/H*100}%" ${disabled?'disabled':''}></button>`;
}
const hubs=[[62,130,29],[196,59,32],[348,77,39],[142,204,33],[302,197,43]];
const stains=[[111,101],[210,101],[309,101],[111,175],[210,175],[309,175]];
const components=g=>faultOf(g)==='belt'?hubs:stains;
function machineBelt(g){
 const nums=g.rope;
 const art=faceBase(true)+line('M35 62h25v42M388 152h-58M90 229H61v-60M110 53h46M162 162l21-23h87l25 28','#527461',2)+
   each(6,i=>rect(187+i*12,187,7,36,2,'#19312c'))+
   label(40,45,'传动轮组',14,'#93ac96','start')+
   hubs.map(([x,y,r],i)=>circle(x,y,r+5,'#152421','#788175',2)+
      circle(x,y,r,'url(#r7-steel)','#0c1918',3)+circle(x,y,r-6,'none','#445754',2)+
      each(6,k=>`<g transform="rotate(${k*60} ${x} ${y})">${circle(x,y-r+11,3,'#485652')}</g>`)).join('')+
   (nums.length>1?line('M'+nums.map(n=>hubs[n].slice(0,2).join(' ')).join('L'),'#121918',12)+
    line('M'+nums.map(n=>hubs[n].slice(0,2).join(' ')).join('L'),'#d89f4e',3):'')+
   hubs.map(([x,y],i)=>circle(x,y,17,nums.includes(i)?'#f9ce7e':'#284143','#ecd49c',1.3)+
     label(x,y+6,i+1,18,nums.includes(i)?'#152c2c':'#fff5d6')).join('');
 return wrap(art,'传动轮组，按单上顺序套皮带',hubs.map(([x,y],i)=>pin(i,x,y,72,'套到 '+(i+1)+' 号轮')).join(''));
}
function machineHead(g){
 const art=faceBase(true)+
   line('M36 47h345M36 225h345','#938870',6)+
   rect(49,43,322,186,17,'#162727','#58716b',3)+
   rect(58,52,304,168,12,'url(#r7-steel)','#262e2d',2)+
   rect(69,62,282,144,9,'#c9d1bb','#7c897e',1.5)+
   each(24,i=>line(`M${86+10.7*i} 70v129`,'#ffffff65'))+
   rect(199,66,22,136,4,'#6d817b','#243833',1.5)+line('M210 69v130','#1e2d2d',3)+
   each(3,i=>rect(180+i*25,215,8,27,2,'#dbc289'))+
   stains.map(([x,y],i)=>g.patches.includes(i)?`<g transform="translate(${x} ${y}) rotate(${i*41%47-22})">${line('M-25 -10L16 -18L-24 9L21 3L-8 16L26 11','#86512ac4',12)}${circle(-26,21,3,'#86512a')}${circle(21,-13,4,'#87532b')}${circle(0,0,13,'#743c1f')+label(0,5,i+1,16)}</g>`:line(`M${x-8} ${y}h16M${x} ${y-8}v16`,'#fafce2',3)).join('');
 return wrap(art,'磁头特写，尚有 '+g.patches.length+' 处需要擦拭',stains.map(([x,y],i)=>pin(i,x,y,73,'擦掉 '+(i+1)+' 号粉痕',!g.patches.includes(i))).join(''));
}
function machineSpeed(g){
 const delta=g.offset+g.adjust,angle=clamp(delta*2.2,-64,64);
 const tick=(at,l,w,c)=>`<g transform="rotate(${at} 210 220)">${line('M210 47v'+l,c,w)}</g>`;
 return wrap(faceBase(true)+rect(32,26,356,211,15,'#171f1d')+rect(39,33,342,197,9,'#f7e7bb','#a18b5d',3)+
   line('M61 135A172 172 0 0 1 359 135','#5d5040',1.75)+
   each(25,i=>tick((i-12)*4.4,i%5===2?21:12,i%5===2?2.5:1.4,'#544737'))+
   each(g.tolerance*2+1,i=>tick((i-g.tolerance)*2.2,24,6,'#28765a'))+
   label(94,133,'慢',17,'#77381f')+label(326,133,'快',17,'#77381f')+label(210,100,'100',22,'#235742')+
   label(210,132,'标准带 · 走速',15,'#604c34')+
   `<g id="r7-needle" transform="rotate(${angle} 210 220)">${line('M210 211V46','#b32d16',3)}</g>`+
   circle(210,216,12,'#3c4841','#423829',2)+rect(156,153,108,40,4,'#203936','#7d7553',2)+
   `<text id="r7-reading" x="210" y="182" fill="#ffda8e" font-size="26" font-weight="800" text-anchor="middle">${(100+delta/2).toFixed(1)}</text>`,
   '走带速度表，基准 100，合格范围上下 '+g.tolerance/2);
}
function machineSwitch(g){
 const {lit,ok}=repairCircuit(g.board),coords=i=>[134+i%3*76,58+Math.floor(i/3)*76];
 const onColor='#ffcf70',offColor='#a6926d',left=58+g.board.row*76,right=268-left;
 const art=faceBase(true)+line(`M48 ${left}h48`,onColor,8)+line(`M324 ${right}h48`,ok?onColor:offColor,8)+
   circle(48,left,12,onColor,'#0f2118',3)+circle(372,right,12,ok?onColor:offColor,'#0f2118',3)+
   label(54,134,'收音',16)+label(366,134,'喇叭',16)+
   g.board.tiles.map((tile,i)=>{
     const [x,y]=coords(i),active=lit.includes(i);
     const bars=contacts(tile).map(p=>line(`M${x} ${y}${['v-38','h38','v38','h-38'][p]}`,active?onColor:offColor,10)).join('');
     return rect(x-36,y-36,72,72,6,active?'#325b49':'#192e2e','#698372',1.2)+bars+
       circle(x,y,13,'#132628',active?onColor:offColor,2)+label(x,y+5,i+1,14);
   }).join('');
 return wrap(art,'旋转九个接点，让信号从左边接通右边',g.board.tiles.map((_,i)=>pin(i,...coords(i),74,'顺时针转动 '+(i+1)+' 号接片')).join(''));
}
const renderWork={belt:machineBelt,head:machineHead,speed:machineSpeed,switch:machineSwitch};

// A five-note test phrase per customer. A loose belt leaves only motor hum,
// oxide dulls the high partials, a bad switch drops out, and speed shifts pitch.
const phrases=[
 [0,4,7,4,9,7],[0,7,12,9,7,4],[7,9,7,4,0,2],[2,4,9,7,4,2],[12,7,4,0,2,4],[0,2,4,7,2,0]
];
function signal(g,reference){
 const type=!g||reference||['verified','done'].includes(g.stage)?'ok':faultOf(g);
 const fixed=type==='ok'||g.stage==='work'&&repairReady(g);
 const pace=type==='speed'&&!reference?1+(g.offset+g.adjust)/200:1;
 const ratio=type==='head'?1-g.patches.length/6:1;
 return {type:fixed?'ok':type,pace,ratio,seed:g?REPAIR_JOBS.indexOf(jobOf(g)):0};
}
function recorder(getAudio){
 const sources=new Set();
 function stop(){for(const o of sources){try{o.stop();o.disconnect();}catch{}}sources.clear();}
 function play(s){
   stop();
   try{
     const ac=getAudio?.();
     if(!ac||ac.state==='closed')return;
     if(ac.state==='suspended')ac.resume?.()?.catch?.(()=>{});
     const t=ac.currentTime+.015;
     function note(hz,at,length,amp,kind='sine'){
       const osc=ac.createOscillator(),gain=ac.createGain();
       osc.type=kind;osc.frequency.setValueAtTime(hz,at);
       gain.gain.setValueAtTime(.0001,at);
       gain.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),at+.018);
       gain.gain.exponentialRampToValueAtTime(.0001,at+length);
       osc.connect(gain).connect(ac.destination);sources.add(osc);
       osc.onended=()=>{sources.delete(osc);osc.disconnect();gain.disconnect();};
       osc.start(at);osc.stop(at+length+.015);
     }
     note(540,t,.065,.016,'triangle');
     if(s.type==='switch')return;
     if(s.type==='belt'){note(86,t,1.45,.04,'triangle');note(172,t,1.3,.01);return;}
     phrases[s.seed].forEach((n,i)=>{
       const hz=293.66*2**(n/12)*s.pace,at=t+.08+i*.205/s.pace;
       note(hz,at,.32,.038*(.5+s.ratio*.5));
       note(hz*2,at,.21,.015*s.ratio);
       note(hz*3,at,.18,.009*s.ratio,'triangle');
     });
   }catch{stop();} // Muted/unsupported audio never blocks play.
 }
 return {stop,play};
}
function trace(s){
 const flat=s.type==='switch',motor=s.type==='belt';
 const pts=Array.from({length:140},(_,i)=>{
   const a=flat?0:motor?Math.sin(i*.65)*.16:
      Math.sin(i*s.pace*1.02)*(.34+.35*s.ratio)+Math.sin(i*2.9)*.22*s.ratio;
   return (i*2)+','+(15-a*13*(.64+.36*Math.sin(i*.38))).toFixed(1);
 }).join(' ');
 return `<svg aria-hidden="true" viewBox="0 0 280 30" preserveAspectRatio="none">${each(14,i=>line('M'+i*20+' 0v30','#d5cf9a2b'))}
  <polyline stroke="#f1cb7a" stroke-width="1.75" fill="none" points="${pts}"/></svg>`;
}

const btn=(act,text,v='',cls='',more='')=>`<button type="button" class="r7-btn ${cls}" data-act="${act}" data-v="${v}" ${more}>${text}</button>`;
const toolRow=g=>{
 const f=faultOf(g);
 if(f==='belt')return `<div class="r7-pattern"><b>${g.order.map((n,i)=>`<i class="${i<g.rope.length?'passed':''}">${n+1}</i>`).join(' › ')}</b>${btn('undo','退一步','','',g.rope.length?'':'disabled')}</div>`;
 if(f==='head')return `<strong>${g.patches.length?'还剩 '+g.patches.length+' 处粉痕':'磁头已擦净'}</strong><span>点按或用手指来回擦</span>`;
 if(f==='speed')return `<div class="r7-tuner">${btn('nudge','− 慢','-1')}<input aria-label="带速旋钮" aria-valuetext="走速 ${(100+(g.offset+g.adjust)/2).toFixed(1)}" type="range" min="-32" max="32" step="1" value="${g.adjust}">${btn('nudge','快 +','1')}</div>`;
 return `<strong>${repairReady(g)?'两端已接通':'点铜片，顺时针转动'}</strong><span>亮线从左边出发</span>`;
};
const noteText=(g,level=0)=>{
 if(g.stage==='verified')return info(g).good;
 if(g.stage==='done')return level?'六张单都盖了章。师傅把柜台钥匙递过来：“明天你开门。”':'师傅点点头：“自己的名字，自己签。”';
 if(g.notice)return g.notice+(g.stage==='diagnosis'?' 查机：'+info(g).clue:'');
 if(g.stage==='work')return repairReady(g)?'看着妥了，按「试机」听听。':guide(g);
 if(g.stage==='diagnosis')return '查机：'+info(g).clue;
 return '先听街坊讲，挑出这一回的毛病。';
};
const makeStamp=(n,total)=>`<span class="r7-stamp">${n===total?'出师':n>=3?'熟手':'学徒'}<small>${n} / ${total}</small></span>`;
const stageTitles={symptom:'登记毛病',diagnosis:'判断故障',work:'动手修理',verified:'试机通过',done:'交机存根'};

export function createRepair7({onOpen,onClose,complete,getAudio,sound,storage=browserStore()}={}){
 let screen,origin,g=null,selecting=true,book=readBook(storage),saved=true;
 let held=null,previewTimer=0,first=false;
 const player=recorder(getAudio);
 const $=sel=>screen.querySelector(sel);
 const openNow=()=>!!screen?.open;
 const total=REPAIR_JOBS.length,doneCount=()=>Object.keys(book).length;
 const unlocked=job=>doneCount()>=job.need;
 const canResume=()=>g&&g.stage!=='done';
 const active=()=>!selecting&&!!g;

 function mount(){
   if(screen)return;
   screen=document.createElement('dialog');screen.id='repair7';
   screen.setAttribute('aria-labelledby','repair7-title');
   screen.innerHTML=`<section class="r7-frame">
    <header class="r7-top"><div><small>汉口　·　一九八八</small><h2 id="repair7-title">老街修理铺</h2></div>
     <div class="r7-top-actions">${btn('list','工单簿')}${btn('exit','回街上')}</div></header>
    <div class="r7-body">
      <section class="r7-chassis" aria-label="收录机试修台">
       <div class="r7-machine-label"></div>
       <div class="r7-art"></div>
       <div class="r7-tools"></div>
       <div class="r7-audio"></div>
      </section>
      <section class="r7-paper" aria-label="修理单"></section>
    </div>
    <footer class="r7-foot"><span>经手人　林小满</span><span class="r7-help"></span></footer></section>`;
   document.body.append(screen);
   screen.addEventListener('click',handleClick);
   screen.addEventListener('keydown',keys);
   screen.addEventListener('input',e=>{if(e.target.matches('.r7-tuner input'))tune(Number(e.target.value));});
   screen.addEventListener('close',()=>{
     if(openNow())return;
     detach();
   });
   screen.addEventListener('cancel',e=>{e.preventDefault();close();});
   const art=$('.r7-art');
   art.addEventListener('pointerdown',dragStart);
   art.addEventListener('pointermove',dragMove);
   for(const ev of ['pointerup','pointercancel','lostpointercapture'])art.addEventListener(ev,dragEnd);
 }
 let isMounted=false;
 function open(trigger){
   mount();
   if(openNow())return;
   origin=trigger||document.activeElement;
   if(saved)book=readBook(storage);
   selecting=!canResume();
   onOpen?.();isMounted=true;
   draw(false);
   try{screen.showModal();}catch(err){detach();throw err;}
   focusMain();
 }
 function detach(){
   if(!isMounted)return;
   isMounted=false;held=null;endPreview();
   const back=origin;origin=null;
   onClose?.();
   if(back?.isConnected&&!back.hidden&&!back.disabled)back.focus({preventScroll:true});
 }
 function close(){
   if(!openNow())return;
   screen.close();detach();
 }
 function focusMain(){
   const main=$('.r7-paper [data-primary]:not(:disabled)')||$('.r7-paper button:not(:disabled)')||$('[data-act="exit"]');
   main?.focus({preventScroll:true});
 }
 function endPreview(){
   player.stop();clearTimeout(previewTimer);
   screen?.classList.remove('r7-playing','r7-spinning');
 }
 function listen(reference){
   endPreview();
   const s=signal(active()?g:null,reference);
   player.play(s);
   screen.classList.add('r7-playing');
   if(s.type!=='belt'&&s.type!=='switch')screen.classList.add('r7-spinning');
   const scope=$('.r7-scope');
   if(scope)scope.innerHTML=trace(s);
   if($('.r7-wave-label'))$('.r7-wave-label').textContent=reference?'基准音':s.type==='ok'?'清晰':({switch:'无声',head:'发闷',speed:s.pace>1?'偏高':'偏低',belt:'空转'})[s.type];
   previewTimer=setTimeout(()=>{
     screen.classList.remove('r7-playing','r7-spinning');
     if(openNow()&&$('.r7-scope')){
       $('.r7-scope').innerHTML=trace(signal(active()?g:null,false));
       $('.r7-wave-label').textContent=active()?'机内':'试音';
     }
   },1750);
 }
 function paintAudio(){
   const current=active()?g:null;
   $('.r7-audio').innerHTML=`<div class="r7-wave"><span class="r7-wave-label">${current?'机内':'试音'}</span><div class="r7-scope">${trace(signal(current,false))}</div></div>
     <div class="r7-pair">${btn('play',current?'▶ 试听':'▶ 放试音带')}${current?btn('reference','听基准音'):''}</div>`;
 }
 function orders(){
   const n=doneCount(),next=REPAIR_JOBS.find(job=>unlocked(job)&&!book[job.id]);
   return `<div class="r7-orderhead"><div><small>汉口 · 收录机组</small><h3>街坊托修单</h3></div>${makeStamp(n,total)}</div>
     ${canResume()?`<p class="r7-note">原单还在台上。换接别单会放下原单。</p>${btn('resume','接着修 · '+jobOf(g).title,'','r7-major','data-primary')}`:''}
     <div class="r7-slips">${REPAIR_JOBS.map(job=>{
       const lock=!unlocked(job),r=book[job.id];
       return btn('order',`<span>${jobNo(job)}</span><b>${job.title}<small>${job.guest} · ${job.faults.length} 项</small></b><em>${lock?'修满 '+job.need+' 单':r?medal(starsOf(r.best)):'接单 ›'}</em>`,job.id,'r7-slip',lock?'disabled':job===next?'data-primary':'');
     }).join('')}</div>
     <small class="r7-signoff">${n===total?'老客回访可再练手，保留最高分。':'修好一单，盖一道章；每单都能再练。'}</small>`;
 }
 function docket(){
   const job=jobOf(g),n=doneCount(),tier=job.faults.length,finalPart=g.index+1===tier;
   const isDone=g.stage==='done',work=g.stage==='work',checked=g.stage==='verified';
   const head=`<div class="r7-orderhead"><div><small>修理单　№ 88-${jobNo(job)}　·　${isDone?'已交机':(g.index+1)+' / '+tier+' 项'}</small><h3>${job.title}</h3></div>
    <strong class="r7-score">${scoreOf(g)}<small>分</small></strong></div>`;
   if(isDone){
     return head+`<div class="r7-done-mark"><b>${medal(starsOf(scoreOf(g)))}</b>${makeStamp(n,total)}</div>
      <p class="r7-quot">${job.reply}</p><p class="r7-note">${noteText(g,n===total&&first)}</p>
      <p class="r7-receipt">${first?'首单验收':'回访试修'} · 此单最佳 ${book[g.id].best} 分<br>${saved?'已盖章，收入本机工单簿。':'本机无法存档，本次记在铺子里。'}</p>
      <div class="r7-pair">${btn('order','再练一次',job.id)}${btn('list','接下一单','','r7-major','data-primary')}</div>`;
   }
   const question=`<p class="r7-quot"><b>${job.guest}</b>　${job.request[g.index]}</p>`;
   const pick=!work&&!checked;
   const actions=pick?`<div class="r7-answers">${g.choices.map((id,i)=>btn('pick',`<small>${i+1}</small> ${FAULTS[id][g.stage]}`,id,'',g.attempted.includes(id)?'disabled':'')).join('')}</div>`:
     work?btn('test','▶ 试机','','r7-major','data-primary'):btn('hand',finalPart?'盖章交机':'再查下一项 ›','','r7-major','data-primary');
   return head+question+`<div class="r7-phase"><strong>${work?info(g).name:stageTitles[g.stage]}</strong>
       ${checked?'<span>合格</span>':btn('hint',g.usedHint?'再问师傅':'问师傅 −4','','r7-ask')}</div>
     <p class="r7-note" role="status">${noteText(g)}</p>${actions}
     <small class="r7-signoff">${checked?'可以再听一遍，确认没有杂音。':work?'试机未过扣 5 分，可继续修。':'选错扣 9 分，能再试。'}</small>`;
 }
 function draw(restore=true){
   const before=document.activeElement,at=before?.dataset?.act,v=before?.dataset?.v;
   endPreview();
   const work=active()&&g.stage==='work',f=active()?faultOf(g):null;
   const phase=active()?g.stage:'orders',id=active()?g.id:'';
   if(screen.dataset.phase!==phase||screen.dataset.job!==id||!restore){
     screen.scrollTop=0;
     $('.r7-paper').scrollTop=0;
     $('.r7-chassis').scrollTop=0;
   }
   screen.dataset.phase=phase;
   screen.dataset.job=id;
   screen.dataset.tool=work?f:'';
   $('.r7-top-actions [data-act="list"]').hidden=selecting;
   $('.r7-art').innerHTML=work?renderWork[f](g):cassette(active()?jobOf(g):null);
   $('.r7-machine-label').innerHTML=`<b>${work?'开盖 · '+info(g).name:'江城牌 · 收录两用机'}</b><span>${work?'检修台':'JC / 880'}</span>`;
   $('.r7-tools').innerHTML=work?toolRow(g):'';
   $('.r7-tools').hidden=!work;
   paintAudio();
   $('.r7-paper').innerHTML=active()?docket():orders();
   $('.r7-help').textContent=(selecting?'数字选单':work?f==='speed'?'← → 微调 · T 试机':'数字操作 · T 试机':'数字选项 · P 试听')+'　Esc 回街上';
   if(!restore||!openNow())return;
   const same=[...screen.querySelectorAll('button[data-act]:not(:disabled)')].find(el=>el.dataset.act===at&&el.dataset.v===v);
   if(same)same.focus({preventScroll:true});
   else if(work&&f!=='speed'){
     ($('.r7-pin:not(:disabled)')||$('.r7-paper [data-primary]'))?.focus({preventScroll:true});
   }else focusMain();
 }


 function start(id){
   const job=REPAIR_JOBS.find(j=>j.id===id);
   if(!job||!unlocked(job))return;
   if(!(canResume()&&g.id===id))g=newRepairOrder(id,book[id]?.count||0);
   selecting=false;
   screen.scrollTop=0;draw();focusMain();
 }
 function settle(){
   if(saved)book=readBook(storage);
   const old=book[g.id],score=scoreOf(g);
   first=!old;
   book[g.id]={best:Math.max(old?.best||0,score),count:Math.min((old?.count||0)+1,999999)};
   saved=saveBook(storage,book);
   return {id:g.id,score,stars:starsOf(score),won:true,first};
 }
 function dispatch(action,value){
   if(!openNow())return;
   if(action==='exit'){close();return;}
   if(action==='list'){selecting=true;held=null;screen.scrollTop=0;draw();focusMain();return;}
   if(action==='order'&&(selecting||g?.stage==='done')){start(value);return;}
   if(action==='resume'&&canResume()){selecting=false;screen.scrollTop=0;draw();return;}
   if(action==='play'||action==='reference'){listen(action==='reference');return;}
   if(!active())return;
   if(action==='nudge'){tune(g.adjust+Number(value));return;}
   const oldStage=g.stage;
   if(!repairAction(g,action,value))return;
   const payout=g.stage==='done'?settle():null;
   if(g.stage!==oldStage){held=null;screen.scrollTop=0;}
   draw();
   if(g.stage!==oldStage&&g.stage!=='work')focusMain();
   if(action==='test')listen(false);
   if(action==='part')sound?.({kind:'click'});
   if(payout)complete?.(payout);
 }
 function tune(n){
   if(!active()||!repairAction(g,'tune',n))return;
   endPreview();
   const delta=g.offset+g.adjust;
   $('.r7-tuner input').value=String(g.adjust);
   $('#r7-needle').setAttribute('transform',`rotate(${clamp(delta*2.2,-64,64)} 210 220)`);
   $('#r7-reading').textContent=(100+delta/2).toFixed(1);
   $('.r7-tuner input').setAttribute('aria-valuetext','走速 '+(100+delta/2).toFixed(1));
   $('.r7-note').textContent=noteText(g);
   $('.r7-scope').innerHTML=trace(signal(g,false));
   $('.r7-wave-label').textContent='机内';
 }
 function handleClick(e){
   const button=e.target.closest?.('button[data-act]');
   if(!button||button.disabled)return;
   const {act,v}=button.dataset;
   if(act==='part'&&e.detail>0&&active()&&['head','belt'].includes(faultOf(g))&&
      typeof window.PointerEvent==='function')return; // pointerdown already handled
   dispatch(act,v);
 }
 function dragStart(e){
   if(!active()||g.stage!=='work'||!['head','belt'].includes(faultOf(g))||held||e.button!==0)return;
   const wrap=$('.r7-face'),bounds=wrap.getBoundingClientRect();
   if(!bounds.width||!bounds.height)return;
   held={pointer:e.pointerId,bounds,visited:-1};
   const art=$('.r7-art');
   try{art.setPointerCapture(e.pointerId);}catch{}
   e.preventDefault();dragMove(e);
 }
 function dragMove(e){
   if(!held||e.pointerId!==held.pointer||!active())return;
   const {bounds:r}=held,coords=components(g);
   const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
   // Interpolate sparse event streams, especially a fast swipe over a dusty head.
   const from=held.last||[x,y],dx=x-from[0],dy=y-from[1];
   const samples=clamp(Math.ceil(Math.hypot(dx,dy)/16),1,40);
   held.last=[x,y];
   for(let k=1;held&&k<=samples;k++){
     const px=from[0]+dx*k/samples,py=from[1]+dy*k/samples;
     const i=coords.findIndex(([a,b])=>Math.hypot(a-px,b-py)<(faultOf(g)==='head'?44:37));
     if(i<0||held.visited===i)continue;
     held.visited=i;
     dispatch('part',i);
   }
 }
 function dragEnd(e){if(held?.pointer===e.pointerId)held=null;}
 function keys(e){
   if(!openNow())return;
   e.stopPropagation();
   if(e.ctrlKey||e.altKey||e.metaKey)return;
   const key=String(e.key||'').toLowerCase(),k=Number(key)-1;
   if(key==='escape'){e.preventDefault();close();return;}
   if(key==='p'){e.preventDefault();if(!e.repeat)listen(false);return;}
   if(active()&&g.stage==='work'&&faultOf(g)==='speed'&&['arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
     e.preventDefault();tune(g.adjust+(['arrowleft','arrowdown'].includes(key)?-1:1));return;
   }
   if(e.repeat)return;
   if(Number.isInteger(k)&&k>=0&&k<9){
     e.preventDefault();
     if(selecting&&REPAIR_JOBS[k])start(REPAIR_JOBS[k].id);
     else if(active()&&g.stage==='work')dispatch('part',k);
     else if(active()&&g.choices[k])dispatch('pick',g.choices[k]);
     return;
   }
   if(!active())return;
   if(key==='t'&&g.stage==='work'){e.preventDefault();dispatch('test');}
   else if(key==='backspace'&&g.stage==='work'){e.preventDefault();dispatch('undo');}
   else if(key==='h'&&!['verified','done'].includes(g.stage)){e.preventDefault();dispatch('hint');}
 }
 return {open,close,isOpen:openNow};
}
