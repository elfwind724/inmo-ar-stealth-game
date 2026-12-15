// 阿莹的画匣 · original Hankou illustrations and five-slap house rules.
// References: 《武汉文史资料》2021/2 p.52 and 国家体育总局《那些年的体育游戏：拍画片》.
import {buildHuman,attachWinterCoat} from './figures.js';

export const alleySpot={id:'alley',name:'找阿莹拍洋画',x:-54,z:5.8};
export const ALLEY_KEY='hankou1988-alley-v1';
export const ALLEY_LEVELS=[
 {name:'试手',need:2,radius:51,sweep:1480,tolerance:.192},
 {name:'过招',need:3,radius:44,sweep:1260,tolerance:.146},
 {name:'擂台',need:4,radius:39,sweep:1080,tolerance:.119}
];
const W=520,H=420,PI=Math.PI,center={x:W/2,y:H/2};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const num=n=>String(n).padStart(2,'0');
const percentage=n=>Math.round(n*100)+'%';
const precise=n=>(n*100).toFixed(3)+'%';
const levelOf=n=>Number.isInteger(n)&&n>0&&n<=3?n:1;
const noOp=()=>{};

export function cleanAlleyRecord(raw){
 const count=n=>Number.isSafeInteger(n)&&n>=0&&n<1e8?n:0;
 const played=count(raw?.played);
 return {played,wins:Math.min(played,count(raw?.wins)),level:levelOf(raw?.level),
  best:[0,1,2].map(i=>Math.min(5000,count(raw?.best?.[i]))),
  owned:[...new Set(Array.isArray(raw?.owned)?raw.owned.filter(i=>Number.isInteger(i)&&i>=0&&i<9):[])]};
}

// New pictures surface before duplicates. The eighth/ninth cards never require a harder level.
export function makeAlleyMatch(oldRecord,level){
 const r=cleanAlleyRecord(oldRecord);level=levelOf(level??r.level);
 const config=ALLEY_LEVELS[level-1], seed=(r.played*7+(level-1)*3)%36;
 const ids=Array.from({length:9},(_,i)=>(seed+4*i)%9);
 const deck=ids.filter(i=>!r.owned.includes(i)).concat(ids.filter(i=>r.owned.includes(i))).slice(0,5);
 const turns=deck.map((id,j)=>{
  const side=(seed+[0,2,1,3,0][j])%4; // Left edge first for a new player.
  const angle=[-7,8,-4,6,-10,4,9,-8,3][(seed+j)%9]*(1+(level-1)*.34);
  const rad=angle*PI/180+side*PI/2;
  const n={x:-Math.cos(rad),y:-Math.sin(rad)}, tangent={x:-n.y,y:n.x};
  const edge=side%2?82:62,gap=side%2?64:66;
  const offset=((seed+j*5)%9-4)*(2.2+level);
  const aim={x:center.x+n.x*(edge+gap)+tangent.x*offset,y:center.y+n.y*(edge+gap)+tangent.y*offset};
  const weight=[0,1,2,0,2,1,0,2,1][(seed+2*j)%9];
  const wind=level===1?0:((seed+j+1)%3-1)*(level-1);
  return {id,side,angle,n,tangent,edge,gap,aim,weight,wind,config,ideal:.446+.093*weight+.048*wind};
 });
 return {level,turns,score:0,flips:0,streak:0,results:[],done:false,won:false};
}

// One pressure model drives both the visible target band and the result.
// The palm needs space at the raised edge. Off-centre air loses lift;
// too much lift spins the picture a second half-turn, face-down again.
export function alleyWindow(turn,point){
 const {n,tangent,aim,edge,config,ideal}=turn;
 const dx=point.x-aim.x,dy=point.y-aim.y;
 const outward=dx*n.x+dy*n.y, across=dx*tangent.x+dy*tangent.y;
 const gap=(point.x-center.x)*n.x+(point.y-center.y)*n.y-edge;
 const miss=Math.hypot(across,outward)/config.radius;
 const ready=Number.isFinite(miss)&&miss<=1&&gap>=12;
 const mid=ideal+Math.min(.095,Math.max(0,outward)*.00145+Math.abs(across)*.00072);
 const tolerance=config.tolerance*(1-.30*Math.min(1,miss));
 return {ready,miss,gap,mid,lo:mid-tolerance,hi:mid+tolerance,tolerance};
}

export function alleyPower(turn,ms){
 const phase=Math.max(0,ms)/turn.config.sweep%2;
 return 1-Math.abs(phase-1);
}

export function playAlleySlap(match,point,power){
 if(match.done||!Number.isFinite(point?.x)||!Number.isFinite(point?.y)||!Number.isFinite(power))return null;
 const turn=match.turns[match.results.length],win=alleyWindow(turn,point);
 power=clamp(power,0,1);
 const off=!win.ready, weak=power<win.lo, hard=power>win.hi;
 const hit=!off&&!weak&&!hard;
 const precision=hit?clamp(1-Math.abs(power-win.mid)/win.tolerance*.58-win.miss*.42,0,1):0;
 const perfect=hit&&precision>=.78;
 match.streak=hit?match.streak+1:0;
 const points=hit?100+Math.round(precision*50)+10*(match.streak-1):0;
 const reason=hit?(perfect?'perfect':'hit'):off?(win.gap<12&&win.gap>-30?'pressed':'miss'):weak?'weak':'hard';
 const result={id:turn.id,hit,reason,points,perfect,power};
 match.results.push(result);match.score+=points;if(hit)match.flips++;
 match.done=match.results.length===match.turns.length;
 match.won=match.done&&match.flips>=turn.config.need;
 return result;
}

