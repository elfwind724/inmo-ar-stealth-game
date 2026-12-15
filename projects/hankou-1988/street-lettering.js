// Canvas atlas finish for original 1988 Hankou storefronts. Only called once per tile.
// All variation derives from the label itself; never touch the world's layout random stream.
export function paintLettering(p,txt,bg,fg,style){
  if(style!==1&&!/商场|门市部|商店|理发|早点|修理|照相|影[院]|书店|布店|百货|邮电|钟表|旅社|茶社|食堂|小吃|五金|电话|汽水|印刷|鞋帽|缝纫|一村/.test(txt))return;
  let seed=107;for(const c of txt+bg)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rs=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
  const circ=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.fill()};
  const path=(a,c,w=0)=>{p.beginPath();p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);
    if(w){p.strokeStyle=c;p.lineWidth=w;p.stroke()}else{p.fillStyle=c;p.closePath();p.fill()}};
  const line=(x,y,x1,y1,c,w)=>path([x,y,x1,y1],c,w);
  p.save();p.beginPath();p.rect(0,0,512,128);p.clip();
  p.lineJoin='round';p.lineCap='round';
  if(style===1){
    // Recessed timber casements. Reflections are broken up by the sash and curtains.
    const warm=bg==='#b39255',g=p.createLinearGradient(0,1,0,128);
    g.addColorStop(0,warm?'#80533b':'#57747a');g.addColorStop(.3,warm?'#d5a969':'#819a97');
    g.addColorStop(.36,warm?'#dfaf69':bg);g.addColorStop(1,warm?'#9d6346':'#203c3a');
    rs(0,0,512,128,'#362d25');rs(7,3,498,120,'#bca47c');rs(13,5,486,116,g);
    for(let x of [15,137,259,381]){
      rs(x,5,117,117,'rgba(15,32,36,'+(rnd()*.21)+')');
      rs(x,8,117,6,'#162f3333');rs(x,37,10,82,'#20292f55');
      for(let i=0;i<9;i++){let k=x+rnd()*113;rs(k,5,1+rnd()*2,32+rnd()*82,'#f5e9b30d')}
    }
    for(let side of [0,1]){
      p.save();if(side){p.translate(512,0);p.scale(-1,1)}
      let a=Math.floor(75+rnd()*172),b=Math.floor(22+rnd()*(a-19));
      const drape=['#dec4a6b2','#d1b689c9','#c19272ba','#cdc3a3a3'][Math.floor(rnd()*4)];
      path([13,34,a,34,b,91,b+17,120,13,120],drape);
      for(let i=1;i<6;i++)path([13+(a-13)*i/6,37,13+(b-13)*i/6,91,20+(b-13)*i/6,120],i%2?'#32242038':'#fff7cb33',5);
      if(rnd()>.38)rs(13,89,b-10,4,'#5d3d32a1');p.restore();
    }
    if(rnd()>.49){
      const x=165+Math.round(rnd()*140);
      for(let j=-2;j<=2;j++)path([x,112,x+j*13,94-rnd()*12,x+j*30,82-rnd()*17,x+j*19,98],'#233729ba');
      path([x-27,103,x+27,103,x+20,119,x-19,119],'#704437');rs(x-29,102,58,3,'#9f6748');
    }
    path([16,50,498,11,498,27,16,78],'#e0f1eb1a');path([17,80,498,29,498,33,17,84],'#e0f1eb13');
    for(let x of [128,250,372]){rs(x-3,4,17,116,'#332e269c');rs(x,5,10,116,'#cdb190');rs(x+1,5,3,114,'#eed3ad')}
    rs(12,32,484,7,'#694f3d');rs(12,32,484,4,'#d0b490');rs(12,119,486,4,'#70533f');
    rs(0,0,512,7,'#1623214f');rs(245,64,16,8,'#735b40');rs(252,65,5,13,'#30271b');
    p.restore();return;
  }
  const light=/^#f/i.test(bg),gate=txt==='台北一村';
  const accent=light?'#9b4433':'#e1bb71';
  rs(0,0,512,128,bg);
  const enamel=p.createLinearGradient(0,0,0,128);
  enamel.addColorStop(0,'#1d110954');enamel.addColorStop(.12,'#ffdca40e');enamel.addColorStop(.8,'#71351e08');enamel.addColorStop(1,'#180a034d');
  rs(0,0,512,128,enamel);
  p.strokeStyle=fg;p.lineWidth=2;p.strokeRect(5,6,502,116);
  p.strokeStyle=accent;p.lineWidth=1;p.strokeRect(10,12,492,104);
  const cinema=/电影/.test(txt),food=/食堂|小吃|早点|茶社/.test(txt),repair=/修理|五金/.test(txt),camera=/照相/.test(txt);
  const badge=cinema||camera||repair||food||/汽水|书店|印刷|邮电|百货/.test(txt);
  if(badge){
    p.save();p.translate(48,64);p.scale(.79,1);circ(0,0,36,accent);circ(0,0,33,bg);
    if(cinema){circ(0,0,24,fg);for(let i=0;i<5;i++){circ(0,-15,6,bg);p.rotate(Math.PI*.4)}circ(0,0,4,bg)}
    else if(camera){rs(-22,-14,44,31,fg);rs(-11,-19,22,7,fg);circ(0,1,12,bg);circ(0,1,7,fg);circ(14,-9,2,bg)}
    else if(food){path([-24,-2,24,-2,20,7,11,15,-11,15,-20,7],fg);rs(-11,17,22,3,fg);for(let i=-1;i<=1;i++)path([i*9,-8,i*9-3,-13,i*9+1,-20],fg,3)}
    else if(repair){for(let i=0;i<10;i++){rs(-4,-24,8,11,fg);p.rotate(Math.PI*.2)}circ(0,0,19,fg);circ(0,0,10,bg);circ(0,0,5,fg)}
    else if(/汽水/.test(txt)){path([-6,-24,6,-24,6,-10,12,0,12,23,-12,23,-12,0,-6,-10],fg);rs(-8,-1,16,14,bg);rs(-6,-20,12,3,bg);rs(-10,3,20,3,fg)}
    else if(/邮电/.test(txt)){rs(-22,-13,44,29,fg);path([-22,-13,0,4,22,-13],bg,3)}
    else if(/书店|印刷/.test(txt)){path([-23,-17,-4,-13,0,-9,4,-13,23,-17,23,12,7,15,0,19,-7,15,-23,12],fg);line(0,-9,0,18,bg,3)}
    else{for(let i=0;i<8;i++){line(0,0,0,-21,fg,5);p.rotate(Math.PI*.25)}circ(0,0,8,bg)}
    p.restore();
  }
  for(let x of [17,495])for(let y of [19,109]){circ(x,y,3,'#2417129c');circ(x-.6,y-.6,1.6,'#f6d996')}
  let left=badge?88:25,right=486,cell=(right-left)/txt.length;
  if(gate){left=46;cell=(466-left)/4;}
  const sans=cinema||repair||/五金|商场|汽水|邮电/.test(txt);
  p.font=sans?'900 85px "Noto Sans CJK SC","PingFang SC",sans-serif':'bold 84px "STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif';
  p.textAlign='center';p.textBaseline='middle';
  [...txt].forEach((c,i)=>{
    const x=left+(i+.5)*cell,m=p.measureText(c);
    p.save();p.translate(x,63+((m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)||0)*.5);p.scale(Math.min(1.07,cell/92),1);
    p.fillStyle=light?'#63281239':'#190e0690';p.fillText(c,2,3);
    p.fillStyle=fg;p.fillText(c,0,0);p.restore();
  });
  for(let i=0;i<38;i++){let x=rnd()*512;rs(x,0,1+rnd()*4,6+rnd()*62,'#20180711')}
  for(let i=0;i<45;i++){let x=rnd()*512;rs(x,(i%2?3:117)+rnd()*7,1+rnd()*8,1+rnd()*3,'#502a1979')}
  p.restore();
}
