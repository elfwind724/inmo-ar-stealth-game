// Fictional office event spaces. Metres; +Z faces the starting side.
// A single declarative footprint feeds the visual shell and the simulation.
const s = 'scout', t = 'sentry', g = 'guard', b = 'boss';
const hall = (name, brief, halfWidth, halfDepth, startX, exitX, blocks, bots) => ({
  name, brief, bounds: [-halfWidth, halfWidth, -halfDepth, halfDepth],
  spawn: [startX, halfDepth-2.5], exit: [exitX, 2.5-halfDepth], blocks, bots
});
export const LEVELS = [
  hall('访客前厅', '迎宾台之间留着宽阔中庭，直通团建签到区。', 12, 14, 0, 0, [
    [-5.3, 5, 4.3, 2, 2.1], [5.3, 5, 4.3, 2, 2.1],
    [-8.3, -1, 2, 4.4, 3.4], [8.3, -1, 2, 4.4, 3.4],
    [-3.4, -6, 3, 2.5, 2.3], [3.4, -6, 3, 2.5, 2.3]
  ], [[0,2,s],[-8.8,2,s],[5,-1,s],[-6,-9,t],[1,-8,s]]),
  hall('联合办公区', '工位之间的小径连着两侧过道，茶歇区在另一头。', 14, 15, -4, 5, [
    [-9, 7, 2.4, 4, 4.3], [1, 7, 3, 5, 2.25], [8, 5, 5.5, 2, 2.1],
    [-5.5, 0, 4, 2, 2.6], [3, -2, 2.3, 4, 4.3], [10, -4, 2.5, 4, 3],
    [-10, -7, 3, 2, 2.1], [-1.5, -8, 5, 2.5, 2.1]
  ], [[-4,4,s],[6,1,s],[-11,0,t],[-3,-4,s],[7,-7,s],[-6,-11,t]]),
  hall('产品培训室', '两排活动隔断围出课堂，中间和两侧都留着通道。', 17, 13, 0, -6, [
    [-11,6,5,2.3,2.3], [-5,3,2.6,5,3.6], [5,3,2.6,5,3.6], [11,6,5,2.3,2.3],
    [0,-3.5,5,2.5,2.3], [-11,-4,2.5,6,2], [11,-4,2.5,6,2],
    [-5,-6.8,2.6,2.6,3.8], [5,-6.8,2.6,2.6,3.8]
  ], [[0,1,s],[9,2,s],[-9,2,s],[-14,-3,t],[14,-3,t],[0,-8,g]]),
  hall('设计工作室', '错落的样品墙把展区串成一个个小空间。', 15, 16, 4, -4, [
    [-8,10,6,2,2.2], [-1,7,2.4,5,3.2], [9,8,3,4,2.2],
    [-10,2,3,5,3.8], [-3,-1,5,2,2], [5,0,4,3,2.3],
    [11,-4,2,5,3.8], [-9,-8,3,4,2.2], [0,-8,3,5,3.2], [7,-10,4,2,2]
  ], [[4,5,s],[-5,4,s],[10,2,t],[-7,-3,g],[5,-5,s],[-5,-11,t],[11,-10,s]]),
  hall('数字体验厅', '绕过中央体验岛，两边的展示廊在后场汇合。', 16, 17, 0, 0, [
    [-10,10,5,2.4,2.1],[10,10,5,2.4,2.1],
    [-4,6,2.5,6,3.9],[4,6,2.5,6,3.9],
    [-12,1,2,6,2.3],[12,1,2,6,2.3],[0,-1,4,3,2.3],
    [-7,-6,3,4,3.9],[7,-6,3,4,3.9],[-3,-11,3,2,2.2],[3,-11,3,2,2.2]
  ], [[0,5,g],[-8,5,s],[8,5,s],[-8,-1,t],[8,-1,t],[0,-7,s],[-11,-11,g],[11,-11,s]]),
  hall('园区餐厅', '取餐台和茶水台错开，前后两片用餐区由此相连。', 15, 18, -5, 5, [
    [-10,9,3,4,2.1], [2,11,5,2,2.3], [10,7,2.5,6,3.7],
    [-5,3,4,3,3.1], [3,4,3,3,2.1], [-11,-2,2,5,3.7],
    [-1,-4,3,6,2.2], [7,-4,5,2.2,2.5],
    [-7,-10,5,2,2.2], [3,-10,3,2.5,3.5], [10,-12,3,2.2,2.5]
  ], [[-5,7,s],[6,8,s],[-10,4,t],[-5,-2,g],[5,-1,s],[11,-6,t],[-4,-13,g],[6,-13,s]]),
  hall('图书休息区', '长书架分隔阅读区，环形走廊从窗边绕回。', 19, 14, 0, -9, [
    [-13,8,5,2.4,2.1], [13,8,5,2.4,2.1],
    [-5,5,4,4,3.7], [5,5,4,4,3.7], [-13,0,2,5,2.3], [13,0,2,5,2.3],
    [0,-2,7,2.4,2.1], [-8,-4,3,4,3.4], [8,-4,3,4,3.4],
    [-14,-8,3.5,2.2,2.1], [14,-8,3.5,2.2,2.1], [0,-9,4,2.4,2.1]
  ], [[0,3,g],[-9,4,s],[9,4,s],[-16,0,t],[16,0,t],[-5,-4,s],[5,-4,s],[-10,-9,g],[10,-9,g]]),
  hall('临窗会议区', '两排会议室错位布置，沿窗长廊串起讨论区。', 16, 19, 5, -5, [
    [-11,12,4,2,2.2], [-3,11,3,4,3.8], [10,11,3,4,2.1],
    [-10,4,3,5,2.1], [2,5,3,3,2.25], [11,1,4,2,3.9],
    [-4,-1,4,3,3], [4,-4,3,4,2], [-12,-6,3,4,3.9],
    [-5,-10,3,4,2.2], [2,-12,3,4,3.8], [10,-11,4,2,2.2]
  ], [[5,9,s],[-7,8,s],[9,5,t],[0,0,g],[-9,-2,s],[11,-5,t],[-8,-9,g],[7,-9,g],[-2,-14,s]]),
  hall('发布会展廊', '中央展台和外圈展柜之间，连着几条短展廊。', 18, 18, 0, 0, [
    [-11,11,5,3,2.2], [11,11,5,3,2.2], [-4,8,2.5,5,3.8], [4,8,2.5,5,3.8],
    [-12,2,3,5,3.8], [12,2,3,5,3.8], [-4,0,4,2.4,2], [4,0,4,2.4,2],
    [0,-5,3.4,3.4,3.5], [-9,-7,3,4,2.1], [9,-7,3,4,2.1],
    [-5,-12,5,2,2.35], [5,-12,5,2,2.35]
  ], [[0,6,g],[-8,6,s],[8,6,s],[-15,0,t],[15,0,t],[-5,-5,g],[5,-5,g],[-13,-12,s],[13,-12,s],[0,-11,t]]),
  hall('屋顶多功能厅', '展柜退到四周，中间留给团建决赛和颁奖。', 19, 20, 0, 0, [
    [-11,13,4,2,2.25],[11,13,4,2,2.25],[-5,8,3,4,3.4],[5,8,3,4,3.4],
    [-14,4,3,5,2.25],[14,4,3,5,2.25],[-8,-2,3.2,3.2,2.3],[8,-2,3.2,3.2,2.3],
    [-14,-9,3,5,3.6],[14,-9,3,5,3.6],[-6,-12,4,2,2.4],[6,-12,4,2,2.4]
  ], [[0,-5,b],[-10,8,s],[10,8,s],[-4,1,g],[4,1,g],[-12,-4,t],[12,-4,t],[-9,-14,s],[9,-14,s]])
];