export function settleAlleyMatch(oldRecord,match){
 if(!match.done||match.settled)return null;
 match.settled=true;
 const r=cleanAlleyRecord(oldRecord),before=r.owned.length;
 r.played++;if(match.won)r.wins++;r.level=match.level;
 r.best[match.level-1]=Math.max(r.best[match.level-1],match.score);
 for(const shot of match.results)if(shot.hit&&!r.owned.includes(shot.id))r.owned.push(shot.id);
 return {record:r,newCards:r.owned.slice(before),report:{won:match.won,score:match.score,level:match.level,flips:match.flips,cards:r.owned.length}};
}


// Screen-printed colours. All nine pictures are hand-drawn at card scale, not traced photos.
const ink='#193e43',cream='#fff0c4',red='#b5412d',gold='#efb04f',teal='#4f9389',blue='#2c6778';
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const shape=(d,fill=ink)=>`<path d="${d}" fill="${fill}"/>`;
const line=(d,stroke=ink,width=1.6)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const box=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const ball=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const sky=(sunX,sunY)=>box(0,0,106,114,'#e8d091')+ball(sunX,sunY,18,red)+
 shape('M-4 19h40l-22 2H0zM67 38h34l-11 2H64zM36 9h37L38 11z',cream)+
 line('M10 33q4-2 7 2q2-4 6-5 M23 27q3-2 5 1q1-3 4-4',ink,1.1);
const river=()=>shape('M-5 87L18 70L29 75L59 64L91 69L113 57V95H-5Z',teal)+box(0,81,106,34,blue)+
 repeat(7,i=>line(`M${i*17%39-10} ${84+i*4.5}h${8+(i*11)%33}m7 0h12m6 0h32`,i<4?cream:teal,1.4));
