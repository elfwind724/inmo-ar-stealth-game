// Street-level footprints missing from the original building / tree map.
// Coordinates are metres in the original vignette meshes, not geospatial data.
// No moving body, temporary prop, awning or decorative ground shadow is baked in.
const hit=(o,x,z,r)=>Math.abs(x-o.x)<o.w*.5+r&&Math.abs(z-o.z)<o.d*.5+r;
function safe(solids,x,z,r){
 return x>=-95+r&&x<=71-r&&z>=-86+r&&z<=86-r&&!solids.some(o=>hit(o,x,z,r));
}

// A player saved INSIDE a new fixture, or mounting too near it, must not be
// imprisoned by the axis-separated resolver. Keep valid poses bit-for-bit.
// Prefer the nearest free face of the actual obstruction, not a fixed warp.
export function unstickGround9(solids,S,pad=.36){
 if(!S||!Number.isFinite(S.x)||!Number.isFinite(S.z)||safe(solids,S.x,S.z,pad))return false;
 const x=S.x,z=S.z,r=Math.max(.59,pad+.01);
 let best=null,cost=Infinity;
 function offer(a,b){
  const d=(a-x)**2+(b-z)**2;
  if(d>=cost||!safe(solids,a,b,r))return;
  // Leave room for at least one step away from the fixture.
  if(!safe(solids,a+.32,b,r)&&!safe(solids,a-.32,b,r)&&!safe(solids,a,b+.32,r)&&!safe(solids,a,b-.32,r))return;
  best={x:a,z:b};cost=d;
 }
 for(const o of solids)if(hit(o,x,z,r+.025)){
  const u=o.w*.5+r+.018,v=o.d*.5+r+.018;
  offer(o.x-u,z);offer(o.x+u,z);offer(x,o.z-v);offer(x,o.z+v);
 }
 // Closely packed objects (benches and post rows) may block all four faces.
 // Search only up to the best candidate so far and only during recovery.
 for(let d=.125;d<12&&d*d<cost;d+=.125){
  for(let k=0;k<32;k++)offer(x+Math.sin(k*Math.PI/16)*d,z+Math.cos(k*Math.PI/16)*d);
 }
 if(!best)return false;
 S.x=best.x;S.z=best.z;return true;
}