// Local, invented floor themes. No surveyed plans or company assets.
const PALETTE = [
  ['#346d64','#b8895d','#ded6c4','LOBBY','welcome','glass','desk'],
  ['#306481','#b09676','#89949b','WORKSPACE','desk','pin','coffee'],
  ['#215c64','#b59b77','#a3a6a4','TRAINING','whiteboard','glass','desk'],
  ['#a14e3d','#bc9065','#bfc0ba','STUDIO','pin','books','whiteboard'],
  ['#356076','#aa977c','#cdceca','SHOWROOM','optics','glass','welcome'],
  ['#955d39','#bd8551','#d6c7b1','DINING','coffee','coffee','menu'],
  ['#527059','#966c49','#999788','LIBRARY','books','books','pin'],
  ['#294f5f','#ae875d','#88959b','MEETINGS','glass','whiteboard','glass'],
  ['#645078','#ac947d','#c9c9c6','GALLERY','optics','welcome','optics'],
  ['#225345','#a27a50','#c4b9a2','EVENT HALL','welcome','optics','glass']
];
const zh='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Noto Sans CJK JP",sans-serif';
function rng(seed) {
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
}
function grade(q,x,y,u,v,...colors){
  const grad=q.createLinearGradient(x,y,u,v);
  colors.forEach((c,k)=>grad.addColorStop(k/(colors.length-1),c));return grad;
}

// Printed office-event dressing, not part of the movement or visibility model.
const TEAM_BLUE='#1268c0', TEAM_ORANGE='#fc8b20';
const STATIONS=[
  ['团建签到处','领取号码贴，记录今日队名','CHECK-IN'],
  ['队色贴纸站','把今天的队色贴在工牌上','TEAM BADGES'],
  ['护目面罩','大家戴上面罩，拍张合照','MASK UP'],
  ['队旗创作区','蓝与橙，今天谁的队旗最出彩？','FLAGS'],
  ['趣味合影台','给队友留一张彩色纪念照','PHOTO BOOTH'],
  ['中场茶歇','盖碗茶和冰粉，给大家都留了一份','TEA BREAK'],
  ['成绩登记处','记下本轮成绩，别忘了给队友鼓掌','SCORE DESK'],
  ['搭档纪念卡','签上搭档的名字，留作纪念','PARTNER CARDS'],
  ['决赛纪念章','把九层的足迹印在参赛证上','STAMP DESK'],
  ['老板挑战赛','队长登场 · 赛后集体颁奖','GRAND FINAL']
];
function splash(q,x,y,r,c,rand) {
  q.save();q.translate(x,y);q.rotate(rand()*Math.PI*2);q.scale(r,r);
  q.fillStyle=c;q.beginPath();q.ellipse(0,0,.79,.92,.35,0,Math.PI*2);q.fill();
  for(let j=0;j<13;j++) {
    q.rotate(.44+rand()*.1);
    const d=rand()*.54;
    q.beginPath();q.ellipse(.63+d*.5,0,.36+d,.09+rand()*.1,0,0,Math.PI*2);q.fill();
    q.beginPath();q.arc(1.26+rand()*.66,rand()*.3,.026+rand()*.094,0,Math.PI*2);q.fill();
  }q.restore();
}
function eventPrint(q,w,h,i,no) {
  const [title,sub,call]=STATIONS[i],rand=rng(209+i),ink='#112d43',ivory='#fffaf0';
  q.scale(w/1024,h/320);
  const rect=(x,y,a,b,col)=>{q.fillStyle=col;q.fillRect(x,y,a,b);};
  const word=(value,x,y,size,col,maxW)=>{
    q.fillStyle=col;q.font='800 '+size+'px '+zh;q.fillText(value,x,y,maxW);
  };
  rect(0,0,1024,320,ivory);rect(0,0,11,320,TEAM_BLUE);
  rect(11,0,9,320,TEAM_ORANGE);
  q.beginPath();q.moveTo(710,0);q.lineTo(1024,0);q.lineTo(1024,320);q.lineTo(610,320);
  q.fillStyle=ink;q.fill();
  splash(q,905,89,113,TEAM_BLUE,rand);splash(q,801,248,76,TEAM_ORANGE,rand);
  rect(57,37,205,54,ink);word('眼镜争夺战',70,76,32,ivory,178);
  word(no+'F   /   '+call,282,76,29,TEAM_BLUE,355);
  word(title,50,190,88,ink,535);word(sub,55,262,34,'#315370',535);
  // Large, recognizable event stamp: a visor, a score sheet, a pennant or
  // the final cup. Printed illustrations avoid potentially misleading pickups.
  q.save();q.translate(835,160);q.rotate(-.11);
  if(i===9){
    q.lineWidth=15;q.strokeStyle=ivory;
    for(const a of [-1,1]){q.beginPath();q.arc(a*62,-31,43,0,Math.PI*2);q.stroke();}
    q.fillStyle=ivory;q.beginPath();q.moveTo(-73,-85);q.lineTo(73,-85);
    q.bezierCurveTo(73,86,-73,86,-73,-85);q.fill();
    rect(-11,25,22,47,ivory);rect(-63,68,126,20,ivory);
    word('10',-39,-12,59,ink,78);
  }else if(i===2){
    rect(-122,-27,244,49,ivory);q.lineWidth=13;q.strokeStyle=ivory;
    q.beginPath();q.moveTo(-97,-45);q.quadraticCurveTo(0,-68,97,-45);
    q.lineTo(87,26);q.quadraticCurveTo(45,68,0,14);
    q.quadraticCurveTo(-45,68,-87,26);q.closePath();q.fillStyle=ink;q.fill();q.stroke();
    q.beginPath();q.moveTo(-68,-21);q.lineTo(-38,-27);q.moveTo(-22,-29);q.lineTo(13,-29);q.stroke();
  }else if(i===1){
    for(const [x,y,r] of [[-42,-26,62],[41,34,66]]){
      q.strokeStyle=ink;q.lineWidth=8;q.beginPath();q.arc(x,y,r,0,Math.PI*2);
      q.fillStyle=ivory;q.fill();q.stroke();
      splash(q,x,y,r*.48,x<0?TEAM_BLUE:TEAM_ORANGE,rand);
    }
  }else if(i===4){
    rect(-100,-52,200,121,ivory);rect(-71,-76,53,27,ivory);
    rect(54,-41,28,15,ink);q.fillStyle=ink;q.beginPath();q.arc(0,6,49,0,Math.PI*2);q.fill();
    q.strokeStyle=ivory;q.lineWidth=6;q.beginPath();q.arc(0,6,31,0,Math.PI*2);q.stroke();
    q.fillStyle=ivory;q.beginPath();q.arc(-9,-4,8,0,Math.PI*2);q.fill();
  }else if(i===7){
    for(const side of [-1,1]){
      q.save();q.translate(side*48,side*12);q.rotate(side*.22);
      rect(-54,-69,108,138,ink);rect(-49,-64,98,128,ivory);
      rect(-22,-67,44,16,ink);word(side<0?'A':'B',-21,9,53,side<0?TEAM_BLUE:'#b15900',46);
      rect(-29,28,58,6,ink);rect(-29,40,58,6,ink);q.restore();
    }
  }else if(i===8){
    q.fillStyle=ivory;q.beginPath();q.arc(0,-60,43,0,Math.PI*2);q.fill();
    rect(-20,-44,40,61,ivory);rect(-83,6,166,39,ivory);
    rect(-94,62,188,18,ivory);rect(-53,96,106,5,ivory);
  }else if(i===3){
    rect(-67,-83,13,181,ivory);q.fillStyle=ivory;q.beginPath();
    q.moveTo(-46,-81);q.lineTo(100,-19);q.lineTo(-46,35);q.fill();
    splash(q,-8,-28,18,TEAM_BLUE,rand);
  }else if(i===5){
    q.lineWidth=15;q.strokeStyle=ivory;q.beginPath();q.arc(65,-5,36,0,Math.PI*2);q.stroke();
    rect(-77,-53,145,110,ivory);rect(-95,68,190,10,ivory);splash(q,-8,0,27,TEAM_ORANGE,rand);
  }else{
    rect(-76,-86,152,184,ivory);rect(-38,-99,76,28,ink);
    word(i===6?'SCORE':'ID',-57,-21,i===6?29:43,ink,114);
    for(let j=0;j<3;j++) {rect(-56,4+j*27,17,17,j%2?TEAM_ORANGE:TEAM_BLUE);rect(-26,9+j*27,79,7,ink);}
  }q.restore();
  for(const x of [31,1001])for(const y of [16,304]){
    q.fillStyle='#84919a';q.beginPath();q.arc(x,y,7,0,Math.PI*2);q.fill();
    q.fillStyle='#25323a';q.beginPath();q.arc(x,y,4,0,Math.PI*2);q.fill();
  }
}
function clothPrint(q,w,h,i) {
  const rand=rng(808+i);
  q.fillStyle='#e7eced';q.fillRect(0,0,w,h);
  // Folded wipe-clean sleeves with contrasting tape and stitched hems.
  for(let x=0;x<w;x+=60){
    const fold=grade(q,x,0,x+60,0,'#34444b16','#ffffff2e','#ffffff05');
    q.fillStyle=fold;q.fillRect(x,0,60,h);
  }
  for(const a of [0,1]) {
    const c=a?TEAM_ORANGE:TEAM_BLUE;
    q.fillStyle=c;q.fillRect(a*w*.5,0,w*.5,14);
    splash(q,w*(a ? .9 : .1),h*.55,36+rand()*17,c,rand);
  }
  q.fillStyle='#182e40';q.textAlign='center';q.font='800 41px '+zh;
  q.fillText('彩弹团建赛',w*.5,h*.60,w*.53);
  q.font='700 15px sans-serif';q.fillText('PAINT TAG   /   F'+String(i+1).padStart(2,'0'),w*.5,h*.82,w*.52);
  q.fillStyle='#40536466';for(let x=0;x<w;x+=9)q.fillRect(x,h-8,5,2);
}