const cards=[
 ['长江大桥','铛、铛、铛。上头的公汽车窗抖三下，底下的火车已经过江了。',
 ()=>sky(78,26)+river()+shape('M13 56L28 58L24 100L11 105Z M66 52H75V83H67Z M95 50H100V75H96Z')+
 shape('M14 61L20 62L18 100L12 102Z M67 62H70V83H67Z',teal)+
 shape('M-5 29L112 47V50L-5 35Z M-5 61L112 53V56L-5 69Z')+
 line('M-3 35L12 60L23 38L35 58L45 41L55 57L65 44L73 56L78 45L84 55L89 46L94 53L99 47L103 54L108 48',ink,2.6)+
 line('M-4 28L107 45M-3 70L109 57',cream,1.5)+shape('M-3 55L8 54L11 55L35 53L38 54L64 53L64 57L-3 63Z',red)+
 shape('M41 91L62 92L57 96L39 95Z M47 90V87H53V91Z',cream)],
 ['一声汽笛','拐子喊了三遍“往里走”，船开了，他还扶着一个装热水瓶的篓子。',
 ()=>sky(33,35)+river()+shape('M2 78L105 71L96 91L18 95Z')+shape('M9 87L99 82L96 90L18 95Z',red)+
 shape('M20 78V59L92 55V72Z M33 57V46L81 44V57Z',cream)+
 line('M14 60L96 55 M28 47L83 44 M15 78L101 72',ink,2.5)+
 repeat(7,i=>box(23+i*10,64-i*.6,6,8,blue))+repeat(5,i=>box(36+i*9,50-i*.6,5,5,ink))+
 shape('M40 45L36 28H46L50 45Z',red)+shape('M36 33L35 27H46L48 33Z')+
 line('M66 43V20M54 39L66 26L82 42M62 25H71',ink,1.4)+shape('M67 20L79 24L67 27Z',red)+
 line('M4 94q27 9 73 0M83 91q11 9 24 2',cream,2)],
 ['黄鹤楼','嫌楼梯长，跟外婆说要歇个脚。她往上一指：“看，桥变短了！”',
 ()=>sky(75,33)+river()+shape('M0 96Q22 77 47 88T110 78V116H0Z',ink)+
 line('M53 10V32',ink,2)+ball(53,16,3.6,gold)+
 repeat(5,i=>{const y=27+i*13,w=20+i*4.6;
 return box(53-w*.66,y,w*1.32,17,red)+repeat(5,j=>box(53-w*.57+j*w*.27,y+5,w*.14,10,ink))+
 shape(`M${53-w} ${y-5}Q${53-w*.8} ${y+1} 53 ${y-9}Q${53+w*.8} ${y+1} ${53+w} ${y-5}L${53+w*.79} ${y+4}H${53-w*.79}Z`)+line(`M${53-w} ${y-5}Q${53-w*.8} ${y+1} 53 ${y-9}Q${53+w*.8} ${y+1} ${53+w} ${y-5}`,gold,2)})+
 shape('M13 96H94L100 103H4Z',cream)+line('M46 99L41 115M60 99L67 115',cream,2.5)],
 ['江汉关','等人等到大钟响。第六下还没敲完，那个人从人堆里伸出一只手。',
 ()=>sky(81,46)+box(0,85,106,30,teal)+shape('M-4 72L84 61L110 68V118H-4Z M25 68V26L48 17L67 27V68Z')+
 shape('M28 70V28L49 23V68Z M-3 81L84 69V118H-3Z',cream)+
 shape('M20 30L33 17H58L72 27L49 23Z M37 16L44 7H52L58 16Z')+line('M48 2V13')+
 box(30,47,16,25,teal)+repeat(3,i=>box(30+i*7,51,3,22,ink))+
 ball(38,37,9,ink)+ball(38,37,7,cream)+line('M38 32V37L42 39')+
 repeat(7,i=>box(1+i*12,84-i*1.5,8,35,blue))+line('M-3 77L84 65L110 72',red,3)+
 shape('M-2 106L93 96L114 99V117H-5Z',red)],
 ['起点站','车靠了边，师傅从窗子探个头：“还跑么事？就等你一个。”',
 ()=>sky(66,27)+shape('M-3 56L32 37L51 42V87H-3ZM83 37L108 24V82H83Z',teal)+
 shape('M-2 86L106 66V116H-2Z')+line('M0 114L104 83 M86 104L110 92',gold,2.7)+
 shape('M7 48Q7 39 14 38L57 31L96 40Q101 41 101 50V82L49 97L7 87Z',cream)+
 shape('M10 51L51 46V69L10 70Z M57 46L98 50V64L57 69Z',blue)+
 line('M31 48V70 M69 48V69M80 49V68 M90 49V66',cream,2)+
 shape('M7 72H53L101 65V82L51 96L7 87Z',red)+line('M8 82L51 89L99 78',cream,1.5)+
 box(21,41,15,5,ink)+ball(15,78,3,cream)+ball(44,79,3,cream)+
 ball(61,90,8,ink)+ball(61,90,4,teal)+ball(92,83,6,ink)+ball(92,83,3,teal)],
 ['二八大杠','我摔下车，他没笑。扶我上去又松了手，这次我骑到了巷口。',
 ()=>sky(76,29)+shape('M0 67L22 47L35 53L49 42L72 52L98 37L110 48V83H0Z',teal)+box(0,86,106,28,red)+
 [23,83].map(x=>ball(x,79,21,ink)+ball(x,79,18,cream)+repeat(6,i=>line(`M${x} 79l${17*Math.cos(i*PI/3)} ${17*Math.sin(i*PI/3)}`,teal,1))).join('')+
 line('M23 79L44 53L70 52L52 81L23 79M41 46L52 81M83 79L66 41L61 40M36 46H48M8 55H36',ink,3.6)+
 ball(52,81,7,ink)+ball(52,81,3,cream)+line('M52 81L55 89H61M62 40H71',ink,2)+
 shape('M76 42L95 39L92 52L79 53Z',red)],
 ['过早','他给我多舀一勺芝麻酱，我教他在磁带盒上画一碗面。两不亏。',
 ()=>box(0,0,106,117,teal)+ball(54,57,48,gold)+shape('M-6 86L112 65V115H-6Z',red)+
 shape('M9 63Q53 49 97 63Q88 110 53 104Q19 104 9 63Z',cream)+
 line('M13 74Q57 92 92 74M15 79Q57 97 90 79',blue,2)+
 shape('M11 64Q55 37 95 64Q56 83 11 64Z','#965332')+
 repeat(8,i=>line(`M${20+i*7} 65q-6 -9 7 -7t8 9`,gold,2))+
 repeat(5,i=>line(`M${42+i*4} 22q6 7 2 15t4 22`,cream,2.7))+
 line('M35 20L99 1M36 24L103 10',ink,3)+
 repeat(5,i=>box(26+i*11,60+i%2*6,5,4,teal))],
 ['冰镇汽水','冰块一化，瓶子就挤到一边。挑最凉的那一瓶，把它夹在胳膊窝里。',
 ()=>box(0,0,106,114,blue)+ball(65,49,40,gold)+
 repeat(6,i=>line(`M-3 ${21+i*17}l109 -27`,cream,1))+
 shape('M30 17H45V32Q45 38 53 48V97Q53 102 47 102H24Q19 102 19 96V48Q30 38 30 30Z',ink)+
 shape('M32 18H41V33Q41 39 49 49V96H24V49Q32 41 32 30Z',gold)+box(23,54,28,27,cream)+
 ball(37,67,11,red)+shape('M28 68L38 60L35 66L46 65L35 74L38 67Z',cream)+
 box(28,11,19,7,red)+line('M33 26V36L27 47V51M28 86V92',cream,2)+
 ball(75,83,20,cream)+ball(75,83,17,red)+repeat(7,i=>line(`M75 83l${17*Math.cos(i*2*PI/7)} ${17*Math.sin(i*2*PI/7)}`,cream,1.4))],
 ['收录机','九张画都是我画的。翻到这一张，空白的地方，留给你签个名。 阿莹',
 ()=>box(0,0,106,114,red)+ball(57,48,40,gold)+
 line('M16 55L5 7M22 43V32H84V43',ink,4)+
 box(6,40,94,58,ink)+box(10,44,86,13,cream)+box(13,47,80,6,blue)+
 repeat(19,i=>box(14+i*4,47,1,i%3?2:4,cream))+box(61,45,2,10,red)+
 box(10,61,43,33,teal)+ball(75,77,17,cream)+ball(75,77,15,ink)+
 repeat(5,i=>line(`M64 ${69+i*4}H86`,teal,1.2))+ball(75,77,4,cream)+
 box(13,66,37,21,cream)+box(16,70,31,11,ink)+ball(22,75,4,gold)+ball(41,75,4,gold)+
 repeat(6,i=>box(13+i*6.8,89,5,3,i===5?red:cream))]
];

