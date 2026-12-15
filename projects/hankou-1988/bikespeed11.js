// Small, distance-driven bicycle effects. No input handlers, camera changes,
// post-processing, separate animation loop or session state.
const {sin,cos,hypot,atan2,abs,min,max,exp,PI}=Math;
const unit=x=>max(0,min(1,x));
const eased=x=>{x=unit(x);return x*x*(3-2*x);};
const winding=x=>atan2(sin(x),cos(x));

function instrument(){
 const el=(tag,cls,text)=>{
   const node=document.createElement(tag);node.className=cls;
   if(text)node.textContent=text;
   return node;
 };
 const panel=el('div','bike11-meter'),dial=el('div','bike11-dial'),hand=el('i','bike11-hand');
 const number=el('strong','bike11-number','0'),units=el('span','bike11-unit','km/h');
 dial.setAttribute('aria-hidden','true');dial.append(hand);
 panel.hidden=true;panel.append(dial,number,units);
 const host=document.querySelector?.('#hud .guide')||document.getElementById?.('hud')||document.body;
 host.append(panel);
 let reading=-1,hot=false;
 function show(kmh,push,reduce){
   if(panel.hidden)panel.hidden=false;
   if(reading!==kmh){
     reading=kmh;number.textContent=String(kmh);
     panel.setAttribute('aria-label','骑行时速 '+kmh+' 公里');
     hand.style.transform='rotate('+(-83+166*unit(kmh/72)).toFixed(1)+'deg)';
   }
   if(hot!==push){hot=push;panel.classList.toggle('bike11-fast',hot);}
   if(dial.hidden!==reduce)dial.hidden=reduce;
 }
 return {show,panel};
}

// Both the world-space wheel effects and the screen-edge strokes have a fixed
// allocation and one draw call apiece. The latter draw only tiny triangles.
function batch(T,scene,name,capacity,screen=false){
 const geo=new T.BufferGeometry(),xyz=new Float32Array(3*capacity),rgba=new Float32Array(4*capacity);
 const pos=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage),ink=new T.BufferAttribute(rgba,4).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute(screen?'bikeInk':'color',ink);
 const common={transparent:true,side:T.DoubleSide,toneMapped:false,depthWrite:false};
 const material=screen?new T.ShaderMaterial({...common,depthTest:false,
   vertexShader:'attribute vec4 bikeInk; varying vec4 vInk; void main(){vInk=bikeInk; gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'varying vec4 vInk; void main(){gl_FragColor=vInk;\n#include <colorspace_fragment>\n}'
 }):new T.MeshBasicMaterial({...common,vertexColors:true});
 material.forceSinglePass=true;
 const mesh=new T.Mesh(geo,material);
 mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=screen?995:6;mesh.visible=false;
 geo.setDrawRange(0,0);scene.add(mesh);
 let n=0;
 function put(x,y,z,c,alpha){
   const p=n*3,k=n*4;
   xyz[p]=x;xyz[p+1]=y;xyz[p+2]=z;
   rgba[k]=c.r;rgba[k+1]=c.g;rgba[k+2]=c.b;rgba[k+3]=alpha;n++;
 }
 function flush(){
   mesh.visible=n>0;geo.setDrawRange(0,n);
   if(n){pos.needsUpdate=true;ink.needsUpdate=true;}
   n=0;
 }
 function dispose(){scene.remove(mesh);geo.dispose();material.dispose();}
 return {put,flush,dispose};
}

