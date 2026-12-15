// Reference: 武汉港务集团，档案见证长江（80年代民生路客运码头）
// Weather/weathering and details are interpreted; not a survey of the site.
import {dressSurface} from './surface-finish.js';
export function buildOldWharf(T, scene, {x,z,angle=0, sign, addCollision, wallTexture, snowSurface}) {
  const root=new T.Group(); root.position.set(x,0,z); root.rotation.y=angle; root.name='民生路老客运站'; scene.add(root);
  const m=Object.fromEntries(Object.entries({cream:0xa9ada0, plaster:0xc8c2ad, concrete:0x8a8b83, cap:0x716e60,
    shadow:0x3d4946, steel:0x47544d, wood:0x6b5038, sign:0x223c34, glass:0x52695f, base:0x645d52, paper:0xd8c9a6,
    red:0x73352a, stone:0x85857c}).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:k==='glass'?.39:.92})]));
  if(wallTexture)for(const k of ['plaster','cream','concrete','stone']){
    m[k].map=wallTexture;m[k].bumpMap=wallTexture;m[k].bumpScale=k==='plaster'?.063:.038;
  }
  if(snowSurface)for(const k of ['cap','concrete','stone','wood','base','cream','plaster','steel'])
    dressSurface(m[k],snowSurface,'structure');

  const batch={}; const o=new T.Object3D();
  function box(k,x,y,z,w,h,d,ry=0) {
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,0);o.updateMatrix();
    (batch[k]??=[]).push(o.matrix.clone());
  }
  // A low brick-and-plaster depot and flat concrete shelter, not the 1992 ship-shaped building.
  box('plaster',0,1.82,-1.15,12.2,3.55,4.8);
  box('base',0,.35,-1.15,12.35,.70,4.88);
  // Recessed joints and irregular clay blocks keep the plinth from reading as a plain box.
  for(let row=0;row<4;row++)for(let i=0;i<32;i++){
    const dx=-5.94+i*.375+(row%2)*.16;
    if(dx>6.0)continue;
    box((i*7+row*11)%5<2?'stone':'cap',dx,.09+row*.158,1.308,.356,.140,.093);
  }
  // Narrow window putty, slight face reflections, and concrete cap flashing.
  for(const xx of [-4.44,-3.14,-.97,.67,3.05,4.75]){
    box('concrete',xx,2.487,1.306,1.27,.082,.108);
  }
  box('cap',0,3.73,-1.08,12.6,.24,5.14);
  box('concrete',0,3.91,-1.16,11.9,.13,4.63);
  box('cream',.05,3.11,1.92,12.75,.38,2.0);
  box('cap',.05,3.34,1.91,12.88,.11,2.10);
  box('stone',0,.14,1.61,13.04,.26,2.42);
  box('concrete',0,.056,2.94,12.52,.1,.62);
  for(const px of [-5.98,-2.61,2.13,6.06]) {
    box('concrete',px,1.6,2.67,.25,3.12,.26);
    box('base',px,.34,2.67,.34,.37,.33);
  }
  for (const px of [-4.45,-3.13,-.96,.67,3.05,4.75]) {
    const door=px===-.96||px===.67;
    const h=door?2.45:1.24, y=door?1.43:1.83;
    box('wood',px,y,1.268,door?1.38:1.30,h,.066);
    box(door?'shadow':'glass',px,y,1.314,door?1.21:1.15,h-.14,.027);
    for(const dx of [-.42,0,.42])box('steel',px+dx,y,1.347,.028,h-.097,.03);
    box('wood',px,y+.13,1.351,1.18,.065,.035);
    if(!door)box('stone',px,1.18,1.38,1.37,.10,.28);
  }
  for(const px of [-4.4,3.1,4.9]){
    box('paper',px,2.64,1.318,.68,.2,.055); 
  }
  box('sign',0,3.14,2.947,5.55,.46,.066);
  const letter=(t,w,h,lx,ly,lz,opts={})=>{if (typeof sign==='function') sign(root,t,lx,ly,lz,w,h,opts);};
  letter('武汉港客运站',5.48,.44,0,3.14,2.997,{background:'#30433a',color:'#f3eacb'});
  letter('售票处',1.04,.25,-3.9,2.66,1.354,{background:'#d6c9a0',color:'#71352b'});
  letter('候船室',1.07,.25,3.92,2.65,1.355,{background:'#d6c9a0',color:'#71352b'});
  letter('民生路',1.43,.35,-6.14,2.14,3.90,{background:'#355862',color:'#e8e4ce'});
  box('steel',-6.14,.98,3.87,.08,1.98,.08);
  // Side notice case, two wooden benches, baggage in period-style wicker and tied cloth.
  box('wood',5.0,1.73,1.44,1.07,.73,.12); box('paper',5.0,1.73,1.51,.91,.61,.025);
  for (let i=0;i<5;i++) box('shadow',5,1.53+.085*i,1.526,.66-.035*(i%2),.012,.018);
  for(const px of [-4.65,4.6]){
    box('wood',px,.51,2.24,1.83,.10,.34); box('wood',px,.82,2.09,1.83,.15,.065);
    for(const dx of [-.68,.68])box('steel',px+dx,.32,2.24,.075,.42,.29);
  }
  for(const [px,pz,k,w,h] of [[4.1,2.73,'wood',.54,.38],[4.52,2.72,'red',.40,.29],[-5.15,2.78,'wood',.42,.34],[-5.55,2.82,'paper',.37,.28]]){
    box(k,px,.23+h/2,pz,w,h,.36);box('cap',px,.256+h,pz,w+.03,.04,.38);
    box('base',px-.11,.23+h/2,pz+.184,.026,h,.019);box('base',px+.11,.23+h/2,pz+.184,.026,h,.019);
  }
  // Sheet-metal downpipes and subtle seam/wear at human height.
  for(const px of [-5.86,5.92]){
    box('steel',px,1.94,1.3,.091,3.49,.09);box('steel',px,.26,1.37,.11,.23,.22);
  }
  for(let i=0;i<24;i++){
    const fx=-5.85+i*.5; box('concrete',fx,.215,1.298,.32+(i%4)*.035,.03+(i%3)*.013,.014);
  }
  const geometry=new T.BoxGeometry(1,1,1);
  for(const [key,rows] of Object.entries(batch)){
    const mesh=new T.InstancedMesh(geometry,m[key],rows.length); rows.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.computeBoundingSphere();root.add(mesh);
  }
  if(addCollision) {
    const nx=x-Math.sin(angle)*1.15,nz=z-Math.cos(angle)*1.15;
    addCollision(nx,nz,Math.abs(Math.cos(angle))*12.25+Math.abs(Math.sin(angle))*4.8,Math.abs(Math.sin(angle))*12.25+Math.abs(Math.cos(angle))*4.8);
  }
  return root;
}