function printCard(id,face=true){
 const [name,,draw]=cards[id],col=[red,blue,'#366555'][id%3];
 const picture=face?draw():
 box(0,0,106,114,col)+
 repeat(11,i=>line(`M${-102+i*20} 0L${8+i*20} 114M${210-i*20} 0L${100-i*20} 114`,cream,.35))+
 shape('M53 4L99 55L53 106L7 55Z',cream)+shape('M53 10L94 55L53 100L12 55Z',col)+
 ball(59,37,18,gold)+shape('M13 74L38 54Q41 50 43 55L50 62L71 42L96 75Z',ink)+
 shape('M-3 84L32 75L65 80L109 69V116H-3Z',teal)+
 repeat(4,i=>line(`M${3+i*5} ${86+i*6}h21m4 0h27m6 0h24`,cream,1))+
 shape('M5 26Q30 28 48 49L80 16L74 35L64 44L73 41L61 51L78 49Q87 44 91 48L101 50L90 51Q86 50 82 54Q62 66 45 54L30 59L33 53L23 51L33 49L11 37L26 40L14 33L23 34Z',cream)+
 ball(88,48,1.6,red)+line('M49 53L29 69M54 56L36 73',ink,1.1);
 return `<svg aria-hidden="true" viewBox="0 0 120 164" xmlns="http://www.w3.org/2000/svg">
 <path d="M0 0H120V157L113 164H0Z" fill="#ffe9b5"/>
 <path d="M4 4H116V153L109 160H4Z" fill="none" stroke="${col}" stroke-width="1.2"/>
 <svg x="7" y="7" width="106" height="114" viewBox="0 0 106 114" overflow="hidden">${picture}</svg>
 <path d="M7 124H113M7 146H113" stroke="${col}"/>
 <g text-anchor="middle" fill="${col}" font-weight="900"><text x="60" y="141" font-size="16" letter-spacing="3" font-family="Songti SC,SimSun,serif">${face?name:'江城小景'}</text>
 <text x="60" y="156" font-size="8" letter-spacing="2">汉口 · 1988 · ${num(id+1)}</text></g>
 <path d="M106 164L120 150L120 158L114 164Z" fill="#c8ae7e"/></svg>`;
}


// The scene is mounted lazily. The board and the album use real DOM controls;
// only the decorative slate and the printed designs are inline vectors.
const palm=`<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="currentColor" d="M20 45L12 33Q9 27 14 25Q17 24 21 28L28 37L24 15C23 8 31 7 33 14L36 31V10C36 3 45 4 45 11V31L49 14Q51 7 56 10Q59 11 57 18L53 36L59 24Q63 18 67 22Q69 25 66 31L60 46Q58 57 51 62L51 69L32 70L31 64Q24 59 20 45Z"/>
 <path d="M27 41Q44 35 49 51M34 52Q36 47 41 45M29 56L34 59" fill="none" stroke="#202d2f" stroke-width="2" opacity=".6" stroke-linecap="round"/></svg>`;
const slate=`<svg class="a7-ground" viewBox="0 0 520 420" aria-hidden="true">
 <path d="M-3 8L124 11L158 4L220 9L403 7L525 11M4 413L105 408L455 412L536 401M13 0L9 332L13 420M510 0L504 420" fill="none" stroke="#192e2a" stroke-opacity=".45" stroke-width="2"/>
 <path d="M60 1L55 36L74 76L68 86L79 120L73 132M74 76L35 83L34 100L0 112M519 265L497 253L458 287L449 320L453 331L432 359L447 420M456 286L412 301" fill="none" stroke="#101d19" stroke-opacity=".42" stroke-width="1.4"/>
 <g stroke="#eddcaa" fill="none" opacity=".42">
 <ellipse cx="260" cy="210" rx="190" ry="179" transform="rotate(-11 260 210)" stroke-dasharray="110 5 2 6 60 3 72 8" stroke-width="2.3"/>
 <ellipse cx="259" cy="213" rx="187" ry="178" transform="rotate(-9 260 210)" stroke-width=".8"/>
 <path d="M222 212L297 212M260 184V238M438 320L423 363L468 333L418 335L461 361Z M28 352l36-12m-34 27l36-12m-34 27l36-12 M404 69q28-3 51-29m-4 17l5-18-19 2" stroke-linecap="round" stroke-width="2.2"/>
 </g>
 <g opacity=".29">${repeat(105,i=>box((i*79)%513,(i*i*39)%421,1+i%7,1+i%2,i%2?'#f5d89a':'#122324'))}</g>
 <g transform="translate(464 69) rotate(26)"><path fill="#21251f" opacity=".35" d="M0 64Q-26 14 11 1Q36 31 0 64Z"/><path fill="#d3a352" d="M0 58Q-21 17 10 0Q30 38 0 58Z"/><path stroke="#6d5e31" stroke-width="1.3" fill="none" d="M-4 67L9 4M3 30L-6 22M2 39L15 30"/></g>
 <g transform="translate(26 310) rotate(-27)"><rect y="3" x="3" width="42" height="9" fill="#20231f" opacity=".6"/><rect width="42" height="9" fill="#e5ddc7"/><rect width="42" height="3" fill="#fff8e1"/></g>
 </svg>`;
