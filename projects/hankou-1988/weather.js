// Local game weather, not a live forecast or a dated reconstruction of a storm.
import {makeSnow,makeSnowBanks} from './winter.js';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const soft=(a,b,t)=>{const z=clamp((t-a)/(b-a));return z*z*(3-2*z);};
const LABEL={clear:'晴',rain:'阵雨',dusk:'雨后黄昏',snow:'江雪'};
export function weatherAt(seconds,override='auto',dusk=0){
 let sun,rain,wet,d,fog,lamps,snow=0;
 if(override==='rain'){sun=.13;rain=1;wet=.8;d=.36;fog=.016;lamps=.8;}
 else if(override==='dusk'){sun=.68;rain=0;wet=.68;d=1;fog=.009;lamps=1;}
 else if(override==='clear'){sun=1;rain=0;wet=0;d=0;fog=.0052;lamps=.08;}
 else if(override==='snow'){sun=.18;rain=0;wet=.31;d=0;fog=.0108;lamps=.38;snow=1;}
 else {
   const k=((seconds%144)+144)%144;
   rain=soft(25,35,k)*(1-soft(57,66,k));
   const shadow=soft(17,33,k)*(1-soft(56,69,k)),clearup=soft(62,77,k)*(1-soft(118,144,k));
   wet=soft(27,43,k)*(1-soft(82,137,k));
   d=clamp(Math.max(.04, dusk*.94, clearup*.94));sun=1-.83*shadow;
   fog=.0058+.0092*shadow+.003*d;
   lamps=clamp(.04+d*.72+shadow*.45);
 }
 const mode=snow?'snow':rain>.14?'rain':d>.65?'dusk':'clear';
 return {mode,label:LABEL[mode],sun,rain,wet,dusk:d,fog,lamps,snow};
}
const smoothVals=['sun','rain','wet','dusk','fog','lamps','snow'];
const RANDOM_START=7881988;
export function makeWeather(T,scene,opts={}){
 const {renderer,key,hemi,bounce,orb,skyColor}=opts;
 const state=weatherAt(0);
 let seed=RANDOM_START;const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const group=new T.Group();scene.add(group);
 const winter=makeSnow(T,scene,opts.mobile);
 const banks=makeSnowBanks(T,scene,[
  [70.81,-44,.6,65,.087,.58],[70.81,34,.61,54,.087,.59],
  [66.4,-30,1.2,14,.084,.38],[66.7,-5,.95,7,.074,.61],

  [161,-20,5,88,.26,.44],[163,60,5,66,.26,.44],
  [-72,29,9,1.5,.055,.55],[-55,7,12,1.05,.047,.62],
 ]);
 const dayTop=new T.Color('#75a3c0'), dayHorizon=new T.Color('#ead7a8');
 const duskTop=new T.Color('#526380'),duskHorizon=new T.Color('#eb9580');
 const rainTop=new T.Color('#3b525c'),rainHorizon=new T.Color('#a5b4ad');
 const snowZenith=new T.Color('#a8bac9'),snowHaze=new T.Color('#d9e3e9'),snowLight=new T.Color('#d6e3ec'),soil=new T.Color('#b48566'),snowSoil=new T.Color('#838e94');
 const hazeTint=new T.Color(),sunTint=new T.Color(),shine=new T.Color('#fff0c1'),warm=new T.Color('#ffc18b'),dim=new T.Color('#8ea8bc');
 const a1=new T.Color('#d5ecff'),a2=new T.Color('#bd9cae'),a3=new T.Color('#a4bcc5');
 const rainCount=opts.mobile?330:620, drop=new Float32Array(rainCount*6);
 const shower=Array.from({length:rainCount},()=>({x:r()*30-15,z:r()*28-14,y:r()*15,fall:13+r()*13,len:.30+r()*.53}));
 const rainGeo=new T.BufferGeometry();
 const dropAttr=new T.BufferAttribute(drop,3);
 dropAttr.setUsage(T.DynamicDrawUsage);
 rainGeo.setAttribute('position',dropAttr);
 const rainMat=new T.LineBasicMaterial({color:0xc4dfeb,transparent:true,opacity:0,depthWrite:false});
 const streaks=new T.LineSegments(rainGeo,rainMat);
 streaks.visible=false;streaks.frustumCulled=false;streaks.renderOrder=5;group.add(streaks);
 // Horizontal rainwater glints and animated ripples. Reflection color follows the sky.
 const pondGeo=new T.PlaneGeometry(1,1);pondGeo.rotateX(-Math.PI/2);
 const pondVert=`varying vec2 vP; varying vec3 vW; void main(){vP=uv;vec4 p=instanceMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*modelViewMatrix*p;}`;
 const pondMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clock:{value:0},wet:{value:0},rain:{value:0},spark:{value:new T.Color('#b3cddd')},night:{value:0}},
  vertexShader:pondVert,
  fragmentShader:`uniform float clock,wet,rain,night;uniform vec3 spark;varying vec2 vP;varying vec3 vW;
  float ring(vec2 p,vec2 c,float ph){float a=fract(clock*.63+ph);float u=length(p-c);return (1.-smoothstep(.0,.035,abs(u-a*.49)))*(1.-a);}
  void main(){vec2 q=(vP-.5)*2.;float d=length(q)+.11*sin(q.x*9.+q.y*7.)+.048*cos(q.x*25.-q.y*17.);
  float edge=1.-smoothstep(.70,1.005,d);if(edge<.012)discard;
  float rip=ring(q,vec2(-.32,.3),vW.x*.053)+ring(q,vec2(.31,-.21),vW.y*.51+vW.z*.12);
  float f=pow(clamp(abs(q.y)*.82+.09,0.,1.),.39);
  float lines=sin(q.y*35.+clock*1.6+q.x*6.)*.035;
  vec3 deep=mix(vec3(.16,.20,.19),vec3(.12,.13,.14),night);
  vec3 clr=mix(deep,spark,clamp(f*.54+lines+rip*rain*.35,0.,1.)); 
  gl_FragColor=vec4(clr,edge*wet*(.63+rip*.25)); 
  #include <colorspace_fragment>
  }`});
 const samples=[];
 for(const zz of [-44,0,44])for(let i=0;i<14;i++){
   let x=-88+i*11.2+r()*7,z=zz+(r()-.5)*5.9;samples.push([x,z,1.4+r()*3.9,.52+r()*.99,r()*Math.PI]);
 }
 for(const xx of [-48,-6,40,62])for(let i=0;i<10;i++){
   let x=xx+(r()-.5)*4.7,z=-81+i*18+r()*5;samples.push([x,z,1.7+r()*2.6,.5+r()*.9,r()*Math.PI]);
 }
 // First puddles sit in the first courtyard, beyond the main interaction.
 samples.push([-69.3,21.75,3.8,1.9,.08],[-70.9,21.0,2.2,1.03,-.4],[-67.0,23.0,2.0,1.23,.35],[-62.5,13.3,3.4,1.9,.38],[-63.9,16.2,2.5,1.4,.35],[-58.9,7.5,4.2,1.5,-.19],[-49.3,10.4,2.3,1.1,.56],[64,-.8,3.35,1.4,.1]);
 const ponds=new T.InstancedMesh(pondGeo,pondMat,samples.length);const m=new T.Object3D();
 samples.forEach(([x,z,sx,sz,ry],i)=>{m.position.set(x,.065,z);m.rotation.set(0,ry,0);m.scale.set(sx,1,sz);m.updateMatrix();ponds.setMatrixAt(i,m.matrix);});
 ponds.computeBoundingSphere();ponds.visible=false;ponds.renderOrder=2;group.add(ponds);
 // Warm old shop and dock bulbs, with localized blooms and pools on damp paving.
 const sites=[[-70.3,3.35,14.58],[-59.15,3.55,9.1],[-63,3.18,31.65],[-46.5,3.02,5.45],[-35,3.15,7.10],[-6,2.65,-41],[2.1,3.05,-39.2],[30.3,3.2,5.5],[57.7,4.35,-2.45],[66.7,4.02,-5.6],[66.18,2.76,-17.06],[68.4,3.93,8.4],[63.2,3.9,39],[33.45,3.03,40.65],[-44,3.1,-40]];
 const radUniform={level:{value:0}};
 const glowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,
  uniforms:radUniform,vertexShader:`varying vec2 vUv; void main(){vUv=uv;vec4 v=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 vUv;uniform float level;void main(){float r=length(vUv-.5)*2.;float a=(1.-smoothstep(0.0,1.0,r));float c=(1.-smoothstep(0.0,.16,r));gl_FragColor=vec4(1.,.64,.27,(a*a*.34+c*.7)*level);}`});
 const glows=new T.InstancedMesh(new T.PlaneGeometry(2.9,2.9),glowMat,sites.length);
 const bulbMat=new T.MeshBasicMaterial({color:0xfabf67});
 const bulbs=new T.InstancedMesh(new T.SphereGeometry(.11,9,7),bulbMat,sites.length);
 const lanterns=new T.InstancedMesh(new T.CylinderGeometry(.14,.23,.14,10),new T.MeshLambertMaterial({color:0x293535}),sites.length);
 const lightPoolMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{level:{value:0}},vertexShader:pondVert,
  fragmentShader:`varying vec2 vP;uniform float level;void main(){float d=length(vP-.5)*2.;float a=1.-smoothstep(.04,.99,d);gl_FragColor=vec4(1.,.59,.23,level*a*a*.38);}`});
 const pools=new T.InstancedMesh(pondGeo,lightPoolMat,sites.length);pools.renderOrder=3;
 sites.forEach(([x,y,z],i)=>{
  m.rotation.set(0,0,0);m.scale.setScalar(1);m.position.set(x,y,z);m.updateMatrix();glows.setMatrixAt(i,m.matrix);bulbs.setMatrixAt(i,m.matrix);
  m.position.y=y+.115;m.updateMatrix();lanterns.setMatrixAt(i,m.matrix);
  m.scale.set(y*3,1,y*2.85);m.position.y=.075;m.updateMatrix();pools.setMatrixAt(i,m.matrix);
 });
 for(const a of [glows,bulbs,pools,lanterns]){a.computeBoundingSphere();group.add(a);}
 glows.renderOrder=6;
 const poles=new T.InstancedMesh(new T.CylinderGeometry(.043,.065,1,7),new T.MeshLambertMaterial({color:0x45423a}),sites.length);
 const arms=new T.InstancedMesh(new T.CylinderGeometry(.043,.043,1,7),poles.material,sites.length);
 sites.forEach(([x,y,z],i)=>{
  m.scale.set(1,y+.22,1);m.rotation.set(0,0,0);m.position.set(x-.47,(y+.22)*.5,z);m.updateMatrix();poles.setMatrixAt(i,m.matrix);
  m.scale.set(1,.51,1);m.rotation.set(0,0,-Math.PI/2);m.position.set(x-.25,y+.20,z);m.updateMatrix();arms.setMatrixAt(i,m.matrix);
 });
 poles.computeBoundingSphere();arms.computeBoundingSphere();group.add(poles,arms);
 const points=[0,1,2].map(()=>{const p=new T.PointLight(0xffac58,0,15,1.7);p.visible=true;group.add(p);return p});
 let shadow=null,shadowAt=new T.Vector2(1e6,1e6);
 if(renderer?.shadowMap&&key&&opts.shadows!==false){
   renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
   key.castShadow=true;
   key.shadow.mapSize.set(opts.mobile?512:1024,opts.mobile?512:1024);
   Object.assign(key.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:.4,far:100});key.shadow.camera.updateProjectionMatrix();
   key.shadow.bias=-.0006;key.shadow.normalBias=.04;
   scene.add(key.target);
   shadow=new T.Mesh(new T.PlaneGeometry(45,45),new T.ShadowMaterial({color:0x243443,opacity:.19,depthWrite:false}));
   shadow.rotation.x=-Math.PI/2;shadow.position.y=.069;shadow.receiveShadow=true;shadow.renderOrder=3;group.add(shadow);
 }
 let targetFrame=0,shadowClock=0,nearest=[-1,-1,-1],cx=0,cy=0;
 function update(t,dt,p,override,dusk){
  const next=weatherAt(t,override,dusk);
  const blend=1-Math.exp(-Math.max(.016,dt)*3.4);
  for(const h of smoothVals)state[h]+=(next[h]-state[h])*blend;
  state.mode=next.mode;state.label=next.label;
  const cloud=clamp((1-state.sun)*1.26),d=state.dusk,wet=state.wet,s=state.snow;
  hazeTint.copy(dayHorizon).lerp(duskHorizon,d).lerp(rainHorizon,cloud).lerp(snowHaze,s);
  if(scene.fog){scene.fog.color.copy(hazeTint);scene.fog.density=state.fog;}
  if(skyColor){
   skyColor.top.value.copy(dayTop).lerp(duskTop,d).lerp(rainTop,cloud).lerp(snowZenith,s);
   skyColor.horizon.value.copy(hazeTint);
   skyColor.sunward.value.copy(shine).lerp(warm,d).lerp(rainHorizon,cloud).lerp(snowLight,s);
   if(skyColor.cloud?.value!==undefined)skyColor.cloud.value=cloud;
   if(skyColor.clock?.value!==undefined)skyColor.clock.value=t;
  }
  if(key){
   key.intensity=(2.8-1.14*d)*(.18+.82*state.sun)*(1-s*.42);
   key.color.copy(sunTint.copy(shine).lerp(warm,d).lerp(dim,cloud).lerp(snowLight,s));
  }
  if(hemi){hemi.intensity=1.85-.48*cloud-.37*d+.41*s;hemi.color.copy(a1).lerp(a2,d*.78).lerp(a3,cloud).lerp(snowLight,s);hemi.groundColor.copy(soil).lerp(snowSoil,s);}
  if(bounce)bounce.intensity=.32+.3*cloud+.16*wet+.14*s;
  if(orb){orb.visible=state.sun>.35;orb.material.color.copy(shine).lerp(warm,d);}
  if(shadow&&(shadowAt.distanceToSquared(new T.Vector2(p.x,p.z))>16)){
   shadowAt.set(p.x,p.z);
   key.target.position.set(p.x,0,p.z);
   key.position.set(p.x+24,42,p.z-37);
   shadow.position.x=p.x;shadow.position.z=p.z;
  }
  if(shadow){
   shadow.material.opacity=(.035+.36*state.sun)*(1-d*.29)*(1-s*.68);
   shadowClock+=dt;if(shadowClock>(opts.mobile?.16:.1)){shadowClock=0;renderer.shadowMap.needsUpdate=true;}
  }
  ponds.visible=wet>.04;pondMat.uniforms.wet.value=wet;pondMat.uniforms.clock.value=t;pondMat.uniforms.rain.value=state.rain;pondMat.uniforms.night.value=d;
  pondMat.uniforms.spark.value.copy(hazeTint).lerp(warm,d*.35);
  radUniform.level.value=state.lamps*(.32+.57*d+.15*cloud);
  lightPoolMat.uniforms.level.value=state.lamps*(.22+.53*wet+.19*d);
  bulbMat.color.setRGB(.49+.51*state.lamps,.41+.43*state.lamps,.27+.13*state.lamps);
  targetFrame+=dt;
  if(targetFrame>.45){targetFrame=0;nearest=sites.map(([x,y,z],i)=>[Math.hypot(p.x-x,p.z-z),i]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(n=>n[1]);}
  points.forEach((l,i)=>{const g=sites[nearest[i]];if(g){l.position.set(g[0],g[1]-.1,g[2]);l.intensity=state.lamps*(34+13*wet);}else l.intensity=0;});
  streaks.visible=state.rain>.025;rainMat.opacity=state.rain*.46;
  if(streaks.visible){
   cx+=(p.x-cx)*Math.min(1,dt*6);cy+=(p.z-cy)*Math.min(1,dt*6);
   let visible=Math.floor(rainCount*(.4+.6*state.rain));
   for(let i=0;i<visible;i++){
    const q=shower[i];q.y-=q.fall*dt;if(q.y<0){q.y+=15;q.x=r()*30-15;q.z=r()*28-14;}
    const u=i*6,x=cx+q.x+q.y*.105,z=cy+q.z-q.y*.045;
    drop[u]=x;drop[u+1]=q.y+.05;drop[u+2]=z;
    drop[u+3]=x+q.len*.22;drop[u+4]=q.y+q.len;drop[u+5]=z-q.len*.10;
   }
   rainGeo.setDrawRange(0,visible*2);dropAttr.needsUpdate=true;
  }else{cx=p.x;cy=p.z;}
  winter.update(dt,t,p,s,renderer?.getPixelRatio?.()??1);banks.setAmount(s);
  return state;
 }
 return {update,state,group};
}
