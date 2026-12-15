export const W=680,H=940;
function random(seed){return()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;}
function path(c,p,col,edge,w=1){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=col;c.fill();if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke();}}
function line(c,x,y,z,t,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(z,t);c.strokeStyle=color;c.lineWidth=w;c.stroke();}
function dot(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=col;c.fill();}
const coords={
 village:[[111,760],[205,682],[270,592],[346,522],[423,453],[484,368],[566,295]],
 town:[[113,763],[163,660],[282,525],[408,460],[436,377],[501,285],[620,190]],
 cliff:[[102,795],[156,718],[247,622],[326,575],[413,422],[469,356],[557,239],[612,156]],
 valley:[[130,761],[195,682],[233,566],[355,518],[430,442],[472,382],[532,255],[625,195]],
 practice:[[121,758],[204,672],[278,574],[352,489],[435,432],[490,345],[522,250],[590,160]],
 bottle:[[115,776],[196,697],[274,620],[357,560],[410,488],[466,378],[523,268],[590,180]]
};
export function pathDistance(ch,x,y){const points=coords[ch.id];let m=1e3;for(let i=1;i<points.length;i++){
 const [a,b]=points[i-1],[u,v]=points[i],j=Math.min(1,Math.max(0,((x-a)*(u-a)+(y-b)*(v-b))/((u-a)**2+(v-b)**2)));
 m=Math.min(m,Math.hypot(x-(a+j*(u-a)),y-(b+j*(v-b))));}return m;}
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
function tree(c,x,y,r,roll,map){
 const night=map==='practice';
 dot(c,x+14*r,y+1*r,18*r,8*r,'#18261f55');
 line(c,x,y+3*r,x-4*r,y-26*r,night?'#344444':'#4d4535',3*r);
 line(c,x-4*r,y-11*r,x-17*r,y-32*r,'#493e31',2*r);
 if(map==='cliff'||map==='valley'){
  for(let i=0;i<5;i++){const xx=x+(i-2)*6*r,a=y-56*r-roll()*19*r;
   line(c,xx,y,xx+(i-3)*2*r,a,night?'#abb59b':'#607956',1.2*r);
   for(let j=0;j<3;j++){const yy=a+j*11*r;
    path(c,[xx-1,yy+6*r,xx+13*r,yy-8*r,xx+15*r,yy-6*r,xx+5*r,yy+8*r],night?'#425752':'#344f3c');
    path(c,[xx-1,yy+7*r,xx-15*r,yy-5*r,xx-17*r,yy-2*r,xx-12*r,yy+5*r],night?'#48574d':'#446347');
   }
  }
 }else{
  for(let i=0;i<7;i++){const rx=(8+roll()*10)*r,xx=x+(roll()-.5)*37*r,yy=y-(22+roll()*22)*r;
   dot(c,xx,yy,rx,rx*.63,night?['#3d504b','#536053','#283d3c'][i%3]:['#445b41','#596a41','#6d754b','#364e3b'][i%4]);dot(c,xx-3*r,yy-3*r,rx*.7,rx*.35,night?'#83957b25':'#b8ad6731');
  }
 }
}
function cottage(c,x,y,s,urban,lit,roll){
 const roof=urban?'#465149':'#77704d';
 dot(c,x+13*s,y+27*s,70*s,24*s,'#1f282163');
 path(c,[x-45*s,y-9*s,x+45*s,y-9*s,x+42*s,y+28*s,x-43*s,y+28*s],lit?'#99815e':'#aa9169','#5c5544',1.5);
 path(c,[x+22*s,y-9*s,x+45*s,y-9*s,x+42*s,y+28*s,x+21*s,y+28*s],lit?'#6c6655':'#89785b');
 const ridge=[x-50*s,y-11*s,x-33*s,y-49*s,x+32*s,y-49*s,x+51*s,y-11*s];
 path(c,ridge,roof,'#4a4837',2.4*s);
 for(let j=0;j<7;j++){const yy=y-(44-j*4.7)*s;line(c,x-(35+j*2.4)*s,yy,x+(33+j*2.55)*s,yy,urban?'#a49d736e':'#c1ac6b83',.95*s);}
 for(let j=0;j<17;j++){const xx=x+(roll()-.5)*66*s,yy=y-(16+roll()*27)*s;line(c,xx,yy,xx-1*s,yy+3*s,'#3e483b6b',.68*s);}
 rect(c,x-17*s,y+3*s,15*s,25*s,'#4b3d2e');rect(c,x+12*s,y+2*s,18*s,13*s,'#564d38');line(c,x+21*s,y+4*s,x+21*s,y+15*s,'#c6ad73',1);
 if(lit){dot(c,x+22*s,y+9*s,22*s,17*s,'#ffbf5f2b');rect(c,x+13*s,y+3*s,16*s,10*s,'#eec37b');}
 for(let j=0;j<5;j++)line(c,x+(-41+17*j)*s,y+29*s,x+(-32+17*j)*s,y+29*s,'#dad1a1',1.5*s);
}
function stone(c,x,y,s,shade){
 dot(c,x+10*s,y+10*s,25*s,10*s,'#222d2860');
 path(c,[x-23*s,y+8*s,x-18*s,y-7*s,x-2*s,y-14*s,x+17*s,y-12*s,x+25*s,y+2*s,x+19*s,y+12*s,x-7*s,y+14*s],shade,'#405148',.9);
 path(c,[x-18*s,y-7*s,x-3*s,y-13*s,x+16*s,y-11*s,x+1*s,y-3*s,x-17*s,y+1*s],'#d3c4a145');
}
export function paint(ch,index){
 const cn=document.createElement('canvas');cn.width=W;cn.height=H;const c=cn.getContext('2d'),[dark,mid,light]=ch.color;
 const r=random(195311+index*6133),grad=c.createLinearGradient(0,0,W,H);grad.addColorStop(0,dark);grad.addColorStop(.62,mid);grad.addColorStop(1,'#655649');c.fillStyle=grad;c.fillRect(0,0,W,H);
 for(let i=0;i<160;i++){const x=r()*W,y=r()*H,rr=15+r()*96;dot(c,x,y,rr,rr*.19,i%3===0?'#ded4aa0d':'#172b2511');}
 const p=coords[ch.id];
 for(const [ww,col] of [[119,'#534c3736'],[86,'#283a2c39'],[66,light],[51,ch.id==='practice'?'#747478':'#a19265']]){
  c.beginPath();c.moveTo(...p[0]);p.slice(1).forEach(v=>c.lineTo(...v));c.lineJoin='round';c.lineCap='round';c.lineWidth=ww;c.strokeStyle=col;c.stroke();
 }
 for(let i=0;i<2600;i++){
  const x=r()*W,y=r()*H,d=pathDistance(ch,x,y),n=r(),col=d<25?'#514c3753':n<.45?'#23392e57':n>.89?'#dde1ad56':'#9aab7445';
  line(c,x,y,x+n*7,y-(d<25?1:n*6),col,.5+r()*1.1);
 }
 if(ch.id==='village'){for(const [x,y,s] of [[91,661,.81],[351,710,.85],[121,517,.96],[407,600,.76],[565,483,.84],[278,395,.62]])cottage(c,x,y,s,false,true,r);}
 if(ch.id==='town'){for(const [x,y,s] of [[119,610,1.08],[351,633,1.20],[206,460,1.05],[528,445,1.14],[358,354,.88],[611,316,.76]])cottage(c,x,y,s,true,true,r);}
 if(ch.id==='valley'||ch.id==='practice'){
  for(const [x,y,s] of [[94,574,.9],[576,497,.94],[524,204,1.08]])cottage(c,x,y,s,true,true,r);
  for(const [x,y] of [[251,539],[359,653],[485,397]]){
   path(c,[x-40,y+5,x-26,y-20,x+42,y-19,x+35,y+10],'#685743','#b6ad75');
   for(let i=0;i<16;i++){const xx=x-23+i*3.3+3*r(),yy=y-13+r()*19;
    line(c,xx,yy,xx-3,yy-7,'#8fa768',1.4);line(c,xx,yy,xx+4,yy-10,'#506c44',1.2);}
  }
 }
 if(ch.id==='cliff'){
  path(c,[429,373,453,296,505,250,530,175,603,151,661,196,652,304,612,299,577,338,522,321],'#777e6d','#3c4942',2);
  for(let j=0;j<4;j++)line(c,470+j*35,347-j*17,544+j*21,172+j*6,'#484f43',2.3);
  for(let j=0;j<3;j++){const x=532+j*23;line(c,x,182,x+8,288,'#c7ac77',2.5);for(let k=0;k<8;k++)line(c,x+1+(k*.9),191+11*k,x+7+(k*.9),193+11*k,'#887555',.9);}
 }
 if(ch.id==='bottle'){
  path(c,[646,176,623,252,620,285,609,342,628,429,671,449,678,174],'#659292','#344f54',2);
  for(let j=0;j<22;j++)line(c,617+r()*56,181+r()*240,639+r()*52,219+r()*242,'#a1bbab49',1.3);
 }
 for(let i=0;i<73;i++){let x=24+r()*632,y=55+r()*873,s=.48+r()*.42;
  const d=pathDistance(ch,x,y);
  if(d>45&&ch.stops.every(v=>Math.hypot(x-v[0],y-v[1])>55)&&(i%4!==1))tree(c,x,y,s,r,ch.id);
  else if(d>32)stone(c,x,y,s*.64,ch.id==='practice'?'#6c7777':'#8e8a65');
 }
 return cn;
}
export function person(c,x,y,kind,phase=0,dir=1){
 const child=kind==='hero'||kind==='zhang';
 const colors={hero:['#485f54','#859078'],uncle:['#5c6354','#a79462'],zhang:['#707058','#8c856a'],doctor:['#48514a','#a3936a'],disciple:['#674939','#a68a73']};
 const [cloth,edge]=colors[kind]??colors.hero;
 const l=Math.sin(phase)*3;dot(c,x+2,y+6,child?11:14,4,'#18312673');c.save();c.translate(x,y);c.scale(dir,1);
 const k=child?.87:1;c.scale(k,k);
 line(c,-4,0,-4+l,7,'#302d28',3.5);line(c,3,0,3-l,7,'#302d28',3.5);
 path(c,[-8,-17,-3,-21,3,-21,7,-14,9,0,-8,1],cloth,'#26352d',1.1);
 line(c,-7,-9,8,-8,edge,1.4);line(c,0,-17,2,-8,edge,1.15);
 dot(c,0,-23,5.7,6.2,'#c5a37e');dot(c,-.5,-28,5.7,3.7,'#2e342f');dot(c,-1,-31,2.6,2,'#2e342f');
 if(kind==='doctor'){line(c,4,-24,3,-17,'#d0bd99',1.5);line(c,-9,-11,-12,9,'#a28c64',1.7);}
 if(kind==='hero')path(c,[-7,-14,-13,-10,-12,0,-6,0],'#a28a64','#5a513c',1);
 c.restore();
}