const levelsMarkup=ALLEY_LEVELS.map((l,i)=>`<button type="button" data-a7="mode${i}" aria-pressed="false">${l.name}</button>`).join('');
function markup(){
 return `<div class="a7-shell">
 <div class="a7-header">
  <div class="a7-mark" aria-hidden="true">汉<br>口</div>
  <div class="a7-name"><small>台北路巷口 · 一九八八</small><h2 id="alley7Heading">拍洋画</h2></div>
  <button type="button" data-a7="album" class="a7-album-btn">画匣 0/9</button>
  <button type="button" data-a7="exit" class="a7-leave">回街上</button>
 </div>
 <section data-a7="play" class="a7-play">
  <div class="a7-bay">
   <div data-a7="board" class="a7-board" tabindex="0" role="application" aria-label="拍洋画。方向键把手移到有黄圈的一边。按住空格，指针进绿格时松手。" aria-describedby="alley7Hint">
    ${slate}
    <div class="a7-pile" aria-hidden="true"><i>${printCard(5)}</i><i>${printCard(2)}</i><i>${printCard(0)}</i></div>
    <div class="a7-piece" data-a7="piece" aria-hidden="true"></div>
    <div class="a7-target" data-a7="target" aria-hidden="true">${palm}</div>
    <div class="a7-hand" data-a7="hand" aria-hidden="true">${palm}</div>
    <div class="a7-mirror" data-a7="mirror" aria-hidden="true"><i data-a7="cloneBand"></i><b data-a7="cloneNeedle"></b></div>
    <div class="a7-puff" data-a7="puff" aria-hidden="true"></div>
    <span class="a7-stamp" data-a7="stamp" hidden></span>
    <span class="a7-issue" aria-hidden="true">阿莹画 · 江城小景</span>
   </div>
  </div>
  <div class="a7-ticket">
   <div class="a7-strip"><span>巷口擂台</span><span data-a7="best"></span></div>
   <div class="a7-modes" aria-label="难度，第一掌前可换">${levelsMarkup}</div>
   <div class="a7-goal"><strong data-a7="goal"></strong><span data-a7="score"></span></div>
   <ol data-a7="track" class="a7-track" aria-label="五掌成绩"></ol>
   <div class="a7-force"><strong data-a7="label">掌力</strong><output data-a7="meterText">0%</output></div>
   <div data-a7="gauge" class="a7-gauge" aria-hidden="true"><i data-a7="band"></i><b data-a7="needle"></b></div>
   <div class="a7-hint" data-a7="hint" id="alley7Hint" role="status" aria-live="polite"></div>
   <button type="button" data-a7="hit" class="a7-hit">按住蓄力 · 松手拍</button>
   <div class="a7-notes"><span class="a7-touch">也可直接按住掌印，拖动调位置</span><span class="a7-keys">方向键移掌 · 按住空格再松开</span><button type="button" data-a7="reset">重开</button></div>
   <div class="a7-save">拍满五掌，翻到的画都收进画匣</div>
  </div>
 </section>
 <section data-a7="end" class="a7-end" hidden>
  <div class="a7-slip">
   <div class="a7-strip"><span>阿莹记 · 五掌一局</span><span data-a7="endBest"></span></div>
   <h3 tabindex="-1" data-a7="endTitle"></h3>
   <div class="a7-sum" data-a7="summary"></div>
   <div class="a7-spread" data-a7="spread"></div>
   <p class="a7-note" data-a7="endText"></p>
   <div class="a7-again"><button type="button" data-a7="switch">换一档</button><button type="button" class="a7-hit" data-a7="again">再来一盘</button></div>
  </div>
 </section>
 <section data-a7="book" class="a7-book" hidden>
  <div class="a7-print"><div data-a7="large"></div><div><h3 data-a7="cardName"></h3><p data-a7="cardLine"></p></div></div>
  <div class="a7-collection">
   <div class="a7-strip"><span>江城小景 · 九张</span><span data-a7="total"></span></div>
   <div data-a7="shelf" class="a7-shelf">${repeat(9,i=>`<button type="button" data-a7="card${i}" aria-pressed="false"></button>`)}</div>
   <p data-a7="note"></p>
  </div>
 </section>
 </div>`;
}