function welcomeWayfinding(q) {
  // A and B are simply exhibition-wayfinding stripes; neither changes collision.
  // Both rejoin the opposite lobby. The warm blue waiting rug is visibly
  // separated from the playing floor by a wood threshold, not an invisible wall.
  const path=(width,col)=>{
    q.strokeStyle=col;q.lineWidth=width;q.lineJoin='round';q.lineCap='round';
    q.beginPath();q.moveTo(-1.12,8.40);q.lineTo(-9.36,8.40);
    q.quadraticCurveTo(-10.5,8.40,-10.5,7.26);q.lineTo(-10.5,-10.36);
    q.quadraticCurveTo(-10.5,-11.5,-9.36,-11.5);q.lineTo(-.64,-11.5);q.stroke();
  };
  q.save();
  path(1.34,'#7d684d');path(1.26,'#d9be87');path(1.11,'#ab743c');
  for(let z=-9.4;z<=6.2;z+=3.75){
    q.strokeStyle='#ffe5b4';q.lineWidth=.086;
    q.beginPath();q.moveTo(-10.74,z+.17);q.lineTo(-10.5,z-.12);q.lineTo(-10.26,z+.17);q.stroke();
  }
  q.fillStyle='#687e8663';q.fillRect(-10.8,7.10,21.6,6.9);
  q.fillStyle='#f6edce';q.fillRect(-9.5,6.87,19,.106);
  for(let z=5.55;z>-10;z-=4.1) {
    q.strokeStyle='#d7e7dd';q.lineWidth=.082;
    q.beginPath();q.moveTo(-.4,z+.18);q.lineTo(0,z-.11);q.lineTo(.4,z+.18);q.stroke();
  }
  const badge=(x,z,text,ink,rot=0)=>{
    q.save();q.translate(x,z);q.rotate(rot);q.scale(.01,.014);
    q.fillStyle=ink;q.fillRect(-124,-28,248,56);
    q.fillStyle='#fff8e5';q.textAlign='center';q.textBaseline='middle';
    q.font='800 35px '+zh;q.fillText(text,0,0,214);q.restore();
  };
  badge(0,6.36,'A  中庭','#234e4c');
  badge(-4.84,8.40,'B  窗廊','#684826');
  badge(-10.5,-.11,'B  窗廊','#684826',-Math.PI/2);
  q.restore();
}