function makeWind(T,scene,small,random,colors){
 const count=small?15:25,marks=batch(T,scene,'单车 · 破风线',count*12,true),put=marks.put;
 const lines=Array.from({length:count},(_,i)=>({
   side:i%2?1:-1,shift:random(),rate:.14+.055*random(),length:.55+.44*random(),
   width:.75+random(),height:((i*7)%count+random())/count*1.51-.78
 }));
 let travel=0;
 function stroke(x,y,dx,dy,w,color,alpha){
   const a=x-dx,b=y-dy,px=x-dx*.21,py=y-dy*.21;
   put(a,b,0,color,0);put(px,py+w,0,color,alpha);put(px,py-w,0,color,alpha);
   put(px,py+w,0,color,alpha);put(x,y,0,color,.02);put(px,py-w,0,color,alpha);
 }
 function draw(distance,strength,turn,lateral,reverse,first,boost,weather){
   if(strength<.034){marks.flush();return;}
   travel=(travel+distance)%100000;
   const pixel=1/max(260,window.innerHeight||720);
   const tint=weather===2?colors.cool:weather===1?colors.water:colors.shine;
   const quiet=first?.67:1;
   for(let i=0;i<count;i++){
     const a=lines[i],side=a.side;
     let t=(travel*a.rate+a.shift)%1;
     const weight=sin(t*PI);
     if(weight<.05||i/count>.36+.64*strength)continue;
     if(reverse)t=1-t;
     // Never extend a line into the aiming/steering area. Lateral motion and
     // turns accentuate the outside edge, not the centre of the player's view.
     const start=first?.81:.72;
     const x=side*(start+(1.11-start)*t);
     const y=a.height*(.82+.34*t)+(.06*turn+.045*lateral)*side;
     const extent=(.09+strength*.14)*a.length*quiet;
     const dx=side*(reverse?-1:1)*min(extent,reverse?1.12-abs(x):abs(x)-start+.035);
     const dy=dx*side*(a.height-.12*turn*side);
     const h=pixel*a.width*(.78+strength+.3*boost);
     const alpha=min(.84,weight*strength*quiet*(.56+.24*boost)*(1-side*(turn*.23+lateral*.21)));
     if(alpha<.02)continue;
     stroke(x,y,dx,dy,h,boost>.4&&i%3===0?colors.gold:tint,alpha);
     if((boost>.25||abs(turn)>.33)&&i%3===1)
       stroke(x-.015*side,y+.012,dx*.57,dy*.57,h*.7,colors.gold,alpha*.63);
   }
   marks.flush();
 }
 return {draw,hide:marks.flush,dispose:marks.dispose};
}