function alleyStore11(){try{return globalThis.localStorage||null;}catch{return null;}}
export function createAlley7({T,scene,onOpen=noOp,onClose=noOp,complete=noOp,sound=noOp,clock=()=>performance.now(),storage=alleyStore11()}={}){
 const corner=T&&scene?makeCorner(T,scene):null;
 let record=cleanAlleyRecord(null),volatile=false;
 try{record=cleanAlleyRecord(JSON.parse(storage?.getItem(ALLEY_KEY)||'null'));}catch{}
 let panel=null,focus=null,active=false,album=false,completed=false,armed=false,frame=0;
 let match,turn,aim=null,charge=null,land=null,award=null,selected=record.owned.at(-1)??0;
 const el={};
 const canPlay=()=>active&&!album&&!completed&&!land;
 const tap=(...args)=>{if(!document.hidden)sound(...args);};
 const hint=text=>{if(el.hint.textContent!==text)el.hint.textContent=text;};
 const position=(e,p)=>{e.style.left=precise(p.x/W);e.style.top=precise(p.y/H);};
 function updateScore(){
  const cfg=ALLEY_LEVELS[match.level-1];
  el.goal.textContent=`已翻 ${match.flips} 张 · ${cfg.need} 张赢`;
  el.score.textContent=`${match.score} 分`;
  el.best.textContent=`纪录 ${record.best[match.level-1]} 分`;
  el.track.innerHTML=repeat(5,i=>{
   const r=match.results[i],what=r?(r.hit?'hit':'miss'):i===match.results.length?'next':'wait';
   return `<li class="a7-${what}" aria-label="第${i+1}掌${r?r.hit?'翻面':'没翻':'待拍'}">${r?r.hit?'翻':'失':i+1}</li>`;
  });
 }
 function buttons(){
  const lock=!!(charge||land);
  for(let i=0;i<3;i++){
   const b=el['mode'+i];
   b.disabled=lock||match.results.length>0;
   b.setAttribute('aria-pressed',String(i===match.level-1));
  }
  el.hit.disabled=!!land;
  el.hit.textContent=land?'看落地…':charge?'进绿格 · 松手！':aim?'按住蓄力 · 松手拍':match.level===1?'帮我瞄准 · 按住蓄力':'请先选落点';
  el.album.disabled=lock;
  el.album.textContent=album?(completed?'回成绩单':'接着拍'):`画匣 ${record.owned.length}/9`;
  el.reset.disabled=lock||match.results.length===0;
  el.reset.textContent=armed?'确定重开？':'重开';
 }
 function power(value){
  const s=percentage(value),ok=aim&&alleyWindow(turn,aim);
  const green=ok?.ready&&value>=ok.lo&&value<=ok.hi;
  el.needle.style.left=el.cloneNeedle.style.left=precise(value);
  el.meterText.textContent=s+(green?' · 松！':'');
  el.board.dataset.power=el.gauge.dataset.power=green?'yes':'no';
 }
 const sides=['左','上','右','下'];
 function align(p){
  aim=p;
  const w=alleyWindow(turn,p||turn.aim);
  el.hand.hidden=!aim;
  if(p)position(el.hand,p);
  el.board.dataset.aligned=el.gauge.dataset.aligned=!p?'none':w.ready?'yes':'no';
  el.band.style.left=el.cloneBand.style.left=precise(w.lo);
  el.band.style.width=el.cloneBand.style.width=precise(w.hi-w.lo);
  el.mirror.dataset.at=p&&p.y<H*.45?'bottom':'top';
  if(!p)hint(`先按住画片${sides[turn.side]}边的黄掌印。`);
  else if(!w.ready)hint(`偏了！挪到画片${sides[turn.side]}边的黄圈里。`);
  else if(charge)hint('手掌拢空，指针进绿格就松手！');
  else hint('按住黄掌印，指针进绿格时松手。');
 }
 function nextCard(){
  turn=match.turns[match.results.length];
  charge=land=null;armed=false;
  const {angle,side,aim:target,id,config}=turn;
  el.board.dataset.action='aim';el.board.dataset.result='';
  el.piece.style.setProperty('--tilt',angle+'deg');
  el.piece.style.setProperty('--axis',['0,1,0','-1,0,0','0,-1,0','1,0,0'][side]);
  el.piece.style.setProperty('--push-x',-turn.n.x*19+'%');
  el.piece.style.setProperty('--push-y',-turn.n.y*13+'%');
  el.piece.innerHTML=`<div class="a7-turn"><div>${printCard(id,false)}</div><div>${printCard(id)}</div></div>`;
  el.stamp.hidden=true;
  el.target.style.width=precise(config.radius*2/W);
  position(el.target,target);
  el.label.textContent=['薄纸','硬纸','厚壳'][turn.weight]+' · '+(turn.wind>0?'逆风':turn.wind<0?'顺风':'无风')+' / 掌力';
  align(match.results.length===0?{...target}:null);power(0);
  updateScore();buttons();el.board.focus({preventScroll:true});
 }
 function start(level){
  if(frame)cancelAnimationFrame(frame);frame=0;
  completed=album=false;award=null;
  match=makeAlleyMatch(record,level);
  el.end.hidden=el.book.hidden=true;el.play.hidden=false;
  nextCard();
 }
 function end(){
  land=null;completed=true;el.play.hidden=true;el.end.hidden=false;
  const {flips,won,score,level,results}=match;
  el.endBest.textContent=`${ALLEY_LEVELS[level-1].name}纪录 ${record.best[level-1]} 分`;
  el.endTitle.textContent=flips===5?'满堂红！':won?'这一盘你赢了！':'差点火候';
  el.summary.textContent=`五掌翻了 ${flips} 张 · ${score} 分 · 新收 ${award.newCards.length} 张`;
  el.spread.innerHTML=results.map((r,i)=>`<div style="--skew:${[-7,4,-2,6,-3][i]}deg" aria-label="${r.hit?cards[r.id][0]:'未翻面'}">${printCard(r.id,r.hit)}</div>`).join('');
  el.endText.textContent=volatile?'本机暂时没法存画，关掉网页前还能接着玩。':
    award.newCards.length&&record.owned.length===9?'阿莹：「九张全齐了！开画匣，看看我给你留的字。」':
    flips===5?'阿莹：「你这双手，拿来修收录机可惜了！」':
    won?'阿莹：「有两哈子！画片拿好，莫叫风刮跑了。」':
    flips>0?'阿莹：「莫慌，翻到的先收好。朝翘起来的边上拍！」':
    '阿莹：「莫压画片，拍旁边的地！指针到绿格就松。」';
  el.switch.textContent=level===3?'回试手':'挑战'+ALLEY_LEVELS[level].name;
  buttons();el.again.focus({preventScroll:true});
 }
 function showCard(i){
  selected=i;
  const has=record.owned.includes(i);
  el.large.innerHTML=printCard(i,has);
  el.cardName.textContent=num(i+1)+' · '+(has?cards[i][0]:'还缺这张');
  el.cardLine.textContent=has?cards[i][1]:'画都藏在纸背后。翻过来，拍满一盘，就归你。';
  for(let j=0;j<9;j++)el['card'+j].setAttribute('aria-pressed',String(j===i));
 }
 function toggleAlbum(){
  if(land||charge)return;
  album=!album;armed=false;buttons();
  el.play.hidden=completed||album;el.end.hidden=!completed||album;el.book.hidden=!album;
  if(!album){(completed?el.again:el.board).focus({preventScroll:true});return;}
  for(let j=0;j<9;j++){
   const b=el['card'+j],has=record.owned.includes(j);
   b.innerHTML=printCard(j,has);b.dataset.owned=String(has);
   b.setAttribute('aria-label','第'+(j+1)+'张，'+(has?cards[j][0]:'未收集'));
  }
  el.total.textContent=`${record.played} 盘 · 赢 ${record.wins} 盘`;
  el.note.textContent=record.owned.length===9?'小满，你录九种响声，我画九张画。最后一声算我的。啪！  阿莹':
    '阿莹拿硬纸边角料画了九张。凑齐了，纸袋底下还有张字条。';
  showCard(selected);el['card'+selected].focus({preventScroll:true});
 }
 function tick(){
  frame=0;if(!active)return;
  const t=clock();
  if(charge)power(alleyPower(turn,t-charge.at));
  if(land){
   if(!land.chime&&t>=land.at+330){
    land.chime=true;
    if(land.result.hit)tap(land.result.perfect?898:668,.16,.032,land.result.perfect?1200:992,'triangle');
    else tap(196,.16,.018,135,'triangle');
   }
   if(t>=land.at+land.duration){
    if(match.done)end();else nextCard();
   }
  }
  if(charge||land)frame=requestAnimationFrame(tick);
 }
 function cancel(){
  if(!charge)return;
  charge=null;if(frame)cancelAnimationFrame(frame);frame=0;
  el.board.dataset.action='aim';align(aim);power(0);buttons();
 }
 function begin(key,p){
  if(!canPlay()||charge)return;
  armed=false;
  if(!p&&!aim&&match.level===1)p={...turn.aim};
  if(!p&&!aim){
   hint(`先点画片${sides[turn.side]}边的黄圈，或按方向键。`);
   return;
  }
  charge={key,at:clock()};
  el.board.dataset.action='charging';
  align(p||aim);buttons();tick();
 }
 function release(key,p){
  if(!charge||key!==charge.key||!canPlay())return;
  if(p)align(p);
  const t=clock(),ms=t-charge.at;
  if(ms<130){
   cancel();
   if(alleyWindow(turn,aim).ready)hint('位置对了！按久一点，进绿格再松。');
   return;
  }
  const n=alleyPower(turn,ms);power(n);
  const result=playAlleySlap(match,aim,n);
  if(!result){cancel();return;}
  charge=null;
  land={result,at:t,duration:match.done?1580:result.hit?1300:1510,chime:false};
  el.board.dataset.action='slap';el.board.dataset.result=result.reason;
  position(el.puff,aim);
  const reason={pressed:'压住了，拍旁边的地。',miss:'拍偏了，瞄准黄掌印。',weak:'轻了，指针进绿格再松。',hard:'劲大了，画片又翻回去了！'};
  const stamp={pressed:'压住了',miss:'偏了',weak:'轻了',hard:'翻回去了',hit:'翻！',perfect:'漂亮！'};
  el.stamp.textContent=stamp[result.reason]+(result.hit?' +'+result.points:'');
  el.stamp.hidden=false;
  hint(result.hit?`《${cards[result.id][0]}》翻过来了！${match.streak>1?match.streak+' 连翻':''}`:'阿莹：'+reason[result.reason]);
  updateScore();buttons();
  tap(244,.11,.042,67,'triangle');tap(1170,.058,.019,200,'sawtooth');
  if(match.done){
   award=settleAlleyMatch(record,match);
   record=award.record;
   if(award.newCards.length)selected=award.newCards.at(-1);
   try{storage.setItem(ALLEY_KEY,JSON.stringify(record));volatile=false;}catch{volatile=true;}
   complete(award.report);
  }
 }
 function point(e){
  const b=el.board.getBoundingClientRect();
  if(!b.width||!b.height)return null;
  const x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;
  return Number.isFinite(x)&&Number.isFinite(y)?{x:clamp(x,0,W),y:clamp(y,0,H)}:null;
 }
 function bindPad(pad,board){
  pad.addEventListener('pointerdown',e=>{
   if(e.isPrimary===false||e.button>0||!canPlay()||charge)return;
   const pos=board?point(e):null;
   if(board&&!pos)return;
   e.preventDefault();el.board.focus({preventScroll:true});
   begin(e.pointerId,pos);
   if(charge)pad.setPointerCapture?.(e.pointerId);
  });
  if(board)pad.addEventListener('pointermove',e=>{
   if(charge?.key!==e.pointerId)return;
   const p=point(e);if(p)align(p);e.preventDefault();
  });
  pad.addEventListener('pointerup',e=>release(e.pointerId,board?point(e):null));
  for(const event of ['pointercancel','lostpointercapture'])pad.addEventListener(event,e=>{if(charge?.key===e.pointerId)cancel();});
  pad.addEventListener('contextmenu',e=>e.preventDefault());
 }
 function keydown(e){
  if(!active||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.code==='Escape'){
   e.preventDefault();if(e.repeat)return;
   if(charge)cancel();else if(album)toggleAlbum();else close();
   return;
  }
  if(!canPlay())return;
  if(e.code==='Space'||e.code==='Enter'){
   if(e.target!==el.board&&e.target!==el.hit&&e.target?.tagName==='BUTTON')return;
   e.preventDefault();if(!e.repeat)begin(e.code);return;
  }
  if(e.code==='Tab'&&charge)cancel();
  if(charge&&typeof charge.key==='number')return;
  const side={ArrowLeft:0,ArrowUp:1,ArrowRight:2,ArrowDown:3,KeyA:0,KeyW:1,KeyD:2,KeyS:3}[e.code];
  if(side!==undefined){
   e.preventDefault();
   const r=turn.angle*PI/180+side*PI/2;
   align(side===turn.side?{...turn.aim}:{x:center.x-128*Math.cos(r),y:center.y-128*Math.sin(r)});
   el.board.focus({preventScroll:true});
  }
 }
 function mount(){
  panel=document.createElement('dialog');panel.id='alley7';
  panel.setAttribute('aria-labelledby','alley7Heading');
  const html=markup();panel.innerHTML=html;
  for(const [,name] of html.matchAll(/data-a7="(\w+)"/g))el[name]=panel.querySelector('[data-a7="'+name+'"]');
  bindPad(el.board,true);bindPad(el.hit,false);
  panel.addEventListener('keydown',keydown);
  panel.addEventListener('keyup',e=>{if(charge?.key===e.code){e.preventDefault();release(e.code);}});
  panel.addEventListener('cancel',e=>{e.preventDefault();if(charge)cancel();else if(album)toggleAlbum();else close();});
  panel.addEventListener('close',()=>{if(!panel.open)finishClose();});
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
  el.exit.onclick=close;el.album.onclick=toggleAlbum;
  el.reset.onclick=()=>{
   if(!canPlay()||charge||!match.results.length)return;
   if(armed)start(match.level);else{armed=true;buttons();hint('重开不收画，再点一次确认。');}
  };
  el.again.onclick=()=>start(match.level);
  el.switch.onclick=()=>start(match.level%3+1);
  for(let i=0;i<3;i++)el['mode'+i].onclick=()=>{if(canPlay()&&!charge&&!match.results.length)start(i+1);};
  for(let i=0;i<9;i++)el['card'+i].onclick=()=>showCard(i);
  document.body.append(panel);
 }
 function finishClose(){
  if(!active)return;
  active=false;charge=land=null;
  if(frame)cancelAnimationFrame(frame);frame=0;
  onClose();
  if(focus&&!focus.disabled&&!focus.hidden&&focus.isConnected!==false)focus.focus?.({preventScroll:true});
  focus=null;
 }
 function close(){
  if(!active)return;
  if(panel.open)panel.close();finishClose();
 }
 return {
  open(trigger){
   if(active)return;
   if(!panel)mount();
   focus=trigger||document.activeElement;panel.showModal();active=true;onOpen();start(record.level);
  },
  isOpen:()=>active,close,
  update(t,snow,S){corner?.(t,snow,S);},
  get dialog(){return panel;},
  get match(){return match;}
 };
}