export function installGroundCollision9(solids,S){
 if(solids.some(o=>o.ground9==='竹床')){unstickGround9(solids,S,S?.ride ? .58 : .36);return 0;}
 const start=solids.length;
 const add=(ground9,x,z,w,d,height)=>solids.push({x,z,w,d,ground9,height});
 // world.js: beds, the *ends* of clotheslines (not the walkable space
 // underneath), small stools, three adjacent crates and a pile of tyres.
 for(const [x,z] of [[-73,27.7],[-62,28.6],[18,22.3]])add('竹床',x,z,2.56,1.23,.65);
 for(const [x,z,w,d] of [[-74,21.2,0,4.35],[-65,30.5,4.5,0],[-31,23.7,7,0],[18,-24,6,0]]){
  for(const k of [-1,1])add('晾衣竿',x+w*k,z+d*k,.092,.092,3.35);
 }
 for(const [x,z] of [[-51.4,8],[-51.6,9.4],[-67,26],[41.4,44.2],[-2.67,-37],[-1.81,-37]])add('木凳',x,z,.57,.51,.54);
 add('汽水箱',-37.24,5.3,3.34,.81,1.11);
 add('旧车胎',-2.46,-36.18,.92,.92,.68);
 // The wooden push handles and roof overhang are not a solid wall. Inset
 // the service-side lip a hand's breadth for the original customer marks.
 add('热汤粉车',-49.67,9.92,1.81,1.08,1.82);
 add('冰棒车',-4.31,45.09,1.84,1.08,1.29);
 // street-life.js: small free-standing vignettes in front of the houses.
 add('竹榻',-68.5,27.86,2.22,1.02,.66);
 add('收音机桌',-68.3,26.42,1.04,.625,.98);
 add('搪瓷盆',-69.33,26.58,.55,.55,.28);
 add('煤炉',-66.55,28.08,.84,.54,1.1);
 add('街坊黑板报',-72.21,14.86,2.4,.17,2.2);
 add('补胎摊',-1.3,-38.15,2.08,.69,2.01);
 add('打气筒',-2.61,-38.19,.4,.18,.96);
 add('修车水盆',.125,-38.231,.59,.59,.29);
 add('换瓶柜',-40.36,5.98,1.98,.64,1.29);
 add('收瓶木箱',-41.89,6.055,.89,.57,1.5);
 // Each of these storefronts has two wooden display cases and two awning
 // posts. Derive their centres from world.js row()/home() dimensions.
 for(const [lo,hi,z,depth,face] of [
  [-85,-55,-12.8,10.7,1],[-42,-13,-12.6,10,1],[-42,-13,-31.2,11,-1],
  [1,33,-12.7,10,1],[1,33,-31,11.6,-1],[-42,-13,12.6,10,-1],
  [1,33,12.6,10,-1],[1,33,31,10.6,1]
 ]){
  const pitch=(hi-lo)/3,width=pitch-.32,front=z+face*depth*.5;
  for(let j=0;j<3;j++)for(const side of [-1,1]){
   const x=lo+pitch*(j+.5);
   add('沿街货柜',x+side*width*.32,front+.68*face,1.43,.94,1.25);
   add('棚柱',x+side*(width*.5-.43),front+.92*face,.09,.09,2.34);
  }
 }
 // Street signs, overhead line uprights and both directions of each stop.
 // The upper boards themselves are above head height.
 for(const [x,z] of [[-52,5.4],[-10,-5.5],[43.66,-5.5],[-10,39.13],[66.7,-8.2]])add('路牌柱',x,z,.12,.12,2.35);
 for(let x=-76;x<59;x+=20)add('架线杆',x,-5.84,.21,.21,6.4);
 for(const x of [-60,-29,-3,54])for(const k of [-1,1])add('站牌柱',x-1.95*k,5.58*k,.34,.34,2.72);
 // race7.js: the 1.24 × .10 notice is rotated by 1.84 rad and mounted
 // 1.2 m to the west, leaving the registration mark itself unobstructed.
 add('街坊杯报名板',-53.5,40.1,.43,1.23,2.22);
 // The station shell already has a collider; keep the awning walkable.
 // old-wharf.js: its local +Z maps to west and its local +X to south.
 for(const px of [-5.98,-2.61,2.13,6.06])add('客运站檐柱',66.03,-17+px,.32,.34,3.16);
 for(const px of [-4.65,4.6])add('候车长椅',66.46,-17+px,.4,1.83,.91);
 add('候车行包',65.98,-12.72,.39,.9,.66);
 add('候车行包',65.9,-22.36,.38,.81,.62);
 add('民生路牌',64.83,-23.14,.08,.08,2.3);
 add('售票排队绳',65.12,-16.225,.085,10.74,.85);
 // Steamship terminal. Keep the two ticket rails separate, preserving the
 // narrow foot entrance between them and the open landing at z=0.
 for(const z of [-6.16,-9.33])add('候船长椅',68.30,z,.70,2.84,1.16);
 add('候船行李',67.818,-9.454,.427,.47,.31);
 for(const z of [-2.55,-1.22])add('检票栏',68.075,z,2.38,.105,1.13);
 for(const z of [-3.64,3.64])add('码头门柱',69.6,z,.51,.54,4.3);
 add('救生圈架',69.93,5.346,.23,.86,1.3);
 unstickGround9(solids,S,S?.ride ? .58 : .36);
 return solids.length-start;
}

// Use realised positions, since makeActivitySigns8 may choose a fallback
// offset to avoid the surrounding scenery. Register before building routing.
export function installStreetSigns9(solids,root,S){
 let n=0;
 for(const pair of root?.children||[]){
  const {x,z}=pair.position;
  if(!Number.isFinite(x+z)||solids.some(o=>o.ground9==='活动挂牌'&&o.x===x&&o.z===z))continue;
  solids.push({x,z,w:.08,d:.08,height:1.99,ground9:'活动挂牌'});n++;
 }
 unstickGround9(solids,S,S?.ride ? .58 : .36);
 return n;
}