function floorArt(q,w,h,l,i,accent,base) {
  const [x0,x1,z0,z1]=l.bounds, W=x1-x0,D=z1-z0,rand=rng(i+449);
  const rect=(x,z,a,d,col)=>{q.fillStyle=col;q.fillRect(x,z,a,d);};
  q.scale(w/W,h/D);q.translate(-x0,-z0);rect(x0,z0,W,D,base);
  const carpet=[1,2,6,7].includes(i),wood=i===5||i===9;
  const tile=carpet?.78:wood?.33:1.33;
  for(let k=0,x=x0;x<x1;k++,x+=tile)for(let z=z0-(wood?rand()*1.6:0);z<z1;z+=wood?2.2:tile) {
    const d=wood?2.2:tile;
    q.globalAlpha=.025+rand()*.065;rect(x,z,tile,d,rand()>.55?'#533d30':'#f1faff');
    q.globalAlpha=1;rect(x,z,tile,.012,'#14262c1f');rect(x,z,.012,d,'#0f1e2e16');
    if(carpet||wood)for(let j=1;j<7;j++){
      if(carpet&&k%2)rect(x,z+d*j/7,tile,.013,'#1425330b');
      else rect(x+tile*j/7,z,.012,d,'#493b2d0c');
    }
  }
  if(i===0||i===9){
    rect(-1.45,z0,2.9,D,accent+'bc');
    for(const side of [-1,1])rect(1.32*side,z0,.035,D,'#f7e5bfa1');
  }else if(carpet){
    for(const x of [x0+1.1,x1-2.55])rect(x,z0,1.45,D,accent+'49');
  }
  // Soft daylight and shadowing are baked into the floor, including the
  // footprints of the same blocks the player actually collides with.
  for(const sx of [x0,x1]){
    const direction=sx<0?1:-1;
    for(let z=z0;z<z1;z+=3){
      rect(sx,z+.07,direction*7,2.86,grade(q,sx,0,sx+direction*7,0,'#fffdf890','#edf8ff00'));
    }
  }
  if(i===0)welcomeWayfinding(q);
  // Temporary translucent drop sheets and tape around the work surfaces.
  // They are one baked floor print; there is no prop in the walkable lanes.
  const [sx,sz]=l.spawn;
  // The inbound mat is part of the floor texture, not a second active
  // elevator. Numbers sit ahead of the camera, visible on arrival even if
  // the player never turns around. The blue strip differs from a green exit.
  q.save();q.translate(sx,sz);
  const no=String(i+1).padStart(2,'0'),start=i===0;
  rect(-1.55,-4.47,3.10,6.97,'#152f40');
  rect(-1.46,-4.39,2.92,6.82,grade(q,-1.46,0,1.46,0,'#324b5a','#385967','#324b5a'));
  for(let k=0;k<68;k++)rect(-1.44,-4.35+.1*k,2.88,.014,'#e6f4f714');
  for(const side of [-1,1]){
    rect(1.48*side-.022,-4.42,.044,6.85,side<0?TEAM_BLUE:TEAM_ORANGE);
    for(let k=0;k<3;k++)rect(1.22*side-.065,-4.11+k*.17,.13,.084,'#cde0e0');
  }
  rect(-1.45,2.23,2.9,.26,'#85939b');
  for(let k=0;k<3;k++)rect(-1.45,2.25+k*.072,2.9,.03,'#444e56');
  q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fffdf1';
  // Lettering is deliberately longer in depth to counter floor foreshortening.
  q.save();q.translate(0,-3.57);q.scale(.01,.0162);
  q.font='900 82px sans-serif';q.fillText(no+'F',0,0,208);q.restore();
  q.save();q.translate(0,-2.66);q.scale(.01,.014);
  q.font='700 35px '+zh;q.fillText(l.name,0,0,230);q.restore();
  q.scale(.01,.01);q.fillStyle='#bed2db';q.font='700 21px sans-serif';
  q.fillText(start?'CHECK-IN':'ARRIVALS',0,-134,210);
  q.restore();

  for(const side of [-1,1]){
    const team=side<0?TEAM_BLUE:TEAM_ORANGE;
    const x=side*(x1-.74);
    rect(x-.09,z0+.7,.18,D-1.4,team+'a6');
    for(let z=z0+1;z<z1-.4;z+=2)rect(x-.13,z,.26,.09,'#fff9eca3');
    rect(sx+(side<0?-2.1:0),sz-1.92,2.1,.16,team);
    rect(sx+side*2.1-.06,sz-1.92,.12,1.12,team);
    splash(q,sx+side*1.72,sz-2.61,.26,team+'b5',rand);
  }
  for(const [j,[x,z,a,d]] of l.blocks.entries()) {
    const paint=(i+j)%2?TEAM_ORANGE:TEAM_BLUE;
    rect(x-a/2-.48,z-d/2-.48,a+.96,d+.96,'#edf2ef47');
    for(const side of [-1,1]){
      const p=x+side*(a/2+.48),v=z+side*(d/2+.48);
      rect(p-.018,z-d/2-.48,.036,d+.96,'#edf2ef91');
      rect(x-a/2-.48,v-.018,a+.96,.036,'#edf2ef91');
      rect(p,v,-side*.44,.092,paint+'cc');
      rect(p,v,.092,-side*.28,paint+'cc');
    }
    if((i+j)%3===0)splash(q,x+a*.28,z+d/2+.37,.16,paint+'9b',rand);
  }
  for(const [x,z,a,d] of l.blocks){
    for(let k=14;k>=1;k--){
      const r=k*.048;rect(x-a/2-r,z-d/2-r,a+2*r,d+2*r,'#1017180c');
    }
    rect(x-a/2+.08,z-d/2+.07,a+.26,d+.19,'#1d242820');
  }
}
function daylight(q,w,h,i) {
  const rand=rng(i*11+1829);
  q.fillStyle=grade(q,0,0,0,h,'#b4cedf','#e6eef2','#eae7df');q.fillRect(0,0,w,h);
  for(let j=0;j<3;j++) {
    q.beginPath();q.moveTo(0,h);
    for(let x=0;x<=w;x+=3)q.lineTo(x,h*(.5+.08*j+.035*Math.sin(.011*x+j*6)+.016*Math.cos(.023*x)+rand()*.008));
    q.lineTo(w,h);q.fillStyle=['#afc4cc','#a3b9bf','#91aab4'][j];q.fill();
  }
  for(let p=0;p<3;p++)for(let x=-50;x<w;){
    const width=58+rand()*146,top=h*(.22+p*.12+rand()*.36);
    const side=width*(.1+rand()*.23);
    q.fillStyle=grade(q,x,0,x+width,0,'#788e9c','#9fabb1','#cfd4d4');
    q.fillRect(x,top,width,h-top);q.fillStyle='#697a87';q.fillRect(x+width-side,top,side,h-top);
    q.fillStyle='#768492';q.fillRect(x+width*.28,top-8,width*.28,8);
    const cell=p*3+7;
    for(let y=top+7;y<h;y+=cell+1) {
      for(let a=x+4;a<x+width-side-4;a+=cell*.86){
        q.fillStyle=rand()>.5?'#4d657688':'#62778188';q.fillRect(a,y,cell*.69,cell*.61);
      }
      q.fillStyle='#f7fafb61';q.fillRect(x,y-3,width-side,2.5);
    }
    x+=width+rand()*75;
  }
  if(i<5)for(let x=-20;x<w+50;x+=8) {
    const radius=15+rand()*50;
    q.fillStyle=['#71937f','#83a48c','#486756','#698b71'][Math.floor(rand()*4)];
    q.beginPath();q.arc(x,h*(.83+i*.05)+rand()*53,radius,0,Math.PI*2);q.fill();
  }
  q.fillStyle=grade(q,0,0,0,h,'#eaf4f723','#eef3f75c','#e5edf03b');q.fillRect(0,0,w,h);
  for(let j=0;j<10;j++){
    q.fillStyle='#ffffff27';q.beginPath();q.moveTo(j*251,0);q.lineTo(j*251+40,0);q.lineTo(j*251-100,h);q.lineTo(j*251-140,h);q.fill();
  }
}
// Cabinet illustrations are authored at physical desk scale. Side wing
// graphics vary by room function; visible glazing represents frosted panels.
function furnishing(q,w,h,style,accent,wood,no,name,call) {
  q.scale(w/960,h/384);
  const rand=rng(392+parseInt(no));
  const rect=(x,y,a,d,col)=>{q.fillStyle=col;q.fillRect(x,y,a,d);};
  const label=(str,x,y,size,color,max=940)=>{
    q.fillStyle=color;q.font='600 '+size+'px '+zh;q.fillText(str,x,y,max);
  };
  const panel=grade(q,0,0,0,384,'#d3d9d8','#f1f0eb','#acb2b0');
  rect(0,0,960,384,panel);
  function plant(x,y,scale=1){
    q.save();q.translate(x,y);q.scale(scale,scale);
    rect(-30,-55,60,55,'#c0b19d');rect(-34,-61,68,8,'#dfd9cc');
    for(let j=0;j<22;j++){
      const a=rand()*2-1;q.fillStyle=['#295045','#526c47','#819866'][j%3];
      q.beginPath();q.ellipse(a*25,-85-rand()*59,8+rand()*8,38,-a*.9,0,Math.PI*2);q.fill();
    }q.restore();
  }
  if(style==='welcome'){
    rect(0,0,960,384,'#ece9df');
    for(let j=0;j<13;j++)rect(j*16,0,12,384,wood);
    label(no+'F',255,112,56,accent);label(name,251,232,90,'#253641',510);
    label('CHENGDU    /    '+call,258,303,26,accent,520);plant(842,371,1.4);
  }else if(style==='desk'){
    for(let x=0;x<960;x+=240)rect(x,0,2,384,'#65727a56');
    for(const x of [118,553]){
      rect(x+114,283,25,83,'#36434b');rect(x+63,354,129,9,'#212932');
      rect(x,124,255,174,'#232b35');rect(x+10,134,235,148,'#e3ecf1');
      rect(x+10,134,235,19,'#325572');rect(x+10,153,56,129,'#c6d3db');
      for(let k=0;k<7;k++)rect(x+78,163+k*16,51+rand()*107,5,k%4===0?accent:'#9badb7');
      rect(x-10,364,198,9,'#39414a');
    }
    plant(460,368,.7);plant(884,360,.82);
  }else if(style==='whiteboard'||style==='pin'){
    const pin=style==='pin';rect(0,0,960,384,pin?'#b5a088':'#dee5e6');
    rect(22,22,915,335,pin?'#c9b294':'#fcfcfa');rect(22,354,915,12,'#778388');
    label(pin?'设计稿  /  STUDIO':'产品交流  /  WORKSHOP',54,79,32,'#405968');
    for(let j=0;j<7;j++){
      const x=59+j*119;
      if(pin){
        q.save();q.translate(x,121);q.rotate((rand()-.5)*.18);
        rect(0,0,102,148,'#fffdf6');rect(8,12,85,62,[accent,'#afc0ce','#ceb99c','#a9baa8'][j%4]);
        for(let n=0;n<4;n++)rect(8,89+n*11,50+rand()*37,4,'#78868b');
        rect(47,-5,7,10,'#c15445');q.restore();
      }else{
        const ht=32+rand()*158;
        rect(x+23,302-ht,54,ht,j%2?accent:'#92aba5');rect(x+14,316,73,5,'#617889');
      }
    }
    if(pin)for(let j=0;j<19;j++)rect(57+j*44,307,36,28,['#c5d1a2','#669e9b','#f1dc9b','#ec9a8c'][j%4]);
  }else if(style==='books'){
    const colors=['#43515c','#b5986c','#ebdfc8','#5e7c76','#a86242','#c6c0ac','#91a2ad'];
    rect(0,0,960,384,'#3c302a');
    for(let y=0;y<384;y+=128) {
      for(let x=10;x<933;){
        const width=14+rand()*22,H=63+rand()*46;
        rect(x,y+118-H,width,H,colors[Math.floor(rand()*colors.length)]);
        rect(x+4,y+123-H,width-8,3,'#fff6db9c');rect(x+2,y+106,width-4,6,'#e8e3d3');
        x+=width+3;
      }
      rect(0,y+118,960,10,wood);
    }
    for(let x=0;x<960;x+=240)rect(x,0,10,384,wood);
  }else if(style==='coffee'||style==='menu'){
    rect(0,0,960,384,'#d5d1c7');
    for(let x=0;x<960;x+=76)rect(x,0,2,384,'#f8f7ef');
    for(let y=0;y<384;y+=39)rect(0,y,960,2,'#f8f7ef');
    rect(32,30,469,213,'#2f4543');label('今日茶歇',65,95,48,'#f4efda');
    label('盖碗茶     ·     冰粉     ·     蛋黄酥',65,161,24,'#e5e8de',405);
    label('BREAK     /     15:30',65,214,20,'#c8d2ce');
    if(style==='coffee'){
      rect(609,144,193,222,'#31383c');rect(621,158,169,42,'#b2bac1');
      rect(641,219,129,126,'#192328');rect(682,221,48,23,'#b7b4ab');rect(674,292,68,47,'#fffaf0');
      plant(897,367,.9);
    }else{
      for(let j=0;j<4;j++)for(let k=0;k<7;k++)rect(584+j*82,185+k*24,65,21,k%2?'#eee7d8':'#faf7ec');
    }
    for(let j=0;j<5;j++){rect(41+j*83,299,59,65,'#faf9f1');rect(41+j*83,309,59,15,wood);}
  }else if(style==='optics'){
    rect(0,0,960,384,'#222f37');label('AR    /    设计展',50,77,32,'#ebefec');
    for (const cx of [220,689]){
      for(const a of [-1,1]){
        q.strokeStyle='#e1e9e7';q.lineWidth=12;q.beginPath();
        q.ellipse(cx+a*77,211,66,46,-a*.08,0,Math.PI*2);q.stroke();
      }
      rect(cx-20,195,40,11,'#e1e9e7');rect(cx-155,315,310,3,'#8b9fa9');
    }
  }else{
    rect(0,0,960,384,grade(q,0,0,960,384,'#a3b3b9','#e1ebeb','#a6bac4','#c8d2d6'));
    for(let j=0;j<5;j++)rect(0,155+j*21,960,13,'#f6fcfcb2');
    rect(460,0,12,384,'#46535b');rect(888,135,11,147,'#414c52');
    rect(47,48,193,82,accent);label(name,64,102,34,'#f8f8f5',154);
  }
}

