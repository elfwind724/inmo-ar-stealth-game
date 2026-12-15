import {dressSurface} from './surface-finish.js';

export const HERO13={x:-70,y:0,z:-6.03,sx:1.29};
export const LILONG13={x:-68.51,y:.018,z:15.60,sx:1.07};
export const PROPS13={x:-72.05,y:.031,z:-5.88,sx:1};
const here='./art13/';
const plan=[
 ['shop','hankou-breakfast.glb',HERO13,'structure'],
 ['lilong','lilong.glb',LILONG13,'structure'],
 ['stall','breakfast.glb',PROPS13,'trim']
];
const boards=[
 ['sign.webp',5.8,.72,0,3.46,-.795,.45],
 ['menu.webp',.55,.80,-3.08,1.67,-.845,.93],
 ['poster.webp',.55,.80,3.08,1.60,-.845,.94]
];
const feet=[
 {x:-70,z:-7.10,w:9.04,d:.59,height:5.05},
 {x:-68.51,z:14.63,w:5.90,d:.46,height:5.85},
 {x:-72.18,z:-5.86,w:2.85,d:1,height:1.16},
];
export function addArtCollision13(solids,name){
 const i=plan.findIndex(row=>row[0]===name);
 if(i<0)return;
 if(name==='shop')for(let j=solids.length-1;j>=0;j--){
  const o=solids[j];
  if((o.ground9==='沿街货柜'||o.ground9==='棚柱')&&Math.abs(o.x+70)<4.7&&Math.abs(o.z+6.64)<.19)solids.splice(j,1);
 }
 solids.push({...feet[i],ground9:'台北路美术街角'});
}
export function makeStreetArt13(T,scene,{season,legacyFront,legacySide,onReady}={}){
 const root=new T.Group();root.name='台北路 · 1988街角';scene.add(root);
 const state={},steam=[];
 const textureLoader=new T.TextureLoader();
 function boardsAt(model){
  for(const [url,width,height,x,y,z,roughness] of boards){
   const tex=textureLoader.load(here+url);
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
   const mat=new T.MeshStandardMaterial({map:tex,roughness,metalness:0,color:0xffffff});
   const board=new T.Mesh(new T.PlaneGeometry(width,height),mat);
   board.position.set(x,y,z+.012);board.receiveShadow=true;
   model.add(board);
  }
 }
 let distance=999;
 const ready=import('./vendor/loaders/GLTFLoader.js').then(({GLTFLoader})=>{
  const loader=new GLTFLoader();
  const cv=document.createElement('canvas');cv.width=cv.height=32;
  const ctx=cv.getContext('2d'),r=ctx.createRadialGradient(16,16,1,16,16,15);
  r.addColorStop(0,'rgba(246,243,230,.66)');r.addColorStop(.45,'rgba(246,243,230,.29)');r.addColorStop(1,'rgba(246,243,230,0)');
  ctx.fillStyle=r;ctx.fillRect(0,0,32,32);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  for(const [index,x,y,z] of [[0,PROPS13.x-1.065,.98,PROPS13.z-.04],[1,HERO13.x-2.165*HERO13.sx,1.44,HERO13.z-.626]]){
   for(let i=0;i<3;i++){
    const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,opacity:0}));
    sprite.visible=false;
    root.add(sprite);
    steam.push({name:index?'shop':'stall',sprite,x,y,z,offset:i/3+index*.17});
   }
  }
  return Promise.all(plan.map(async([name,url,origin,profile])=>{
   try{
    const {scene:g}=await loader.loadAsync(here+url);
    g.position.set(origin.x,origin.y,origin.z);g.scale.x=origin.sx;g.name=name;
    const used=new Set();
    g.traverse(o=>{
     if(!o.isMesh)return;
     o.receiveShadow=true;
     const mm=Array.isArray(o.material)?o.material:[o.material];
     for(const m of mm){
      if(used.has(m))continue;
      used.add(m);
      if(season&&m.isMeshStandardMaterial)dressSurface(m,season,profile);
     }
    });
    if(name==='shop'){
     boardsAt(g);
     if(legacyFront)legacyFront.visible=false;
    }
    if(name==='lilong'&&legacySide)legacySide.visible=false;
    root.add(g);state[name]='ready';onReady?.(name);
    return name;
   }catch(err){state[name]='fallback';console.warn('1988 art fallback:',name,err);return null;}
  }));
 });
 // Bounds keep the smallest authored street details out of the far scene.
 function update(player,time=0,weather={}){
  distance=Math.hypot(player.x+69,player.z-5);
  root.visible=distance<64;
  for(const {name,sprite,x,y,z,offset} of steam){
   sprite.visible=state[name]==='ready'&&Math.hypot(player.x-x,player.z-z)<17;
   if(!sprite.visible)continue;
   const p=(time*.37+offset)%1;
   sprite.position.set(x+.26*p+Math.sin(time*1.8+offset*9)*p*.13,y+p*.73,z+.09*p);
   sprite.scale.set(.12+p*.48,.18+p*.47,1);
   sprite.material.opacity=Math.sin(p*Math.PI)*(.20+.055*(weather.snow||0));
  }
 }
 return {ready,state,update,root};
}
