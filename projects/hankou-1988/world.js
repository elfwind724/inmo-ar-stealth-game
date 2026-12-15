// Hankou, summer 1988: an original walkable montage, not a surveyed map.
import {dressSurface} from './surface-finish.js';
import {paintLettering} from './street-lettering.js';
import {buildOldWharf} from './old-wharf.js';
import {buildWuhanBridge} from './wuhan-bridge.js';
export function makeWorld(T,scene,{art=true}={}){
 const snowSurface={value:0};
 const solids=[],PI=Math.PI,v=new T.Vector3(),q=new T.Quaternion(),dummy=new T.Object3D(),batch=new Map(),white=dressSurface(new T.MeshLambertMaterial({color:0xffffff}),snowSurface,'trim');
 let seed=198807;const r=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(r()*a.length)];
 const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,8),hill=new T.IcosahedronGeometry(.5,2),leaf=new T.SphereGeometry(.5,14,10),disk=new T.CylinderGeometry(.5,.5,.01,12),cone=new T.CylinderGeometry(.25,.55,1,8);
 const world=new T.Group();scene.add(world);
 const heroFront13=new T.Group(),sideFront13=new T.Group();world.add(heroFront13,sideFront13);
 const castWalls=[],castTrees=[];
 function mark(g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,target=world){
  let entries=batch.get(target);if(!entries)batch.set(target,entries=new Map);let a=entries.get(g);if(!a)entries.set(g,a=[]);
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();a.push([dummy.matrix.clone(),new T.Color(c)])
 }
 const b=(...a)=>mark(cube,...a),bar=(x,y,z,X,Y,Z,t,c,target=world)=>{v.set(X-x,Y-y,Z-z);const l=v.length();q.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());let e=new T.Euler().setFromQuaternion(q);mark(cyl,(x+X)/2,(y+Y)/2,(z+Z)/2,t,l,t,c,e.x,e.y,e.z,target)};
 const add=(x,z,w,d)=>solids.push({x,z,w,d});
 // Independent grain stream: all original world and collision seeds stay invariant.
 let ds=67291;const rand=()=>((ds=(1664525*ds+1013904223)>>>0)/4294967296);
 const materialFor=new Map(),surfaces=new Map(),gn=leaf.attributes.position;
 for(let i=0;i<gn.count;i++){
  let x=gn.getX(i),y=gn.getY(i),z=gn.getZ(i),k=1+.085*Math.sin(16*x+8*z)*Math.cos(19*y-6*z)+.055*Math.cos(34*z+12*y);
  gn.setXYZ(i,k*x,k*y,k*z);
 }
 leaf.computeVertexNormals();
 function surface(kind,n=512){
  const a=document.createElement('canvas');a.width=a.height=n;const ctx=a.getContext('2d');
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const vary=(v=22)=>{let g=Math.floor(255-v*rand());return 'rgb('+g+','+g+','+(g-2)+')'};
  rect(0,0,n,n,'#e8e7df');
  if(kind==='brick'||kind==='tile'||kind==='pave'){
   let dx=kind==='brick'?64:kind==='pave'?128:32,dy=kind==='brick'?25.6:kind==='pave'?64:51.2;
   rect(0,0,n,n,kind==='brick'?'#c1b5a5':'#928c80');
   for(let j=0;j<n/dy;j++)for(let i=-1;i<n/dx;i++){
    const x=(i+(kind!=='tile'&&j%2?.5:0))*dx,y=j*dy;
    rect(x+1,y+1,dx-2,dy-2,vary(kind==='brick'?52:27));rect(x+1,y+1,dx-2,1,'#fff7');rect(x+1,y+dy-3,dx-2,2,'#3112');
    if(kind==='tile'){rect(x+2,y,6,dy,'#2c251b30');rect(x+8,y,4,dy,'#fff8');rect(x+1,y+dy-5,dx-3,5,'#241d1730')}
   }
  }
  if(kind==='tarmac')for(let i=0;i<18;i++){let x=rand()*n,y=rand()*n;ctx.strokeStyle='#36332c47';ctx.beginPath();ctx.moveTo(x,y);for(let j=0;j<7;j++){x+=rand()*11-3;y+=rand()*13-5;ctx.lineTo(x,y)}ctx.stroke()}
  for(let i=0;i<145;i++){let x=rand()*n,y=rand()*n,rad=8+rand()*51;let g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,i%3?'#66544012':'#ffffff29');g.addColorStop(1,'#71645300');rect(x-rad,y-rad,rad*2,rad*2,g)}
  const amount=kind==='tarmac'?16000:7200;
  for(let i=0;i<amount;i++){let x=rand()*n,y=rand()*n;rect(x,y,rand()*2.5+.4,rand()*2+.25,rand()<.53?'#372d2226':'#ffffff42')}
  if(kind==='stucco')for(let i=0;i<90;i++)rect(rand()*n,rand()*n,rand()*4+1,rand()*74+2,'#4d3b2d0a');
  const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.wrapT=tex.wrapS=T.RepeatWrapping;tex.anisotropy=4;return tex
 }
 // Geometry baked with metre-based UV coordinates rather than stretching an image over an entire block.
 function panel(kind,unit,x,y,z,w,h,d,c,rx=0){
  let m=surfaces.get(kind);if(!m){m={vs:[],uv:[],cs:[],ix:[]};surfaces.set(kind,m)}
  const base=m.vs.length/3,attr=cube.attributes.position,norm=cube.attributes.normal,clr=new T.Color(c),co=Math.cos(rx),si=Math.sin(rx);
  for(let i=0;i<attr.count;i++){
   let X=w*attr.getX(i),Y=h*attr.getY(i),Z=d*attr.getZ(i),ny=norm.getY(i);
   m.vs.push(x+X,y+Y*co-Z*si,z+Z*co+Y*si);
   m.uv.push((norm.getX(i)?Z:X)/unit,(ny?Z:Y)/unit);
   const f=ny?1:.75+(Y/h+.5)*.25;
   m.cs.push(clr.r*f,clr.g*f,clr.b*f);
  }
  for(const i of cube.index.array)m.ix.push(base+i)
 }
 // One hand-painted sign atlas for shop fronts, street plates, posters and window panes.
 const cv=document.createElement('canvas');cv.width=2048;cv.height=2048;const p=cv.getContext('2d'),tiles=new Map,verts=[],uv=[],indices=[];
 const cream='#ffedbd',jade='#14574e',red='#a23220',black='#202f36',navy='#174663',paper='#ffeacd',ochre='#be6c35';
 const heroLabel={vs:[],uv:[],ix:[]};
 function label(txt,x,y,z,w,h,bg=jade,fg=cream,ang=0,style=0,target=world){
  let id=txt+bg+fg+style,idx=tiles.get(id);
  if(idx===undefined){idx=tiles.size;tiles.set(id,idx);let u=(idx%4)*512,l=Math.floor(idx/4)*128;p.save();p.translate(u,l);
   p.fillStyle=bg;p.fillRect(0,0,512,128);p.strokeStyle=fg;p.lineWidth=3;p.strokeRect(8,8,496,112);
   if(style===1){
    p.fillStyle='#352f27';p.fillRect(0,0,512,128);p.fillStyle=fg;p.fillRect(8,3,496,121);
    const g=p.createLinearGradient(0,0,0,124);g.addColorStop(0,'#9cb6b9');g.addColorStop(.41,bg);g.addColorStop(1,'#1b3430');
    for(let i=0;i<4;i++){
     let x=15+122*i;p.fillStyle=g;p.fillRect(x,6,113,113);p.fillStyle='#0a1c233b';p.fillRect(x,6,9,113);p.fillRect(x,6,113,7);
     p.fillStyle='#fffced1c';p.beginPath();p.moveTo(x,15);p.lineTo(x+113,11);p.lineTo(x+113,45);p.lineTo(x,76);p.fill();
     if(i===0||i===3){p.fillStyle='#dec4939e';p.beginPath();p.moveTo(x,8);p.lineTo(x+112,8);p.lineTo(x+(i?100:12),74);p.lineTo(x+(i?112:0),110);p.fill()}
    }p.fillStyle=fg;p.fillRect(8,37,496,3);p.fillRect(247,3,15,122);
   }
   else{p.font='bold '+Math.min(91,Math.floor(462/txt.length))+'px "STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif';p.textAlign='center';p.textBaseline='middle';p.fillStyle=fg;p.fillText(txt,256,67,460)}
   if(art&&typeof p.clip==='function'&&typeof p.measureText==='function')paintLettering(p,txt,bg,fg,style);
   for(let i=0;i<240;i++){p.fillStyle=i%2?'#fff1':'#1111';p.fillRect(r()*510,r()*125,2+r()*6,1+r()*2)}p.restore()}
  const keyed=target===heroFront13;
  const gv=keyed?heroLabel.vs:verts,gu=keyed?heroLabel.uv:uv,gi=keyed?heroLabel.ix:indices;
  const a=gv.length/3,s=Math.sin(ang),c=Math.cos(ang),x1=((idx%4)*512+2)/2048,y1=1-(Math.floor(idx/4)*128+2)/2048;
  for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){gv.push(x+c*dx*w*.5,y+dy*h*.5,z-s*dx*w*.5);gu.push(x1+(dx+1)*.5*508/2048,y1-(1-dy)*.5*124/2048)}
  gi.push(a,a+1,a+2,a,a+2,a+3)
 }
 const lane='#77776d',chalk='#e3d3a8',ground='#c9ad85',edge='#a99981',roof='#4f5351',wood='#71462b',trunk='#61462d',linen='#f4e2bb';
 panel('pave',4,-74,-.42,0,292,.79,340,'#d1bb97');
 // Roads are deliberately compressed; short lanes connect both sides of each block.
 for(let z of [-44,0,44]){panel('tarmac',6,-21,-.036,z,186,.09,z?9:11,lane);for(let s of [-1,1])b(-21,.012,z+s*(z?4.65:5.65),186,.07,.3,edge)}
 for(let x of [-90,-48,-6,40,62]){panel('tarmac',6,x,-.018,0,x===62?9:8,.083,195,lane);for(let s of [-1,1])for(let z of [-66,-22,22,66])b(x+s*(x===62?4.5:4.02),.03,z,.22,.08,32.6,edge)}
 for(let z of [0,44,-44])for(let x=-87;x<60;x+=5)if([-48,-6,40].every(k=>Math.abs(k-x)>5))b(x,.021,z,1.92,.012,.105,chalk);
 for(let x of [-48,-6,40])for(let s of [-1,1])for(let n=-3;n<=3;n++)b(x+s*6,.028,n*1.1,1.38,.015,.49,'#dfd3ae');
 for(let i=0;i<175;i++){let xx=-87+r()*148,zz=pick([-44,0,44])+r()*7-3.5;b(xx,.026,zz,r()*1.9+.12,.005,r()*.045+.025,pick(['#858172','#66685e']),0,r()*.23)}
 const colors=['#cf926a','#e1bd91','#cc8460','#cbaf8e','#c77550','#dec7a3','#af6b4e','#d09a73'],shutters=['#285653','#456361','#355363','#3c4846','#685247'],fronts=['副食品商店','国营理发店','大众照相馆','新华书店','江城布店','汉口鞋帽店','钟表修理','人民邮电','民生百货','汉味小吃','粮油门市部','合作商店','缝纫铺','新华旅社','早点供应','大众茶社','公用电话','五金交电'];
 let shopIdx=0;
 function home(x,z,w,d,floors,face,name='',col=pick(colors),balcony=false){
  let h=3.35+(floors-1)*2.82,F=z+face*d/2,ang=face<0?PI:0,sh=pick(shutters),type=!!name;
  const inset=art&&name==='国营早点铺'?1.20:0;
  castWalls.push([x,h*.5,z-inset*.5,w,h,d-inset]);add(x,z,w+.1,d+.1);
  panel((Math.floor(Math.abs(x*4+z))%3||balcony)?'brick':'stucco',2.75,x,h/2,z-inset*.5,w,h,d-inset,col);
  for(let s of [-1,1]){
   const zz=z+s*(d/2+.115);bar(x-w*.5+.28,.34,zz,x-w*.5+.28,h,zz,.117,'#716f60');
   for(let j=1;j<floors;j++){let yy=3.14+(j-1)*2.82;b(x,yy,zz,w+.14,.112,.16,'#d8baa3');b(x-w*.5+.28,yy,zz,.18,.19,.16,roof)}
  }
  b(x,.31,z,w+.18,.61,d+.18,'#807961');b(x,h+.09,z,w+.58,.22,d+.62,roof);b(x,h-.17,z,w+.28,.19,d+.28,linen);
  if(floors<4){let a=.22;for(let f of [-1,1])panel('tile',3.4,x,h+.23+d*.053,z+f*d/4,w+.8,.17,d*.52+.3,pick(['#69706c','#7e5845','#554e48']),f*a);b(x,h+.23+d*.108,z,w+.94,.19,.25,roof)}
  else{b(x+w*.23,h+.82,z-1,2.9,1.4,2.6,'#b28b6b');b(x+w*.23,h+1.62,z-1,3.25,.2,2.9,roof);bar(x-w*.19,h,z,x-w*.19,h+2.6,z,.066,black);for(let n=0;n<3;n++)b(x-w*.19,h+1.9+n*.27,z,1.4-n*.27,.03,.04,black)}
  for(let f of [-1,1]){const wall=z+f*d/2,aa=f>0?0:PI,count=Math.max(2,Math.round(w/3.15)),step=w/count;
   for(let j=0;j<floors;j++){
    if(j===0&&type&&f===face)continue;
    for(let k=0;k<count;k++){
     let wx=x-w/2+step*(k+.5),wy=1.75+j*2.82,ww=Math.min(step*.72,2.1);
     if(!j&&k===0){for(let side of [-1,1]){
      b(wx+side*.72,1.35,wall+.165*f,.084,2.67,.09,wood);b(wx+side*.34,1.81,wall+.149*f,.53,.87,.04,'#25433f');
      b(wx+side*.34,.63,wall+.168*f,.53,.93,.072,'#435649');b(wx+side*.086,1.14,wall+.211*f,.054,.22,.07,'#dfaf53')}
      b(wx,1.35,wall+.055*f,1.54,2.72,.15,sh);b(wx,2.65,wall+.14*f,1.79,.13,.33,linen);b(wx,.08,wall+.25*f,1.92,.15,.66,edge);continue}
     label('',wx,wy,wall+.036*f,ww,1.49,r()>.14?sh:'#b39255','#ddd0ad',aa,1);
     b(wx,wy-.78,wall+.09*f,ww+.2,.10,.24,'#e0bf93');
     if(f===face&&j<3){for(let dir of [-1,1])b(wx+dir*(ww/2-.03),wy,wall+.067*f,.07,1.52,.088,'#d9bd97');b(wx,wy+.76,wall+.067*f,ww+.08,.11,.17,'#e6cbae')}
     if(j>0&&balcony&&k%2===0&&f===face){
      const target=j===1&&name==='国营早点铺'?heroFront13:j===1&&x===-69.7&&z===10.85?sideFront13:world;
      const bb=(...args)=>b(...args,0,0,0,target);
      bb(wx,wy-1.08,wall+f*.5,ww+.58,.16,.94,'#bcaa92');bb(wx,wy-.86,wall+.93*f,ww+.49,.34,.1,sh);for(let l=-3;l<=3;l++)bb(wx+l*(ww+.36)/6,wy-.48,wall+.93*f,.045,.61,.055,roof);for(let j of [-1,1])bb(wx+j*(ww/2+.22),wy-.19,wall+.47*f,.085,.08,.96,roof);bb(wx,wy-.19,wall+.93*f,ww+.59,.1,.16,linen);if(r()>.45){bb(wx+.32,wy-.48,wall+f*1.02,.6,.66,.06,pick(['#a94b36','#2a6773','#eac183']))}}
    }
   }
  }
  for(let f of [-1,1])for(let j=0;j<floors;j++){let sx=x+f*(w/2+.033);for(let i of [-1,1])label('',sx,1.78+j*2.82,z+d*.223*i,1.55,1.4,sh,'#ded0b8',f*PI/2,1)}
  if(type){
   const isHero=name==='国营早点铺',target=isHero?heroFront13:world;
   const palette=pick([[jade,cream],[red,cream],[navy,cream],['#f3dfa8','#a33322']]);b(x,1.35,F+.07*face,w-.64,2.69,.15,'#39423a',0,0,0,target);for(let n of [-1,0,1])b(x+n*w*.29,1.23,F+.19*face,w*.225,2.38,.15,n===0?'#243432':sh,0,0,0,target);
   b(x,3.02,F+.24*face,w-.33,.98,.34,palette[0],0,0,0,target);
   label(name,x,3.02,F+.42*face,Math.min(w-.46,name.length*1.04+.8),.9,...palette,ang,0,target);
   const aw=pick(['#ad4431','#227369','#3b6e7c','#bb7131']);let cnt=10;for(let i=0;i<cnt;i++)b(x+(i-(cnt-1)/2)*(w-.52)/cnt,2.42,F+face*.96,(w-.52)/cnt+.01,.12,1.94,i%2?aw:linen,face*.175,0,0,target);
   for(let side of [-1,1]){b(x+side*(w/2-.43),1.16,F+face*.92,.09,2.34,.09,wood,0,0,0,target);b(x+side*(w*.32),.59,F+face*.68,1.34,1.16,.91,wood,0,0,0,target);b(x+side*(w*.32),1.2,F+face*.68,1.45,.09,.95,'#c58a52',0,0,0,target)}
  }
 }
 function row(x1,x2,z,d,face,num,names=[],tall=false){let w=(x2-x1)/num;
  for(let i=0;i<num;i++)home(x1+w*(i+.5),z,w-.32,d,tall?pick([4,5,6]):pick([2,2,3]),face,names[i]===true?fronts[shopIdx++%fronts.length]:names[i]||'',pick(colors),tall||r()>.7)}
 row(-85,-55,-12.8,10.7,1,3,['台北商场','国营早点铺',true]);
 row(-85,-55,-31.6,10.7,-1,2,[],true);
 row(-42,-13,-12.6,10,1,3,[true,'解放电影院',true]);
 row(-42,-13,-31.2,11,-1,3,[true,'武汉印刷厂',true]);
 row(1,33,-12.7,10,1,3,['江汉照相馆',true,true]);
 row(1,33,-31,11.6,-1,3,['自行车修理部',true,true]);
 row(-42,-13,12.6,10,-1,3,['滨江汽水供应点',true,true]);
 row(-42,-13,31,10.6,1,2,[],true);
 row(1,33,12.6,10,-1,3,[true,'利民食堂',true]);
 row(1,33,31,10.6,1,3,[true,true,true]);
 // Courtyard at (-71,25): keep the diagonal to the shop open and framed by laundry and an old gate.
 home(-80.3,16,9.2,15,6,1,'','#c37c5c',true);
 home(-69.7,10.85,9.8,7.3,3,1,'','#d5b28c',true);
 home(-69.6,35,29,6.7,5,-1,'','#bf805f',true);
 home(-56.7,25.5,6.1,9.2,2,-1,'','#e3be8f');
 for(let z of [-67,67])for(let a of [[-85,-55],[-42,-13],[1,33]]){
  row(...a,z-Math.sign(z)*9,12,-Math.sign(z),2,[],true);row(...a,z+Math.sign(z)*10.3,11,Math.sign(z),2,[],false)}
 for(let z of [-68,-23,23,68])for(let dz of [-6.8,6.8])home(50.2,z+dz,8.4,12,2+Math.floor(r()*2),dz>0?1:-1,'',pick(colors));
 function gate(x,z,txt){for(let u of [-1,1]){b(x+u*3.65,1.96,z,.61,3.92,.72,'#a95136');b(x+u*3.65,.41,z,.89,.82,1,'#786c5d');b(x+u*3.65,3.72,z,.91,.31,.95,linen);add(x+u*3.65,z,.7,.8)}
 b(x,3.86,z,8,.82,.64,'#b96343');b(x,4.36,z,8.73,.22,1.1,roof);for(let s of [-1,1])label(txt,x,3.86,z+s*.34,4.1,.81,'#ebd5a3',red,s<0?PI:0)}
 gate(-59.88,9.9,'台北一村');
 function washing(x,z,len,axis){let a=axis?1:0,c=axis?0:1;for(let s of [-1,1])bar(x+c*s*len/2,0,z+a*s*len/2,x+c*s*len/2,3.35,z+a*s*len/2,.087,wood);
  bar(x-c*len/2,3.15,z-a*len/2,x+c*len/2,3.15,z+a*len/2,.032,black);
  for(let i=1;i<len-1;i+=1.34){const k=i-len*.5,xx=x+c*k,zz=z+a*k,clr=pick(['#f4eacb','#d38b49','#447e91','#b44d33','#698787']);b(xx,2.58,zz,.91,1.15,.04,clr,0,a*PI/2);b(xx,2.99,zz,1.21,.38,.05,clr,0,a*PI/2)}}
 washing(-74,21.2,8.7,true);washing(-65,30.5,9,false);washing(-31,23.7,14,false);washing(18,-24,12,false);
 // Bamboo daybed, enameled washbasin, folding fan.
 function bed(x,z){for(let j=-4;j<=4;j++)b(x,.5,z+j*.119,2.46,.073,.108,'#bd9045');for(let s of [-1,1]){b(x,.44,z+.57*s,2.57,.15,.105,'#825e38');for(let k of [-1,1])b(x+1.14*k,.24,z+.49*s,.13,.48,.13,'#8e6239')}
 b(x-.85,.6,z,.53,.15,.91,'#c6d7bb');mark(disk,x+.5,.55,z,.48,1,.52,'#dfbc6a');b(x+.81,.57,z,.35,.05,.053,wood)}
 bed(-73,27.7);bed(-62,28.6);bed(18,22.3);
 // Wind-swept canopies: solid, softly lobed cores plus overlapping alpha-tested sprays.
 const spray=new T.PlaneGeometry(1,1),bark=new T.CylinderGeometry(.31,.57,1,12,5);
 const ba=bark.attributes.position;
 for(let i=0;i<ba.count;i++){let x=ba.getX(i),y=ba.getY(i),z=ba.getZ(i);ba.setXYZ(i,x+.19*Math.sin(6*y)+.08*Math.cos(z*11),y,z+.14*Math.sin(5*y))}bark.computeVertexNormals();
 const fr=document.createElement('canvas');fr.width=fr.height=192;const fc=fr.getContext('2d');
 for(let i=0;i<380;i++){
  let a=rand()*2*PI,t=Math.sqrt(rand())*80,xx=96+Math.sin(a)*t,yy=96+Math.cos(a)*t;
  fc.fillStyle=rand()<.52?'#dbdbd4':rand()<.35?'#faf9df':'#aeb0a1';fc.beginPath();fc.ellipse(xx,yy,2+rand()*3,4+rand()*8,a+rand(),0,2*PI);fc.fill()
 }
 const foliageMap=new T.CanvasTexture(fr);foliageMap.colorSpace=T.SRGBColorSpace;
 materialFor.set(spray,dressSurface(new T.MeshLambertMaterial({map:foliageMap,alphaTest:.42,side:T.DoubleSide}),snowSurface,'leaves'));
 const crown=document.createElement('canvas');crown.width=crown.height=256;const cc=crown.getContext('2d');
 cc.fillStyle='#d8dcc6';cc.fillRect(0,0,256,256);
 let frand=739113;const fleaf=()=>((frand=(Math.imul(frand,1664525)+1013904223)>>>0)/4294967296);
 for(let j=0;j<4300;j++){
  const x=fleaf()*256,y=fleaf()*256,r=1.1+fleaf()*5.8;
  cc.fillStyle=j%3===0?'#fffbd246':j%3===1?'#2b443332':'#64715446';
  cc.beginPath();cc.ellipse(x,y,r,r*.48,fleaf()*PI,0,2*PI);cc.fill();
 }
 const crownMap=new T.CanvasTexture(crown);crownMap.colorSpace=T.SRGBColorSpace;
 crownMap.wrapS=T.RepeatWrapping;
 materialFor.set(leaf,dressSurface(new T.MeshLambertMaterial({map:crownMap}),snowSurface,'leaves'));
 materialFor.set(bark,new T.MeshLambertMaterial({map:surface('stucco',256)}));
 const branches=['#386449','#526f40','#69914e','#6e8749','#839649','#518154'];
 function tree(x,z,size=1){
  if(art&&x===-74&&z===-6.12){x=-76.63;z=-6.41;}
  const k=size*(.85+r()*.24);mark(bark,x,1.78*k,z,.46*k,3.65*k,.46*k,trunk);
  for(let i=0;i<4;i++){let a=i*PI/2+rand();bar(x,.45,z,x+.4*Math.sin(a),.02,z+.4*Math.cos(a),.115,trunk)}
  for(let n=0;n<3;n++){let a=n*PI*2/3+.43,f=(1+r()*.46)*k,tx=x+Math.sin(a)*f,tz=z+Math.cos(a)*f,ty=(3.95+r()*.78)*k;
   bar(x,k*2.1,z,tx,ty,tz,.17*k,trunk);
   for(let j=0;j<8;j++){
    let angle=j*PI/4+a,dx=Math.cos(angle)*k*1.3,dz=Math.sin(angle)*k*1.3;
    if(j%4===0)bar(x+(tx-x)*.42,k*2.95,z+(tz-z)*.42,tx+dx*.76,ty+.33,tz+dz*.76,.078,trunk);
    mark(spray,tx+dx,ty+(rand()-.56)*1.88*k,tz+dz,2.25*k,1.92*k,1,branches[Math.floor(rand()*branches.length)],rand()*.8-.4,-angle+PI*.5,rand()-.5)
   }
   mark(leaf,tx,ty,tz,3.52*k,3.14*k,3.4*k,pick(branches),r(),r(),r())}
  mark(leaf,x,5.5*k,z,3.96*k,3.43*k,3.9*k,pick(branches),r(),r(),r());
  castTrees.push([x,4.86*k,z,4.47*k,4.0*k,4.34*k]);
  for(let j=0;j<9;j++){let a=j*PI*2/9;mark(spray,x+Math.sin(a)*1.6*k,(5.2+rand()*1.51)*k,z+Math.cos(a)*1.65*k,2.41*k,2.1*k,1,branches[2+j%3],rand()*.8-.6,a,rand()*.8-.4)}
  add(x,z,.38,.38);
 }
 for(let x of [-89,-74,-51,-45,-30,-10,0,13,32,42,53])for(let z of [-50,-38,-6.12,6.22,38,50])if(r()>.43&&Math.abs(x+40)>3&&Math.abs(x+4)>3)tree(x,z,.87+r()*.23);
 for(let z=-82;z<85;z+=9.6)if(Math.abs(z)>5)tree(56.4,z,.87+r()*.33);
 for(let z of [-79,-63,-53,-33,-21,-13,17,33,52,66,78])for(let x of [-52,-10,36])if(r()>.22)tree(x,z,.88+r()*.34);
 tree(-81.4,29,1.35);tree(-64.2,15.6,1.09);tree(-55.52,12.1,1.14);tree(-83.5,26.4,1.3);
 // Riverfront and floating pontoon. Upriver, the long double-deck truss spans the water.
 const stationX=68.7,stationZ=-17,stationAngle=-PI/2;
 buildOldWharf(T,scene,{x:stationX,z:stationZ,angle:stationAngle,addCollision:add,wallTexture:surface('stucco',512),snowSurface,
  sign:(_root,txt,x,y,z,w,h,o)=>label(txt,stationX-z,y,stationZ+x,w,h,o.background,o.color,stationAngle)});
 castWalls.push([stationX+1.15,1.78,stationZ,4.8,3.55,12.2]);
 // A small queue leaves the booth frontage and runs onto the edge of Yanjiang Avenue.
 panel('pave',3,66.32,.013,-17,2.72,.085,13.06,'#a8a69a');
 for(let i=0;i<6;i++){let zz=-21.55+i*2.13;
  mark(cyl,65.12,.42,zz,.061,.83,.061,'#596657');
  mark(cyl,65.12,.04,zz,.22,.07,.22,'#878679');
  if(i<5)bar(65.12,.72,zz,65.12,.72,zz+2.13,.035,'#796c4d');
 }
 for(const zz of [-23.0,-11.0])b(67.2,.056,zz,3.3,.09,.19,'#a09c8d');
 b(66.7,1.16,-8.2,.14,2.3,.14,'#4d5145');
 label('沿江大道',66.58,2.14,-8.2,1.82,.28,'#355a65','#f7edcf',-PI/2);
 const water=new T.Group(),ship=new T.Group(),tram=new T.Group();scene.add(water,ship,tram);
 ship.name='ferry';tram.name='trolleybus';water.name='长江 · 碎光';
 // Ripples, reflected clouds and the broken strip of evening sunlight.
 const rc=document.createElement('canvas');rc.width=rc.height=512;const rp=rc.getContext('2d');
 rp.fillStyle='#777c65';rp.fillRect(0,0,512,512);
 for(let n=0;n<7100;n++){
  let x=rand()*512,y=rand()*512,l=rand()*49+3;rp.strokeStyle=['#e8ddbb39','#a3a79928','#393f3c54','#a3aa8c46'][n%4];rp.lineWidth=rand()*2.5+.35;
  rp.beginPath();rp.moveTo(x,y);rp.bezierCurveTo(x+l*.38,y-1.45,x+l*.7,y+1.1,x+l,y);rp.stroke()
 }
 const riverTex=new T.CanvasTexture(rc);riverTex.wrapS=riverTex.wrapT=T.RepeatWrapping;riverTex.repeat.set(13,14);riverTex.colorSpace=T.SRGBColorSpace;
 const surfaceMesh=new T.Mesh(new T.PlaneGeometry(380,146),new T.MeshPhongMaterial({map:riverTex,bumpMap:riverTex,bumpScale:.18,specular:0xe4b99a,shininess:16,side:T.DoubleSide}));
 surfaceMesh.rotation.order='YXZ';surfaceMesh.rotation.y=PI/2;surfaceMesh.rotation.x=-PI/2;surfaceMesh.position.set(145,-.815,0);scene.add(surfaceMesh);
 for(let i=0;i<123;i++){let x=78+rand()*68,y=(rand()-.5)*(x-69)*.44;b(x,-.772,-.41*(x-72)+y,.105,.009,.6+rand()*3.25,i%3?'#d5c79c':'#f9e6ad',0,rand()*.19,0,water)}
 b(72,-.47,0,.6,1.29,194,'#80705e');
 for(let i=0;i<310;i++)b(r()*90+74,-.79,r()*247-124,.09+r()*.23,.035,.6+r()*5,pick(['#8d9984','#adb9a5','#e4c890','#6a766a']),0,r()*.05,0,water);
 for(let n=-23;n<24;n++){if(Math.abs(n)<2)continue;b(71.27,.48,n*3.7,.32,1.01,.31,linen);if(n!==-2)for(let yy of [.53,.9])b(71.27,yy,n*3.7+1.85,.12,.1,3.72,'#54726a')}
 b(78,-.18,0,12,.49,5.9,'#805538');for(let s of [-1,1]){b(78,.68,s*2.88,12,.09,.1,'#406164');for(let i=0;i<5;i++)b(72+i*2.7,.39,s*2.88,.14,.73,.14,cream)}
 b(85,-.38,0,6,.84,18,'#676452');b(85,3.1,0,6.25,.24,17.5,'#4f665e');
 for(let s of [-1,1])for(let j=-2;j<3;j++)b(85+s*2.7,1.55,j*3.9,.18,3.15,.18,red);
 for(let s of [-1,1])b(69.6,2.16,s*3.64,.51,4.28,.54,'#d7b68e');b(69.6,4.2,0,.57,1.36,8.6,navy);label('民生路客运码头',69.29,4.2,0,8.42,1.29,navy,cream,-PI/2);
 // Upstream in the compressed scene; both road and railway decks are modeled.
 // Use the same two fairways for navigation and pier placement. A skewed
 // 4.55 x 10.58 m pier cap projects 4.12 m to each side in X; the rolling
 // hull occupies up to 3.56 m on either side of its path. Allow 9 m per side.
 // This retains the original bridge ends and all nine compressed spans.
 const riverAxis=120,R=18,nearLane=riverAxis-R,farLane=riverAxis+R,halfChannel=9;
 const bridgeFrom=[73,98],bridgeTo=[170,58],pierXs=[bridgeFrom[0]];
 function spansTo(end,count){
  const start=pierXs[pierXs.length-1];
  for(let i=1;i<=count;i++)pierXs.push(start+(end-start)*i/count);
 }
 spansTo(nearLane-halfChannel,2);spansTo(nearLane+halfChannel,1);
 spansTo(farLane-halfChannel,2);spansTo(farLane+halfChannel,1);
 spansTo(bridgeTo[0],3);
 buildWuhanBridge(T,scene,bridgeFrom,bridgeTo,-.815,snowSurface,pierXs);
 // Across the compressed river: a low bank, warehouses and little rows of worker housing, not a contemporary skyline.
 const afar=new T.Group();scene.add(afar);
 b(170,-.19,0,21,.88,294,'#81766b',0,0,0,afar);
 b(159.6,.32,0,.8,1.3,292,'#766e62',0,0,0,afar);
 for(let i=0;i<19;i++)mark(hill,190+r()*25,1,-120+i*14,46+r()*18,12+r()*15,42,'#61746a',0,0,0,afar);
 const farLampSlots=[];
 for(let i=0;i<32;i++){
  let x=163+rand()*14,z=-127.5+i*8.1,w=5+rand()*6,d=4.1+rand()*3.2,h=2.9+Math.floor(rand()*4)*1.35;
  const tint=['#877d6e','#a69b7d','#ad9679','#918474','#b19c81'][i%5];
  b(x,h*.5,z,w,h,d,tint,0,0,0,afar);b(x,h+.10,z,w+.52,.20,d+.62,'#65615b',0,0,0,afar);
  for(let j=0;j<3;j++)b(x-w*.5-.035,1.35,z+d*(j-1)*.265,.05,.72,.79,'#4e5958',0,0,0,afar);
  if(i%3!==1)farLampSlots.push([x-w*.5-.08,1.48,z]);
  if(i%7===2)mark(cyl,x+.9,h+2.7,z,.62,5.4,.62,'#696761',0,0,0,afar);
 }
 const farLampMat=new T.MeshBasicMaterial({color:0xffcc86,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
 const farLamps=new T.InstancedMesh(new T.BoxGeometry(.055,.41,.49),farLampMat,farLampSlots.length);
 farLampSlots.forEach(([x,y,z],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);dummy.updateMatrix();farLamps.setMatrixAt(i,dummy.matrix);});
 farLamps.computeBoundingSphere();afar.add(farLamps);
 const riverSnow=new T.Color('#91a6b0'),winterShine=new T.Color('#a6b7bf'),summerShine=new T.Color('#e4b99a');
 const riverWet=new T.Color('#a6a59a'),riverClear=new T.Color('#ffffff'),riverDusk=new T.Color('#ddcca9');

 const B=(x,y,z,w,h,d,c,target=ship)=>b(x,y,z,w,h,d,c,0,0,0,target);
 // Lofted steel hull: rounded stern, tapered bow, real rim and boot stripe.
 function hull(radius,height,Y,colour){
  let shape=new T.Shape();shape.moveTo(-3.2,9.7);shape.quadraticCurveTo(-3.25,12.6,0,12.9);shape.quadraticCurveTo(3.25,12.6,3.2,9.7);shape.lineTo(3.2,-7.8);shape.quadraticCurveTo(3.14,-11.9,0,-14.1);shape.quadraticCurveTo(-3.14,-11.9,-3.2,-7.8);shape.closePath();
  let g=new T.ExtrudeGeometry(shape,{depth:height,curveSegments:10,bevelEnabled:true,bevelSegments:3,bevelSize:.055,bevelThickness:.035});
  const m=new T.Mesh(g,new T.MeshLambertMaterial({color:colour}));m.scale.set(radius,radius,1);m.rotation.x=PI/2;m.position.y=Y;ship.add(m)
 }
 hull(1,2.07,1.12,'#233e43');hull(1.016,.27,-.19,'#963a27');hull(1.036,.15,1.19,'#e3ceb0');
 const lifesaver=new T.TorusGeometry(.345,.085,8,24);
 // The pointed forward end has a tapered safety rail and a raked jackstaff.
 // At the stern a red pennant trails along +Z, the same side as the foam.
 bar(0,1.19,-13.37,0,2.95,-13.72,.087,linen,ship);
 B(0,2.91,-13.71,.18,.15,.18,'#cc8c37');
 bar(0,1.28,11.88,0,4.4,12.45,.111,linen,ship);
 B(0,4.03,13.25,.067,.79,1.62,'#b72d25');
 for(let side of [-1,1]){
  const rail=[[3.24,-9.94],[2.64,-11.14],[1.49,-12.61],[0,-13.82]];
  for(let n=0;n<rail.length-1;n++){
   const [x1,z1]=rail[n],[x2,z2]=rail[n+1];
   bar(side*x1,1.16,z1,side*x1,2.04,z1,.065,linen,ship);
   for(let h of [1.56,2.04])bar(side*x1,h,z1,side*x2,h,z2,.067,linen,ship)
  }
  for(let j of [-6,0,6])mark(lifesaver,side*3.37,2.14,j,1,1,1,'#d14b2b',0,PI/2,0,ship);
  for(let j=-10;j<=10;j++)if(Math.abs(j)>1||side===1)B(side*3.3,1.7,j,.042,.94,.042,linen);
  for(let yy of [1.63,2.13])for(let end of [-1,1])B(side*3.3,yy,end*5.72,.06,.06,8.76,linen);
  for(let j=-8;j<=8;j+=2)mark(cyl,side*3.23,.6,j,.41,.09,.41,navy,0,0,PI/2,ship);
 }
 B(0,5.89,-4.68,4.15,1.46,3.53,linen);B(0,6.69,-4.68,4.66,.17,3.87,roof);
 for(let side of [-1,1]){B(side*2.09,6,-4.68,.08,.7,2.74,navy);for(let j=0;j<2;j++)B((.45+j*.96)*side,6,-6.48,.81,.71,.09,navy)}
 B(0,7.36,-4.68,.066,1.44,.066,black);B(0,7.9,-4.04,.04,.64,1.2,red);
 for(let j=0;j<4;j++)B(0,5.31+j*.42,2.88,1.87,.12,2.04,j===2?cream:red);
 for(let i=0;i<2;i++){let y=1.26+i*1.95;B(0,y,0,6.91,.24,23-i*4,linen);B(0,y+1,0,5.8,1.92,19-i*3,linen);for(let s of [-1,1]){for(let j=-5+i;j<=5-i;j++)B(s*2.94,y+1.1,j*1.66,.11,.96,1.12,navy);B(s*3.1,y+.34,0,.24,.17,19-i*3,red)}}
 B(0,5.12,0,6,.24,17,roof);B(0,6,3,1.5,2.1,1.8,red);B(0,7,3,1.65,.48,1.96,black);B(0,6.54,-5,.15,2.85,.15,linen);
 B(0,1.56,0,8.5,2.59,2.33,'#287674',tram);B(0,2.22,0,8.54,1.46,2.38,linen,tram);B(0,2.96,0,8.72,.21,2.44,'#bdb195',tram);
 for(let s of [-1,1]){for(let n=-3;n<4;n++)B(n*1.16,2.28,s*1.205,1.01,1.07,.075,'#334b4b',tram);B(4.31*s,2.26,0,.1,1.14,2.16,black,tram);for(let f of [-1,1]){mark(cyl,2.65*s,.48,1.13*f,.98,.24,.98,black,PI/2,0,0,tram);bar(-1,3,f*.34,-4.3,5.9,f*.34,.049,'#34342a',tram)}}
 for(let side of [-1,1]){
  B(0,1.31,side*1.21,8.44,.17,.053,'#f1e4c2',tram);B(0,1.53,side*1.22,8.42,.058,.042,'#9f4232',tram);
  for(let sign of [-1,1]){mark(cyl,2.65*side,.48,1.264*sign,.59,.055,.59,'#72756b',PI/2,0,0,tram);
   mark(cyl,4.302*sign,1.04,.87*side,.27,.095,.27,sign>0?'#ffdaa7':'#ab3a35',0,0,PI/2,tram)}
  B(side*4.32,.63,0,.188,.185,2.5,'#969080',tram)
 }
 for(let s of [-1,1])b(-24,5.97,-2.65+s*.34,178,.047,.047,black);
 for(let x=-96;x<59;x+=20){mark(cyl,x,3.2,-5.84,.21,6.4,.21,'#716755');b(x,5.99,-4.08,.085,.12,4.75,'#51483d');b(x,5.84,-1.86,.39,.16,.73,linen)}
 // Battered wooden pontoon, hinged gangway, mooring bitts and cargo landing.
 const rampPivot=new T.Group(),chocks=new T.Group(),cargoHook=new T.Group();
 rampPivot.name='客运趸船 · 登轮跳板';rampPivot.position.set(87.12,.15,0);
 chocks.name='系缆';cargoHook.name='货栈 · 钢丝吊具';scene.add(rampPivot,chocks,cargoHook);
 for(let k=0;k<22;k++)b(72.23+k*.462,.093,0,.437,.065,5.75,k%4===0?'#a17a52':'#977052');
 for(let k=0;k<30;k++)b(85,.097,-8.67+k*.594,5.98,.107,.57,k%3?'#a48967':'#9b775a');
 for(let j of [-1,1]){
  // Railings on the long edges leave a clear central passage.
  for(let sign of [-1,1]){
   let xx=85+sign*2.85;
   for(let y of [.56,1.03])b(xx,y,j*5.2,.068,.072,6.78,'#457674');
   for(let k=1;k<6;k++)b(xx,.59,j*(1.64+k*1.31),.054,.91,.054,linen)
  }
  for(let q=0;q<4;q++){
   const zz=j*(2.77+q*1.8);
   mark(lifesaver,88.15,-.15,zz,1.22,1.22,1.22,'#242c30',0,PI/2);
   bar(88.16,.22,zz,87.7,.31,zz,.049,'#685541')
  }
  for(let xx of [82.4,87.5]){
   mark(cyl,xx,.355,j*8.21,.29,.45,.29,'#2d3a3c');mark(cyl,xx,.58,j*8.21,.41,.12,.41,roof)
  }
  bar(87.48,.56,j*8.21,89.54,1.23,j*9.54,.059,'#b09561',chocks);
  bar(87.48,.56,j*8.21,89.54,1.23,j*6.64,.054,'#b09561',chocks);
  b(78,1.09,j*2.8,10.7,.11,.11,linen);
  for(let i=0;i<7;i++)bar(72.33+i*1.54,.19,j*2.79,73.82+i*1.54,1.08,j*2.79,.072,'#2c615f')
 }
 for(let k=0;k<10;k++)B(.12+k*.219,0,0,.203,.095,1.89,'#ae8f61',rampPivot);
 for(let j of [-1,1]){
  B(1.1,-.045,j*.84,2.23,.126,.085,'#655840',rampPivot);
  B(1.1,.079,j*.87,2.23,.088,.058,'#d3b06b',rampPivot)
 }
 for(let i=-5;i<=5;i++){b(85,3.26,i*1.59,6.56,.1,.081,'#9b8266');for(let j of [-1,1])bar(85+j*2.97,2.99,i*1.59,85,3.75,i*1.59,.089,'#374947')}
 for(let side of [-1,1])b(85+side*1.59,3.5,0,3.37,.14,17.78,'#526966',0,0,-side*.24);
 for(let j of [-1,1]){
  const zz=j*9.1;
  for(let k=0;k<4;k++)bar(72.85+k*2.14,-1,zz,72.85+k*2.14,1.2,zz,.29,'#523e2c');
  bar(72.85,.88,zz,81.76,.66,zz,.071,'#8a7154');
  b(84.93,.61,zz,5.44,.12,.072,'#2c5149')
 }
 // Timber freight wharf, side gantry crane, capstans and crates tied with iron straps.
 b(78,-.14,-26,12.6,.54,18.9,'#756047');
 for(let j=0;j<19;j++)b(78,.167,-34.9+j*1.01,12.58,.069,.977,j%4?'#997554':'#805b41');
 for(let side of [-1,1])for(let k=0;k<7;k++){
  let xx=78+side*5.95,zz=-34.4+k*2.82;mark(cyl,xx,-.098,zz,.42,1.86,.42,'#53463e');mark(cyl,xx,.793,zz,.5,.16,.5,'#3e3e36');
  if(side===1)mark(lifesaver,84.33,-.16,zz,1,1,1,black,0,PI/2)
 }
 const iron='#615a45',steel='#986439';
 for(let xx of [76.7,80.2])for(let zz of [-28.5,-24.5]){
  bar(xx,.27,zz,78.45+(xx-78.45)*.63,4.7,-26.5+(zz+26.5)*.48,.26,iron);
  b(xx,.4,zz,.72,.42,.74,black)
 }
 b(78.45,4.64,-26.5,3.78,.42,3.12,steel);mark(cyl,78.45,5,-26.5,2.74,.67,2.74,iron);
 b(78.5,5.96,-26.5,2.08,1.76,2.1,'#b88040');b(78.5,6.48,-26.5,2.16,.7,2.14,'#334847');b(78.5,6.97,-26.5,2.41,.18,2.34,iron);
 for(let sign of [-1,1]){
  let z=-26.5+.56*sign;
  for(let h of [0,.72])bar(79.24,5.33+h,z,87.26,11.8+h,z,.132,steel);
  for(let i=0;i<9;i++){
   let a=79.24+i*.891,b0=5.33+i*.719;bar(a,b0+(i%2?.72:0),z,a+.89,b0+.719+(i%2?0:.72),z,.104,iron)
  }
  bar(76.85,5.32,z,77.75,9.75,z,.17,iron);bar(77.75,9.75,z,87.26,12.52,z,.058,black);bar(77.75,9.75,z,75.3,5.54,z,.079,black);
  bar(87.25,12.45,z,87.25,12.45,z+sign*.07,.42,iron)
 }
 b(75.98,5.33,-26.5,2.42,1.25,2.4,iron);
 const cable=new T.Mesh(cyl,new T.MeshLambertMaterial({color:0x39352e}));cable.scale.set(.067,6,.067);cable.position.set(87.24,9.28,-26.5);scene.add(cable);
 cargoHook.position.set(87.24,6.4,-26.5);B(0,0,0,.38,.41,.32,steel,cargoHook);
 mark(lifesaver,0,-.36,0,.61,.61,.6,black,0,PI/2,0,cargoHook);
 for(let i=0;i<20;i++){
  let x=73.4+(i%4)*1.42,z=-33.43+(Math.floor(i/4)%3)*1.15,y=.771+1.08*Math.floor(i/12);
  b(x,y,z,1.33,1.045,1,i%3?'#bd8650':'#956538');
  for(let j of [-1,1]){b(x+j*.38,y,z,.068,1.08,1.04,iron);bar(x-.52,y-.42,z+j*.514,x+.52,y+.42,z+j*.514,.075,'#d8ab6c')}
 }
 // A moored wooden skiff with a half bamboo awning. The river keeps a working
 // silhouette while the scheduled ferry is around the far bend.
 const skiff=new T.Group();skiff.name='泊岸篷船';scene.add(skiff);skiff.position.set(75.75,-.49,21.25);
 const skiffHull=new T.Shape();skiffHull.moveTo(0,-5.55);
 skiffHull.bezierCurveTo(1.63,-3.4,1.39,3.2,.71,4.64);
 skiffHull.lineTo(-.71,4.64);skiffHull.bezierCurveTo(-1.39,3.2,-1.63,-3.4,0,-5.55);
 const dinghy=new T.Mesh(new T.ExtrudeGeometry(skiffHull,{depth:.56,curveSegments:10,bevelSize:.07,bevelThickness:.065,bevelSegments:2}),new T.MeshLambertMaterial({color:'#764124'}));
 dinghy.rotation.x=PI/2;dinghy.position.y=.47;skiff.add(dinghy);
 const canopyGeom=new T.CylinderGeometry(1.14,1.14,4.62,18,1,true,-PI/2,PI);
 const canopy=new T.Mesh(canopyGeom,new T.MeshLambertMaterial({color:'#b59159',side:T.DoubleSide}));
 canopy.rotation.x=-PI/2;canopy.position.set(0,.58,.77);skiff.add(canopy);
 for(let j=-3;j<=3;j++){
  let z=.77+j*.74;
  for(let n=0;n<8;n++){let a=n*PI/8,c=(n+1)*PI/8;
   bar(1.16*Math.cos(a),.58+1.16*Math.sin(a),z,1.16*Math.cos(c),.58+1.16*Math.sin(c),z,.043,'#69432a',skiff)}
 }
 for(let j=-3;j<=3;j++)B(0,.56,-2.84+j*.31,1.51,.1,.27,j%2?'#916037':'#a0784e',skiff);
 bar(-.67,.63,3.6,2.53,-.22,6.1,.088,wood,skiff);
 bar(72.03,.65,16.3,75.75,.14,16.09,.05,'#a2885e');
 bar(72.03,.65,26.71,75.75,.14,25.47,.05,'#a2885e');
 // Foam texture uses a narrow source at the drive and two lines opening aft.
 const foam=document.createElement('canvas');foam.width=384;foam.height=512;
 const foil=foam.getContext('2d');
 for(let i=0;i<7600;i++){
  const u=rand(),side=rand()>.5?1:-1,rail=rand()<.69;
  const x=192+side*(rail?(42+u*134+(rand()-.5)*(13+u*42)):((rand()+rand())*.5)*(11+u*57));
  const y=u*508+(rail?0:74);if(y>508)continue;
  foil.fillStyle='rgba(224,245,232,'+((1-y/512)*(.16+rand()*.76))+')';foil.beginPath();
  foil.ellipse(x,y,rand()*4+.45,rand()*2+.68,side*.48,0,PI*2);foil.fill()
 }
 const foamMap=new T.CanvasTexture(foam);foamMap.colorSpace=T.SRGBColorSpace;
 const wakeMat=new T.MeshBasicMaterial({map:foamMap,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const wake=new T.Group(),foamPlane=new T.Mesh(new T.PlaneGeometry(25,30),wakeMat);
 foamPlane.rotation.x=-PI/2;foamPlane.position.z=23.6;wake.add(foamPlane);wake.name='ferry-wake';scene.add(wake);
 const glintMap=riverTex.clone();glintMap.repeat.set(10,10);glintMap.needsUpdate=true;
 const veil=new T.Mesh(surfaceMesh.geometry,new T.MeshBasicMaterial({map:glintMap,color:0xc9c1a2,opacity:.13,transparent:true,depthWrite:false,side:T.DoubleSide}));
 veil.rotation.copy(surfaceMesh.rotation);veil.position.set(145,-.795,0);scene.add(veil);
 // Soft contact shadows. Baked footprints avoid an expensive real-time shadow pass on mobile.
 const shv=[],sind=[];function shadowPoly(points,yy=.034){let N=shv.length/3;for(let [x,z] of points)shv.push(x,yy,z);for(let i=1;i<points.length-1;i++)sind.push(N,N+i,N+i+1)}
 function patch(x,z,w,d,yy=.034){let pts=[];for(let i=0;i<11;i++){let a=i*2*PI/11,rad=.88+r()*.22;pts.push([x+Math.cos(a)*w*rad,z+Math.sin(a)*d*rad])}shadowPoly(pts,yy)}
 for(let u of solids){let {x,z,w,d}=u;if(w>4&&d>4){let l=x-w/2,h=x+w/2,n=z-d/2,f=z+d/2,A=2.45,D=3;shadowPoly([[l,n],[h,n],[h+A,n+D],[h+A,f+D],[l+A,f+D],[l,f]])}
  if(w<.4){patch(x+1.55,z+1.74,2.95,2.65);patch(x+.34,z+.31,.88,.71);for(let i=0;i<5;i++)patch(x+1.05+r()*3.3,z+r()*3.6,r()*.92+.25,r()*.69+.31)}}
 for(let x=-96;x<59;x+=20)shadowPoly([[x,-5.95],[x+.15,-5.95],[x+3.57,-1.41],[x+3.41,-1.41]]);
 const shadowGeo=new T.BufferGeometry();shadowGeo.setAttribute('position',new T.Float32BufferAttribute(shv,3));shadowGeo.setIndex(sind);
 const contactShadowMat=new T.MeshBasicMaterial({color:'#3e2a23',transparent:true,opacity:.175,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 world.add(new T.Mesh(shadowGeo,contactShadowMat));
 // Enamel pots, hand carts, pine crates and glass bottles, independent of the mission actors.
 function cart(x,z,txt,paint,canopy){b(x,.8,z,1.88,.81,.96,paint);b(x,1.24,z,2.07,.09,1.07,'#ebd5a4');
 for(let s of [-1,1]){mark(cyl,x-.4,.41,z+s*.52,.78,.084,.78,black,PI/2);mark(cyl,x-.4,.41,z+s*.588,.56,.04,.56,'#a99564',PI/2);
 b(x+.82,.27,z+s*.39,.08,.54,.08,wood);b(x+1.25,1,z+s*.38,.8,.071,.072,wood);label(txt,x,.88,z+s*.492,1.69,.49,cream,red,s<0?PI:0)}
 if(canopy){for(let side of [-1,1])b(x+side*.84,1.89,z,.071,1.66,.071,wood);for(let i=0;i<8;i++)b(x+(i-3.5)*.29,2.65,z,.294,.092,1.57,i%2?paint:cream,.085);mark(cyl,x-.38,1.52,z,.59,.49,.59,'#8b968e');mark(cyl,x-.38,1.79,z,.64,.057,.64,'#ced0b9');for(let i=0;i<4;i++)mark(cone,x+.41,1.4+i*.086,z,.34,.25,.34,linen,PI)}}
 cart(-49.55,9.92,'热汤粉','#b5412a',true);cart(-4.43,45.09,'绿豆冰棒','#4a8a89',false);
 for(let i=0;i<3;i++){let x=-38.38+i*1.14,z=5.3;b(x,.29,z,1.04,.5,.72,wood);for(let dz of [-.39,.39])for(let y of [.19,.44])b(x,y,z+dz,1.075,.15,.055,ochre);
 for(let a of [-1,0,1])for(let j of [-1,1]){let xx=x+a*.284,zz=z+j*.14;mark(cyl,xx,.67,zz,.214,.5,.214,i%2?'#dd8934':'#688d57');mark(cyl,xx,.976,zz,.112,.24,.112,'#568568');mark(cyl,xx,1.09,zz,.135,.04,.135,cream)}}
 function stool(x,z){for(let j of [-1,1])for(let k of [-1,1])b(x+j*.22,.21,z+k*.19,.069,.42,.069,wood);b(x,.48,z,.58,.11,.52,'#ac6833')}
 stool(-51.4,8);stool(-51.6,9.4);stool(-67,26);stool(41.4,44.2);stool(-2.67,-37);stool(-1.81,-37);
 for(let j=0;j<3;j++)mark(cyl,-2.46,.13+j*.222,-36.18,.96,.21,.96,'#333935');
 for(let [x,z,txt] of [[-52,5.4,'台北路'],[-10,-5.5,'江汉路'],[43.66,-5.5,'民生路'],[-10,39.13,'汉正街']]){
  b(x,1.82,z,.083,3.64,.083,'#454f49');b(x,3.45,z,2.25,.73,.13,navy);for(let s of [-1,1])label(txt,x,3.46,z+s*.079,2.18,.689,navy,'#f6f1d2',s>0?0:PI)}
 for(const [kind,m] of surfaces){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(m.vs,3));geo.setAttribute('uv',new T.Float32BufferAttribute(m.uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(m.cs,3));geo.setIndex(m.ix);geo.computeVertexNormals();
  const tex=surface(kind);
  const isRoad=kind==='tarmac',isPave=kind==='pave',mason=!isRoad&&!isPave;
  const mtl=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:mason?.038:isRoad?.021:.042,
   vertexColors:true,roughness:isRoad?.86:isPave?.82:.94});
  const obj=new T.Mesh(geo,dressSurface(mtl,snowSurface,isRoad?'road':isPave?'stone':'structure'));
  obj.receiveShadow=true;obj.name='纹理 · '+kind;world.add(obj)
 }
 surfaces.clear();
 const atlas=new T.CanvasTexture(cv);if(T.SRGBColorSpace)atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(verts,3));sg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));sg.setIndex(indices);
 const signMaterial=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,toneMapped:false});
 world.add(new T.Mesh(sg,signMaterial));
 const hsg=new T.BufferGeometry();hsg.setAttribute('position',new T.Float32BufferAttribute(heroLabel.vs,3));hsg.setAttribute('uv',new T.Float32BufferAttribute(heroLabel.uv,2));hsg.setIndex(heroLabel.ix);
 heroFront13.add(new T.Mesh(hsg,signMaterial));
 // Cheap, invisible proxies cast moving sun shadows without rendering all the facade and foliage geometry twice.
 const shadowOnly=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
 for(const [geo,items] of [[cube,castWalls],[new T.IcosahedronGeometry(.5,1),castTrees]]){
  const proxies=new T.InstancedMesh(geo,shadowOnly,items.length);proxies.castShadow=true;proxies.name='solar silhouettes';
  items.forEach(([x,y,z,w,h,d],i)=>{
   dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(w,h,d);dummy.updateMatrix();proxies.setMatrixAt(i,dummy.matrix);
  });
  proxies.computeBoundingSphere();world.add(proxies);
 }
 for(const [target,geos] of batch)for(const [g,entries] of geos){let mesh=new T.InstancedMesh(g,materialFor.get(g)||white,entries.length);entries.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)});mesh.computeBoundingSphere?.();target.add(mesh)}
 batch.clear();
 // Continuous one-way route. The pointed end of the keel is local -Z.
 const straight=118,arc=PI*R,route=straight*4+2*arc;
 const knots=5.8,ramp=9,berth=10,travel=route/knots+ramp,voyageSeconds=travel+berth;
 const turnEnd=straight+arc,returnStart=turnEnd+straight*2;
 const smooth=x=>x*x*(3-2*x);
 function sail(t){
  let phase=((t-11)%voyageSeconds+voyageSeconds)%voyageSeconds;
  const ride=phase-berth,rem=travel-ride;
  let s=0,speed=0;
  if(ride>0&&ride<ramp){s=knots*ride*ride/(2*ramp);speed=ride/ramp}
  else if(ride>=ramp&&rem>ramp){s=knots*(ride-ramp/2);speed=1}
  else if(ride>0){s=route-knots*rem*rem/(2*ramp);speed=rem/ramp}
  let x,z,vx,vz;
  if(s<straight||s>=returnStart+arc){
   z=s<straight?-s:route-s;
   // Keep the full ~15 m bow/stern clear before swinging: past the pontoon
   // (z=9) on return, past the overhanging cargo crane (z=-26.5) outbound.
   // The eased curve and its tangent join both straights at zero curvature.
   const dockX=92.55,run=36,lead=z<0?43:25;
   const f=Math.max(0,Math.min(1,(Math.abs(z)-lead)/run));
   x=dockX+(nearLane-dockX)*f*f*f*(10+f*(6*f-15));
   vx=-Math.sign(z)*(nearLane-dockX)*30*f*f*(1-f)*(1-f)/run;vz=-1;
  }else if(s<turnEnd){
   let a=(s-straight)/R;x=riverAxis-R*Math.cos(a);z=-straight-R*Math.sin(a);vx=Math.sin(a);vz=-Math.cos(a)
  }else if(s<returnStart){x=farLane;z=s-turnEnd-straight;vx=0;vz=1}
  else{let a=(s-returnStart)/R;x=riverAxis+R*Math.cos(a);z=straight+R*Math.sin(a);vx=-Math.sin(a);vz=Math.cos(a)}
  const yaw=Math.atan2(-vx,-vz);
  ship.position.set(x,.044*Math.sin(t*1.58),z);ship.rotation.set(0,yaw,.012*Math.sin(t*.86),'YXZ');
  // Horizontal foam follows the stern but stays at water level as the hull rolls.
  wake.position.set(x,-.744,z);wake.rotation.y=yaw;wake.visible=speed>.018;
  wake.scale.z=.12+.88*speed;foamPlane.position.z=15+8.6/wake.scale.z;
  wakeMat.opacity=Math.min(.9,speed*1.3)*(.88+.09*Math.sin(t*2.9));
  const board=phase<berth?Math.min(1,phase/1.7,(berth-phase)/1.7):0;
  rampPivot.rotation.z=1.38-.863*smooth(board);
  chocks.visible=phase<berth&&board>.7;
 }
 const update=(t,dt,env)=>{
  tram.position.set(-101+(t*5.3+29)%168,0,-2.65);sail(t);
  riverTex.offset.x=(t*.029)%1;riverTex.offset.y=(t*.009)%1;water.position.z=Math.sin(t*.51)*1.7;water.position.y=Math.sin(t*1.3)*.017;
  glintMap.offset.x=t*.017%1;glintMap.offset.y=-t*.013%1;
  if(env){
   farLampMat.opacity=env.lamps*.73;farLamps.visible=env.lamps>.09;
   surfaceMesh.material.color.copy(riverClear).lerp(riverDusk,env.dusk*.36).lerp(riverWet,env.rain*.49);
   const snow=env.snow||0;
   snowSurface.value=snow;contactShadowMat.opacity=.175-.114*snow;
   surfaceMesh.material.bumpScale=.20-.055*snow;
   surfaceMesh.material.color.lerp(riverSnow,snow*.87);
   surfaceMesh.material.specular.copy(summerShine).lerp(winterShine,snow);
   veil.material.opacity=(.10+.08*env.sun+.035*env.wet)*(1-snow*.58);
   water.visible=snow<.75;
  }
  skiff.position.y=-.49+.062*Math.sin(t*1.82);skiff.rotation.z=.027*Math.sin(t*1.46);
  cargoHook.position.y=6.35+1.35*Math.sin(t*.39);cable.scale.y=12.45-cargoHook.position.y;cable.position.y=12.45-cable.scale.y/2;
 };
 update(0,0);return {solids,update,ship,voyageSeconds,snowSurface,heroFront13,sideFront13};
}