function arrivalWall(q,w,h,no,room,accent) {
  // A flat architectural wall print aligns with the arrival runner. The
  // arrival marker is informational; only the opposite lift can advance.
  q.scale(w/900,h/600);
  const rect=(x,y,a,b,c)=>{q.fillStyle=c;q.fillRect(x,y,a,b);};
  const txt=(s,x,y,size,c,max)=>{
    q.fillStyle=c;q.textAlign='center';q.font='700 '+size+'px '+zh;q.fillText(s,x,y,max);
  };
  rect(0,0,900,600,'#e2e0d9');
  for(let x=0;x<900;x+=51)rect(x,0,1,600,'#b1b7b4');
  for(const x of [0,762])for(let j=0;j<9;j++){
    rect(x+j*15,0,14,600,j%2?'#ac8e70':'#b49373');
    rect(x+j*15,0,3,600,'#786047');
  }
  rect(0,578,900,22,'#4c5256');rect(180,132,540,468,'#303d45');
  rect(192,142,516,458,'#65727a');rect(204,153,492,447,'#1d303c');
  for(const x of [209,453]){
    rect(x,157,238,439,grade(q,x,0,x+238,0,'#89979f','#c8d1d3','#a1b0b7','#bbc5c8'));
    rect(x,157,3,439,'#e4e7e7');
  }
  rect(188,32,524,82,'#283f51');rect(188,112,524,5,accent);
  txt(no+'F',262,93,58,'#fffdf4',113);
  rect(337,49,2,47,'#81929a');txt(room,522,90,42,'#fffdf4',330);
  rect(229,338,198,58,'#2d4656');txt('到达区',328,380,35,'#fffdf4',168);
  rect(472,338,198,58,'#2d4656');txt(no+'F',571,380,38,'#fffdf4',172);
  rect(194,591,512,7,'#c8d0d0');
}
function liftArt(q,w,h,last,open,no){
  const accent=open?'#11664d':'#37454b';
  q.fillStyle=accent;q.fillRect(0,0,w,h);
  q.fillStyle=open?'#6bf2ad':'#a4b1b8';q.fillRect(0,0,w,6);
  const next=Number(no)+1,dest=String(next).padStart(2,'0')+'F';
  q.textAlign='center';q.fillStyle='#f6f8f6';
  q.font='700 54px '+zh;
  q.fillText(open?(last?'终局领奖':'上楼  ↑  '+dest):'电梯等候区',256,71,450);
  q.font='600 27px '+zh;
  q.fillText(open?(last?'颁奖区  /  PRIZE':LEVELS[next-1].name):no+'F    /    ELEVATOR',256,111,432);
}