// Tire contact is local +Z (.631 m). Store its actual past positions so ribbons
// follow bends instead of rotating like a rigid tail whenever the player steers.
function makeTire(T,scene,camera,small,random,colors){
 const cap=small?24:34,pool=small?34:62,step=small?.32:.235;
 const strips=Array.from({length:cap},()=>({}));
 const bits=Array.from({length:pool},()=>({life:0}));
 const batch3=batch(T,scene,'单车 · 轮迹和飞沫',cap*18+pool*18),put=batch3.put;
 const right=new T.Vector3(),up=new T.Vector3();
 const circle=Array.from({length:6},(_,i)=>[cos(i*PI/3),sin(i*PI/3)]);
 let lastX=0,lastZ=0,primed=false,carry=0,next=0,n=0,index=0,now=0,surface=-1;
 function clear(){
   if(!primed&&!n)return;
   primed=false;carry=0;n=0;
   for(const b of bits)b.life=0;
   batch3.flush();
 }
 function emit(x,z,h,kind,intensity,turn,boost){
   const b=bits[index];index=(index+1)%pool;
   const snow=kind===2,rain=kind===1,side=random()>.5?1:-1;
   const lateral=(side*(.45+random()*1.65)-turn*.84)*(.65+intensity*.58);
   const back=.35+random()*(1+intensity);
   b.x=x;b.z=z;b.y=.095;
   b.vx=cos(h)*lateral-sin(h)*back;b.vz=sin(h)*lateral+cos(h)*back;
   b.vy=(rain?1.3:snow?.65:.46)+random()*(rain?2.15:snow?1.58:.84);
   b.radius=rain?.024+random()*.033:snow?.033+random()*.07:.052+random()*.07;
   b.life=(rain?.24:snow?.32:.27)+random()*.14;b.age=0;
   b.tint=snow?(random()>.33?colors.snow:colors.cool):rain?(random()>.3?colors.water:colors.shine):
     boost>.35&&random()>.64?colors.gold:colors.dust;
   b.alpha=(rain?.88:snow?.94:.53)*(.28+.72*intensity);
 }
 function grain(b,dt,kind){
   b.age+=dt;
   const age=b.age/b.life;
   if(age>=1){b.life=0;return;}
   b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=dt*(kind===1?13:kind===2?9:3.5);
   if(b.y<.045){b.life=0;return;}
   const rx=b.radius*(kind===0?1+1.2*age:1-.4*age),ry=rx*(kind===1?2.15:.84);
   const alpha=b.alpha*(1-age*age),edge=kind===0?0:alpha*.24;
   // Each fleck is an inexpensive camera-facing fan with a feathered rim.
   for(let i=0;i<6;i++){
     put(b.x,b.y,b.z,b.tint,alpha);
     for(let j=i;j<i+2;j++){
       const c=circle[j%6],u=c[0]*rx,v=c[1]*ry;
       put(b.x+right.x*u+up.x*v,b.y+right.y*u+up.y*v,b.z+right.z*u+up.z*v,b.tint,edge);
     }
   }
 }
 function edge(p,offset,width,sign,y,tint,a){
   const lateral=offset+width*sign;
   put(p.x+p.nx*lateral,y,p.z+p.nz*lateral,tint,a);
 }
 function ribbon(a,b,offA,offB,width,y,c,aa,ab){
   edge(a,offA,width,-1,y,c,aa);edge(a,offA,width,1,y,c,aa);edge(b,offB,width,1,y,c,ab);
   edge(a,offA,width,-1,y,c,aa);edge(b,offB,width,1,y,c,ab);edge(b,offB,width,-1,y,c,ab);
 }
 function trail(kind){
   const snow=kind===2,wet=kind===1,lasting=snow?.67:.36;
   let prev=null,fade=0;
   for(let i=n;i>0;i--){
     const p=strips[(next+cap-i)%cap],age=(now-p.time)/lasting;
     if(age>1)continue;
     const a=(1-age)*(1-age);
     if(prev){
       const strength=max(abs(p.turn)*.84,p.boost);
       const tint=snow?colors.snow:wet?colors.water:p.boost>.26?colors.gold:colors.shine;
       const opacity=(snow?.61:wet?.37:.21)*p.strength;
       ribbon(prev,p,0,0,snow?.078:.041,.077,snow?colors.snowTrack:colors.track,fade*opacity,a*opacity);
       if(strength>.065)for(let side=-1;side<=1;side+=2){
         const k=strength*(.55-side*p.turn*.3);
         const spread=.14+.15*(1-a)+.12*p.boost;
         const off=side*spread;
         const prevOff=side*(.14+.15*(1-fade)+.12*prev.boost);
         ribbon(prev,p,prevOff,off,.016+.022*strength,.10+.06*p.boost,tint,fade*k,a*k);
       }
     }
     prev=p;fade=a;
   }
 }
 function draw(dt,x,z,h,strength,turn,boost,kind){
   if(surface!==kind){clear();surface=kind;}
   const rx=x-.631*sin(h),rz=z+.631*cos(h);
   if(!primed){lastX=rx;lastZ=rz;primed=true;}
   now+=dt;
   const dx=rx-lastX,dz=rz-lastZ,distance=hypot(dx,dz);
   if(distance>0){
     let d=step-carry;
     while(d<=distance){
       const fraction=d/distance,p=strips[next];next=(next+1)%cap;n=min(n+1,cap);
       p.x=lastX+dx*fraction;p.z=lastZ+dz*fraction;p.time=now-dt*(1-fraction);
       p.nx=cos(h);p.nz=sin(h);p.turn=turn;p.boost=boost;p.strength=strength;
       if(random()<.37+.60*strength)emit(p.x,p.z,h,kind,strength,turn,boost);
       if((kind!==0||boost>.27)&&random()<strength*.63)emit(p.x,p.z,h,kind,strength,turn,boost);
       d+=step;
     }
     carry=(carry+distance)%step;
   }
   lastX=rx;lastZ=rz;
   right.set(1,0,0).applyQuaternion(camera.quaternion);
   up.set(0,1,0).applyQuaternion(camera.quaternion);
   trail(kind);
   for(const p of bits)if(p.life>0)grain(p,dt,kind);
   batch3.flush();
 }
 return {draw,clear,dispose:batch3.dispose};
}

