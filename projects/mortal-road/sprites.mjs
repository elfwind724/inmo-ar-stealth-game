// Original ink-painted silhouettes, baked once per pose into tiny sprite canvases.
// Combat hitboxes remain independent of the artwork and all poses share a foot anchor.
const cache=new Map(), size=72, scale=2;
const palettes={
 hero:['#334e42','#78937a','#e1c591','#b1704c'],
 raider:['#52362e','#9b634c','#ce9366','#963f30'],
 disciple:['#343e50','#667a89','#c4b88b','#92744c'],
 thrower:['#57422f','#a88b5b','#d3b573','#9e5738'],
 captain:['#46302d','#80544b','#dabb83','#8e382d'],
 wolf:['#333738','#797e70','#c7bb92'],
 hound:['#493a32','#947354','#ddbf85'],
 boar:['#4a372e','#86614b','#cbb38d'],
 alpha:['#36303a','#7b676e','#d9c2a5'],
};
const animal=new Set(['wolf','hound','boar','alpha']);
const steps=[[-5,3],[-4,2],[-1,0],[3,-3],[5,-4],[2,-1]];
function path(c,d,fill,stroke,width=.7){
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p);}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);}
}
function wash(c,a,b,y1=-40,y2=-3){
 const g=c.createLinearGradient(-14,y1,12,y2);g.addColorStop(0,b);g.addColorStop(1,a);return g;
}
const ink='#222521', skin='#cca27a', light='#f1d4a3';
function limb(c,x,y,dx,dy,color,shoe){
 c.save();c.translate(x,y);
 path(c,`M-3 0 Q1 2 3 0 Q3 5 ${dx+2} ${dy-1} L${dx+4} ${dy} Q${dx+6} ${dy+3} ${dx-2} ${dy+3} Q${dx-5} ${dy+2} ${dx-3} ${dy-2} Q-4 4 -3 0Z`,color,ink,.85);
 path(c,`M${dx-3} ${dy}q4 1 7 0q2 2 0 3q-4 1-7 0Z`,shoe);
 c.restore();
}
function human(c,type,pose){
 const [dark,mid,trim,sash]=palettes[type], hero=type==='hero', cap=type==='captain', hat=type==='thrower', hit=pose===8, wind=pose===7;
 const [p,q]=steps[pose]??[0,0], lift=p>0?Math.abs(p)*.45:0, lift2=q>0?Math.abs(q)*.6:0;
 limb(c,-5,-13,q,12-lift2,'#45443a','#211f1a');
 limb(c,4,-13,p,12-lift,hero?'#776c53':'#5c4a3c','#302822');
 c.translate(hit?-3:0, pose<6?-.7-Math.abs(p)*.22:0);
 if(hit)c.rotate(-.14);
 c.lineCap='round';c.lineJoin='round';
 path(c,`M-8 -32Q-17 -30 -15 -20L-10 -14Q-4 -13 -5 -19L-8 -26Z`,dark,ink,1.35);
 path(c,`M-7 -33Q2 -37 10 -30Q11 -23 8 -19Q10 -13 ${11+p*.55} -7Q2 -3 -1 -8Q-8 -4 ${-12+q*.55} -10Q-9 -15 -10 -23Q-12 -28 -7 -33Z`,wash(c,dark,mid),ink,1.25);
 path(c,'M-8 -30Q-5 -24 4 -20Q1 -25 -2 -32Z',trim);
 path(c,'M4 -32Q6 -24 -7 -20Q0 -19 8 -28L7 -31Z',hero?'#dfcba6':'#b69c76');
 path(c,'M-9 -20Q-1 -18 9 -21L8 -17Q-1 -14 -9 -16Z',sash,ink,.6);
 path(c,'M-1 -18Q2 -17 4 -19L5 -16 1 -14Z',trim);
 path(c,`M2 -16Q1 -11 ${-4+q*.4} -6Q1 -7 4 -11L6 -17Z`,sash);
 path(c,'M-8 -17Q-8 -13 -10 -10M6 -16Q5 -12 8 -9M-10 -26Q-8 -25 -7 -22',null,trim+'a2',.65);
 if(hero){
  path(c,'M-11 -29Q-15 -30 -17 -25L-19 -16Q-17 -11 -11 -13L-9 -22Z','#806f50',ink,1);
  path(c,'M-17 -25Q-12 -21 -9 -22M-18 -17Q-15 -15 -12 -16',null,'#ddbf86',.88);
  path(c,'M-12 -30Q-6 -28 2 -18',null,'#bf9d65',1.8);
 }
 path(c,'M-2 -34Q-5 -39 -3 -43Q0 -47 7 -43Q9 -40 9 -37L11 -35 8 -34Q7 -30 3 -31L-1 -32Z',wash(c,'#a67552',skin,-43,-28),ink,.92);
 path(c,'M-4 -35Q-8 -40 -5 -45Q-1 -49 5 -47Q9 -44 8 -40Q3 -41 1 -43Q-1 -38 -4 -35Z','#262724',ink,.8);
 path(c,'M-4 -44Q-3 -46 0 -47M-3 -42Q0 -44 3 -44',null,'#746c60',.75);
 if(!hat){
  path(c,'M-5 -44Q-10 -44 -9 -49Q-8 -53 -3 -51Q1 -49 -2 -45Z','#282a27',ink,.8);
  path(c,'M-8 -47Q-5 -45 -2 -46',null,cap?'#d8885d':'#ada381',1.1);
 }
 path(c,'M4 -39Q6 -40 7 -39M6 -34l2 0',null,'#4e392d',.7);
 if(hat){
  path(c,'M-12 -40Q-3 -52 2 -54Q10 -50 14 -42Q10 -37 -10 -39Z','#987754',ink,1.1);
  path(c,'M-10 -41Q1 -43 12 -43M-4 -43l6 -9M4 -44l-2 -8M9 -44l-6 -8',null,'#d4b27b',.68);
 }
 const hx=wind?8:hit?13:14+p*.52, hy=wind?-32:-16-q*.44;
 if(type!=='thrower') {
  path(c,`M${hx-2} ${hy+12}L${hx+9} ${hy-10}`,null,'#24221d',hero?4.3:3.8);
  path(c,`M${hx-2} ${hy+12}L${hx+9} ${hy-10}`,null,hero?'#a78358':'#81604b',hero?2.6:2);
  if(hero)path(c,`M${hx+2} ${hy+1}L${hx+8} ${hy-10}`,null,'#d4b282',.73);
  else path(c,`M${hx+6} ${hy-5}l2 -11 5 -6 -1 14Z`,'#c6c9b5',ink,.75);
 }else if(wind) path(c,`M${hx-1} ${hy}q0 -6 5 -4q4 3 -1 6Z`,'#aaa18b',ink);
 path(c,`M6 -30Q11 -31 12 -25Q11 -21 ${hx+1} ${hy-3}Q${hx+3} ${hy} ${hx} ${hy+2}Q8 -17 6 -21Q3 -24 6 -30Z`,wash(c,dark,mid,-31,-14),ink,1.05);
 path(c,`M${hx-2} ${hy-3}Q${hx+2} ${hy-5} ${hx+4} ${hy-2}Q${hx+4} ${hy+2} ${hx+1} ${hy+2}L${hx-1} ${hy+1}Z`,skin,ink,.68);
 path(c,'M7 -28q2 2 1 5M-7 -28l-2 4',null,trim,.68);
 if(cap)path(c,'M-10 -33Q-6 -36 -4 -34L-5 -27 -12 -26Z M6 -34Q11 -35 14 -30L12 -25 6 -27Z','#a18164','#4a3229');
}
function beast(c,type,pose){
 const [dark,mid,rim]=palettes[type], boar=type==='boar', dog=type==='hound', alpha=type==='alpha';
 const [p,q]=steps[pose]??[0,0], hit=pose===8, wind=pose===7;
 c.lineCap='round';c.lineJoin='round';
 limb(c,-13,-11,q*.68,10-(q>0?2:0),dark,'#302f27');
 limb(c,11,-11,-q*.76,10-(q<0?2:0),dark,'#302f27');
 c.translate(hit?-3:0,wind?1:-Math.abs(p)*.21);
 if(hit)c.rotate(-.10);
 if(boar){
  path(c,'M-22 -15q-7 0-5 -5q2 -2 3 0',null,dark,2);
  path(c,'M-24 -14Q-26 -25 -14 -30Q-4 -35 10 -27Q17 -24 20 -19Q27 -19 29 -14L29 -9Q23 -6 15 -10L9 -10Q0 -7 -11 -8Q-20 -8 -24 -14Z',wash(c,dark,mid,-33,-8),ink,1.2);
  path(c,'M-20 -24Q-10 -33 5 -28Q-7 -28 -17 -20Z',rim+'8c');
  path(c,'M13 -21Q10 -29 17 -27Q20 -24 19 -21M24 -11Q29 -12 30 -15Q32 -10 27 -8Z',rim,ink,.78);
  path(c,'M27 -17q3 1 2 5',null,'#362b27',1.25);
 }else{
  path(c,'M-17 -19Q-25 -18 -33 -13Q-31 -18 -25 -23Q-21 -25 -17 -22Z',mid,ink,1.1);
  path(c,'M-22 -17Q-23 -24 -15 -25Q-7 -27 0 -23Q4 -21 8 -25Q10 -30 16 -30Q22 -29 23 -22L30 -18Q32 -15 28 -13Q22 -11 17 -15Q11 -10 6 -10L8 -7 1 -10Q-5 -10 -10 -13Q-14 -9 -19 -12Z',wash(c,dark,mid,-32,-7),ink,1.2);
  if(dog)path(c,'M12 -30Q7 -28 12 -19Q15 -18 16 -27Z',dark,ink,.8);
  else{
   path(c,'M10 -27Q10 -34 13 -38Q19 -33 18 -27M17 -28Q18 -34 22 -36L23 -28Z',mid,ink,1.0);
   path(c,'M12 -29l1 -6 3 6',null,rim+'ac',.84);
  }
  path(c,'M-20 -21Q-12 -27 -1 -23Q-9 -22 -14 -18Z M5 -22Q10 -29 17 -28Q12 -24 11 -19Z M17 -17Q23 -16 30 -17Q27 -13 23 -14Z',rim+'b2');
  path(c,'M30 -19q3 1 1 3l-3 -1Z','#262526');
  if(alpha)path(c,'M14 -23l4 -4M15 -22l5 -4',null,'#d7afa0',.78);
 }
 limb(c,-14,-11,p*.78,11-(p>0?2.5:0),mid,dark);
 limb(c,11,-11,-p*.75,11-(p<0?2.5:0),mid,dark);
 path(c,boar?'M21 -20q2 -1 3 0':'M19 -23q2 -1 4 0',null,alpha?'#ffd599':'#f4d191',1.32);
}
function frame(type,pose){
 const key=type+pose;
 if(cache.has(key))return cache.get(key);
 const img=document.createElement('canvas');img.width=img.height=size*scale;
 const c=img.getContext('2d');
 c.setTransform(scale,0,0,scale,36*scale,58*scale);
 (animal.has(type)?beast:human)(c,type,pose);
 cache.set(key,img);return img;
}
export function actor(c,{type,x,y,face=1,phase=0,moving=false,wind=false,hit=false,size:zoom=1}){
 const isBeast=animal.has(type), pose=hit?8:wind?7:moving?Math.floor(phase)%6:6;
 c.save();c.translate(x,y);c.scale(zoom*face,zoom);
 c.fillStyle='#161d17a6';c.beginPath();c.ellipse(isBeast?0:1,1,isBeast?22:13,isBeast?6:4.6,0,0,Math.PI*2);c.fill();
 c.fillStyle='#1119136b';c.beginPath();c.ellipse(1,1,isBeast?14:8,3,0,0,Math.PI*2);c.fill();
 c.drawImage(frame(type,pose),-36,-58,size,size);
 c.restore();
}
export function warmSprites(){
 for(const kind of Object.keys(palettes))for(let n=0;n<=8;n++)frame(kind,n);
}