// A physical suspended object marks the room without occupying a lane.
// Only the models' decorative backboards reach door-header height. The team
// activity, walkable floor and occlusion footprints remain on the floor below.
function officeLandmark(T,parent,l,i,H,no,accent,wood) {
  const root=new T.Group();root.name='office-landmark-'+no;
  root.position.set(l.spawn[0],3.76,l.spawn[1]-9.25);parent.add(root);
  const sets=new Map(),m=new T.Object3D(),paint=new T.Color();
  const item=(kind,x,y,z,a,b,c,color,rz=0,ry=0,rx=0)=>{
    if(!sets.has(kind))sets.set(kind,[]);
    m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(a,b,c);m.updateMatrix();
    sets.get(kind).push([m.matrix.clone(),color]);
  };
  const bar=(...a)=>item('bar',...a);
  const disk=(x,y,z,r,depth,color)=>item('disk',x,y,z,r,r,depth,color);
  const porcelain='#f7f2e7',brass='#cb9749',amber='#edc575',ink='#19303d';
  const chrome='#8b9d9c',graphite='#23272b',shade='#ac8453',leaf='#527d56';
  const height=H-4.53;
  for(const side of [-1,1]){
    bar(side*1.54,.77+height/2,0,.022,height,.022,graphite);
    bar(side*1.54,H-3.811,0,.185,.064,.16,chrome);
  }
  bar(0,-.745,0,4.74,.104,.52,wood);
  bar(0,-.695,.22,4.58,.032,.054,brass);
  bar(0,.775,0,4.61,.084,.19,wood);
  const ivory=i===0||i===9||i===5?'#e4c58a':'#e5dfcd';
  bar(0,.017,-.118,4.50,1.433,.058,ivory);
  // The outer strips give the silhouette a warm, slatted-wood edge.
  for(const side of [-1,1])for(let n=0;n<5;n++){
    bar(side*(1.9+n*.085),.04,-.05,.052,1.4,.103,n%2?wood:'#825832');
  }
  if(i===0){
    // Sculpted pair on a brass stand, with bevels, dark lenses and fine
    // reflected light. This is a novelty exhibition object, never a pickup.
    const frame=new T.Shape();
    frame.moveTo(-.806,.342);frame.quadraticCurveTo(-.11,.536,.732,.375);
    frame.quadraticCurveTo(.849,.352,.73,-.075);
    frame.bezierCurveTo(.634,-.598,.584,-.594,-.11,-.554);
    frame.bezierCurveTo(-.680,-.549,-.665,-.479,-.786,.023);
    frame.quadraticCurveTo(-.825,.234,-.806,.342);
    for(const k of [-1,1]){
      const x=k*.84;
      item('frame',x,.11,.041,.995,.982,1,graphite,-k*.038);
      item('frame',x,.106,.174,.868,.822,.3,'#405064',-k*.038);
      bar(x-.174,.324,.23,.657,.045,.008,'#81939c',-.042);
      bar(x-.334,.258,.23,.32,.025,.008,'#778a96',-.042);
      bar(k*1.572,.37,.129,.212,.210,.15,graphite);
      disk(k*1.58,.379,.218,.054,.028,'#61717b');
      disk(k*1.58,.379,.237,.032,.022,'#121923');
      bar(k*.86,-.5,.012,.028,.34,.05,brass);
      bar(k*.86,-.642,.05,.372,.041,.161,shade);
    }
    bar(0,.308,.092,.445,.189,.145,graphite);
    bar(0,.256,.15,.27,.065,.102,graphite);
    sets.get('frame').shape=frame;
  }else if(i===1){
    // Clock above the shared desks, flanked by two pinboards.
    disk(0,.024,.005,.656,.13,ink);disk(0,.024,.082,.579,.057,porcelain);
    for(let j=0;j<12;j++){
      const a=Math.PI*j/6;
      bar(Math.sin(a)*.51,.024+Math.cos(a)*.51,.139,.037,.103,.018,ink,-a);
    }
    bar(.162,.152,.16,.434,.049,.025,ink,.68);
    bar(-.124,.112,.17,.299,.059,.025,ink,-.62);disk(0,.024,.185,.06,.035,brass);
    for(const side of [-1,1])for(let j=0;j<3;j++)
      bar(side*(.97+j*.295),.135*Math.cos(j*2),.051,.237,.551,.061,[accent,wood,'#c3ac66'][j],-.13*side);
  }else if(i===2){
    // A classroom flip chart.
    bar(0,.03,.008,3.44,1.24,.096,ink);bar(0,.03,.064,3.329,1.144,.028,porcelain);
    for(let j=0;j<7;j++){
      const h=[.26,.39,.31,.62,.51,.76,.87][j];
      bar(-1.26+j*.42,-.39+h/2,.1,.258,h,.026,j===6?brass:accent);
    }
    bar(0,-.428,.102,3,.03,.041,chrome);
  }else if(i===3){
    // Large hanging Pantone-like paper fan.
    for(let j=0;j<7;j++){
      const a=(j-3)*.163;
      bar((j-3)*.423,.055+.126*Math.cos(a*3),.03+j*.021,.44,.891,.039,
        ['#d3784f','#e9ad58','#dbbc6b','#749a71','#4c8c9c','#475b85','#8f7892'][j],-a);
      bar((j-3)*.423-.31*Math.sin(a),-.263+.126*Math.cos(a*3),.064+j*.021,.32,.087,.011,porcelain,-a);
    }
  }else if(i===4){
    // Oversized exploded optical lens study.
    for(const [n,r] of [.627,.478,.376,.305,.220,.11].entries())
      disk(0,.013,.033+n*.041,r,.052,[ink,chrome,'#28373a',accent,'#162839','#538497'][n]);
    disk(.139,.125,.305,.064,.015,porcelain);
    for(const k of [-1,1])for(let n=0;n<4;n++)
      bar(k*(.834+n*.23),.04,.066,.097,.886-n*.19,.119,n%2?accent:graphite,-k*.06);
  }else if(i===5){
    // Chengdu tea break: a suspended lidded porcelain cup and a pair of leaves.
    disk(0,.17,.045,.538,.086,porcelain);
    bar(0,.475,.108,1.26,.522,.14,ivory);
    for(const [y,w,col] of [[.165,1.25,porcelain],[.235,.92,accent],[.319,.29,porcelain],
      [-.378,.46,accent],[-.468,1.43,porcelain],[-.546,1.06,accent]]){
      bar(0,y,.161,w,.074,.11,col);
    }
    for(const k of [-1,1])for(const j of [0,1,2])
      item('disk',k*(1+j*.20),.2-j*.14,.09,.078,.30,.048,leaf,-k*.68);
  }else if(i===6){
    // Oversized volumes form the reading-room bookmark.
    for(let j=0;j<9;j++){
      const x=-1.508+j*.361,h=.87+.31*Math.sin(j*1.8)**2;
      bar(x,-.618+h/2,.028,.321,h,.219,[accent,'#8e4735','#34535e','#c89757'][j%4]);
      for(const y of [-.471,h-.759])bar(x,y,.154,.229,.04,.023,porcelain);
    }
    bar(1.558,-.135,.029,.30,.99,.22,brass,.23);
  }else if(i===7){
    // Layered mountain relief in the meeting-room lobby.
    for(let j=0;j<17;j++){
      const h=.49+.682*(.5+.5*Math.cos(j*.915+.9));
      bar(-1.6+.20*j,-.588+h/2,.04,.19,h,.14,accent);
      bar(-1.6+.20*j,-.6+h*.29,.123,.19,h*.58,.119,'#739985');
    }
    disk(1.189,.36,.183,.245,.096,amber);
  }else if(i===8){
    // Pleated stage drapes opening onto a triangular event monogram.
    for(let k of [-1,1]) {
      for(let j=0;j<6;j++)bar(k*(1.725-.16*j),.02,.04,.163,1.37,.14,j%2?accent:'#412d4b',k*.05);
      bar(k*.285,.08,.063,.127,1.14,.147,brass,k*.524);
    }
    bar(0,-.38,.09,.86,.106,.156,brass);disk(0,-.04,.13,.141,.08,accent);
  }else{
    // Physical trophy silhouette above the final venue.
    item('cup',0,.187,.065,.99,.816,.366,'#c48524');
    bar(0,.561,.065,1.18,.077,.427,'#edbf5d');
    for(const side of [-1,1])item('handle',.503*side,.235,.01,.265,.275,.265,brass);
    bar(0,-.314,.076,.146,.33,.162,brass);
    bar(0,-.513,.071,.723,.135,.376,brass);bar(0,-.616,.073,.939,.112,.429,ink);
    disk(0,.219,.235,.141,.033,'#fdf0b3');
  }
  const objects=[
    '奖品眼镜展架','工位时钟','培训图表','七色样卡','镜组剖面','盖碗茶','精装书陈列',
    '山形浮雕','开幕展徽','冠军奖杯'
  ];
  root.userData.motif=objects[i];
  for(const [kind,parts] of sets){
    const geometry=kind==='bar'?new T.BoxGeometry():kind==='disk'?
      new T.CylinderGeometry(1,1,1,24).rotateX(Math.PI/2):
      kind==='frame'?new T.ExtrudeGeometry(parts.shape,{depth:.108,curveSegments:8,
        bevelEnabled:true,bevelThickness:.014,bevelSize:.016,bevelSegments:2}):
      kind==='cup'?new T.CylinderGeometry(.545,.18,.911,28):
      new T.TorusGeometry(1,.16,6,26);
    const mat=new T.MeshLambertMaterial({toneMapped:false});
    const mesh=new T.InstancedMesh(geometry,mat,parts.length);
    parts.forEach(([matrix,color],idx)=>{mesh.setMatrixAt(idx,matrix);mesh.setColorAt(idx,paint.set(color));});
    mesh.name='landmark-'+kind+'-'+no;mesh.computeBoundingSphere();root.add(mesh);
  }
}