export function createBikeSpeed11({T,scene,S,camera}){
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const small=!!window.matchMedia?.('(pointer: coarse)')?.matches||window.innerWidth<800;
 let seed=1988;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const colors={
   track:0x453724,snowTrack:0x657d91,dust:0xe8c493,shine:0xfff3cc,gold:0xffb446,
   water:0xbde8f6,cool:0x9ecada,snow:0xf7fcff
 };
 for(const key of Object.keys(colors))colors[key]=new T.Color(colors[key]);
 const gauge=instrument(),wind=makeWind(T,scene,small,random,colors),tire=makeTire(T,scene,camera,small,random,colors);
 let ready=false,lastX=0,lastZ=0,oldCourse=0,haveCourse=false,stopped=true;
 let kmh=0,boost=0,turn=0,strength=0,disposed=false;
 function stop(){
   kmh=0;boost=turn=strength=0;haveCourse=false;
   if(!stopped){wind.hide();tire.clear();stopped=true;}
 }
 function reset(){
   stop();ready=false;
   if(!gauge.panel.hidden)gauge.panel.hidden=true;
 }
 function update(dt,{heading=S.yaw,weather,active=S.ride,firstPerson=false,sprint=false}={}){
   if(disposed)return;
   const x=S.x,z=S.z;
   if(!active||!S.ride||document.hidden||!Number.isFinite(x+z)||!Number.isFinite(heading)||!(dt>0&&dt<=.25)){
     if(ready)reset();return;
   }
   // Only displacement after all game collisions counts. A held stick, a bus
   // braking the race, a frozen menu or a teleport must not generate a boost.
   const dx=x-lastX,dz=z-lastZ,distance=ready?hypot(dx,dz):0,speed=distance/dt;
   lastX=x;lastZ=z;ready=true;
   const reduced=!!reduce?.matches;
   if(speed<.14||speed>21.5){stop();gauge.show(0,false,reduced);return;}
   const measured=Math.round(speed*3.6);
   if(reduced||speed<2.05){
     stop();kmh=measured;gauge.show(kmh,false,reduced);return;
   }
   const course=atan2(dx,-dz),change=haveCourse?winding(course-oldCourse):0;
   if(abs(change)>1.95)tire.clear();
   oldCourse=course;haveCourse=true;
   const ramp=1-exp(-dt*12),pressure=unit((speed-2)/11);
   const corner=max(-1,min(1,change/(dt*2.1)))*pressure;
   turn+=(corner-turn)*ramp;
   boost+=((sprint?eased((speed-9)/5):0)-boost)*(1-exp(-dt*10));
   const drive=eased((speed-4.15)/11);
   strength+=((.83*drive+.17*boost)-strength)*ramp;
   strength=min(strength,drive+.02);
   kmh=measured;stopped=false;
   gauge.show(kmh,boost>.29&&speed>9,false);
   const kind=weather?.snow>.35?2:weather?.rain>.17||weather?.wet>.48?1:0;
   const relative=winding(course-(Number.isFinite(S.yaw)?S.yaw:heading));
   wind.draw(distance,strength,turn,sin(relative),cos(relative)<-.28,firstPerson,boost,kind);
   if(firstPerson)tire.clear();
   else tire.draw(dt,x,z,heading,pressure,turn,boost,kind);
 }
 function dispose(){
   if(disposed)return;
   disposed=true;reset();wind.dispose();tire.dispose();gauge.panel.remove?.();
   document.removeEventListener?.('visibilitychange',reset);
 }
 document.addEventListener?.('visibilitychange',reset);
 return {update,dispose,setVisible(v){if(!v)reset();},get kmh(){return kmh;}};
}