// An alley resident actually sorting paper pictures by the pavement.
// The common street sign is placed separately by streetguide8, at x+.76, z+.68.
function makeCorner(T,scene){
 const root=new T.Group();root.name='台北路巷口 · 阿莹的画匣';root.position.set(alleySpot.x,0,alleySpot.z);scene.add(root);
 const chalk=new T.Mesh(new T.RingGeometry(.505,.52,42),new T.MeshBasicMaterial({color:0xffebbd,transparent:true,opacity:.67,depthWrite:false}));
 chalk.position.set(-.1,.043,.8);chalk.rotation.x=-PI/2;root.add(chalk);
 const m=new T.MeshLambertMaterial({color:0xffffff});
 const colors=[0xb0422e,0x3c707b,0xcd8832,0x578969,0xad503b];
 const pic=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,15),pose=new T.Object3D();
 for(let i=0;i<5;i++){
  const a=i*2*PI/5,x=-.11+.28*Math.sin(a),z=.81+.28*Math.cos(a);
  for(let j=0;j<3;j++){
   pose.position.set(x,.035+.003*j,z);pose.rotation.y=.47*i;
   pose.scale.set([.144,.125,.077][j],.004,[.201,.16,.034][j]);pose.updateMatrix();
   pic.setMatrixAt(3*i+j,pose.matrix);
   pic.setColorAt(3*i+j,new T.Color([0xffe8b7,colors[i],0xffdd82][j]));
  }
 }
 root.add(pic);
 const {body,limbs,head}=buildHuman(T,{shirt:0xbb6243,pants:0x36485a,skin:0xba805d,variant:5,articulate:true});
 body.position.set(-.78,.003,1.35);body.rotation.y=-.68;body.scale.setScalar(.83);root.add(body);
 const coat=attachWinterCoat(T,body,limbs,1);
 for(const {A,E,side} of limbs){
  A.rotation.x=.24;A.rotation.z=.12*side;E.rotation.x=1.11;
  const card=new T.Mesh(new T.BoxGeometry(.128,.18,.008),new T.MeshLambertMaterial({color:side>0?0xefae52:0xe9dbaf}));
  card.position.set(0,-.385,-.015);card.rotation.set(-.86,side*.22,.14);E.add(card);
 }
 const left=limbs[0];
 return (t=0,snow=0,S)=>{
  const dx=S?S.x-alleySpot.x:0,dz=S?S.z-alleySpot.z:0,d=Math.hypot(dx,dz);
  root.visible=d<44;if(!root.visible)return;
  const chatting=d<4.5;
  pic.visible=chalk.visible=d<18;
  chalk.material.opacity=.51+.16*Math.sin(2*t);
  if(head){head.rotation.x=(chatting?-.09:-.36)+.04*Math.cos(2.3*t);head.rotation.y=chatting?clamp(Math.atan2(-dx-.78,1.35-dz)+.68,-.8,.8):.02;}
  left.A.rotation.x=chatting?.59+.07*Math.sin(t*4):.23;
  left.E.rotation.x=(chatting?1.68:1.08)+.085*Math.sin(t*3.3);
  coat(snow>.4);
 };
}