export function buildWorld(T,scene,level,index=LEVELS.indexOf(level)) {
  const i=Math.max(0,Math.min(9,index|0)),no=String(i+1).padStart(2,'0');
  const [accent,wood,base,call,...styles]=PALETTE[i];
  const [x0,x1,z0,z1]=level.bounds,W=x1-x0,D=z1-z0,H=i===9?5.9:5.12;
  const [exitX,exitZ]=level.exit;
  const group=new T.Group();group.name='event-'+no;scene.add(group);
  const oldBg=scene.background,oldFog=scene.fog;
  scene.background=new T.Color('#c5d6dd');scene.fog=new T.Fog('#cfdae0',26,75);
  const ambient=new T.HemisphereLight(0xfff9ef,0xcac5b9,1.96);
  const sun=new T.DirectionalLight(0xffefda,1.56);sun.position.set(-7,8,4);
  const bounce=new T.DirectionalLight(0xe5f4ff,.75);bounce.position.set(7,3,-9);
  group.add(ambient,sun,bounce);
  officeLandmark(T,group,level,i,H,no,accent,wood);
  const maps=new Set();
  function painted(w,h,fn) {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const q=canvas.getContext('2d');if(!q)return null;
    fn(q,w,h);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    maps.add(tex);return tex;
  }
  const basic=(color,map=null)=>new T.MeshBasicMaterial({color:map?0xffffff:color,map,toneMapped:false});
  const plane=new T.PlaneGeometry(1,1);
  function print(mat,x,y,z,w,h,yaw=0,rx=0){
    const mesh=new T.Mesh(plane,mat);mesh.position.set(x,y,z);mesh.rotation.set(rx,yaw,0);
    mesh.scale.set(w,h,1);group.add(mesh);return mesh;
  }
  const floor=painted(1536,1536,(q,w,h)=>floorArt(q,w,h,level,i,accent,base));
  print(basic(base,floor),0,0,0,W+.1,D+.1,0,-Math.PI/2);
  const windows=basic('#c4d5df',painted(2048,512,(q,w,h)=>daylight(q,w,h,i)));
  const ivory='#edeae3',metal='#a6adaf',charcoal='#37434a',paper='#fafaf8',walnut='#795d43';
  const solid=[],led=[],art=styles.map(()=>[]);
  const box=(x,y,z,w,h,d,color,lit=false)=>{(lit?led:solid).push([x,y,z,w,h,d,color,0]);};
  // Render city views through the two long elevations, with window mullions,
  // ducts and blinds behind the arena boundary. No glow strips or sci-fi sky.
  for(const side of [-1,1]) {
    print(windows,side*(x1+.044),H/2,0,D+.1,H,-side*Math.PI/2);
    box(side*(x1+.016),.28,0,.032,.56,D,ivory);
    box(side*(x1+.016),.56,0,.038,.08,D,charcoal);
    box(side*(x1+.016),H-.26,0,.06,.52,D,ivory);
    for(let z=z0;z<=z1;z+=1.5) {
      box(side*(x1+.01),H/2,z,.044,H,.062,charcoal);
      if((z-z0)%6===0)box(side*(x1+.01),H/2,z,.054,H,.34,ivory);
    }
    for(let z=z0;z<z1;z+=3) {
      const deep=.28+((i+Math.round(z-z0))%5)*.19;
      box(side*(x1+.009),H-.43-deep/2,z+1.5,.026,deep,2.94,'#e1dfd5');
      box(side*(x1+.01),H-.43-deep,z+1.5,.04,.027,2.94,metal);
    }
    box(side*(x1+.008),3.61,0,.03,.062,D,charcoal);
    // End walls with oak pilasters, acoustic panelling, framed white boards.
    box(0,H/2,side*(z1+.08),W+.13,H,.16,ivory);
    const panels=Math.ceil(W/1.25);
    for(let k=0;k<panels;k++){
      const x=-x1+(k+.5)*W/panels;
      box(x,2.04,side*(z1-.012),W/panels-.018,4.08,.024,k%6===0?wood:'#e3dfd4');
    }
    box(0,.075,side*(z1-.027),W,.15,.058,charcoal);
    box(0,4.16,side*(z1-.018),W,.13,.043,wood);
    for(const a of [-1,1]){
      const x=a*(x1-3.1);
      for(let j=0;j<21;j++)box(x-1.65+.165*j,2.02,side*(z1-.045),.124,4.04,.055,wood);
    }
  }
  const nameSign=basic(ivory,painted(1024,256,(q,w,h)=>{
    q.fillStyle='#f2f0e9';q.fillRect(0,0,w,h);q.fillStyle=accent;q.fillRect(0,0,251,h);
    q.textAlign='center';q.font='600 112px sans-serif';q.fillStyle='#fff';q.fillText(no+'F',125,166);
    q.textAlign='left';q.fillStyle='#263b42';q.font='600 93px '+zh;q.fillText(level.name,300,130,670);
    q.fillStyle=accent;q.font='500 35px sans-serif';q.fillText('CHENGDU   /   '+call,305,204,666);
  }));
  const arrival=painted(768,512,(q,w,h)=>arrivalWall(q,w,h,no,level.name,accent));
  const inlet=print(basic('#94a5aa',arrival),level.spawn[0],1.97,z1-.084,5.88,3.92,Math.PI);
  inlet.name='arrival-wall-'+no;
  print(nameSign,exitX>0?-x1*.48:x1*.48,2.58,z0+.08,4.75,1.1875);
  // Acoustic ceiling: neutral baffles, recessed white rectangular lights,
  // ventilation grilles and alternating strips of pale timber.
  box(0,H+.06,0,W+.13,.12,D+.13,paper);
  const nx=Math.round(W/3),nz=Math.round(D/3),sx=W/nx,sz=D/nz;
  for(let k=1;k<nx*2;k++)box(x0+k*sx*.5,H-.008,0,.015,.016,D,'#adb5b3');
  for(let k=1;k<nz*2;k++)box(0,H-.008,z0+k*sz*.5,W,.016,.015,'#adb5b3');
  for(let a=0;a<nx;a++)for(let j=0;j<nz;j++) {
    const x=x0+sx*(a+.5),z=z0+sz*(j+.5);
    if((a+j)%2===0){
      box(x,H-.06,z,1.36,.095,.64,metal);
      box(x,H-.115,z,1.27,.025,.55,'#fffef7',true);
    }else if((a+3*j)%5===0) {
      box(x,H-.032,z,.76,.06,.75,metal);
      for(let n=0;n<6;n++)box(x,H-.068,z+.092*n-.23,.59,.017,.046,charcoal);
    }
  }
  for(const a of [-1,1]) {
    box(a*(x1-1.4),H-.16,0,2.81,.32,D,'#e3e0d8');
    box(a*(x1-2.8),H-.198,0,.1,.39,D,wood);
  }
  // Each floor-specific workstation, cabinet, coffee counter or meeting
  // panel stays within its declared footprint. A three-sided end cap,
  // plinth, trim, handles, counter, mullions and top panel supply depth.
  level.blocks.forEach(([x,z,w,d,h],k)=>{
    const tall=h>2.8,kind=i===1&&z<-6?2:k%3,style=styles[kind];
    const surround=style==='glass'?charcoal:style==='books'?walnut:wood;
    const front=tall?'#dadcd9':ivory;
    box(x,h/2,z,w-.04,h-.04,d-.04,front);
    box(x,.069,z,w,.138,d,charcoal);
    box(x,.83,z,w,.08,d,surround);
    box(x,h-.036,z,w,.072,d,surround);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      box(x+sx*(w/2-.031),h/2,z+sz*(d/2-.031),.062,h,.062,surround);
    }
    for(const sign of [-1,1])for(const axis of [0,1]) {
      const len=axis?d:w,half=(axis?w:d)/2;
      const detail=(u,y,width,height,offset,col)=>{
        const v=sign*(half-offset-.003);
        if(axis)box(x+v,y,z+u,.006,height,width,col);
        else box(x+u,y,z+v,width,height,.006,col);
      };
      const count=Math.ceil((len-.1)/.85);
      for(let a=0;a<count;a++) {
        const width=(len-.12)/count,u=(a+.5-count/2)*width;
        detail(u,.465,width-.017,.63,.012,k%3===2?wood:ivory);
        detail(u,.665,.19,.023,0,charcoal);
      }
      const imageH=Math.min(h-.982,1.52);
      if(len>=2.6||len>=Math.max(w,d)-.01){
        const pieces=Math.max(1,Math.round(len/(imageH*2.8)));
        const piece=(len-.124)/pieces;
        for(let a=0;a<pieces;a++){
          const offset=(a+.5-pieces/2)*piece,v=sign*(half-.008);
          art[kind].push([x+(axis?v:offset),.885+imageH/2,z+(axis?offset:v),piece-.014,imageH,1,'#ffffff',
            axis?sign*Math.PI/2:sign>0?0:Math.PI]);
        }
      }else{
        detail(0,.88+imageH/2,len-.15,imageH,.014,style==='glass'?'#abbac0':wood);
        for(let n=0;n<9;n++)detail((n-4)*(len-.25)/9,.88+imageH/2,.019,imageH,.004,surround);
      }
      if(tall){
        const low=2.435,high=h-.082;
        detail(0,low-.012,len-.08,.065,0,surround);
        detail(0,(low+high)*.5,len-.122,high-low,.015,'#acbdc1');
        for(let n=1;n<count;n++)detail((n/count-.5)*(len-.12),(low+high)*.5,.034,high-low,.005,charcoal);
      }
    }
  });
  // Real-scale, flush elevator alcove. Only the lit status and floor
  // print change when the sports round is complete.
  box(exitX,1.46,z0+.048,3.26,2.92,.072,charcoal);
  for(const sign of [-1,1]){
    box(exitX+sign*.696,1.347,z0+.091,1.369,2.694,.052,'#b2bbbf');
    box(exitX+sign*1.477,1.394,z0+.101,.133,2.788,.057,metal);
    for(let k=0;k<4;k++)box(exitX+sign*(k*.32+.135),1.347,z0+.119,.03,2.67,.006,'#bbc3c7');
  }
  box(exitX+1.86,1.27,z0+.072,.22,.47,.052,charcoal);
  box(exitX+1.86,1.29,z0+.105,.109,.109,.026,ivory);
  const cube=new T.BoxGeometry(1,1,1),transform=new T.Object3D(),col=new T.Color();
  function batch(items,geo,mat,name){
    if(!items.length){mat.dispose();return;}
    const mesh=new T.InstancedMesh(geo,mat,items.length);
    items.forEach(([x,y,z,w,h,d,hex,yaw],k)=>{
      transform.position.set(x,y,z);transform.scale.set(w,h,d);
      transform.rotation.set(0,yaw,0);transform.updateMatrix();
      mesh.setMatrixAt(k,transform.matrix);mesh.setColorAt(k,col.set(hex));
    });
    mesh.name=name;mesh.computeBoundingSphere();group.add(mesh);
  }
  batch(solid,cube,new T.MeshLambertMaterial({toneMapped:false}),'court-shell');
  batch(led,cube,basic('#ffffff'),'recessed-lights');
  art.forEach((items,j)=>{
    const map=painted(960,384,(q,w,h)=>furnishing(q,w,h,styles[j],accent,wood,no,level.name,call));
    batch(items,plane,basic('#c9d4d7',map),'furniture-'+styles[j]);
  });
  // Flush, washable team sleeves on alternating desks. A floor-specific
  // event banner hangs on the first visible panel and the rear wall.
  // All frames share the cabinet mesh's coordinates, 1–3 mm behind its lip.
  const bannerPrints=[],covers=[];
  const [startX,startZ]=level.spawn;
  let chosen=null,best=Infinity;
  for(const [k,[x,z,w,d]] of level.blocks.entries()){
    const dz=startZ-z-d*.5,angle=Math.abs(startX-x)/Math.max(dz,.1);
    const score=dz+angle*6+(angle>.8 ? 7 : 0)-Math.min(3,w)*.38;
    if(dz>2.5 && dz<15 && score<best){chosen=[x,z+d/2-.001,w];best=score;}
    if(k%2===0 || k===1){
      const width=Math.min(w-.16,2.23);
      for(const sign of [-1,1])covers.push([x,.428,z+sign*(d/2-.002),width,.54,1,'#ffffff',sign>0?0:Math.PI]);
    }
  }
  if(chosen){
    const [x,z,w]=chosen,width=Math.min(w-.22,2.91);
    bannerPrints.push([x,1.425,z,width,width*.3125,1,'#ffffff',0]);
  }
  bannerPrints.push([(startX<0?1:-1)*x1*.58,2.28,z1-.084,5.04,1.575,1,'#ffffff',Math.PI]);
  const board=painted(1024,320,(q,w,h)=>eventPrint(q,w,h,i,no));
  const cloth=painted(512,144,(q,w,h)=>clothPrint(q,w,h,i));
  batch(bannerPrints,plane,basic('#e3e8ea',board),'event-station-'+no);
  batch(covers,plane,basic('#d8dce1',cloth),'event-cloth-'+no);
  const lockedMap=painted(512,128,(q,w,h)=>liftArt(q,w,h,i===9,false,no));
  const openMap=painted(512,128,(q,w,h)=>liftArt(q,w,h,i===9,true,no));
  const signMat=basic('#37454b',lockedMap);
  print(signMat,exitX,3.41,z0+.14,3.49,.87);
  // Flat, non-blocking callout on the door at eye level. It is only lit
  // once the round has finished so it cannot be mistaken for an active exit.
  const signal=print(signMat,exitX,1.68,z0+.132,1.74,.435);
  signal.name='lift-ready-'+no;
  const mat=basic('#575e61');
  print(mat,exitX,.007,exitZ,3.14,3.04,0,-Math.PI/2);
  const arrow=basic('#ece9db');
  for(let j=0;j<2;j++)for(const sign of [-1,1]) {
    const p=print(arrow,exitX+sign*.304,.013,exitZ-.38+j*.68,.77,.15,0,-Math.PI/2);
    p.rotation.z=-sign*.55;
  }
  let active=false,disposed=false;
  const unlock=enabled=>{
    active=!!enabled;signal.visible=active;
    mat.color.set(active?'#157358':'#555d60');
    signMat.map=active?openMap:lockedMap;
    if(!signMat.map)signMat.color.set(active?'#157358':'#37454b');
    signMat.needsUpdate=true;
  };
  unlock(false);
  const dispose=()=>{
    if(disposed)return;
    disposed=true;scene.remove(group);scene.background=oldBg;scene.fog=oldFog;
    const resources=new Set(maps);
    group.traverse(obj=>{
      if(obj.isInstancedMesh)obj.dispose();
      if(obj.geometry)resources.add(obj.geometry);
      if(obj.material)resources.add(obj.material);
    });
    resources.forEach(r=>r.dispose());maps.clear();group.clear();
  };
  dispose.setUnlocked=unlock;
  dispose.update=(time,reduced=false)=>{
    if(!disposed)arrow.color.setScalar(active && !reduced ? .84+.16*Math.cos(time*3) : .93);
  };
  return dispose;
}
